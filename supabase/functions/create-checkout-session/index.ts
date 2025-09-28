import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Check if Stripe is configured
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY');
    if (!stripeSecretKey) {
      throw new Error('Stripe is not configured. Please add STRIPE_SECRET_KEY to your environment variables.');
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    )

    // Import Stripe dynamically
    const { default: Stripe } = await import('npm:stripe@14.21.0');
    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2024-06-20',
    });

    const { 
      customer_email, 
      customer_name, 
      customer_phone,
      shipping_address, 
      items 
    } = await req.json()

    // Get product details from database
    const productIds = items.map((item: any) => item.product_id)
    const { data: products, error: productsError } = await supabaseClient
      .from('products')
      .select('*')
      .in('id', productIds)

    if (productsError) {
      throw productsError
    }

    // Calculate totals
    let subtotal = 0
    let totalWeight = 0
    const lineItems = []

    for (const item of items) {
      const product = products.find(p => p.id === item.product_id)
      if (!product) {
        throw new Error(`Product not found: ${item.product_id}`)
      }

      const itemTotal = product.price_sek * item.quantity
      subtotal += itemTotal
      totalWeight += product.weight_g * item.quantity

      lineItems.push({
        price_data: {
          currency: 'sek',
          product_data: {
            name: product.title,
            images: product.images.slice(0, 1),
            metadata: {
              product_id: product.id,
            },
          },
          unit_amount: product.price_sek,
        },
        quantity: item.quantity,
      })
    }

    // Calculate shipping
    let shippingCost = 0
    if (subtotal < 50000) { // Free shipping over 500 SEK
      if (totalWeight <= 250) shippingCost = 3900
      else if (totalWeight <= 500) shippingCost = 5900
      else if (totalWeight <= 1000) shippingCost = 7900
      else shippingCost = 9900
    }

    // Add shipping as line item if applicable
    if (shippingCost > 0) {
      lineItems.push({
        price_data: {
          currency: 'sek',
          product_data: {
            name: 'Frakt (PostNord)',
          },
          unit_amount: shippingCost,
        },
        quantity: 1,
      })
    }

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      success_url: `${req.headers.get('origin')}/order-confirmation?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.get('origin')}/checkout`,
      customer_email,
      shipping_address_collection: {
        allowed_countries: ['SE', 'NO', 'DK', 'FI'],
      },
      metadata: {
        customer_name,
        customer_phone: customer_phone || '',
        shipping_address: JSON.stringify(shipping_address),
      },
    })

    return new Response(
      JSON.stringify({ 
        client_secret: session.client_secret,
        session_id: session.id 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    )
  }
})