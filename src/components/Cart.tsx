import React from 'react';
import { Link } from 'react-router-dom';
import { X, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { formatSEK, calculateShipping, qualifiesForFreeShipping } from '../lib/currency';
import { analytics } from '../lib/analytics';

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
}

export function Cart({ isOpen, onClose }: CartProps) {
  const { items, updateQuantity, removeItem, getTotalWeight, getTotalPrice } = useCart();

  const subtotal = getTotalPrice();
  const totalWeight = getTotalWeight();
  const shippingCost = qualifiesForFreeShipping(subtotal) ? 0 : calculateShipping(totalWeight);
  const total = subtotal + shippingCost;
  const freeShippingThreshold = 50000; // 500 SEK
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - subtotal);

  const handleCheckout = () => {
    if (items.length === 0) return;

    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    analytics.trackBeginCheckout(total, itemCount);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-stone-200">
          <h2 className="text-lg font-semibold text-stone-900 flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            Varukorg ({items.reduce((sum, item) => sum + item.quantity, 0)})
          </h2>
          <button
            onClick={onClose}
            className="text-stone-400 hover:text-stone-600 p-2 rounded-md hover:bg-stone-50 transition-all focus:outline-none focus:ring-2 focus:ring-stone-500"
            aria-label="Stäng varukorg"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingBag className="h-12 w-12 text-stone-300 mx-auto mb-4" />
              <p className="text-stone-500">Din varukorg är tom</p>
              <Link
                to="/shop"
                className="inline-block mt-4 bg-stone-900 text-white px-6 py-2 rounded-lg hover:bg-stone-800 transition-all"
                onClick={onClose}
              >
                Börja handla
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 bg-stone-50 p-3 rounded-lg">
                  <img
                    src={item.image || '/placeholder-jewelry.jpg'}
                    alt={item.title}
                    className="w-16 h-16 object-cover rounded-md"
                  />
                  
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-stone-900 text-sm truncate">
                      {item.title}
                    </h4>
                    <p className="text-amber-700 font-semibold text-sm">
                      {formatSEK(item.price_sek)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.id, Math.max(0, item.quantity - 1))}
                      className="text-stone-500 hover:text-stone-700 p-1 rounded hover:bg-white transition-all"
                      aria-label="Minska antal"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    
                    <span className="font-medium text-stone-900 min-w-[2rem] text-center">
                      {item.quantity}
                    </span>
                    
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="text-stone-500 hover:text-stone-700 p-1 rounded hover:bg-white transition-all"
                      aria-label="Öka antal"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 transition-all ml-2"
                    aria-label="Ta bort från varukorg"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-stone-200 p-4 space-y-4">
            {/* Free Shipping Progress */}
            {remainingForFreeShipping > 0 && (
              <div className="bg-amber-50 p-3 rounded-lg">
                <p className="text-sm text-amber-800">
                  Handla för <strong>{formatSEK(remainingForFreeShipping)}</strong> till för fri frakt!
                </p>
                <div className="mt-2 bg-amber-200 rounded-full h-2">
                  <div
                    className="bg-amber-600 h-2 rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            )}

            {/* Order Summary */}
            <div className="space-y-2 text-sm">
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
              
              <div className="border-t border-stone-200 pt-2 flex justify-between">
                <span className="font-semibold text-stone-900">Totalt (inkl. moms)</span>
                <span className="font-bold text-lg text-stone-900">{formatSEK(total)}</span>
              </div>
            </div>

            <Link
              to="/checkout"
              onClick={handleCheckout}
              className="block w-full bg-stone-900 text-white py-3 rounded-lg hover:bg-stone-800 transition-all font-medium focus:outline-none focus:ring-2 focus:ring-stone-500 focus:ring-offset-2 text-center"
            >
              Gå till kassan
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}