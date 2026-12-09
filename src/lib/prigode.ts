// Prigode za koje se rade čestitke (plan platforme, Bruno 8. i 9. 12. 2026.).
// Svaki dizajn (lib/teme.ts) pripada jednoj prigodi, pa prigoda čestitke slijedi iz njezine teme i ne treba
// poseban stupac u bazi. Ovdje je sve što se razlikuje po prigodi: naslovi, natpis uz fotografiju, imena
// datoteka, naziv u Stripeu i mailu, melodije i adresa stranice.
// Božićna stranica ostaje na bozicna.kuverta.hr, a platforma sa svim prigodama je na cestitke.kuverta.hr
// (isti Worker, middleware po adresi bira početnu).
import type { TemaKey } from './teme';
import type { MelodijaKey } from './melodije';

export type PrigodaKey = 'bozic' | 'nova-godina';

export type Prigoda = {
  key: PrigodaKey;
  naziv: string; // "Nova godina"
  ponuda: string; // naslov odjeljka s dizajnima: "Novogodišnje čestitke"
  cestitka: string; // "Novogodišnja čestitka" (naslov proizvoda, stavka u Stripeu)
  mnozina: string; // "novogodišnjih" (paket od 5 novogodišnjih čestitki)
  stigla: string; // naslov stranice primatelja
  adresa: string; // stranica prigode na platformi
  teme: TemaKey[];
  naslovi: string[]; // prvi je zadani
  melodije: MelodijaKey[]; // prva je zadana
  datoteka: string; // ime slike pri spremanju, bez nastavka
  natpis: (d: Date) => string; // natpis na kartici s fotografijom
};

export const PRIGODE: Prigoda[] = [
  {
    key: 'nova-godina',
    naziv: 'Nova godina',
    ponuda: 'Novogodišnje čestitke',
    cestitka: 'Novogodišnja čestitka',
    mnozina: 'novogodišnjih',
    stigla: 'Stigla vam je novogodišnja čestitka',
    adresa: '/nova-godina',
    teme: ['vatromet', 'sampanjac', 'ponoc'],
    naslovi: ['Sretna nova godina', 'Sretna i uspješna nova godina', 'Sve najbolje u novoj godini', 'Živjeli'],
    melodije: ['we-wish', 'jingle-bells', 'joy-jazz', 'orasar'],
    datoteka: 'novogodisnja-cestitka',
    // Od studenoga se čestita nadolazeća godina, a u siječnju ona koja je upravo počela.
    natpis: (d) => `Sretna ${d.getMonth() >= 10 ? d.getFullYear() + 1 : d.getFullYear()}.`,
  },
  {
    key: 'bozic',
    naziv: 'Božić',
    ponuda: 'Božićne čestitke',
    cestitka: 'Božićna čestitka',
    mnozina: 'božićnih',
    stigla: 'Stigla vam je božićna čestitka',
    adresa: '/bozic',
    teme: ['klasicna', 'zimska', 'moderna', 'imela', 'andeo', 'djed', 'sob', 'drvce', 'vijenac'],
    naslovi: ['Sretan Božić', 'Čestit Božić', 'Sretni blagdani', 'Sretan Božić i nova godina'],
    melodije: ['jingle-bells', 'tiha-noc', 'we-wish', 'away-manger', 'o-tannenbaum', 'up-housetop', 'joy-jazz', 'hark-jazz', 'orasar'],
    datoteka: 'bozicna-cestitka',
    // Čestitka otvorena u siječnju još je prošlogodišnja.
    natpis: (d) => `Božić ${d.getMonth() < 6 ? d.getFullYear() - 1 : d.getFullYear()}.`,
  },
];

export const BOZIC = PRIGODE.find((p) => p.key === 'bozic')!;

export function prigoda(key: string | null | undefined): Prigoda | null {
  return PRIGODE.find((p) => p.key === key) ?? null;
}

// Prigoda kojoj dizajn pripada; nepoznat dizajn je božićni (tako je bilo prije platforme).
export function prigodaTeme(tema: string | null | undefined): Prigoda {
  return PRIGODE.find((p) => (p.teme as string[]).includes(tema ?? '')) ?? BOZIC;
}

// Adresa platforme. Božićne čestitke ostaju na adresi s koje su kupljene (bozicna.kuverta.hr), a ostale prigode
// dobivaju linkove na cestitke.kuverta.hr i kad potvrda uplate stigne preko webhooka na božićnoj adresi.
export const PLATFORMA = 'https://cestitke.kuverta.hr';
export const BOZICNA = 'https://bozicna.kuverta.hr';

export function adresaZaPrigodu(origin: string, p: Prigoda): string {
  if (p.key !== 'bozic' && origin === BOZICNA) return PLATFORMA;
  return origin;
}

// Je li zahtjev došao na adresu platforme (cestitke.kuverta.hr). U razvoju se platforma vidi na /prigode.
export const jePlatforma = (url: URL) => url.hostname.startsWith('cestitke.');
