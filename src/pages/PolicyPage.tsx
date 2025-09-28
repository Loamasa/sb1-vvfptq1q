import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { supabase, Page } from '../lib/supabase';
import ReactMarkdown from 'react-markdown';

const defaultPolicies = {
  'leverans-retur': {
    title: 'Leverans & Retur',
    content: `# Leverans & Retur

## Leverans

### Leveranstider
Vi levererar normalt inom 1-3 arbetsdagar med PostNord. Beställningar som görs före kl. 14:00 på vardagar skickas samma dag.

### Fraktkostnader
- **Gratis frakt** på beställningar över 500 SEK
- 0-250g: 39 SEK
- 251-500g: 59 SEK  
- 501-1000g: 79 SEK
- Över 1000g: 99 SEK

### Spårning
Du får spårningsinformation via e-post när ditt paket skickas. Du kan följa leveransen på PostNords hemsida.

## Retur

### Returrätt
Du har 30 dagars returrätt från det att du mottagit din beställning. Smyckena ska vara i originalskick och förpackning.

### Returprocess
1. Kontakta oss på info@smyckesbutik.se
2. Vi skickar dig en returetikett
3. Packa produkterna säkert
4. Skicka tillbaka paketet

### Återbetalning
Återbetalning sker inom 5-10 arbetsdagar efter att vi mottagit returen.

## Reklamation

Vid fel eller skador kontakta oss omedelbart på info@smyckesbutik.se med bilder på produkten.`
  },
  'villkor': {
    title: 'Allmänna Villkor',
    content: `# Allmänna Villkor

## 1. Allmänt

Dessa villkor gäller för alla köp från Smyckesbutik. Genom att handla från oss accepterar du dessa villkor.

## 2. Priser och Betalning

Alla priser är angivna i svenska kronor (SEK) inklusive moms. Vi accepterar betalning med:
- Visa och Mastercard
- Apple Pay
- Google Pay

## 3. Leverans

Se vår leverans- och returpolicy för detaljerad information om leveranstider och kostnader.

## 4. Äganderätt

Äganderätten till produkterna övergår till dig när full betalning erhållits och produkterna levererats.

## 5. Ansvarsbegränsning

Vi ansvarar inte för indirekta skador eller följdskador som kan uppstå till följd av användning av våra produkter.

## 6. Personuppgifter

Vi behandlar dina personuppgifter enligt vår integritetspolicy.

## 7. Tillämplig lag

Svensk lag gäller för dessa villkor och eventuella tvister.

## Kontakt

Vid frågor om dessa villkor, kontakta oss på info@smyckesbutik.se`
  },
  'integritet': {
    title: 'Integritetspolicy',
    content: `# Integritetspolicy

## Insamling av personuppgifter

Vi samlar in följande personuppgifter:
- Namn och kontaktuppgifter
- Leveransadress
- Beställningshistorik
- Webbplatsanvändning (cookies)

## Användning av personuppgifter

Vi använder dina uppgifter för att:
- Behandla och leverera beställningar
- Kommunicera om din beställning
- Förbättra vår service
- Skicka marknadsföring (med ditt samtycke)

## Delning av uppgifter

Vi delar aldrig dina personuppgifter med tredje part utan ditt samtycke, förutom:
- Leverantörer för att fullfölja beställningar
- Betalningsleverantörer för säker betalning
- Myndigheter vid lagkrav

## Dina rättigheter

Du har rätt att:
- Få information om vilka uppgifter vi har om dig
- Rätta felaktiga uppgifter
- Radera dina uppgifter
- Begränsa behandlingen
- Flytta dina uppgifter

## Cookies

Vi använder cookies för att förbättra din upplevelse på vår webbplats. Du kan stänga av cookies i din webbläsare.

## Kontakt

Vid frågor om integritet, kontakta oss på info@smyckesbutik.se`
  }
};

export function PolicyPage() {
  const { slug } = useParams<{ slug: string }>();
  const [page, setPage] = useState<Page | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      loadPage(slug);
    }
  }, [slug]);

  const loadPage = async (pageSlug: string) => {
    try {
      const { data, error } = await supabase
        .from('pages')
        .select('*')
        .eq('slug', pageSlug)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      // Use default policy if not found in database
      const defaultPolicy = defaultPolicies[pageSlug as keyof typeof defaultPolicies];
      
      setPage(data || {
        id: '',
        slug: pageSlug,
        title: defaultPolicy?.title || 'Policy',
        content_md: defaultPolicy?.content || '# Policy\n\nInnehåll kommer snart.',
        updated_at: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error loading policy page:', error);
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

  if (!page) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h1 className="text-2xl font-bold text-stone-900 mb-4">Sidan hittades inte</h1>
        <Link to="/" className="text-amber-600 hover:text-amber-700">
          Tillbaka till startsidan
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <nav className="mb-8">
        <Link 
          to="/" 
          className="inline-flex items-center text-stone-600 hover:text-stone-900 transition-colors"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Tillbaka
        </Link>
      </nav>

      <article className="prose prose-stone prose-lg max-w-none">
        <ReactMarkdown>{page.content_md}</ReactMarkdown>
      </article>

      <div className="mt-12 pt-8 border-t border-stone-200">
        <p className="text-sm text-stone-500">
          Senast uppdaterad: {new Date(page.updated_at).toLocaleDateString('sv-SE')}
        </p>
      </div>
    </div>
  );
}