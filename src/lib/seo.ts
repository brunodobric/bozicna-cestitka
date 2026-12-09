// Ime proizvoda i adresa stranice. Domena je bozicna.kuverta.hr (Bruno, 22. 11. 2026.), u Cloudflareu kao SITE_URL; ime je još radno.
import { env } from 'cloudflare:workers';

export const SITE_NAME = 'Božićna čestitka';
export const SITE_DESCRIPTION =
  'Digitalna božićna čestitka u kuverti: napišete poruku, dodate fotografiju i pošaljete link na WhatsApp ili Viber. Primatelj otvori kuvertu i čestitku može spremiti kao sliku.';

// Ime platforme sa svim prigodama na cestitke.kuverta.hr (Bruno, 8. 12. 2026.).
export const PLATFORMA_NAME = 'Kuverta čestitke';
export const PLATFORMA_DESCRIPTION =
  'Digitalne čestitke u kuverti za Novu godinu i Božić: napišete poruku, dodate fotografiju i melodiju i pošaljete link na WhatsApp ili Viber. Primatelj otvori kuvertu i čestitku može spremiti kao sliku.';
export const imeZaAdresu = (origin: string) => (/^https?:\/\/cestitke\./.test(origin) ? PLATFORMA_NAME : SITE_NAME);

export function siteOrigin(url: URL): string {
  // Božićna stranica i platforma su isti Worker na dvije adrese: svaka ostaje na svojoj.
  if (/^(bozicna|cestitke)\.kuverta\.hr$/.test(url.hostname)) return url.origin;
  const fixed = (env as Record<string, unknown>).SITE_URL;
  return typeof fixed === 'string' && /^https:\/\/[^/\s]+$/.test(fixed.replace(/\/$/, '')) ? fixed.replace(/\/$/, '') : url.origin;
}

// Preglednici koji samo dohvaćaju pregled poveznice (WhatsApp, Viber, Facebook...) ili indeksiraju stranicu.
// Za njih se čestitka ne otvara (ne bilježi se prvo otvaranje i ne vide se osobni podaci).
export const ROBOT =
  /bot|crawl|spider|slurp|preview|facebookexternalhit|meta-externalagent|whatsapp|viber|telegram|discord|skype|curl|wget|python|headless/i;
