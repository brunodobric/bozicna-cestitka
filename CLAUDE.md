# Božićna čestitka: upute za rad na projektu

Ovu datoteku Claude Code učitava sam. Postavljanje je u `README.md`, ovdje su pravila rada i stanje.

## Projekt i vlasnik

Digitalna božićna čestitka u kuverti (radno ime, ime i domena još nisu odlučeni). Kupac bez registracije napravi čestitku, plati i pošalje link `/c/<token>`; primatelj otvori kuvertu i može spremiti čestitku kao sliku. Kod je izdvojen iz Kuverte (`brunodobric/MyWeddingInvite`), a plan rada je u `docs/PRIJENOS-BOZICNA-CESTITKA.md` (odjeljak 8).

Vlasnik je Bruno (Hrvatska, Europe/Zagreb), kod piše Claude.

- **Jezik:** s Brunom na hrvatskom; sav tekst na stranici je hrvatski; imena u kodu i komentari su hrvatski.
- **Bruno ne piše kod.** Objasni što si napravio u dvije do tri rečenice i što on mora učiniti. Ne nagađaj o stvarima koje ne možeš provjeriti.
- **Commit i push** kad Bruno to traži ili kad je zadatak "napravi i objavi". Poruke commitova na hrvatskom.

## Pravila pisanja teksta

Vrijede pravila skilla **dp-pisanje-teksta**: ljudski i konkretan ton, bez klišeja, bez "nije samo X, nego Y", **bez em dasha**, bez uskličnika u službenim tekstovima, bez izmišljenih brojki.

## Stack i naredbe

TypeScript, **Astro 7** (SSR) na **Cloudflare Workers** (`@astrojs/cloudflare`, ulazna točka `src/worker.ts`), **Supabase** (Postgres, anonimna prijava, Storage, EU). Bez frameworka i Tailwinda: ručni CSS.

```
npm install
npm run dev          # lokalno, treba .dev.vars (SUPABASE_URL, SUPABASE_ANON_KEY)
npx astro check      # mora biti 0 grešaka prije commita
npm run build
```

## Struktura

- `src/pages/c/[token].astro`: čestitka za primatelja (RPC `javna_cestitka`; robotima za pregled poveznice ne otvara čestitku).
- `src/pages/index.astro` + `src/styles/pocetna.css` + `src/components/NocnaScena.astro`: početna kao božićna noć (lampice, snijeg, SVG scena s drvcima, svjetiljkama, snjegovićem i saonicama). Font naslova je Great Vibes (`@fontsource/great-vibes`), samo na početnoj.
- `src/pages/primjer/[tema].astro`: primjer svake teme, radi bez baze.
- `src/lib/teme.ts`: **devet dizajna** (`klasicna`, `zimska`, `moderna`, `imela`, `andeo`, `djed`, `sob`, `drvce`, `vijenac`; ključevi su u bazi, ne mijenjati). Svaki ima boje stranice i kuverte (CSS varijable, postavlja ih `CestitkaLayout`), ukras ispod pečata i opis čestitke: fontove, boje i okvir u koji se slaže tekst.
- `src/lib/ilustracije.ts` + `src/pages/ilustracije/[tema].svg.ts`: ilustracije čestitki (SVG 1080 × 1350 nacrtan kodom, bez teksta).
- `src/scripts/cestitka.ts`: **čestitka je jedna slika**. Crta se na canvas (ilustracija, pa naslov, poruka i potpis koji se smanjuju dok ne stanu u okvir). Ista slika ide na karticu u kuverti, na ekran i u "Spremi kao sliku". Promjena ilustracije traži provjeru okvira za tekst u `teme.ts`.
- **Fotografija kupca je druga kartica** (`nacrtajFotografiju`): ista ilustracija, fotografija s bijelim rubom na mjestu teksta i natpis "Božić <godina>." (kod vijenca okrugla, unutar vijenca). Tekst čestitke zato ostaje jednako velik s fotografijom i bez nje. Nakon kuverte čestitka se pomakne i nakosi, a kartica s fotografijom izviri iza nje; dodir na nju (ili "Pogledaj fotografiju") ih zamijeni. "Spremi kao sliku" sprema obje. Bruno je odabrao ovaj način 22. 11. 2026. (prednja fotografija iznad teksta odbačena jer je tekst postajao presitan).
- `src/components/Envelope.astro`, `EnvelopeHead.astro`: kuverta iz Kuverte; CSS u `src/styles/kuverta.css` (doslovno iz Kuvertinog `invitation.css`), dopune u `src/styles/cestitka.css` (tekstura, pečat, grančica, čestitka koja izlazi iz kuverte i dolazi na svoje mjesto).
- `src/components/Karta.astro`: gotova čestitka (`<img>`) i gumbi.
- `public/primjeri/<tema>.jpg`: sličice za početnu. Nakon promjene dizajna treba ih ponovno snimiti (snimka elementa `#karta` na `/primjer/<tema>`).
- U razvoju `/primjer/<tema>?proba=dugo` i `?proba=foto` pokazuju dugu poruku i čestitku s fotografijom (zamjenska slika `public/primjeri/proba-fotografija.jpg`).
- `src/lib/melodije.ts` + `src/components/Glazba.astro` + `public/glazba/<ključ>.mp3`: **devet melodija** (ključevi su u bazi, ne mijenjati). Melodija krene na dodir kuverte, gumb u kutu je gasi. Licence i način rezanja isječaka su u `docs/GLAZBA.md`. Primjeri imaju svaki svoju melodiju, `?melodija=<ključ>` ili `?melodija=bez` je mijenja. Uređivač mora ponuditi odabir melodije (ili bez glazbe).
- **Uređivač** `src/pages/napravi/index.astro` + `src/scripts/uredivac.ts` + `src/styles/uredivac.css`: dizajn, tekst (granica poruke po dizajnu), melodija s gumbom "poslušaj", jedna fotografija (smanjuje se u pregledniku na 1600 px JPEG). Pregled uživo crta isti `scripts/cestitka.ts`. Pravila polja su u `src/lib/uredivac.ts` (isti `provjeri()` koristi server).
- `src/pages/napravi/spremi.ts`: POST iz uređivača. Prvo spremanje tiho prijavi kupca anonimno (`signInAnonymously`, kolačić httpOnly), pa insert ili update čestitke (RLS), upload fotografije u `cestitke-slike` (`src/lib/slike.ts`, tip po bajtovima), stara fotografija se briše. `/napravi?id=<uuid>` ponovno otvara čestitku na istom uređaju.
- `src/pages/napravi/pregled/[id].astro`: kupčev pregled s kuvertom i glazbom prije plaćanja (samo vlasnik, kuverta svaki put).
- **Plaćanje** (Stripe Checkout bez biblioteke, `src/lib/placanje.ts`): ponude u `src/lib/cijena.ts` (jedna 2,99 €, paket od 5 za 9,99 €, paket od 10 za 14,99 €, ista cijena s fotografijom i bez). Uređivač (odabir ponude iznad gumba "Nastavi na plaćanje", Bruno 9. 12. 2026.: što manje koraka) → `/napravi/placanje/[id]?ponuda=<ključ>`; sporedni gumb "Prvo pogledaj u kuverti" vodi na pregled. Pregled → `/napravi/placanje/[id]` (odabir ponude ili "Iskoristi jednu iz paketa"; tamo ide i kupac s ostatkom paketa) → `/napravi/placanje/[id]?ponuda=<ključ>` (Stripeova polja za karticu na našoj stranici, Payment Element uz Checkout sesiju `ui_mode: elements`, naše boje i Plus Jakarta Sans; Bruno 22. 11. 2026.) → `/napravi/gotovo/[id]` (provjeri sesiju kod Stripea, link za primatelja, Kopiraj, Pošalji, tajni link). Rezerva bez `STRIPE_PUBLISHABLE_KEY` ili kad se polja ne učitaju: POST `/napravi/plati` na Stripeovu stranicu. Webhook `/stripe/webhook`. Paket: prva čestitka se otključa odmah, ostatak je u tablici `paketi` na kupčevom anonimnom računu. Testni ključ radi samo uz `PLACANJE_TESTNO=da`.
- **Cijena prije plaćanja** (Bruno, 27. 11. 2026.): `CIJENA_KRATKO` i `CIJENA_JEDNE` iz `lib/cijena.ts` stoje ispod gumba na početnoj, uz donji gumb, u koraku "Pošaljete link", u uvodu uređivača, ispod gumba za spremanje i u napomeni pregleda. Kupac s ostatkom paketa umjesto cijene vidi koliko mu je ostalo.
- **CAPTCHA** (Bruno, 22. 11. 2026.): Turnstile widget (`components/Turnstile.astro`, iz Kuverte) u uređivaču i na `/uredi/[token]` dok kupac nije prijavljen; token ide u `signInAnonymously({ options: { captchaToken } })`, a provjerava ga Supabase Auth. Uređivač čeka token u `cekajTurnstile()`. Varijabla `TURNSTILE_SITE_KEY`; tajni ključ je samo u Supabaseu.
- **Fiskalizacija** (Bruno, 22. 11. 2026.: kao u Kuverti): `src/lib/fiskalizacija.ts` je Kuvertin, s izvorom `cestitka`. Nakon potvrde uplate (`nakonUplate` u `placanje.ts`) izdaje se račun, pa ide mail kupcu s PDF-om u privitku; kad servis ne odgovara, webhook vrati 500 i mail čeka račun. `charge.refunded` izdaje storno samo za sesije s `metadata.cestitka_id` (Kuverta isto preskače sesije bez svojih `usluge`, jer dijele Stripe račun). PDF: `/napravi/racun/[id]`. Varijable `FISK_URL`, `FISK_TOKEN`. `fisk-racun` je u produkciji, pa `FISK_TESTNE_UPLATE` ne smije biti upisan (22. 11. 2026. testna uplata dobila je pravi račun br. 3, storno povratom u Stripeu).
- **Odustanak od kupnje** (Bruno, 26. 11. 2026.): na plaćanju kvačica "Tražim da mi čestitka bude dostupna odmah..." koju kupac mora sam označiti; bez nje JS ne pušta plaćanje, a `/napravi/plati` (rezerva na Stripeovoj stranici) vraća na plaćanje s `?odricanje=nedostaje`. Ista potvrda ide u mail kupcu.
- **Meta piksel i kolačići** (Bruno, 26. 11. 2026.): uključuje se varijablom `META_PIXEL_ID` (`src/lib/piksel.ts`). Tek tada se na stranicama s `Base.astro` pokaže obavijest o kolačićima (`components/Kolacici.astro`, "Samo nužni" i "Prihvaćam" jednako istaknuti, link "Kolačići" u podnožju), Metine domene uđu u CSP, a privatnost dobije tekst o pikselu. Piksel se učitava tek nakon "Prihvaćam": PageView, InitiateCheckout na drugom koraku plaćanja, Purchase na `/napravi/gotovo` pri povratku sa Stripea (iznos iz `uplate`, `eventID` = Stripeova sesija). Na čestitci za primatelja (`/c/`) piksela nema. Uz `META_CAPI_TOKEN` (Secret) webhook nakon uplate javi Purchase i sa servera (`src/lib/metaKonverzije.ts`, Graph API v26.0), samo kad je kupac pri otvaranju naplate imao kolačić `kolacici=da`; IP, preglednik, `_fbp`, `_fbc` idu u metapodatke Stripeove sesije, e-mail se ne šalje. Testne uplate idu samo uz `META_TEST_EVENT_CODE`.
- **Posjete i izvor kupnje** (Bruno, 27. 11. 2026.: za dp-nadzor): `src/lib/izvor.ts` (prema Kuverti). Middleware broji svaki ulazak na stranicu (utm oznake, vanjska stranica ili "izravno"; klik unutar stranice, `/c/`, roboti i prefetch se ne broje) u `statistika.posjete` preko `zabiljezi_posjet`, bez kolačića. Izvor ide u `<meta name="izvor">` i skripta u `Base.astro` ga doda poveznicama kao `?od=`; uređivač ga šalje kao `od_izvor`, `spremi.ts` ga upiše u `cestitke.izvor`, a okidač `uplata_izvor` u `uplate.izvor`. Uz "Samo nužni" se ne prenosi. Link "Pošalji nekome ovakvu čestitku" ima `utm_source=cestitka`. Brojeve čita nadzorna ploča (repozitorij `digitalni-partner-web`, mapa `nadzor`, ekran Čestitka) preko `nadzor_cestitka`.
- **Mail kupcu** (`src/lib/mail.ts`) je u izgledu stranice: noćna zelena pozadina, kuverta (`public/mail/kuverta.jpg`), krem kartica sa zlatnim rubom, crveni gumb.
- **Zaključavanje** (Bruno, 22. 11. 2026.): nakon plaćanja ime na kuverti (`za`) se ne mijenja, a kad primatelj prvi put otvori čestitku, ne mijenja se ništa. Čuva ga baza (okidač `cestitka_zakljucavanje`, migracija 006, i Storage pravila), a uređivač i `spremi.ts` to pokazuju.
- **Spremi kao sliku:** na mobitelu (dodir bez miša) izbornik za dijeljenje, na računalu odmah preuzimanje (`jeMobitel()` u `scripts/cestitka.ts`). Uputa ispod gumba ne piše se nigdje (Bruno); isto mjesto pokazuje samo poruke o greški. Na dnu čestitke za primatelja je sitni link na naslovnicu "Pošalji nekome ovakvu čestitku." (Bruno).
- `src/pages/uredi/[token].astro`: tajni link vraća čestitku i ostatak paketa na drugi uređaj (tek na gumb, zbog robota za pregled poveznica).
- **Brisanje:** čestitka vrijedi tri mjeseca od plaćanja (`brisanje_nakon`; Bruno 22. 11. 2026., prije 30 dana, migracija 008). Cron u `src/worker.ts` (`wrangler.jsonc` triggers, 3:15 UTC) zove `ocisti_istekle` i briše fotografije bez čestitke (`src/lib/ciscenje.ts`). Neplaćene čestitke nedirnute tri mjeseca također se brišu.
- **Platforma čestitki** (Bruno, prosinac 2026.): isti Worker služi i **cestitke.kuverta.hr**. `src/lib/prigode.ts` drži prigode (zasad `nova-godina` i `bozic`); prigoda proizlazi iz teme (`prigodaTeme`), bez novog stupca. Na `cestitke.` početna je `src/pages/izlog.astro` (`index.astro` radi `Astro.rewrite('/izlog')`), a uređivač (`components/Uredivac.astro`, isti kao na `/napravi`) otvara se u `<dialog>` preko stranice. bozicna.kuverta.hr ostaje kakva je. Novogodišnje teme: `vatromet`, `sampanjac`, `ponoc` (migracija `012_nova_godina.sql`). Prigoda ide u Stripeove metapodatke (`prigoda`) za naziv stavke, račun i mail. Valentinovo mora biti gotovo do 25. 1.
- `src/middleware.ts`: Supabase klijent po zahtjevu, CSP, `noindex` i `no-store` na `/c/`, `/napravi`, `/uredi`.

## Baza

- Migracije su u `supabase/migrations/NNN_ime.sql`. Nikad ne pretpostavljaj da je migracija pokrenuta.
- Sigurnost je u bazi: RLS na tablicama, primatelj i uplata idu kroz `SECURITY DEFINER` funkcije, `service_role` se ne koristi.
- Okidač `cestitka_guard`: kupac ne može sam uključiti `placeno`, mijenjati tokene ni `brisanje_nakon`; funkcije baze to rade uz oznaku `cestitka.sustav`.
- `002_devet_dizajna.sql` proširuje popis dopuštenih tema na devet. **Bruno je mora pokrenuti u SQL Editoru prije nego uređivač počne spremati nove dizajne** (primjeri rade i bez nje).
- `003_duljina_poruke.sql` ograničava poruku na 320 znakova; pojedini dizajn traži manje (`najvisePoruka` u `teme.ts`, 180 do 320) i to mora provjeravati uređivač. I nju Bruno pokreće ručno.
- `004_melodija.sql` dodaje stupac `melodija` i ponovno stvara `javna_cestitka` (vraća i melodiju). Bruno je pokreće ručno; dok ne pokrene, čestitke kupaca rade bez glazbe.
- `005_placanje_i_brisanje.sql`: rok 30 dana u `potvrdi_uplatu_cestitke` (novi parametar `p_komada`), tablica `paketi`, `iskoristi_paket`, `preuzmi_cestitku` s paketom, `ocisti_istekle` i Storage pravila za brisanje fotografija bez čestitke. Na kraju ispiše `placanje_secret` za Cloudflare. Provjerena na lokalnom Postgresu 16; Bruno je pokreće ručno.
- `007_mail_kupcu.sql`: stupac `uplate.mail_poslan`, `mail_za_uplatu` (zauzme slanje i vrati podatke za mail) i `mail_nije_poslan`. Mail šalje `src/lib/mail.ts` (Resend, `RESEND_API_KEY`, s `cestitka@kuverta.hr`) nakon potvrde uplate, i iz webhooka i s povratka; baza pazi da ode samo jednom. Provjerena na lokalnom Postgresu 16; Bruno je pokreće ručno.
- `008_rok_tri_mjeseca.sql`: rok tri mjeseca u `potvrdi_uplatu_cestitke`, `iskoristi_paket` i `ocisti_istekle`, a već plaćenim čestitkama rok tri mjeseca od prve uplate. Smije se pokrenuti više puta. Provjerena na lokalnom Postgresu 16; Bruno je pokreće ručno.
- `009_posjete_i_nadzor.sql`: `statistika.posjete`, `zabiljezi_posjet`, stupci `cestitke.izvor` i `uplate.izvor` (okidač `uplata_izvor`), `nadzor.kljuc` i `nadzor_cestitka` za dp-nadzor. U `nadzor.kljuc` ide isti sažetak kao u bazi Kuverte (zasebna naredba, nije u repozitoriju). Bez nje stranica radi, samo se posjete ne broje. Provjerena na lokalnom Postgresu 16; Bruno je pokreće ručno.
- `010_nadzor_po_danu.sql`: `nadzor_cestitka` s parametrom `p_dan` (klik na dan u grafu dp-nadzora) i graf koji prati razdoblje. Provjerena na lokalnom Postgresu 16; Bruno je pokreće ručno.
- `011_lijevak_kupnje.sql`: lijevak kupnje za dp-nadzor. `statistika.koraci` i `zabiljezi_korak` (middleware broji svako otvaranje `/napravi` bez `?id`, po izvoru), stupac `cestitke.placanje_otvoreno` i `oznaci_placanje` (stranica plaćanja, samo prvo otvaranje, samo vlasnik), a `nadzor_cestitka` vraća `uredivac`, `spremljene` i `placanje` u razdoblju, po izvoru i po danu. Provjerena na lokalnom Postgresu 16; Bruno je pokreće ručno.
- `012_nova_godina.sql`: dopušta tri novogodišnje teme u `cestitke_tema_check`. Smije se pokrenuti više puta. Bruno je pokreće ručno.
- `006_zakljucavanje.sql`: okidač `cestitka_zakljucavanje` i Storage pravila bez zamjene ili brisanja fotografije otvorene čestitke. Provjerena na lokalnom Postgresu 16; Bruno je pokreće ručno.
- `001_cestitke.sql` je provjerena na lokalnom Postgresu 16 sa zamjenskim auth/storage shemama (plaćanje, krivi ključ, RLS između kupaca, prvo otvaranje, prijenos tajnim linkom, istek).

## Dizajn i provjera

- Mobitel je prioritet: provjeri 390 px i 1280 px, bez vodoravnog scrolla.
- Fontovi s vlastite domene (`@fontsource`, `ThemeFonts.astro`).
- Na pravom iPhoneu još ništa nije isprobano (otvaranje, zum, spremanje u galeriju). Reci Bruni što treba isprobati.

## Okruženja

- **Supabase:** projekt `bozicna-cestitka` (ref `ofnvwzpvyjztbllhuewy`, Frankfurt) u zasebnoj besplatnoj organizaciji na računu info@digitalnipartner.hr; Bruno je u njoj Developer. Claudeov Supabase konektor taj projekt ne vidi, pa Bruno migracije pokreće ručno u SQL Editoru. `001_cestitke.sql` pokrenuta 21. 11. 2026., anonimna prijava uključena.
- **Cloudflare:** Worker `bozicna-cestitka`, Workers Builds s repozitorija `brunodobric/bozicna-cestitka` (grana `main`), adresa **https://bozicna.kuverta.hr** (Custom Domain na Workeru, zona `kuverta.hr` je na istom Cloudflare računu kao Kuverta; Bruno je odabrao 22. 11. 2026., `cestitke.kuverta.hr` ostaje za kasnije druge vrste čestitki). Stara adresa https://bozicna-cestitka.bruno-dobric32.workers.dev preusmjerava na novu kad je upisan `SITE_URL` (`src/middleware.ts`), osim `/stripe/`. Varijable `SUPABASE_URL` i `SUPABASE_ANON_KEY` upisane; za plaćanje trebaju `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`, `PLACANJE_SECRET` i za probu `PLACANJE_TESTNO=da`. Node za build je u `.node-version` (Astro 7.4 traži najmanje 22.23.4).

## Stanje

Gotovo (21. 11. 2026.): koraci 1 do 4 plana (kostur, tri teme, javna čestitka, spremanje slike), objavljeno na workers.dev.
Gotovo (22. 11. 2026.): božićna početna, devet dizajna čestitki, čestitka kao jedna slika u kuverti, na ekranu i u galeriji.

Gotovo (22. 11. 2026.): glazba u čestitkama (devet melodija, javno dobro).
Gotovo (22. 11. 2026.): fotografija kupca kao druga kartica iza čestitke. Uređivač (korak 5) treba ponuditi upload jedne fotografije (smanjivanje na 1600 px JPEG kao u Kuverti); kad se čestitka briše, treba obrisati i fotografiju iz bucketa.

Gotovo (22. 11. 2026.): uređivač (korak 5): `/napravi`, spremanje s anonimnom prijavom, fotografija, pregled s kuvertom. Lokalno provjeren s lažnim Supabaseom; na pravom još nije isproban. **Treba migracije 002, 003 i 004** (insert šalje stupac `melodija`).

Gotovo (22. 11. 2026.): migracije 002, 003 i 004 pokrenute; uređivač spojen.
Gotovo (22. 11. 2026.): plaćanje preko Stripea (jedna, paket 5, paket 10), rok 30 dana, dnevno brisanje, tajni link za drugi uređaj. Lokalno provjereno s lažnim Supabaseom; Stripe nije isproban.

Gotovo (22. 11. 2026.): migracija 005 pokrenuta, Stripe ključevi i webhook upisani, plaćanje na našoj stranici spojeno.

Gotovo (22. 11. 2026.): migracija 006 pokrenuta, zaključavanje spojeno.

Gotovo (22. 11. 2026.): domena bozicna.kuverta.hr spojena (`SITE_URL` i webhook upisani), mail kupcu (migracija 007 i `RESEND_API_KEY` upisani), božićna ikonica.

**Otvoreno / čeka Brunu:** proba plaćanja testnom karticom, isključiti suvišne načine plaćanja u Stripeu (MB WAY, Swish...), proba maila kupcu (stiže li s cestitka@kuverta.hr), proba zvuka na iPhoneu (prekidač za tihi način gasi zvuk), odluke iz odjeljka 9 (ime, obavijest kupcu), fiskalizacija, proba na pravom iPhoneu i Androidu.
