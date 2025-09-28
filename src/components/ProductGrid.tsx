import React, { useState, useEffect } from 'react';
import { ProductCard } from './ProductCard';
import { Product, supabase } from '../lib/supabase';
import { Search, Filter, X } from 'lucide-react';

interface ProductGridProps {
  limit?: number;
  excludeId?: string;
  category?: string;
}

export function ProductGrid({ limit, excludeId, category }: ProductGridProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      let query = supabase
        .from('products')
        .select('*')
        .eq('is_published', true);

      if (excludeId) {
        query = query.neq('id', excludeId);
      }

      if (category) {
        query = query.eq('category', category);
      }

      query = query.order('created_at', { ascending: false });

      if (limit) {
        query = query.limit(limit);
      }

      const { data, error } = await query;

      if (error) throw error;

      setProducts(data || []);
      
      // Extract unique categories
      const uniqueCategories = [...new Set(data?.map(p => p.category).filter(Boolean) || [])];
      setCategories(uniqueCategories);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredAndSortedProducts = products
    .filter(product => {
      // Skip filtering if this is a limited/related products view
      if (limit) return true;
      
      const matchesSearch = product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           product.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesCategory = !selectedCategory || product.category === selectedCategory;
      
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price-low':
          return a.price_sek - b.price_sek;
        case 'price-high':
          return b.price_sek - a.price_sek;
        case 'name':
          return a.title.localeCompare(b.title, 'sv');
        case 'newest':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-square bg-stone-200 rounded-lg mb-4"></div>
              <div className="h-4 bg-stone-200 rounded mb-2"></div>
              <div className="h-4 bg-stone-200 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Filters */}
      {!limit && (
        <div className="mb-8 bg-white rounded-xl p-6 shadow-sm border border-stone-200">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Sök produkter..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-stone-500 focus:border-stone-500 transition-all"
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="appearance-none bg-white border border-stone-300 rounded-lg px-4 py-2 pr-8 focus:ring-2 focus:ring-stone-500 focus:border-stone-500 transition-all"
            >
              <option value="">Alla kategorier</option>
              {categories.map(category => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <Filter className="absolute right-2 top-1/2 transform -translate-y-1/2 text-stone-400 h-4 w-4 pointer-events-none" />
          </div>

          {/* Sort */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none bg-white border border-stone-300 rounded-lg px-4 py-2 pr-8 focus:ring-2 focus:ring-stone-500 focus:border-stone-500 transition-all"
            >
              <option value="newest">Nyaste först</option>
              <option value="price-low">Lägsta pris</option>
              <option value="price-high">Högsta pris</option>
              <option value="name">Namn A-Ö</option>
            </select>
          </div>
        </div>

        {/* Active Filters */}
        {(searchTerm || selectedCategory) && (
          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-stone-200">
            {searchTerm && (
              <span className="inline-flex items-center gap-1 bg-stone-100 text-stone-700 px-3 py-1 rounded-full text-sm">
                Sökning: "{searchTerm}"
                <button
                  onClick={() => setSearchTerm('')}
                  className="text-stone-500 hover:text-stone-700"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
            {selectedCategory && (
              <span className="inline-flex items-center gap-1 bg-stone-100 text-stone-700 px-3 py-1 rounded-full text-sm">
                Kategori: {selectedCategory}
                <button
                  onClick={() => setSelectedCategory('')}
                  className="text-stone-500 hover:text-stone-700"
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            )}
          </div>
        )}
      </div>
      )}

      {/* Results */}
      {!limit && (
        <div className="mb-4">
        <p className="text-stone-600">
          {filteredAndSortedProducts.length} produkter
        </p>
        </div>
      )}

      {/* Products Grid */}
      {filteredAndSortedProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredAndSortedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <div className="text-stone-400 mb-4">
            <Search className="h-12 w-12 mx-auto" />
          </div>
          <h3 className="text-lg font-medium text-stone-900 mb-2">
            Inga produkter hittades
          </h3>
          <p className="text-stone-600 mb-4">
            Prova att ändra dina sökkriterier eller utforska våra kategorier.
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCategory('');
            }}
            className="bg-stone-900 text-white px-6 py-2 rounded-lg hover:bg-stone-800 transition-all"
          >
            Rensa filter
          </button>
        </div>
      )}
    </div>
  );
}