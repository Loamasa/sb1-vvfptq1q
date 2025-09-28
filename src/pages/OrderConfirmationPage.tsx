import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle, Package, Truck, Home } from 'lucide-react';

export function OrderConfirmationPage() {
  const [searchParams] = useSearchParams();
  const [orderDetails, setOrderDetails] = useState<any>(null);
  
  const paymentIntent = searchParams.get('payment_intent');
  const paymentIntentClientSecret = searchParams.get('payment_intent_client_secret');
  const redirectStatus = searchParams.get('redirect_status');

  useEffect(() => {
    // In a real implementation, you would fetch order details using the payment_intent
    // For now, we'll show a generic confirmation
    if (redirectStatus === 'succeeded') {
      setOrderDetails({
        orderNumber: 'ORD-' + Date.now().toString().slice(-6),
        status: 'confirmed'
      });
    }
  }, [redirectStatus, paymentIntent]);

  if (redirectStatus !== 'succeeded') {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center py-12">
        <div className="max-w-md w-full bg-white rounded-xl shadow-sm border border-stone-200 p-8 text-center">
          <div className="bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-stone-900 mb-4">Betalning misslyckades</h1>
          <p className="text-stone-600 mb-6">
            Din betalning kunde inte genomföras. Försök igen eller kontakta oss för hjälp.
          </p>
          <div className="space-y-3">
            <Link
              to="/checkout"
              className="block w-full bg-stone-900 text-white py-3 px-6 rounded-lg hover:bg-stone-800 transition-all font-medium"
            >
              Försök igen
            </Link>
            <Link
              to="/contact"
              className="block w-full bg-stone-100 text-stone-700 py-3 px-6 rounded-lg hover:bg-stone-200 transition-all font-medium"
            >
              Kontakta oss
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-xl shadow-sm border border-stone-200 overflow-hidden">
          {/* Success Header */}
          <div className="bg-green-50 px-8 py-6 text-center border-b border-green-100">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold text-stone-900 mb-2">Tack för din beställning!</h1>
            <p className="text-stone-600">
              Din betalning har genomförts och vi har mottagit din beställning.
            </p>
          </div>

          {/* Order Details */}
          <div className="px-8 py-6">
            {orderDetails && (
              <div className="bg-stone-50 rounded-lg p-4 mb-6">
                <h2 className="font-semibold text-stone-900 mb-2">Orderdetaljer</h2>
                <p className="text-stone-600">
                  <strong>Ordernummer:</strong> {orderDetails.orderNumber}
                </p>
              </div>
            )}

            <div className="space-y-4 mb-8">
              <h3 className="font-semibold text-stone-900">Vad händer nu?</h3>
              
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <CheckCircle className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-stone-900">Orderbekräftelse skickad</h4>
                    <p className="text-sm text-stone-600">
                      Vi har skickat en bekräftelse till din e-post med alla orderdetaljer.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-amber-100 p-2 rounded-lg">
                    <Package className="h-5 w-5 text-amber-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-stone-900">Beställning behandlas</h4>
                    <p className="text-sm text-stone-600">
                      Vi förbereder din beställning för leverans. Detta tar normalt 1-2 arbetsdagar.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="bg-green-100 p-2 rounded-lg">
                    <Truck className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-stone-900">Leverans med PostNord</h4>
                    <p className="text-sm text-stone-600">
                      Du får spårningsinformation via e-post när paketet skickas. 
                      Leveranstid är 1-3 arbetsdagar.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
              <h4 className="font-semibold text-amber-800 mb-2">Behöver du hjälp?</h4>
              <p className="text-amber-700 text-sm mb-3">
                Kontakta oss gärna om du har frågor om din beställning.
              </p>
              <div className="space-y-1 text-sm text-amber-700">
                <p><strong>E-post:</strong> info@smyckesbutik.se</p>
                <p><strong>Telefon:</strong> +46 123 456 789</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to="/"
                className="flex-1 bg-stone-900 text-white py-3 px-6 rounded-lg hover:bg-stone-800 transition-all font-medium text-center flex items-center justify-center gap-2"
              >
                <Home className="h-4 w-4" />
                Tillbaka till startsidan
              </Link>
              <Link
                to="/shop"
                className="flex-1 bg-stone-100 text-stone-700 py-3 px-6 rounded-lg hover:bg-stone-200 transition-all font-medium text-center"
              >
                Fortsätt handla
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}