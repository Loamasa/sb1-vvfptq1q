import React, { useState, useEffect } from 'react';
import { X, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Product, supabase } from '../lib/supabase';
import { formatSEK } from '../lib/currency';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (searchTerm.length >= 2) {
      searchProducts(searchTerm);
    } else {
      setResults([]);
    }
  }, [searchTerm]);

  const searchProducts = async (term: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_published', true)
        .or(`title.ilike.%${term}%,description.ilike.%${term}%`)
        .limit(10);

      if (error) throw error;
      setResults(data || []);
    } catch (error) {
      console.error('Error searching products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSearchTerm('');
    setResults([]);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={handleClose} />
      
      <div className="absolute top-0 left-0 right-0 bg-white shadow-xl">
        <div className="max-w-2xl mx-auto p-4">
          {/* Search Input */}
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Sök produkter..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-12 py-3 border border-stone-300 rounded-lg focus:ring-2 focus:ring-stone-500 focus:border-stone-500 text-lg"
              autoFocus
            />
            <button
              onClick={handleClose}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-stone-400 hover:text-stone-600 p-1"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Results */}
          <div className="max-h-96 overflow-y-auto">
            {loading && (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-stone-900 mx-auto"></div>
              </div>
            )}

            {!loading && searchTerm.length >= 2 && results.length === 0 && (
              <div className="text-center py-8 text-stone-500">
                Inga produkter hittades för "{searchTerm}"
              </div>
            )}

            {results.length > 0 && (
              <div className="space-y-2">
                {results.map((product) => (
                  <Link
                    key={product.id}
                    to={`/product/${product.slug}`}
                    onClick={handleClose}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-stone-50 transition-colors"
                  >
                    <img
                      src={product.images[0] || '/placeholder-jewelry.jpg'}
                      alt={product.title}
                      className="w-12 h-12 object-cover rounded-md"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-stone-900 truncate">
                        {product.title}
                      </h4>
                      <p className="text-amber-700 font-semibold">
                        {formatSEK(product.price_sek)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {searchTerm.length < 2 && (
              <div className="text-center py-8 text-stone-500">
                Skriv minst 2 tecken för att söka
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}