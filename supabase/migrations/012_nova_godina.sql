-- Nova godina (9. 12. 2026.): tri novogodišnja dizajna uz devet božićnih.
-- Prigoda čestitke slijedi iz dizajna (src/lib/prigode.ts), pa nema novog stupca.
-- Ključevi moraju odgovarati popisu u src/lib/teme.ts. Postojeće čestitke se ne mijenjaju.
-- Smije se pokrenuti više puta.
alter table public.cestitke drop constraint if exists cestitke_tema_check;
alter table public.cestitke
  add constraint cestitke_tema_check
  check (tema in (
    'klasicna', 'zimska', 'moderna', 'imela', 'andeo', 'djed', 'sob', 'drvce', 'vijenac',
    'vatromet', 'sampanjac', 'ponoc'
  ));
