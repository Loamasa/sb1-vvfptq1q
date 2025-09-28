import React, { useState, useEffect } from 'react';
import { supabase, Page } from '../lib/supabase';
import ReactMarkdown from 'react-markdown';

export function AboutPage() {
  const [page, setPage] = useState<Page | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPage();
  }, []);

  const loadPage = async () => {
    try {
      const { data, error } = await supabase
        .from('pages')
        .select('*')
        .eq('slug', 'about')
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      setPage(data || {
        id: '',
        slug: 'about',
        title: 'Om Oss',
        content_md: `# Om Smyckesbutik

Vi är en familjeägd smyckesbutik som specialiserar oss på handgjorda smycken av högsta kvalitet. Sedan starten har vi varit dedikerade till att erbjuda unika smycken som kombinerar traditionellt hantverk med modern design.

## Vår Historia

Grundad med passionen för vackra smycken och kvalitet, har vi byggt upp vårt rykte genom att noggrant välja varje smycke i vår kollektion. Vi arbetar endast med pålitliga leverantörer som delar våra värderingar om kvalitet och hållbarhet.

## Våra Värderingar

- **Kvalitet**: Varje smycke genomgår noggrann kvalitetskontroll
- **Hållbarhet**: Vi väljer material och leverantörer med omsorg om miljön
- **Service**: Personlig service och rådgivning är vårt fokus
- **Äkthet**: Alla våra smycken kommer med äkthetscertifikat

## Kontakta Oss

Vi finns alltid här för att hjälpa dig hitta det perfekta smycket. Kontakta oss gärna om du har frågor eller behöver rådgivning.`,
        updated_at: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error loading about page:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-stone-200 rounded w-1/3"></div>
          <div className="h-4 bg-stone-200 rounded"></div>
          <div className="h-4 bg-stone-200 rounded"></div>
          <div className="h-4 bg-stone-200 rounded w-2/3"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <article className="prose prose-stone prose-lg max-w-none">
        <ReactMarkdown>{page?.content_md || ''}</ReactMarkdown>
      </article>
    </div>
  );
}