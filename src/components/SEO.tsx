import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'product' | 'article';
  price?: number;
  currency?: string;
  availability?: 'in_stock' | 'out_of_stock';
  brand?: string;
  category?: string;
}

export function SEO({
  title = 'Smyckesbutik - Handgjorda Smycken av Högsta Kvalitet',
  description = 'Upptäck vår kollektion av handgjorda smycken. Fri frakt över 500 SEK, 30 dagars returrätt och säker betalning.',
  image = '/og-image.jpg',
  url = 'https://localhost:5173',
  type = 'website',
  price,
  currency = 'SEK',
  availability = 'in_stock',
  brand = 'Smyckesbutik',
  category
}: SEOProps) {
  const siteUrl = import.meta.env.VITE_SITE_URL || 'https://localhost:5173';
  const fullUrl = url.startsWith('http') ? url : `${siteUrl}${url}`;
  const fullImageUrl = image.startsWith('http') ? image : `${siteUrl}${image}`;

  const structuredData = type === 'product' && price ? {
    "@context": "https://schema.org/",
    "@type": "Product",
    "name": title,
    "description": description,
    "image": fullImageUrl,
    "brand": {
      "@type": "Brand",
      "name": brand
    },
    "category": category,
    "offers": {
      "@type": "Offer",
      "url": fullUrl,
      "priceCurrency": currency,
      "price": (price / 100).toFixed(2),
      "availability": `https://schema.org/${availability === 'in_stock' ? 'InStock' : 'OutOfStock'}`,
      "seller": {
        "@type": "Organization",
        "name": brand
      }
    }
  } : {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Smyckesbutik",
    "url": siteUrl,
    "description": description,
    "potentialAction": {
      "@type": "SearchAction",
      "target": `${siteUrl}/shop?search={search_term_string}`,
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta name="robots" content="index, follow" />
      <link rel="canonical" href={fullUrl} />
      
      {/* Open Graph */}
      <meta property="og:type" content={type} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={fullImageUrl} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:site_name" content="Smyckesbutik" />
      <meta property="og:locale" content="sv_SE" />
      
      {/* Twitter Card */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={fullImageUrl} />
      
      {/* Product specific meta tags */}
      {type === 'product' && price && (
        <>
          <meta property="product:price:amount" content={(price / 100).toFixed(2)} />
          <meta property="product:price:currency" content={currency} />
          <meta property="product:availability" content={availability} />
          {category && <meta property="product:category" content={category} />}
        </>
      )}
      
      {/* Structured Data */}
      <script type="application/ld+json">
        {JSON.stringify(structuredData)}
      </script>
    </Helmet>
  );
}