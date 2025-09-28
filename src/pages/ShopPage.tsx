import React from 'react';
import { ProductGrid } from '../components/ProductGrid';
import { SEO } from '../components/SEO';

export function ShopPage() {
  return (
    <>
      <SEO
        title="Shop - Handgjorda Smycken | Smyckesbutik"
        description="Upptäck vår kompletta kollektion av handgjorda smycken. Fri frakt över 500 SEK och 30 dagars returrätt."
        url="/shop"
      />
      
      <div className="py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-stone-900 mb-4">Shop</h1>
          <p className="text-stone-600">
            Upptäck vår kompletta kollektion av handgjorda smycken
          </p>
        </div>
        
        <ProductGrid />
      </div>
      </div>
    </>
  );
}