export function formatSEK(amountInOre: number): string {
  const sek = amountInOre / 100;
  return new Intl.NumberFormat('sv-SE', {
    style: 'currency',
    currency: 'SEK',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(sek);
}

export function parseSEKToOre(sekAmount: string | number): number {
  const amount = typeof sekAmount === 'string' ? parseFloat(sekAmount) : sekAmount;
  return Math.round(amount * 100);
}

export function calculateVAT(priceIncludingVAT: number, vatRate = 0.25): number {
  return Math.round(priceIncludingVAT * (vatRate / (1 + vatRate)));
}

export function calculateShipping(weightInGrams: number): number {
  if (weightInGrams <= 250) return 3900; // 39 SEK
  if (weightInGrams <= 500) return 5900; // 59 SEK
  if (weightInGrams <= 1000) return 7900; // 79 SEK
  return 9900; // 99 SEK
}

export function qualifiesForFreeShipping(totalSEK: number): boolean {
  return totalSEK >= 50000; // 500 SEK
}