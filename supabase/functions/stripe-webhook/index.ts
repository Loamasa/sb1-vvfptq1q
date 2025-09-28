import { createClient } from 'npm:@supabase/supabase-js@2'

Deno.serve(async (request) => {
  // Import Stripe dynamically
  const { default: Stripe } = await import('npm:stripe@14.21.0');
  const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY') ?? '', {
    apiVersion: '2024-06-20',
  });
  
  const cryptoProvider = Stripe.createSubtleCryptoProvider();
  
  const signature = request.headers.get('Stripe-Signature')
  const body = await request.text()
  
  let receivedEvent
  try {
    receivedEvent = await stripe.webhooks.constructEventAsync(
      body,
      signature!,
      Deno.env.get('STRIPE_WEBHOOK_SECRET')!,
      undefined,
      cryptoProvider
    )
  } catch (err) {
    console.log(`Webhook signature verification failed.`, err.message)
    return new Response(err.message, { status: 400 })
  }

  const supabaseClient = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  )

  console.log(`🔔 Webhook received: ${receivedEvent.type}`)

  if (receivedEvent.type === 'checkout.session.completed') {
    const session = receivedEvent.data.object as Stripe.Checkout.Session
    
    try {
      // Generate order number
      const orderNumber = 'ORD-' + Date.now().toString().slice(-8).toUpperCase()
      
      // Create customer record
      const { data: customer, error: customerError } = await supabaseClient
        .from('customers')
        .upsert({
          email: session.customer_email!,
          name: session.metadata?.customer_name || '',
          phone: session.metadata?.customer_phone || null,
          address_json: session.metadata?.shipping_address ? JSON.parse(session.metadata.shipping_address) : null,
        }, {
          onConflict: 'email'
        })
        .select()
        .single()

      if (customerError) {
        console.error('Error creating customer:', customerError)
        throw customerError
      }

      // Get line items from Stripe
      const lineItems = await stripe.checkout.sessions.listLineItems(session.id, {
        expand: ['data.price.product']
      })

      // Calculate totals
      let subtotal = 0
      let shippingCost = 0
      const orderItems = []

      for (const item of lineItems.data) {
        const product = item.price?.product as Stripe.Product
        
        if (product?.name === 'Frakt (PostNord)') {
          shippingCost = item.amount_total || 0
        } else {
          subtotal += item.amount_total || 0
          
          // Get product from database
          const productId = product?.metadata?.product_id
          if (productId) {
            const { data: dbProduct } = await supabaseClient
              .from('products')
              .select('*')
              .eq('id', productId)
              .single()

            if (dbProduct) {
              orderItems.push({
                product_id: productId,
                qty: item.quantity || 1,
                unit_price_sek: item.price?.unit_amount || 0,
                product_title: dbProduct.title,
                product_image: dbProduct.images?.[0] || null,
              })

              // Update stock
              await supabaseClient
                .from('products')
                .update({ 
                  stock: Math.max(0, dbProduct.stock - (item.quantity || 1))
                })
                .eq('id', productId)
            }
          }
        }
      }

      const total = subtotal + shippingCost
      const vat = Math.round(total * 0.2) // 25% VAT included in Swedish prices

      // Create order
      const { data: order, error: orderError } = await supabaseClient
        .from('orders')
        .insert({
          order_number: orderNumber,
          customer_id: customer.id,
          customer_email: session.customer_email!,
          customer_name: session.metadata?.customer_name || '',
          customer_phone: session.metadata?.customer_phone || null,
          shipping_address: session.metadata?.shipping_address ? JSON.parse(session.metadata.shipping_address) : null,
          total_sek: total,
          vat_sek: vat,
          shipping_sek: shippingCost,
          status: 'new',
          payment_status: 'paid',
          stripe_checkout_session_id: session.id,
          stripe_payment_intent_id: session.payment_intent as string,
          paid_at: new Date().toISOString(),
        })
        .select()
        .single()

      if (orderError) {
        console.error('Error creating order:', orderError)
        throw orderError
      }

      // Create order items
      for (const item of orderItems) {
        await supabaseClient
          .from('order_items')
          .insert({
            order_id: order.id,
            ...item,
          })
      }

      // Log event
      await supabaseClient
        .from('events')
        .insert({
          name: 'order_created',
          payload_json: {
            order_id: order.id,
            order_number: orderNumber,
            total_sek: total,
            customer_email: session.customer_email,
          },
        })

      console.log(`✅ Order created: ${orderNumber}`)
      
    } catch (error) {
      console.error('Error processing webhook:', error)
      return new Response('Webhook processing failed', { status: 500 })
    }
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { 'Content-Type': 'application/json' },
    status: 200,
  })
})