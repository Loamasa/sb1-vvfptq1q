import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart } from 'lucide-react';
import { formatSEK } from '../lib/currency';
import { Product } from '../lib/supabase';
import { useCart } from '../hooks/useCart';
import { analytics } from '../lib/analytics';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    addItem({
      id: product.id,
      title: product.title,
      price_sek: product.price_sek,
      image: product.images[0],
      weight_g: product.weight_g,
    });

    analytics.trackAddToCart(product, 1);
  };

  const handleProductClick = () => {
    analytics.trackProductView(product);
  };

  return (
    <div className="group bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-amber-100 hover:border-amber-200">
      <Link 
        to={`/product/${product.slug}`} 
        className="block"
        onClick={handleProductClick}
        aria-label={`Visa ${product.title}`}
      >
        <div className="aspect-square overflow-hidden bg-gradient-to-br from-amber-50 to-orange-50">
          <img
            src={product.images[0] || '/placeholder-jewelry.jpg'}
            alt={product.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </div>
        
        <div className="p-4">
          <h3 className="font-medium text-amber-900 text-left group-hover:text-amber-700 transition-colors line-clamp-2">
            {product.title}
          </h3>
          
          <div className="mt-2 flex items-center justify-between">
            <p className="text-lg font-semibold text-orange-700">
              {formatSEK(product.price_sek)}
              <span className="text-xs text-amber-600 ml-1">inkl. moms</span>
            </p>
            
            {product.stock > 0 ? (
              <button
                onClick={handleAddToCart}
                className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-3 py-2 rounded-full hover:from-amber-700 hover:to-orange-700 transition-all duration-200 flex items-center gap-1 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 shadow-md"
                aria-label={`Lägg ${product.title} i varukorgen`}
              >
                <ShoppingCart className="h-4 w-4" />
                <span className="hidden sm:inline">Lägg i varukorg</span>
              </button>
            ) : (
              <span className="text-red-600 text-sm font-medium px-3 py-2">
                Slutsåld
              </span>
            )}
          </div>

          {product.stock <= 5 && product.stock > 0 && (
            <p className="text-orange-600 text-xs mt-2">
              Endast {product.stock} kvar i lager
            </p>
          )}
        </div>
      </Link>
    </div>
  );
}