import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CreditCard, Truck, Shield, Loader2 } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { formatSEK, calculateShipping, calculateVAT, qualifiesForFreeShipping } from '../lib/currency';
import { analytics } from '../lib/analytics';
import { StripeCheckout } from '../components/StripeCheckout';
import { createCheckoutSession } from '../lib/stripe';

export function CheckoutPage() {
  const navigate = useNavigate();
  const { items, getTotalPrice, getTotalWeight, clearCart } = useCart();
  const [customerInfo, setCustomerInfo] = useState({
    email: '',
    name: '',
    phone: '',
    address: '',
    postalCode: '',
    city: '',
    country: 'SE',
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [showPayment, setShowPayment] = useState(false);

  const subtotal = getTotalPrice();
  const totalWeight = getTotalWeight();
  const shippingCost = qualifiesForFreeShipping(subtotal) ? 0 : calculateShipping(totalWeight);
  const total = subtotal + shippingCost;
  const vat = calculateVAT(total);

  useEffect(() => {
    if (items.length === 0) {
      navigate('/shop');
    }
  }, [items, navigate]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setCustomerInfo(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      // Track checkout initiation
      const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
      analytics.trackBeginCheckout(total, itemCount);

      // Create Stripe checkout session
      const sessionData = {
        customer_email: customerInfo.email,
        customer_name: customerInfo.name,
        customer_phone: customerInfo.phone,
        shipping_address: {
          name: customerInfo.name,
          address: customerInfo.address,
          postal_code: customerInfo.postalCode,
          city: customerInfo.city,
          country: customerInfo.country,
        },
        items: items.map(item => ({
          product_id: item.id,
          quantity: item.quantity,
        })),
      };

      try {
        const { client_secret } = await createCheckoutSession(sessionData);
        setClientSecret(client_secret);
        setShowPayment(true);
      } catch (error) {
        console.error('Failed to create checkout session:', error);
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        if (errorMessage.includes('Stripe is not configured')) {
          alert('Stripe är inte konfigurerat. Kontakta administratören för att aktivera betalningar.');
        } else {
          alert('Det gick inte att starta betalningen. Försök igen eller kontakta oss för hjälp.');
        }
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert('Ett fel uppstod. Försök igen.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePaymentSuccess = () => {
    // Track successful purchase
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    analytics.trackPurchase({
      id: 'order_' + Date.now(),
      total_sek: total,
      order_number: 'ORD-' + Date.now(),
      items: items.map(item => ({
        product_id: item.id,
        product_title: item.title,
        qty: item.quantity,
        unit_price_sek: item.price_sek,
      })),
    });
    clearCart();
    navigate('/order-confirmation');
  };

  if (items.length === 0) {
    return null;
  }

  return (
    <div className="min-h-screen bg-stone-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link 
            to="/shop" 
            className="inline-flex items-center text-stone-600 hover:text-stone-900 transition-colors mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Fortsätt handla
          </Link>
          <h1 className="text-3xl font-bold text-stone-900">Kassa</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Customer Information */}
          <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-6">
            {!showPayment ? (
              <>
                <h2 className="text-xl font-semibold text-stone-900 mb-6">Leveransinformation</h2>
            
                <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-stone-900 mb-2">
                  E-post *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  value={customerInfo.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-stone-900 mb-2">
                    Namn *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    value={customerInfo.name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-stone-900 mb-2">
                    Telefon
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={customerInfo.phone}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="address" className="block text-sm font-medium text-stone-900 mb-2">
                  Adress *
                </label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  required
                  value={customerInfo.address}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="postalCode" className="block text-sm font-medium text-stone-900 mb-2">
                    Postnummer *
                  </label>
                  <input
                    type="text"
                    id="postalCode"
                    name="postalCode"
                    required
                    value={customerInfo.postalCode}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
                  />
                </div>

                <div>
                  <label htmlFor="city" className="block text-sm font-medium text-stone-900 mb-2">
                    Ort *
                  </label>
                  <input
                    type="text"
                    id="city"
                    name="city"
                    required
                    value={customerInfo.city}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="country" className="block text-sm font-medium text-stone-900 mb-2">
                  Land *
                </label>
                <select
                  id="country"
                  name="country"
                  required
                  value={customerInfo.country}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all"
                >
                  <option value="SE">Sverige</option>
                  <option value="NO">Norge</option>
                  <option value="DK">Danmark</option>
                  <option value="FI">Finland</option>
                </select>
              </div>

              {/* Payment Method */}
              <div className="pt-6 border-t border-stone-200">
                <h3 className="text-lg font-semibold text-stone-900 mb-4">Betalningsmetod</h3>
                <div className="bg-stone-50 rounded-lg p-4 flex items-center gap-3">
                  <CreditCard className="h-6 w-6 text-stone-600" />
                  <div>
                    <p className="font-medium text-stone-900">Kort & Digitala plånböcker</p>
                    <p className="text-sm text-stone-600">Visa, Mastercard, Apple Pay, Google Pay</p>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isProcessing}
                className="w-full bg-stone-900 text-white py-3 px-6 rounded-lg hover:bg-stone-800 transition-all duration-200 font-medium focus:outline-none focus:ring-2 focus:ring-stone-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Förbereder betalning...
                  </>
                ) : (
                  <>
                    <Shield className="h-4 w-4" />
                    Fortsätt till betalning
                  </>
                )}
              </button>
                </form>
              </>
            ) : (
              <>
                <h2 className="text-xl font-semibold text-stone-900 mb-6">Betalning</h2>
                {clientSecret && (
                  <StripeCheckout 
                    clientSecret={clientSecret} 
                    onSuccess={handlePaymentSuccess}
                  />
                )}
              </>
            )}
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-xl shadow-sm border border-stone-200 p-6">
            <h2 className="text-xl font-semibold text-stone-900 mb-6">Ordersammanfattning</h2>
            
            {/* Items */}
            <div className="space-y-4 mb-6">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3">
                  <img
                    src={item.image || '/placeholder-jewelry.jpg'}
                    alt={item.title}
                    className="w-16 h-16 object-cover rounded-md"
                  />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-stone-900 text-sm truncate">
                      {item.title}
                    </h4>
                    <p className="text-stone-600 text-sm">Antal: {item.quantity}</p>
                  </div>
                  <p className="font-semibold text-stone-900">
                    {formatSEK(item.price_sek * item.quantity)}
                  </p>
                </div>
              ))}
            </div>

            {/* Shipping Info */}
            <div className="bg-amber-50 rounded-lg p-4 mb-6 flex items-start gap-3">
              <Truck className="h-5 w-5 text-amber-600 mt-0.5" />
              <div>
                <p className="font-medium text-amber-800">PostNord Leverans</p>
                <p className="text-sm text-amber-700">1-3 arbetsdagar</p>
                <p className="text-xs text-amber-600 mt-1">
                  Spårning skickas via e-post
                </p>
              </div>
            </div>

            {/* Totals */}
            <div className="space-y-2 text-sm border-t border-stone-200 pt-4">
              <div className="flex justify-between">
                <span className="text-stone-600">Delsumma</span>
                <span className="font-medium">{formatSEK(subtotal)}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-stone-600">Frakt</span>
                <span className="font-medium">
                  {shippingCost === 0 ? 'Gratis' : formatSEK(shippingCost)}
                </span>
              </div>
              
              <div className="flex justify-between text-xs text-stone-500">
                <span>Varav moms (25%)</span>
                <span>{formatSEK(vat)}</span>
              </div>
              
              <div className="border-t border-stone-200 pt-2 flex justify-between">
                <span className="font-semibold text-stone-900">Totalt</span>
                <span className="font-bold text-lg text-stone-900">{formatSEK(total)}</span>
              </div>
            </div>

            {/* Free Shipping Progress */}
            {!qualifiesForFreeShipping(subtotal) && (
              <div className="mt-4 bg-green-50 p-3 rounded-lg">
                <p className="text-sm text-green-800">
                  Handla för <strong>{formatSEK(50000 - subtotal)}</strong> till för fri frakt!
                </p>
              </div>
            )}

            {/* Security Notice */}
            <div className="mt-6 pt-4 border-t border-stone-200">
              <div className="flex items-center gap-2 text-sm text-stone-600">
                <Shield className="h-4 w-4" />
                <span>Säker betalning med SSL-kryptering</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}