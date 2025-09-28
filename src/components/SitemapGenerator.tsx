import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

export function SitemapGenerator() {
  const [sitemap, setSitemap] = useState<string>('');

  useEffect(() => {
    generateSitemap();
  }, []);

  const generateSitemap = async () => {
    const siteUrl = import.meta.env.VITE_SITE_URL || 'https://localhost:5173';
    
    // Static pages
    const staticPages = [
      { url: '/', priority: '1.0', changefreq: 'daily' },
      { url: '/shop', priority: '0.9', changefreq: 'daily' },
      { url: '/about', priority: '0.7', changefreq: 'monthly' },
      { url: '/contact', priority: '0.6', changefreq: 'monthly' },
      { url: '/policy/leverans-retur', priority: '0.5', changefreq: 'monthly' },
      { url: '/policy/villkor', priority: '0.5', changefreq: 'monthly' },
      { url: '/policy/integritet', priority: '0.5', changefreq: 'monthly' },
    ];

    // Get products
    const { data: products } = await supabase
      .from('products')
      .select('slug, updated_at')
      .eq('is_published', true);

    const productPages = products?.map(product => ({
      url: `/product/${product.slug}`,
      priority: '0.8',
      changefreq: 'weekly',
      lastmod: product.updated_at
    })) || [];

    const allPages = [...staticPages, ...productPages];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages.map(page => `  <url>
    <loc>${siteUrl}${page.url}</loc>
    <priority>${page.priority}</priority>
    <changefreq>${page.changefreq}</changefreq>
    ${page.lastmod ? `<lastmod>${new Date(page.lastmod).toISOString().split('T')[0]}</lastmod>` : ''}
  </url>`).join('\n')}
</urlset>`;

    setSitemap(xml);
  };

  // This component doesn't render anything visible
  // In a real implementation, you'd serve this as /sitemap.xml
  return null;
}