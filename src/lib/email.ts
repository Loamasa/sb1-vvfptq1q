interface EmailTemplate {
  subject: string;
  html: string;
  text: string;
}

interface OrderConfirmationData {
  orderNumber: string;
  customerName: string;
  items: Array<{
    title: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  shippingAddress: any;
}

interface OrderShippedData {
  orderNumber: string;
  customerName: string;
  trackingUrl: string;
  estimatedDelivery: string;
}

interface LowStockAlertData {
  productTitle: string;
  currentStock: number;
  productId: string;
}

interface EmailSendOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export class EmailService {
  private static formatSEK(amount: number): string {
    return new Intl.NumberFormat('sv-SE', {
      style: 'currency',
      currency: 'SEK',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount / 100);
  }

  static async sendEmail(options: EmailSendOptions): Promise<boolean> {
    try {
      // In a real implementation, this would use your SMTP service
      // For now, we'll just log the email content
      console.log('Email would be sent:', {
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text
      });
      
      // Simulate email sending
      await new Promise(resolve => setTimeout(resolve, 1000));
      return true;
    } catch (error) {
      console.error('Failed to send email:', error);
      return false;
    }
  }

  static orderConfirmation(data: OrderConfirmationData): EmailTemplate {
    const itemsHtml = data.items.map(item => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${item.title}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: center;">${item.quantity}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right;">${this.formatSEK(item.price * item.quantity)}</td>
      </tr>
    `).join('');

    const itemsText = data.items.map(item => 
      `${item.title} x ${item.quantity} - ${this.formatSEK(item.price * item.quantity)}`
    ).join('\n');

    return {
      subject: `Orderbekräftelse - ${data.orderNumber}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #374151;">
          <div style="background: #f9fafb; padding: 24px; text-align: center;">
            <h1 style="color: #1f2937; margin: 0;">Tack för din beställning!</h1>
            <p style="color: #6b7280; margin: 8px 0 0 0;">Ordernummer: ${data.orderNumber}</p>
          </div>
          
          <div style="padding: 24px;">
            <p>Hej ${data.customerName},</p>
            <p>Vi har mottagit din beställning och kommer att behandla den så snart som möjligt.</p>
            
            <h2 style="color: #1f2937; border-bottom: 2px solid #e5e7eb; padding-bottom: 8px;">Orderdetaljer</h2>
            <table style="width: 100%; border-collapse: collapse; margin: 16px 0;">
              <thead>
                <tr style="background: #f9fafb;">
                  <th style="padding: 12px 8px; text-align: left; border-bottom: 2px solid #e5e7eb;">Produkt</th>
                  <th style="padding: 12px 8px; text-align: center; border-bottom: 2px solid #e5e7eb;">Antal</th>
                  <th style="padding: 12px 8px; text-align: right; border-bottom: 2px solid #e5e7eb;">Pris</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
                <tr style="font-weight: bold; background: #f9fafb;">
                  <td colspan="2" style="padding: 12px 8px; border-top: 2px solid #e5e7eb;">Totalt (inkl. moms)</td>
                  <td style="padding: 12px 8px; text-align: right; border-top: 2px solid #e5e7eb;">${this.formatSEK(data.total)}</td>
                </tr>
              </tbody>
            </table>
            
            <h3 style="color: #1f2937;">Leveransadress</h3>
            <div style="background: #f9fafb; padding: 16px; border-radius: 8px;">
              <p style="margin: 0;">${data.shippingAddress.name}</p>
              <p style="margin: 4px 0 0 0;">${data.shippingAddress.address}</p>
              <p style="margin: 4px 0 0 0;">${data.shippingAddress.postalCode} ${data.shippingAddress.city}</p>
            </div>
            
            <p style="margin-top: 24px;">Du kommer att få ett nytt e-postmeddelande med spårningsinformation när din beställning skickas.</p>
            
            <p>Har du frågor? Kontakta oss på <a href="mailto:info@smyckesbutik.se" style="color: #d97706;">info@smyckesbutik.se</a></p>
            
            <p style="margin-top: 32px;">Med vänliga hälsningar,<br>Smyckesbutik</p>
          </div>
        </div>
      `,
      text: `
Tack för din beställning!
Ordernummer: ${data.orderNumber}

Hej ${data.customerName},

Vi har mottagit din beställning och kommer att behandla den så snart som möjligt.

ORDERDETALJER:
${itemsText}

Totalt (inkl. moms): ${this.formatSEK(data.total)}

LEVERANSADRESS:
${data.shippingAddress.name}
${data.shippingAddress.address}
${data.shippingAddress.postalCode} ${data.shippingAddress.city}

Du kommer att få ett nytt e-postmeddelande med spårningsinformation när din beställning skickas.

Har du frågor? Kontakta oss på info@smyckesbutik.se

Med vänliga hälsningar,
Smyckesbutik
      `
    };
  }

  static orderShipped(data: OrderShippedData): EmailTemplate {
    return {
      subject: `Din beställning har skickats - ${data.orderNumber}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #374151;">
          <div style="background: #f0f9ff; padding: 24px; text-align: center;">
            <h1 style="color: #1f2937; margin: 0;">Din beställning är på väg!</h1>
            <p style="color: #6b7280; margin: 8px 0 0 0;">Ordernummer: ${data.orderNumber}</p>
          </div>
          
          <div style="padding: 24px;">
            <p>Hej ${data.customerName},</p>
            <p>Goda nyheter! Din beställning har skickats och är nu på väg till dig.</p>
            
            <div style="background: #f0f9ff; padding: 20px; border-radius: 8px; text-align: center; margin: 24px 0;">
              <h2 style="color: #1f2937; margin: 0 0 16px 0;">Spåra din leverans</h2>
              <a href="${data.trackingUrl}" style="display: inline-block; background: #1f2937; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold;">Spåra paket</a>
              <p style="margin: 16px 0 0 0; color: #6b7280; font-size: 14px;">Beräknad leverans: ${data.estimatedDelivery}</p>
            </div>
            
            <h3 style="color: #1f2937;">Vad händer nu?</h3>
            <ul style="color: #6b7280;">
              <li>Ditt paket är på väg med PostNord</li>
              <li>Du kan följa leveransen med spårningslänken ovan</li>
              <li>Paketet levereras till din angivna adress</li>
              <li>Du får ett SMS när paketet är redo för upphämtning (om tillämpligt)</li>
            </ul>
            
            <p>Har du frågor om din leverans? Kontakta oss på <a href="mailto:info@smyckesbutik.se" style="color: #d97706;">info@smyckesbutik.se</a></p>
            
            <p style="margin-top: 32px;">Med vänliga hälsningar,<br>Smyckesbutik</p>
          </div>
        </div>
      `,
      text: `
Din beställning är på väg!
Ordernummer: ${data.orderNumber}

Hej ${data.customerName},

Goda nyheter! Din beställning har skickats och är nu på väg till dig.

SPÅRA DIN LEVERANS:
${data.trackingUrl}

Beräknad leverans: ${data.estimatedDelivery}

VAD HÄNDER NU?
- Ditt paket är på väg med PostNord
- Du kan följa leveransen med spårningslänken ovan
- Paketet levereras till din angivna adress
- Du får ett SMS när paketet är redo för uphhämtning (om tillämpligt)

Har du frågor om din leverans? Kontakta oss på info@smyckesbutik.se

Med vänliga hälsningar,
Smyckesbutik
      `
    };
  }

  static lowStockAlert(productTitle: string, currentStock: number): EmailTemplate {
    return {
      subject: `Lågt lager - ${productTitle}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #374151;">
          <div style="background: #fef3c7; padding: 24px; text-align: center;">
            <h1 style="color: #92400e; margin: 0;">Lågt lager</h1>
          </div>
          
          <div style="padding: 24px;">
            <p>Produkten <strong>${productTitle}</strong> har lågt lager.</p>
            <p>Nuvarande lagersaldo: <strong>${currentStock} st</strong></p>
            
            <div style="background: #fef3c7; padding: 16px; border-radius: 8px; margin: 16px 0;">
              <p style="margin: 0; color: #92400e;"><strong>Åtgärd krävs:</strong> Överväg att fylla på lagret för att undvika att produkten blir slutsåld.</p>
            </div>
            
            <a href="${import.meta.env.VITE_SITE_URL}/admin/products" style="display: inline-block; background: #1f2937; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; margin-top: 16px;">Hantera lager</a>
          </div>
        </div>
      `,
      text: `
Lågt lager

Produkten ${productTitle} har lågt lager.
Nuvarande lagersaldo: ${currentStock} st

Åtgärd krävs: Överväg att fylla på lagret för att undvika att produkten blir slutsåld.

Hantera lager: ${import.meta.env.VITE_SITE_URL}/admin/products
      `
    };
  }
}