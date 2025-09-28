import React from 'react';
import { Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { Package, ShoppingCart, FileText, Settings, BarChart3, Users, Home, Plus, CreditCard as Edit, Trash2, Eye, Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import { supabase, Product, Order } from '../lib/supabase';
import { formatSEK } from '../lib/currency';
import { AdminProductForm } from '../components/AdminProductForm';

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalOrders: 0,
    totalProducts: 0,
    totalCustomers: 0,
    totalRevenue: 0,
    recentOrders: [] as Order[],
    lowStockProducts: [] as Product[]
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      // Get orders count and revenue
      const { data: orders, error: ordersError } = await supabase
        .from('orders')
        .select('total_sek, created_at')
        .eq('payment_status', 'paid');

      if (ordersError) throw ordersError;

      // Get products count
      const { count: productsCount, error: productsError } = await supabase
        .from('products')
        .select('*', { count: 'exact', head: true });

      if (productsError) throw productsError;

      // Get customers count
      const { count: customersCount, error: customersError } = await supabase
        .from('customers')
        .select('*', { count: 'exact', head: true });

      if (customersError) throw customersError;

      // Get recent orders
      const { data: recentOrders, error: recentOrdersError } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

      if (recentOrdersError) throw recentOrdersError;

      // Get low stock products
      const { data: lowStockProducts, error: lowStockError } = await supabase
        .from('products')
        .select('*')
        .lte('stock', 5)
        .eq('is_published', true)
        .order('stock', { ascending: true });

      if (lowStockError) throw lowStockError;

      const totalRevenue = orders?.reduce((sum, order) => sum + order.total_sek, 0) || 0;

      setStats({
        totalOrders: orders?.length || 0,
        totalProducts: productsCount || 0,
        totalCustomers: customersCount || 0,
        totalRevenue,
        recentOrders: recentOrders || [],
        lowStockProducts: lowStockProducts || []
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white p-6 rounded-lg shadow-sm border border-stone-200">
                <div className="h-4 bg-stone-200 rounded mb-2"></div>
                <div className="h-8 bg-stone-200 rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-stone-900">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-stone-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-stone-600">Totala beställningar</p>
              <p className="text-2xl font-bold text-stone-900">{stats.totalOrders}</p>
            </div>
            <ShoppingCart className="h-8 w-8 text-stone-400" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-stone-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-stone-600">Produkter</p>
              <p className="text-2xl font-bold text-stone-900">{stats.totalProducts}</p>
            </div>
            <Package className="h-8 w-8 text-stone-400" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-stone-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-stone-600">Kunder</p>
              <p className="text-2xl font-bold text-stone-900">{stats.totalCustomers}</p>
            </div>
            <Users className="h-8 w-8 text-stone-400" />
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-stone-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-stone-600">Försäljning</p>
              <p className="text-2xl font-bold text-stone-900">{formatSEK(stats.totalRevenue)}</p>
            </div>
            <BarChart3 className="h-8 w-8 text-stone-400" />
          </div>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-lg shadow-sm border border-stone-200 p-6">
          <h3 className="text-lg font-semibold text-stone-900 mb-4">Senaste Beställningar</h3>
          {stats.recentOrders.length > 0 ? (
            <div className="space-y-3">
              {stats.recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between p-3 bg-stone-50 rounded-lg">
                  <div>
                    <p className="font-medium text-stone-900">{order.order_number}</p>
                    <p className="text-sm text-stone-600">{order.customer_email}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-stone-900">{formatSEK(order.total_sek)}</p>
                    <p className="text-sm text-stone-600">{order.status}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-stone-500">Inga beställningar ännu</p>
          )}
        </div>

        {/* Low Stock Alert */}
        <div className="bg-white rounded-lg shadow-sm border border-stone-200 p-6">
          <h3 className="text-lg font-semibold text-stone-900 mb-4">Lågt Lager</h3>
          {stats.lowStockProducts.length > 0 ? (
            <div className="space-y-3">
              {stats.lowStockProducts.map((product) => (
                <div key={product.id} className="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                  <div>
                    <p className="font-medium text-stone-900">{product.title}</p>
                    <p className="text-sm text-amber-700">Endast {product.stock} kvar</p>
                  </div>
                  <Link
                    to={`/admin/products?edit=${product.id}`}
                    className="text-amber-600 hover:text-amber-700 text-sm font-medium"
                  >
                    Uppdatera
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-stone-500">Alla produkter har tillräckligt lager</p>
          )}
        </div>
      </div>
    </div>
  );
}

function AdminProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setProducts(data || []);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProduct = async (productData: Partial<Product>) => {
    setSaving(true);
    try {
      if (editingProduct) {
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingProduct.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('products')
          .insert([productData]);

        if (error) throw error;
      }

      await loadProducts();
      setShowForm(false);
      setEditingProduct(null);
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Ett fel uppstod när produkten skulle sparas');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!confirm(`Är du säker på att du vill ta bort "${product.title}"?`)) {
      return;
    }

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', product.id);

      if (error) throw error;
      await loadProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Ett fel uppstod när produkten skulle tas bort');
    }
  };

  const filteredProducts = products.filter(product =>
    product.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-stone-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-16 bg-stone-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h1 className="text-2xl font-bold text-stone-900">Produkter ({products.length})</h1>
          <button
            onClick={() => setShowForm(true)}
            className="bg-stone-900 text-white px-4 py-2 rounded-lg hover:bg-stone-800 transition-colors flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            Lägg till produkt
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Sök produkter..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-stone-500 focus:border-stone-500"
          />
        </div>
        
        {filteredProducts.length > 0 ? (
          <div className="bg-white rounded-lg shadow-sm border border-stone-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-stone-50 border-b border-stone-200">
                  <tr>
                    <th className="text-left p-4 font-medium text-stone-900">Produkt</th>
                    <th className="text-left p-4 font-medium text-stone-900">Kategori</th>
                    <th className="text-left p-4 font-medium text-stone-900">Pris</th>
                    <th className="text-left p-4 font-medium text-stone-900">Lager</th>
                    <th className="text-left p-4 font-medium text-stone-900">Status</th>
                    <th className="text-right p-4 font-medium text-stone-900">Åtgärder</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product) => (
                    <tr key={product.id} className="border-b border-stone-100 hover:bg-stone-50">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={product.images[0] || '/placeholder-jewelry.jpg'}
                            alt={product.title}
                            className="w-12 h-12 object-cover rounded-md"
                          />
                          <div>
                            <p className="font-medium text-stone-900">{product.title}</p>
                            <p className="text-sm text-stone-600">{product.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-stone-600">{product.category || '-'}</td>
                      <td className="p-4 font-medium">{formatSEK(product.price_sek)}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          product.stock <= 5 
                            ? 'bg-red-100 text-red-800' 
                            : product.stock <= 10
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-green-100 text-green-800'
                        }`}>
                          {product.stock} st
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                          product.is_published 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-stone-100 text-stone-800'
                        }`}>
                          {product.is_published ? 'Publicerad' : 'Dold'}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            to={`/product/${product.slug}`}
                            target="_blank"
                            className="text-stone-600 hover:text-stone-900 p-1 rounded"
                            title="Visa produkt"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <button
                            onClick={() => {
                              setEditingProduct(product);
                              setShowForm(true);
                            }}
                            className="text-stone-600 hover:text-stone-900 p-1 rounded"
                            title="Redigera"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(product)}
                            className="text-red-600 hover:text-red-700 p-1 rounded"
                            title="Ta bort"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm border border-stone-200 p-12 text-center">
            <Package className="h-12 w-12 text-stone-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-stone-900 mb-2">
              {searchTerm ? 'Inga produkter hittades' : 'Inga produkter ännu'}
            </h3>
            <p className="text-stone-600 mb-4">
              {searchTerm 
                ? 'Prova att ändra din sökning eller rensa filtret.'
                : 'Lägg till din första produkt för att komma igång.'
              }
            </p>
            {!searchTerm && (
              <button
                onClick={() => setShowForm(true)}
                className="bg-stone-900 text-white px-4 py-2 rounded-lg hover:bg-stone-800 transition-colors"
              >
                Lägg till produkt
              </button>
            )}
          </div>
        )}
      </div>

      {showForm && (
        <AdminProductForm
          product={editingProduct}
          onSave={handleSaveProduct}
          onCancel={() => {
            setShowForm(false);
            setEditingProduct(null);
          }}
          isLoading={saving}
        />
      )}
    </>
  );
}

function AdminOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId);

      if (error) throw error;
      await loadOrders();
    } catch (error) {
      console.error('Error updating order status:', error);
      alert('Ett fel uppstod när orderstatusen skulle uppdateras');
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.order_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         order.customer_email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (order.customer_name && order.customer_name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = !statusFilter || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-stone-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-20 bg-stone-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-stone-900">Beställningar ({orders.length})</h1>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Sök beställningar..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-stone-500 focus:border-stone-500"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-stone-500 focus:border-stone-500"
        >
          <option value="">Alla statusar</option>
          <option value="new">Ny</option>
          <option value="packed">Packad</option>
          <option value="shipped">Skickad</option>
          <option value="completed">Slutförd</option>
          <option value="cancelled">Avbruten</option>
        </select>
      </div>
      
      {filteredOrders.length > 0 ? (
        <div className="bg-white rounded-lg shadow-sm border border-stone-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-stone-50 border-b border-stone-200">
                <tr>
                  <th className="text-left p-4 font-medium text-stone-900">Ordernummer</th>
                  <th className="text-left p-4 font-medium text-stone-900">Kund</th>
                  <th className="text-left p-4 font-medium text-stone-900">Datum</th>
                  <th className="text-left p-4 font-medium text-stone-900">Belopp</th>
                  <th className="text-left p-4 font-medium text-stone-900">Status</th>
                  <th className="text-right p-4 font-medium text-stone-900">Åtgärder</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="border-b border-stone-100 hover:bg-stone-50">
                    <td className="p-4">
                      <p className="font-medium text-stone-900">{order.order_number}</p>
                      <p className="text-sm text-stone-600">
                        {order.payment_status === 'paid' ? 'Betald' : 'Väntande betalning'}
                      </p>
                    </td>
                    <td className="p-4">
                      <p className="font-medium text-stone-900">{order.customer_name || 'Okänd'}</p>
                      <p className="text-sm text-stone-600">{order.customer_email}</p>
                    </td>
                    <td className="p-4 text-stone-600">
                      {new Date(order.created_at).toLocaleDateString('sv-SE')}
                    </td>
                    <td className="p-4 font-medium">{formatSEK(order.total_sek)}</td>
                    <td className="p-4">
                      <select
                        value={order.status}
                        onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        className={`text-xs font-medium rounded-full px-2 py-1 border-0 focus:ring-2 focus:ring-stone-500 ${
                          order.status === 'new' ? 'bg-blue-100 text-blue-800' :
                          order.status === 'packed' ? 'bg-amber-100 text-amber-800' :
                          order.status === 'shipped' ? 'bg-green-100 text-green-800' :
                          order.status === 'completed' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}
                      >
                        <option value="new">Ny</option>
                        <option value="packed">Packad</option>
                        <option value="shipped">Skickad</option>
                        <option value="completed">Slutförd</option>
                        <option value="cancelled">Avbruten</option>
                      </select>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => {
                          // TODO: Implement order details modal
                          alert('Orderdetaljer kommer snart');
                        }}
                        className="text-stone-600 hover:text-stone-900 text-sm font-medium"
                      >
                        Visa detaljer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border border-stone-200 p-12 text-center">
          <ShoppingCart className="h-12 w-12 text-stone-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-stone-900 mb-2">
            {searchTerm || statusFilter ? 'Inga beställningar hittades' : 'Inga beställningar ännu'}
          </h3>
          <p className="text-stone-600">
            {searchTerm || statusFilter 
              ? 'Prova att ändra dina filter eller rensa sökningen.'
              : 'Beställningar kommer att visas här när kunder gör köp.'
            }
          </p>
        </div>
      )}
    </div>
  );
}

function AdminPages() {
  const [pages, setPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPages();
  }, []);

  const loadPages = async () => {
    try {
      const { data, error } = await supabase
        .from('pages')
        .select('*')
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setPages(data || []);
    } catch (error) {
      console.error('Error loading pages:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-stone-200 rounded w-1/3 mb-4"></div>
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-16 bg-stone-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-stone-900">Sidor</h1>
        <button 
          onClick={() => alert('Sidhantering kommer snart')}
          className="bg-stone-900 text-white px-4 py-2 rounded-lg hover:bg-stone-800 transition-colors flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Lägg till sida
        </button>
      </div>
      
      <div className="grid gap-4">
        {pages.length > 0 ? (
          pages.map((page) => (
            <div key={page.id} className="bg-white rounded-lg shadow-sm border border-stone-200 p-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-stone-900">{page.title}</h3>
                <p className="text-stone-600 text-sm">/{page.slug}</p>
                <p className="text-stone-500 text-xs">
                  Uppdaterad: {new Date(page.updated_at).toLocaleDateString('sv-SE')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to={`/${page.slug}`}
                  target="_blank"
                  className="text-stone-600 hover:text-stone-900 p-1 rounded"
                  title="Visa sida"
                >
                  <Eye className="h-4 w-4" />
                </Link>
                <button
                  onClick={() => alert('Sidredigering kommer snart')}
                  className="text-stone-600 hover:text-stone-900 p-1 rounded"
                  title="Redigera"
                >
                  <Edit className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))
        ) : (
          <>
            <div className="bg-white rounded-lg shadow-sm border border-stone-200 p-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-stone-900">Om Oss</h3>
                <p className="text-stone-600 text-sm">Information om företaget</p>
                <p className="text-stone-500 text-xs">/about</p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to="/about"
                  target="_blank"
                  className="text-stone-600 hover:text-stone-900 p-1 rounded"
                  title="Visa sida"
                >
                  <Eye className="h-4 w-4" />
                </Link>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm border border-stone-200 p-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-stone-900">Leverans & Retur</h3>
                <p className="text-stone-600 text-sm">Leverans- och returvillkor</p>
                <p className="text-stone-500 text-xs">/policy/leverans-retur</p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to="/policy/leverans-retur"
                  target="_blank"
                  className="text-stone-600 hover:text-stone-900 p-1 rounded"
                  title="Visa sida"
                >
                  <Eye className="h-4 w-4" />
                </Link>
              </div>
            </div>
            
            <div className="bg-white rounded-lg shadow-sm border border-stone-200 p-4 flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-stone-900">Allmänna Villkor</h3>
                <p className="text-stone-600 text-sm">Köpvillkor och användaravtal</p>
                <p className="text-stone-500 text-xs">/policy/villkor</p>
              </div>
              <div className="flex items-center gap-2">
                <Link
                  to="/policy/villkor"
                  target="_blank"
                  className="text-stone-600 hover:text-stone-900 p-1 rounded"
                  title="Visa sida"
                >
                  <Eye className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function AdminSettings() {
  const [settings, setSettings] = useState({
    siteName: 'Smyckesbutik',
    siteEmail: 'info@smyckesbutik.se',
    sitePhone: '+46 123 456 789',
    currency: 'SEK',
    freeShippingThreshold: '500',
    lowStockThreshold: '5'
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    
    // Simulate saving
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setSaving(false);
    alert('Inställningar sparade!');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setSettings(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-stone-900">Inställningar</h1>
      
      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white rounded-lg shadow-sm border border-stone-200 p-6">
          <h3 className="font-semibold text-stone-900 mb-4">Butiksinställningar</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">
                Butiksnamn
              </label>
              <input
                type="text"
                name="siteName"
                value={settings.siteName}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-stone-500 focus:border-stone-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">
                E-postadress
              </label>
              <input
                type="email"
                name="siteEmail"
                value={settings.siteEmail}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-stone-500 focus:border-stone-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">
                Telefonnummer
              </label>
              <input
                type="tel"
                name="sitePhone"
                value={settings.sitePhone}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-stone-500 focus:border-stone-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">
                Valuta
              </label>
              <select
                name="currency"
                value={settings.currency}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-stone-500 focus:border-stone-500"
              >
                <option value="SEK">SEK - Svenska kronor</option>
                <option value="NOK">NOK - Norska kronor</option>
                <option value="DKK">DKK - Danska kronor</option>
                <option value="EUR">EUR - Euro</option>
              </select>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-stone-200 p-6">
          <h3 className="font-semibold text-stone-900 mb-4">E-handelsinställningar</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">
                Fri frakt över (SEK)
              </label>
              <input
                type="number"
                name="freeShippingThreshold"
                value={settings.freeShippingThreshold}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-stone-500 focus:border-stone-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-700 mb-2">
                Lågt lager varning (antal)
              </label>
              <input
                type="number"
                name="lowStockThreshold"
                value={settings.lowStockThreshold}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:ring-2 focus:ring-stone-500 focus:border-stone-500"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="bg-stone-900 text-white px-6 py-2 rounded-lg hover:bg-stone-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {saving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Sparar...
              </>
            ) : (
              'Spara ändringar'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}

export function AdminPage() {
  const location = useLocation();
  
  const navigation = [
    { name: 'Dashboard', href: '/admin', icon: BarChart3, current: location.pathname === '/admin' },
    { name: 'Produkter', href: '/admin/products', icon: Package, current: location.pathname === '/admin/products' },
    { name: 'Beställningar', href: '/admin/orders', icon: ShoppingCart, current: location.pathname === '/admin/orders' },
    { name: 'Sidor', href: '/admin/pages', icon: FileText, current: location.pathname === '/admin/pages' },
    { name: 'Inställningar', href: '/admin/settings', icon: Settings, current: location.pathname === '/admin/settings' },
  ];

  return (
    <div className="min-h-screen bg-stone-50">
      {/* Mobile-first admin header */}
      <div className="bg-white shadow-sm border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <Link to="/" className="text-stone-600 hover:text-stone-900">
                <Home className="h-5 w-5" />
              </Link>
              <h1 className="text-xl font-semibold text-stone-900">Admin</h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Navigation */}
          <nav className="lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-lg shadow-sm border border-stone-200 p-4">
              <ul className="space-y-2">
                {navigation.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.name}>
                      <Link
                        to={item.href}
                        className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          item.current
                            ? 'bg-stone-100 text-stone-900'
                            : 'text-stone-600 hover:text-stone-900 hover:bg-stone-50'
                        }`}
                      >
                        <Icon className="h-5 w-5" />
                        {item.name}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </nav>

          {/* Main content */}
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<AdminDashboard />} />
              <Route index element={<Navigate to="/admin" replace />} />
              <Route path="/products" element={<AdminProducts />} />
              <Route path="/orders" element={<AdminOrders />} />
              <Route path="/pages" element={<AdminPages />} />
              <Route path="/settings" element={<AdminSettings />} />
            </Routes>
          </main>
        </div>
      </div>
    </div>
  );
}