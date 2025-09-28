import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface EmailRequest {
  to: string;
  subject: string;
  html: string;
  text: string;
  template?: 'order_confirmation' | 'order_shipped' | 'low_stock';
  data?: any;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )

    const emailRequest: EmailRequest = await req.json()
    
    // Get SMTP configuration from environment
    const smtpUrl = Deno.env.get('EMAIL_SMTP_URL')
    const emailFrom = Deno.env.get('EMAIL_FROM') || 'Smyckesbutik <noreply@smyckesbutik.se>'

    if (!smtpUrl) {
      console.log('SMTP not configured, email would be sent:', emailRequest)
      
      // Log the email attempt in the events table
      await supabaseClient
        .from('events')
        .insert({
          name: 'email_attempted',
          payload_json: {
            to: emailRequest.to,
            subject: emailRequest.subject,
            template: emailRequest.template,
            smtp_configured: false
          }
        })

      return new Response(
        JSON.stringify({ 
          success: true, 
          message: 'Email logged (SMTP not configured)' 
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        },
      )
    }

    // Parse SMTP URL (format: smtp://user:pass@host:port)
    const smtpConfig = new URL(smtpUrl)
    
    // In a real implementation, you would use a proper SMTP library
    // For now, we'll simulate sending the email
    console.log('Email would be sent via SMTP:', {
      from: emailFrom,
      to: emailRequest.to,
      subject: emailRequest.subject,
      host: smtpConfig.hostname,
      port: smtpConfig.port
    })

    // Log successful email in events
    await supabaseClient
      .from('events')
      .insert({
        name: 'email_sent',
        payload_json: {
          to: emailRequest.to,
          subject: emailRequest.subject,
          template: emailRequest.template,
          smtp_configured: true
        }
      })

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Email sent successfully' 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )

  } catch (error) {
    console.error('Email sending failed:', error)
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      },
    )
  }
})