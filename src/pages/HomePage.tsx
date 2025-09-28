import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Sparkles, Shield, Truck } from 'lucide-react';
import { ProductGrid } from '../components/ProductGrid';
import { SEO } from '../components/SEO';

export function HomePage() {
  return (
    <>
      <SEO />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 py-20 relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-10 right-10 w-32 h-32 bg-amber-200/30 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 left-10 w-40 h-40 bg-rose-200/20 rounded-full blur-3xl"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-amber-900 mb-6 leading-tight">
            Vi väljer det bästa<br />
            av naturen för en<br />
            <span className="text-orange-800">vacker livsstil!</span>
          </h1>
          
          {/* Feature list */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-6 mb-8 text-amber-800">
            <div className="flex items-center gap-2">
              <Check className="h-5 w-5 text-green-600" />
              <span className="font-medium">Utan kemikalier</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-5 w-5 text-green-600" />
              <span className="font-medium">Högsta kvalitet</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="h-5 w-5 text-green-600" />
              <span className="font-medium">Naturlig skönhet</span>
            </div>
          </div>
          
          <p className="text-lg text-amber-700 mb-8 max-w-2xl mx-auto">
            Upptäck vår kollektion av naturligt inspirerade smycken, noggrant utvalda för deras 
            enastående kvalitet och tidlösa elegans.
          </p>
          
          <Link
            to="/shop"
            className="inline-block bg-amber-800 text-white px-8 py-4 rounded-full text-lg font-medium hover:bg-amber-900 transition-all duration-300 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 shadow-lg"
          >
            Upptäck Kollektionen
          </Link>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-amber-900 mb-4">Populära Produkter</h2>
            <p className="text-amber-700 max-w-2xl mx-auto">
              Våra mest älskade smycken, valda av våra kunder för deras enastående kvalitet och design.
            </p>
          </div>
          
          <ProductGrid limit={8} />
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 bg-gradient-to-br from-orange-50 to-amber-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-2xl font-bold text-amber-900 mb-4">Ringar</h3>
              <p className="text-amber-700 mb-4">
                Upptäck vår kollektion av handgjorda ringar, från eleganta förlovningsringar 
                till vardagliga accessoarer som kompletterar din personliga stil.
              </p>
              <Link 
                to="/shop?category=Ringar" 
                className="inline-flex items-center text-amber-800 hover:text-amber-900 font-medium group"
              >
                Se alla 
                <svg className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
            <div className="relative">
              <div className="aspect-square bg-gradient-to-br from-amber-200 to-orange-200 rounded-full flex items-center justify-center">
                <Sparkles className="h-16 w-16 text-amber-800" />
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mt-16">
            <div className="relative md:order-1">
              <div className="aspect-square bg-gradient-to-br from-rose-200 to-amber-200 rounded-full flex items-center justify-center">
                <Sparkles className="h-16 w-16 text-rose-800" />
              </div>
            </div>
            <div className="md:order-2">
              <h3 className="text-2xl font-bold text-amber-900 mb-4">Halsband</h3>
              <p className="text-amber-700 mb-4">
                Halsband som förkroppsligar naturens skönhet och elegans. Varje smycke är 
                noggrant utformat för att framhäva din unika personlighet.
              </p>
              <Link 
                to="/shop?category=Halsband" 
                className="inline-flex items-center text-amber-800 hover:text-amber-900 font-medium group"
              >
                Se alla 
                <svg className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>
      {/* Features */}
      <section className="bg-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-gradient-to-br from-green-100 to-emerald-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Truck className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-amber-900 mb-2">Fri Frakt</h3>
              <p className="text-amber-700">På beställningar över 500 SEK</p>
            </div>
            
            <div className="text-center">
              <div className="bg-gradient-to-br from-amber-100 to-orange-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-amber-600" />
              </div>
              <h3 className="text-xl font-semibold text-amber-900 mb-2">Kvalitetsgaranti</h3>
              <p className="text-amber-700">30 dagars returrätt på alla produkter</p>
            </div>
            
            <div className="text-center">
              <div className="bg-gradient-to-br from-rose-100 to-pink-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Sparkles className="w-8 h-8 text-rose-600" />
              </div>
              <h3 className="text-xl font-semibold text-amber-900 mb-2">Handgjord Kvalitet</h3>
              <p className="text-amber-700">Varje smycke är unikt och noggrant tillverkat</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}