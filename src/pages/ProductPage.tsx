import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Heart, Share2, ArrowLeft } from 'lucide-react';
import { Product, supabase } from '../lib/supabase';
import { formatSEK } from '../lib/currency';
import { useCart } from '../hooks/useCart';
import { analytics } from '../lib/analytics';
import { ProductGrid } from '../components/ProductGrid';
import { SEO } from '../components/SEO';

export function ProductPage() {
  const { slug } = useParams<{ slug: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  useEffect(() => {
    if (slug) {
      loadProduct(slug);
    }
  }, [slug]);

  const loadProduct = async (productSlug: string) => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('slug', productSlug)
        .eq('is_published', true)
        .single();

      if (error) throw error;
      
      setProduct(data);
      analytics.trackProductView(data);
    } catch (error) {
      console.error('Error loading product:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;

    for (let i = 0; i < quantity; i++) {
      addItem({
        id: product.id,
        title: product.title,
        price_sek: product.price_sek,
        image: product.images[0],
        weight_g: product.weight_g,
      });
    }

    analytics.trackAddToCart(product, quantity);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="animate-pulse">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="aspect-square bg-stone-200 rounded-lg"></div>
            <div className="space-y-4">
              <div className="h-8 bg-stone-200 rounded"></div>
              <div className="h-6 bg-stone-200 rounded w-1/3"></div>
              <div className="h-20 bg-stone-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="text-2xl font-bold text-stone-900 mb-4">Produkten hittades inte</h1>
        <Link to="/shop" className="text-amber-600 hover:text-amber-700">
          Tillbaka till shop
        </Link>
      </div>
    );
  }

  return (
    <>
      <SEO
        title={`${product.title} - Smyckesbutik`}
        description={product.description || `Handgjort smycke: ${product.title}. Pris: ${formatSEK(product.price_sek)} inkl. moms.`}
        image={product.images[0]}
        url={`/product/${product.slug}`}
        type="product"
        price={product.price_sek}
        availability={product.stock > 0 ? 'in_stock' : 'out_of_stock'}
        category={product.category}
      />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="mb-8">
        <Link 
          to="/shop" 
          className="inline-flex items-center text-stone-600 hover:text-stone-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Tillbaka till shop
        </Link>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Product Images */}
        <div className="space-y-4">
          <div className="aspect-square overflow-hidden rounded-lg bg-stone-50">
            <img
              src={product.images[selectedImage] || '/placeholder-jewelry.jpg'}
              alt={product.title}
              className="w-full h-full object-cover"
            />
          </div>
          
          {product.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`aspect-square overflow-hidden rounded-md border-2 transition-all ${
                    selectedImage === index 
                      ? 'border-amber-600' 
                      : 'border-stone-200 hover:border-stone-300'
                  }`}
                >
                  <img
                    src={image}
                    alt={`${product.title} ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-stone-900 mb-2">{product.title}</h1>
            <p className="text-2xl font-semibold text-amber-700">
              {formatSEK(product.price_sek)}
              <span className="text-sm text-stone-500 ml-2">inkl. moms</span>
            </p>
          </div>

          {product.description && (
            <div className="prose prose-stone max-w-none">
              <p className="text-stone-600 leading-relaxed">{product.description}</p>
            </div>
          )}

          {/* Materials */}
          {product.materials && (
            <div>
              <h3 className="font-semibold text-stone-900 mb-2">Material</h3>
              <p className="text-stone-600">{product.materials}</p>
            </div>
          )}

          {/* Size & Care */}
          {product.size_care && (
            <div>
              <h3 className="font-semibold text-stone-900 mb-2">Storlek & Skötsel</h3>
              <p className="text-stone-600">{product.size_care}</p>
            </div>
          )}

          {/* Tags */}
          {product.tags.length > 0 && (
            <div>
              <h3 className="font-semibold text-stone-900 mb-2">Taggar</h3>
              <div className="flex flex-wrap gap-2">
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="bg-stone-100 text-stone-700 px-3 py-1 rounded-full text-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Add to Cart */}
          <div className="border-t border-stone-200 pt-6">
            {product.stock > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <label htmlFor="quantity" className="font-medium text-stone-900">
                    Antal:
                  </label>
                  <select
                    id="quantity"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="border border-stone-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                  >
                    {Array.from({ length: Math.min(product.stock, 10) }, (_, i) => (
                      <option key={i + 1} value={i + 1}>
                        {i + 1}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="w-full bg-stone-900 text-white py-3 px-6 rounded-lg hover:bg-stone-800 transition-all duration-200 flex items-center justify-center gap-2 font-medium focus:outline-none focus:ring-2 focus:ring-stone-500 focus:ring-offset-2"
                >
                  <ShoppingCart className="h-5 w-5" />
                  Lägg i varukorg
                </button>

                {product.stock <= 5 && (
                  <p className="text-amber-600 text-sm">
                    Endast {product.stock} kvar i lager
                  </p>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-red-600 font-medium">Slutsåld</p>
                <button className="w-full bg-stone-200 text-stone-500 py-3 px-6 rounded-lg cursor-not-allowed">
                  Inte tillgänglig
                </button>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-4 border-t border-stone-200">
            <button className="flex items-center gap-2 text-stone-600 hover:text-stone-900 transition-colors">
              <Heart className="h-5 w-5" />
              Lägg till favoriter
            </button>
            <button className="flex items-center gap-2 text-stone-600 hover:text-stone-900 transition-colors">
              <Share2 className="h-5 w-5" />
              Dela
            </button>
          </div>
        </div>
      </div>

      {/* Delivery & Returns */}
      <div className="mt-16 bg-stone-50 rounded-lg p-8">
        <h2 className="text-2xl font-bold text-stone-900 mb-6">Leverans & Retur</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <h3 className="font-semibold text-stone-900 mb-2">Leverans</h3>
            <ul className="text-stone-600 space-y-1">
              <li>• Fri frakt på beställningar över 500 SEK</li>
              <li>• 1-3 arbetsdagar med PostNord</li>
              <li>• Spårning ingår alltid</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-stone-900 mb-2">Retur</h3>
            <ul className="text-stone-600 space-y-1">
              <li>• 30 dagars returrätt</li>
              <li>• Kostnadsfri retur</li>
              <li>• Originalförpackning krävs</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Related Products */}
      <div className="mt-16">
        <h2 className="text-2xl font-bold text-stone-900 mb-8">Relaterade Produkter</h2>
        <ProductGrid limit={4} excludeId={product.id} category={product.category} />
      </div>
      </div>
    </>
  );
}