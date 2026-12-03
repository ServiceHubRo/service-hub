# Lansarea — pașii tăi

Ghidul pentru T19, în ordinea în care se fac. Fiecare parte are la final „Verifici”: cum știi că a mers.
Nu lipești nicio cheie în chat — doar în locurile scrise aici.

| Parte | Ce | Când |
|---|---|---|
| 1 | Sentry: afli singur când se strică ceva | T19a |
| 2 | Proiectul de test: linkurile de test nu mai ating datele reale | T19a |
| 3 | Documentele legale | T19b |
| 4 | Copiile de siguranță, plățile reale, CAPTCHA, domeniul service-hub.ro, contul de admin | T19e (după T19c) |
| 5 | Ștergerea conturilor de test: numerele încep de la 1 | chiar înainte de lansare |

---

## Partea 1 — Sentry (erorile ajung la tine)

Sentry primește un raport de fiecare dată când aplicația sau o funcție de pe server dă o eroare neprevăzută: ce s-a întâmplat, pe ce ecran, pe ce telefon, în ce versiune. Primești un email la fiecare problemă nouă. Nu primește nume, emailuri, telefoane sau ce scriu oamenii — doar un cod al contului (de ex. `3f2a…`) și rolul (client / service / admin).

Gratuit până la 5.000 de erori pe lună (de ajuns pentru început).

1. Intră pe **sentry.io** → **Get started** și fă contul (cu Google sau email).
2. La crearea organizației, la **Data Storage Location** alege **European Union (Frankfurt)**. Nu se mai poate schimba după (datele stau în UE, ca Supabase).
3. Când îți cere primul proiect: platforma **Browser JavaScript** (fără framework), numele `service-hub`, **Create Project**. Sari peste instrucțiunile de instalare — codul e deja în aplicație.
4. Copiază **DSN**-ul: **Settings → Projects → service-hub → Client Keys (DSN)**. Arată ca `https://abc123@o456.ingest.de.sentry.io/789`. E o adresă publică (ca cheia anon de la Supabase), nu o parolă.
5. **Netlify** → site-ul `service-hubapp` → **Site configuration → Environment variables → Add a variable**:
   - Key: `VITE_SENTRY_DSN`, Value: DSN-ul, **Same value for all deploy contexts** → **Create variable**.
6. **GitHub** → repo-ul `service-hub` → **Settings → Secrets and variables → Actions → New repository secret**:
   - Name: `SENTRY_DSN`, Secret: același DSN → **Add secret**. (Pentru funcțiile de pe server — „Deploy Supabase” îl pune singur în Supabase — și pentru aplicația Android, unde erorile apar în Sentry cu mediul `android-test`.)
7. În Sentry, pentru confidențialitate: **Settings → Projects → service-hub → Security & Privacy**:
   - bifează **Prevent Storing of IP Addresses**;
   - lasă bifate **Data Scrubber** și **Use Default Scrubbers**.
8. Ca să intre în vigoare: pe un pull request deschis, în GitHub → **Actions → Deploy Supabase → Re-run all jobs**; în Netlify → **Deploys → Trigger deploy → Deploy site** (sau așteaptă următorul pull request).

**Verifici:** pe linkul de test deschide `/dev/componente` (de ex. `https://deploy-preview-25--service-hubapp.netlify.app/dev/componente`). La „Raportarea erorilor (Sentry)” scrie **Pornită**. Apasă **Trimite o eroare de test**: în Sentry → **Issues** apare „Service-Hub test error …” în câteva secunde. Apasă și **Strică ecranul (test)**: vezi mesajul „Ceva n-a mers pe această pagină” (nu o pagină albă), iar în Sentry apare a doua eroare. Pagina asta nu există pe site-ul publicat.

**Emailurile de la Sentry:** vin implicit la fiecare problemă nouă. Dacă vrei și un rezumat săptămânal: **User Settings → Notifications → Weekly Reports**.

---

## Partea 2 — Proiectul de test

**Acum:** linkurile de test din pull request-uri și site-ul publicat folosesc aceeași bază de date. **După:** pull request-urile merg pe un proiect Supabase separat, „de test”; proiectul de acum rămâne cel real și primește modificările doar când dai **Merge**. Așa, după lansare, nimic din ce testezi nu atinge clienții reali.

Durează cam 30–40 de minute. Fă pașii în ordine; până la pasul 4, totul merge ca înainte.

### 1. Proiectul nou în Supabase

1. supabase.com → **New project**. Name: `service-hub-test`. **Database password**: Generate, salvează-o în managerul de parole. **Region: Central EU (Frankfurt)**. **Create new project**.
2. Notează din **Project Settings → API Keys** (sau **API**): **Project URL** (`https://xyzxyz.supabase.co`; partea `xyzxyz` e **Project ref**) și cheia **anon / publishable**.

Planul gratuit permite 2 proiecte. Un proiect gratuit fără activitate 7 zile e pus pe pauză: dacă linkul de test nu mai merge după o pauză lungă, în Supabase apeși **Restore project** pe proiectul de test.

### 2. Emailurile proiectului de test (Resend)

Fără asta, proiectul de test nu trimite emailuri de confirmare decât către tine.

1. În proiectul **service-hub-test**: **Authentication → Emails → SMTP Settings** → **Enable Custom SMTP**, exact ca la proiectul real (pașii din T13): Sender email `notificari@service-hub.ro`, Sender name `Service-Hub`, Host `smtp.resend.com`, Port `465`, Username `resend`, Password: cheia Resend (poți folosi aceeași cheie sau una nouă din resend.com → API Keys). **Save**.

Adresele permise pentru linkurile din email le pune „Deploy Supabase” singur (toate linkurile de test Netlify).

### 3. Cheile funcțiilor de pe server (proiectul de test)

În **service-hub-test** → **Edge Functions → Secrets** (sau **Project Settings → Edge Functions**) → **Add new secret**, câte unul:

| Nume | Valoare |
|---|---|
| `RESEND_API_KEY` | cheia Resend (aceeași ca la SMTP) |
| `ADMIN_EMAIL` | adresa ta de administrare (aceeași ca la proiectul real) |
| `STRIPE_SECRET_KEY` | cheia Stripe **de test** (`sk_test_…`) — aceeași ca la proiectul real acum |
| `STRIPE_PRICE_ID` | același `price_…` de test ca la proiectul real |
| `STRIPE_SEAT_PRICE_ID` | același `price_…` de test pentru colegi |
| `STRIPE_WEBHOOK_SECRET` | de la webhook-ul nou, mai jos |

Webhook-ul Stripe pentru proiectul de test: Stripe → **Developers → Webhooks** (în **Test mode**) → **Add endpoint** → URL `https://xyzxyz.supabase.co/functions/v1/stripe-webhook` (cu ref-ul proiectului de test) → aceleași evenimente ca la cel existent (`checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, `invoice.payment_failed`, `charge.refunded`, `charge.dispute.created`) → **Add endpoint** → **Signing secret → Reveal** → îl pui ca `STRIPE_WEBHOOK_SECRET` în proiectul de test.

SMS-ul (`SMSO_API_KEY`) îl poți lăsa deoparte pe proiectul de test: aplicația merge și fără, doar că nu trimite SMS-uri (verificarea telefonului o faci din admin). Dacă vrei să testezi și SMS-urile, pune aceeași cheie ca la proiectul real.

### 4. GitHub: unde merg pull request-urile

GitHub → repo-ul → **Settings → Secrets and variables → Actions → New repository secret**:

- `SUPABASE_TEST_PROJECT_REF` — ref-ul proiectului de test (`xyzxyz`)
- `SUPABASE_TEST_DB_PASSWORD` — parola bazei de date a proiectului de test

Secretele de acum (`SUPABASE_PROJECT_REF`, `SUPABASE_DB_PASSWORD`) rămân cum sunt: sunt ale proiectului real.

### 5. Netlify: linkurile de test citesc proiectul de test

Netlify → `service-hubapp` → **Site configuration → Environment variables**:

1. Deschide `VITE_SUPABASE_URL` → **Options → Edit** → **Different value for each deploy context**:
   - **Production**: adresa proiectului real (cea de acum);
   - **Deploy Previews**: `https://xyzxyz.supabase.co` (proiectul de test);
   - **Branch deploys**: tot proiectul de test;
   - **Local development**: lasă cum e.
   **Save variable**.
2. La fel pentru `VITE_SUPABASE_ANON_KEY`: Production = cheia anon a proiectului real, Deploy Previews și Branch deploys = cheia anon a proiectului de test.

### 6. Prima publicare pe proiectul de test

Pe orice pull request deschis: GitHub → **Actions → Deploy Supabase → Re-run all jobs** (sau spune-i lui Claude să împingă un commit). Prima dată durează mai mult: pune toate tabelele în proiectul de test. În rezumatul rulării scrie **„Deploy Supabase → proiectul de test”**.

Apoi, în Netlify → **Deploys**, pe ultimul Deploy Preview → **Retry deploy** (ca linkul să citească noile variabile).

### 7. Contul de admin pe proiectul de test

Proiectul de test pornește gol. Pe linkul de test fă-ți un cont nou (de client), confirmă emailul, apoi în **service-hub-test → SQL Editor** rulează:

```sql
select public.promote_to_admin('adresa-ta@exemplu.ro');
```

**Verifici:** pe linkul de test nu apare bara roșie „Baza de date nu e la zi”. Un cont nou făcut pe linkul de test apare în **service-hub-test → Authentication → Users**, nu în proiectul real. Site-ul publicat (`service-hubapp.netlify.app`) arată în continuare datele reale.

**Ce se schimbă la testare:** conturile de pe linkurile de test sunt separate de cele reale; îți faci conturi de test (client, service) o dată, pe proiectul de test, și le folosești la toate pull request-urile.

---

## Partea 3 — Documentele legale

Termenii, Confidențialitatea și Cookies sunt rescrise după cum funcționează aplicația acum și au și versiunea în engleză (se vede după limba aleasă). Sunt o **ciornă bună**, nu un aviz juridic: forma finală o dai cu avocatul.

### 1. Datele firmei

În documente, datele firmei apar acum ca **[de completat: …]**, cu un chenar portocaliu, ca să nu scape nimic. Trimite-i lui Claude, în chat (nu sunt secrete):

- denumirea firmei (de exemplu „Service Hub SRL”);
- adresa sediului social;
- numărul de la Registrul Comerțului (J…);
- CUI-ul.

Claude le pune în `docs/legal/company.json` (un singur loc) și apar singure în toate cele șase documente. Emailul (`contact@service-hub.ro`) și telefonul sunt deja cele de pe pagina „în curând”.

### 2. Ce să verifici cu avocatul

Dă-i avocatului cele șase fișiere (`docs/legal/*.md` și `docs/legal/en/*.md`) sau linkurile de pe site: `/legal/termeni`, `/legal/confidentialitate`, `/legal/cookies` (butonul „English” sus arată traducerea). Întrebări de pus:

1. **Raportul de 29 lei:** bifa „Vreau raportul imediat după plată și înțeleg că pierd dreptul de retragere de 14 zile” e suficientă? Ce facem dacă cineva cere banii înapoi?
2. **Promisiunile pentru service-uri:** anunț cu 30 de zile înainte de o schimbare de preț sau de închiderea unui cont; răspuns la reclamații în 15 zile lucrătoare; răspundere limitată la abonamentul din ultimele 12 luni. Le poți ține?
3. **Transferurile în afara UE** (Netlify, Resend, Cloudflare, Stripe — SUA): avocatul confirmă că formularea e bună și că ai acceptat contractele de prelucrare (DPA) ale fiecărui furnizor. Le găsești în contul fiecăruia (de obicei **Settings → Legal** sau **Privacy**); Supabase, Stripe, Resend, Netlify și Sentry le au gata de semnat online.
4. **Păstrarea datelor:** conturile nefolosite nu se șterg singure. Vrei o regulă (de exemplu, ștergere după 3 ani fără activitate)?
5. **Litigii:** platforma europeană SOL (ODR) s-a închis în iulie 2025, așa că documentele trimit la ANPC și la SAL. Avocatul confirmă.
6. **TVA:** la început firma nu e plătitoare de TVA: prețurile apar fără nicio mențiune de TVA și nu se adaugă nimic. Termenii (§4.5) spun că, dacă firma devine plătitoare, TVA-ul se adaugă cu anunț cu 30 de zile înainte; avocatul poate verifica formularea.

### 3. În Sentry

Confidențialitatea spune că rapoartele de erori se păstrează „cel mult 90 de zile”. În Sentry, la **Settings → Subscription** (sau pagina planului) vezi cât păstrează planul tău erorile („data retention”). Dacă scrie mai mult de 90 de zile, spune-i lui Claude, ca să schimbe textul.

**Verifici:** pe linkul de test deschide `/legal/termeni`: vezi datele firmei (fără chenare portocalii), apoi apasă **English** și vezi „Terms and Conditions”.

**După forma finală:** spune-i lui Claude ce a schimbat avocatul. Claude actualizează fișierele și versiunea termenilor (`TERMS_VERSION`), ca să știi ce versiune a acceptat fiecare cont.

---

## Partea 4 — Lansarea: copiile de siguranță, plățile reale, CAPTCHA, domeniul, adminul

Fă pașii în ordinea de mai jos, într-o zi liniștită (durează cam 2 ore, plus așteptarea domeniului). Fiecare pas are „Verifici”.

**Înainte de toate: Partea 2 trebuie să fie gata** (proiectul de test). Pașii de aici schimbă doar proiectul **real** și site-ul publicat; fără proiectul de test, linkurile de test ar folosi și ele cheile reale Stripe și CAPTCHA-ul.

Unde apare „proiectul real” mai jos: în Supabase, proiectul de acum (nu `service-hub-test`). Adresa lui e `https://ABC.supabase.co`, unde `ABC` e **ref-ul** (îl vezi în **Project Settings → General → Project ID**).

### 4.1 Copiile de siguranță (decizia ta, costă bani)

Pe planul gratuit Supabase **nu face copii de siguranță**: dacă se șterge ceva din greșeală, nu se mai poate recupera. Planul **Pro** (25 $/lună) face o copie în fiecare zi și le păstrează 7 zile. Recomandarea mea: Pro din ziua lansării.

1. Supabase → sus, stânga, numele organizației → **Billing** (sau **Organization settings → Billing**) → **Change subscription plan** → **Pro** → cardul firmei → **Confirm**.
2. **Atenție la proiectul de test:** planul se plătește pe organizație, iar fiecare proiect în plus dintr-o organizație Pro costă aproximativ 10 $/lună. Ca proiectul de test să rămână gratuit, mută-l într-o organizație separată, gratuită: sus, stânga → **New organization** (Free) → apoi în **service-hub-test → Project Settings → General → Transfer project** → organizația nouă. Linkurile și cheile nu se schimbă.

**Verifici:** în proiectul real → **Database → Backups** apare prima copie a doua zi.

**Ce acoperă copiile și cum se refac (A8):**
- Copia zilnică are **baza de date** (conturi, programări, devize, mesaje, setări). **Nu are fișierele** din Storage (logo-uri, poze, rapoarte PDF, bonuri, atașamente): baza păstrează doar numele lor. Un fișier șters din Storage nu revine dintr-o copie. Codul funcțiilor de pe server e în GitHub („Deploy Supabase” îl publică din nou); cheile lor (Stripe, Resend, SMSO) stau doar în Supabase, deci păstrează-le și în managerul de parole.
- Refacerea: proiectul real → **Database → Backups** → copia dorită → **Restore**. Toată baza revine la momentul copiei: tot ce s-a făcut după (programări, conturi noi, plăți înregistrate) se pierde, iar site-ul nu merge câteva minute. Se face doar pentru o greșeală gravă, nu pentru o singură înregistrare.
- Nu încerca o refacere pe proiectul real „de probă”. Proiectul de test, ținut pe planul gratuit (pasul 2 de mai sus), nu are copii, deci nici acolo nu se poate exersa; o refacere se încearcă prima dată doar când chiar e nevoie, cu pașii de aici.

### 4.2 Plățile reale (Stripe)

Până acum Stripe a mers în **modul de test** (carduri de probă). Acum proiectul real primește cheile reale; proiectul de test rămâne pe cheile de test.

**a) Contul Stripe activat.** Stripe → **Activate payments** (sau bannerul „Activate your account”): datele firmei, reprezentantul, contul bancar (IBAN-ul în lei al firmei). Stripe verifică datele (de obicei câteva minute, uneori 1–2 zile).

**b) Produsele, în modul real.** Oprește comutatorul **Test mode** (sus, dreapta). Apoi **Product catalog → Add product**:

| Produs | Preț | Ce copiezi |
|---|---|---|
| `Abonament Service-Hub` | **149** RON, **Recurring**, **Monthly** | ID-ul prețului (`price_…`) → `STRIPE_PRICE_ID` |
| `Cont angajat` | **19** RON, **Recurring**, **Monthly** | ID-ul prețului (`price_…`) → `STRIPE_SEAT_PRICE_ID` |

Prețul de lansare (99 lei), plata pe 3 / 6 / 12 luni cu reducere și prețul fixat al fiecărui service se calculează singure din aceste două produse, după Setări platformă. Raportul de istoric (29 lei) nu are nevoie de produs.

**c) Portalul clientului, în modul real** (setarea din modul de test nu se copiază): **Settings → Billing → Customer portal** → **Activate link** → bifează: actualizarea cardului, istoricul facturilor, **anularea abonamentului la sfârșitul perioadei** → **Save**.

**d) Chitanțele și datele publice:** **Settings → Business → Public details**: numele `Service-Hub`, emailul de suport `contact@service-hub.ro`, descrierea de pe extras `SERVICE-HUB`. **Settings → Customer emails**: bifează **Successful payments**.

**e) Webhook-ul real:** **Developers → Webhooks → Add endpoint**:
- URL: `https://ABC.supabase.co/functions/v1/stripe-webhook` (ref-ul proiectului real);
- evenimentele: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, `invoice.payment_failed`, `charge.refunded`, `charge.dispute.created` → **Add endpoint**;
- **Signing secret → Reveal** → îl copiezi pentru pasul următor.

**f) Cheile în Supabase.** Proiectul real → **Edge Functions → Secrets**. Înlocuiești valorile (butonul de editare de lângă fiecare):

| Nume | Valoare nouă |
|---|---|
| `STRIPE_SECRET_KEY` | **Developers → API keys → Secret key** (modul real, începe cu `sk_live_`) |
| `STRIPE_PRICE_ID` | prețul de 149 lei de la pasul b |
| `STRIPE_SEAT_PRICE_ID` | prețul de 19 lei de la pasul b |
| `STRIPE_WEBHOOK_SECRET` | secretul de la pasul e (`whsec_…`) |

**Verifici (fără să plătești nimic):** pe site-ul publicat fă-ți un service de probă (alt email decât al tău de admin) → **Cont → Setări → Facturare**: datele firmei tale → **Cont → Abonament → Activează abonamentul** → pe pagina Stripe nu se plătește nimic azi (ești în perioada gratuită), doar se salvează cardul → cardul tău real → întors în aplicație vezi „Mulțumim. Cardul este salvat, prima plată se face la sfârșitul perioadei gratuite.” În Stripe (modul real) → **Customers** apare clientul, cu abonamentul „Trialing”. Apoi: Stripe → abonamentul → **Cancel subscription → Immediately**. Service-ul de probă dispare la Partea 5.

### 4.3 CAPTCHA (oprește conturile făcute automat)

Cloudflare Turnstile: o căsuță „Nu sunt robot” care de obicei se bifează singură. Apare la înregistrare, logare și parola uitată, doar pe site-ul publicat. Gratuit.

1. **dash.cloudflare.com** → fă-ți cont (gratuit) → **Turnstile** (în meniul din stânga; uneori sub **Application security**) → **Add widget**:
   - Widget name: `Service-Hub`;
   - Hostnames: `service-hub.ro` și `service-hubapp.netlify.app`;
   - Widget mode: **Managed** → **Create**.
   Copiezi **Site Key** (publică) și **Secret Key** (secretă).
2. **Netlify** → `service-hubapp` → **Site configuration → Environment variables → Add a variable**: Key `VITE_TURNSTILE_SITE_KEY`, **Different value for each deploy context** → doar la **Production** pui Site Key; restul le lași goale → **Create variable**. Apoi **Deploys → Trigger deploy → Deploy site** și aștepți să fie gata (2–3 minute).
3. Abia apoi: **Supabase**, proiectul real → **Authentication → Attack Protection** (în unele versiuni **Bot and Abuse Protection**) → **Enable CAPTCHA protection** → provider **Turnstile** → **Captcha secret**: Secret Key → **Save**.

Ordinea contează: dacă pornești întâi pasul 3, logarea pe site-ul publicat refuză pe toată lumea până se termină pasul 2.

**Verifici:** pe site-ul publicat, la **Intră în cont**, apare căsuța Cloudflare deasupra butonului și logarea merge. Pe un link de test căsuța nu apare (acolo e proiectul de test, fără CAPTCHA).

### 4.3b Harta (MapTiler)

Harta din Caută și de pe pagina service-ului folosește acum serverul gratuit OpenStreetMap, care nu acceptă traficul unei aplicații publice și poate bloca harta oricând. MapTiler e gratuit până la 100.000 de afișări de hartă pe lună (apoi de la ~25 $/lună).

1. **cloud.maptiler.com** → fă-ți cont (gratuit, fără card).
2. **API keys** (în meniul din stânga) → la cheia care există deja (sau **New key**): **Allowed HTTP origins** → adaugi pe rând `service-hub.ro`, `www.service-hub.ro` și `service-hubapp.netlify.app` → **Save**. Așa cheia merge doar pe site-ul tău. Copiezi cheia (șirul lung de litere și cifre).
3. **Netlify** → `service-hubapp` → **Site configuration → Environment variables → Add a variable**, de două ori, ambele cu **Different value for each deploy context** → doar la **Production** pui valoarea, restul le lași goale (linkurile de test rămân pe OpenStreetMap):

| Key | Valoare la Production |
|---|---|
| `VITE_MAP_TILE_URL` | `https://api.maptiler.com/maps/streets-v2-dark/256/{z}/{x}/{y}.png?key=CHEIA` (înlocuiești `CHEIA` cu cheia de la pasul 2; restul exact așa) |
| `VITE_MAP_ATTRIBUTION` | `<a href="https://www.maptiler.com/copyright/">&copy; MapTiler</a> <a href="https://www.openstreetmap.org/copyright">&copy; OpenStreetMap</a>` |

4. **Deploys → Trigger deploy → Deploy site** și aștepți să fie gata (2–3 minute).

Cheia e publică prin natura ei (se vede în browser, ca la CAPTCHA); originile de la pasul 2 o apără.

**Verifici:** pe site-ul publicat → **Caută → Hartă**: harta apare, iar jos, în dreapta, scrie „© MapTiler © OpenStreetMap”. În MapTiler → **Analytics** apar primele afișări a doua zi. Aplicația Android de test rămâne deocamdată pe OpenStreetMap; o mutăm pe MapTiler la publicarea în magazine (T20c).

### 4.4 Domeniul service-hub.ro

Acum `service-hub.ro` arată pagina „în curând”. După pasul ăsta arată aplicația. Emailurile (`contact@service-hub.ro` și cele trimise de aplicație prin Resend) **nu se ating**.

**a) În Netlify:** `service-hubapp` → **Domain management → Add a domain** → `service-hub.ro` → **Verify** → **Add domain**. Netlify adaugă singur și `www.service-hub.ro`. Pe rândul `service-hub.ro` → **Options → Set as primary domain**.

**b) În DNS**, la firma unde ai domeniul (unde ai făcut pagina „în curând” și unde ai pus înregistrările Resend). Recomandarea mea: **păstrezi DNS-ul acolo** și schimbi doar două rânduri, ca emailurile să meargă neîntrerupt:

| Tip | Nume | Valoare | Ce faci |
|---|---|---|---|
| `A` | `@` (sau gol, sau `service-hub.ro`) | `75.2.60.5` | înlocuiești valoarea de acum |
| `AAAA` | `@` | — | **ștergi** rândul, dacă există (altfel o parte din vizitatori văd în continuare pagina veche) |
| `CNAME` | `www` | `service-hubapp.netlify.app` | înlocuiești (sau adaugi) |

**Nu atinge** rândurile `MX`, `TXT` (SPF, DMARC), `resend._domainkey`, `send` și nimic altceva — de ele depind emailurile. Fă o captură de ecran cu toate rândurile înainte să schimbi ceva.

**c) HTTPS:** după ce DNS-ul s-a propagat (de la câteva minute la câteva ore), Netlify → **Domain management → HTTPS → Verify DNS configuration**, apoi **Provision certificate** dacă nu a pornit singur. Certificatul e gratuit și se reînnoiește singur.

**Verifici:** `https://service-hub.ro` deschide aplicația, cu lacăt în browser; `https://www.service-hub.ro` și `https://service-hubapp.netlify.app` te duc singure pe `https://service-hub.ro`; un email de test către `contact@service-hub.ro` ajunge.

### 4.5 Adresele din Supabase și din emailuri

1. Proiectul real → **Authentication → URL Configuration**:
   - **Site URL**: `https://service-hub.ro`;
   - **Redirect URLs → Add URL**: `https://service-hub.ro/**` → **Save**. Lasă și `https://service-hubapp.netlify.app/**` câteva săptămâni (pentru emailurile trimise deja).
2. Proiectul real → **Edge Functions → Secrets → Add new secret**: `APP_URL` = `https://service-hub.ro`. De aici iau linkurile emailurile, SMS-urile și rapoartele.

**Verifici:** pe `https://service-hub.ro` → **Ai uitat parola?** cu adresa ta → linkul din email începe cu `https://service-hub.ro` și te lasă să pui parola nouă.

### 4.5b Intrarea cu Google (din T48)

Butonul „Continuă cu Google” apare singur pe Intră și pe Cont nou după ce pornești Google în proiectul Supabase. Dacă îl pornești doar în proiectul real, apare doar pe site-ul real.

**A. În Google Cloud (gratuit)**
1. Intră pe **console.cloud.google.com** cu contul firmei → sus, lângă logo, **Select a project → New project** → nume `Service-Hub` → **Create**. Alege proiectul nou.
2. Meniul din stânga → **Google Auth Platform** (sau caută „OAuth consent screen”) → **Get started**:
   - **App name**: `Service-Hub`; **User support email**: adresa ta → **Next**;
   - **Audience**: **External** → **Next**;
   - **Contact information**: adresa ta → **Next** → bifezi acordul → **Create**.
3. **Branding** → **App domain**:
   - **Application home page**: `https://service-hub.ro`;
   - **Privacy policy link**: `https://service-hub.ro/legal/confidentialitate`;
   - **Terms of service link**: `https://service-hub.ro/legal/termeni`;
   - **Authorized domains → Add domain**: `service-hub.ro`, apoi încă unul: adresa proiectului real din Supabase fără `https://` (de forma `abcdefgh.supabase.co`, o găsești în Supabase → **Project Settings → Data API → Project URL**) → **Save**.
4. **Data Access → Add or remove scopes** → bifezi `openid`, `.../auth/userinfo.email` și `.../auth/userinfo.profile` → **Update** → **Save**. Doar acestea trei: Google nu cere verificare pentru ele.
5. În Supabase, proiectul real → **Authentication → Sign In / Providers → Google**: copiezi **Callback URL (for OAuth)** (se termină în `/auth/v1/callback`). Lași pagina deschisă.
6. Înapoi în Google → **Clients → Create client**:
   - **Application type**: **Web application**; **Name**: `Service-Hub web`;
   - **Authorized JavaScript origins → Add URI**: `https://service-hub.ro`;
   - **Authorized redirect URIs → Add URI**: adresa copiată la pasul 5 → **Create**.
   Google îți arată **Client ID** și **Client secret**. Le copiezi doar în Supabase, la pasul 8, nu în chat.
7. **Audience → Publish app → Confirm**. Până la acest pas, doar adresele trecute la „Test users” pot intra cu Google.

**B. În Supabase (proiectul real)**
8. Pe pagina de la pasul 5 (**Google**): **Enable Sign in with Google** pornit, lipești **Client ID** și **Client Secret** → **Save**.
9. Adresele de întoarcere sunt deja cele de la 4.5 (`https://service-hub.ro/**`). Nu e nimic de adăugat.

**Verifici:** pe `https://service-hub.ro/intra` apare „Continuă cu Google”. Cu un cont Google pe care nu l-ai folosit pe Service-Hub ajungi la „Finalizează contul”: alegi client sau service, completezi și ești în aplicație. Cu adresa unui cont existent intri direct în contul acela.

**De știut:** pe pagina Google scrie „continuă către abcdefgh.supabase.co”, nu „service-hub.ro”. Ca să scrie numele site-ului, Supabase are „Custom domain” (cost lunar, Project Settings → Add-ons). Se poate porni și mai târziu; atunci îți scriu ce se schimbă.

### 4.5c Intrarea cu Apple (din T49)

Butonul „Continuă cu Apple” apare sub cel de Google după ce pornești Apple în proiectul Supabase. Ai nevoie de contul **Apple Developer** al firmei (99 $ pe an; același cont e nevoie pentru aplicația de iPhone).

**A. În Apple Developer (developer.apple.com → Account)**
1. **Certificates, Identifiers & Profiles → Identifiers → +** → **App IDs** → **App** → **Continue**:
   - **Description**: `Service-Hub`; **Bundle ID** (Explicit): `ro.servicehub.app`;
   - în listă bifezi **Sign In with Apple** → **Continue** → **Register**.
2. Din nou **Identifiers → +** → **Services IDs** → **Continue**:
   - **Description**: `Service-Hub web`; **Identifier**: `ro.servicehub.web` → **Continue** → **Register**.
   - Deschizi `ro.servicehub.web` din listă → bifezi **Sign In with Apple** → **Configure**:
     - **Primary App ID**: `ro.servicehub.app`;
     - **Domains and Subdomains**: `service-hub.ro`, apoi adresa proiectului real din Supabase fără `https://` (de forma `abcdefgh.supabase.co`);
     - **Return URLs**: adresa **Callback URL (for OAuth)** din Supabase → **Authentication → Sign In / Providers → Apple** (se termină în `/auth/v1/callback`);
     - **Next → Done → Continue → Save**.
3. **Keys → +**: **Key Name** `Service-Hub Sign in`, bifezi **Sign In with Apple** → **Configure** → **Primary App ID** `ro.servicehub.app` → **Save → Continue → Register** → **Download**. Primești un fișier `.p8`; îl păstrezi într-un loc sigur (se descarcă o singură dată). Notezi **Key ID** (pe aceeași pagină) și **Team ID** (sus în dreapta, lângă numele firmei).

**B. În Supabase (proiectul real) → Authentication → Sign In / Providers → Apple**
4. Pornești **Enable Sign in with Apple**.
5. **Client IDs**: `ro.servicehub.web` (și `ro.servicehub.app`, despărțite prin virgulă, pentru aplicația de iPhone de mai târziu).
6. **Secret Key (for OAuth)**: pe aceeași pagină, Supabase are linkul spre unealta lui care face cheia din fișierul `.p8`, **Team ID**, **Key ID** și **Client ID** (`ro.servicehub.web`). Lipești rezultatul aici → **Save**. Nu lipești nimic în chat.

**C. Emailurile către adresele ascunse de Apple**
7. Cine intră cu Apple poate alege să-și ascundă emailul: primim o adresă `...@privaterelay.appleid.com`, care trimite mai departe la el. Ca emailurile noastre să treacă: Apple Developer → **Certificates, Identifiers & Profiles → Services → Sign in with Apple for Email Communication → Configure → +** → adaugi domeniul de trimitere `service-hub.ro` (același ca în Resend) → **Next → Register**. Apple verifică singur SPF-ul pus deja pentru Resend.

**De ținut minte:** cheia de la pasul 6 expiră după **6 luni**. Atunci faci din nou pasul 6 cu același fișier `.p8` și o lipești în Supabase; altfel butonul Apple nu mai merge. Pune-ți un memento în calendar.

**Verifici:** pe `https://service-hub.ro/intra` apar două pastile, Google și Apple. Cu un Apple ID nefolosit pe Service-Hub ajungi la „Finalizează contul”.

### 4.6 Contul de admin real

Conturile de admin rămân după ștergerea conturilor de test (Partea 5). Dacă vrei alt cont de admin decât cel folosit la teste:

1. Pe `https://service-hub.ro` → **Creează cont** → **Sunt client**, cu adresa pe care o vrei ca admin (de exemplu `admin@service-hub.ro`) → confirmi emailul.
2. Proiectul real → **SQL Editor** → `select public.promote_to_admin('adresa@exemplu.ro');` → **Run**.
3. Proiectul real → **Edge Functions → Secrets**: `ADMIN_EMAIL` = aceeași adresă (acolo vin recenziile raportate și răspunsurile la emailuri).

Un admin vechi pe care nu-l mai vrei: spune-mi adresa și îți dau comanda.

**Verifici:** te loghezi cu contul nou și vezi **Panou principal, Service-uri, Clienți, Rezervări, Moderare** (pe telefon, jos, primul scrie doar „Panou”).

### 4.6b Codul din telefon pentru admin (din T25)

Contul de admin cere, după parolă, un cod de 6 cifre dintr-o aplicație de autentificare de pe telefon (Google Authenticator, Microsoft Authenticator sau 1Password). Prima dată când intri după T25, aplicația îți arată un cod QR: îl scanezi cu aplicația de pe telefon și scrii codul afișat. De atunci, la fiecare intrare ca admin scrii codul din aplicație. Fără cod, baza de date nu lasă contul de admin să vadă sau să schimbe nimic, chiar dacă parola e corectă.

**Verifici o dată:** Supabase → proiectul (real și de test) → **Authentication → Multi-Factor** (sau **Sign In / Providers → Multi-Factor Authentication**): **TOTP (App Authenticator)** este **Enabled**. Este pornit implicit; dacă nu e, îl pornești și apeși **Save**.

**Ai pierdut telefonul sau ai schimbat aplicația:** Supabase → proiectul → **SQL Editor** → rulezi (cu adresa ta):

```sql
delete from auth.mfa_factors
where user_id = (select id from auth.users where email = 'adresa-ta@exemplu.ro');
```

La următoarea intrare ca admin, aplicația îți cere să o configurezi din nou (cod QR nou). Nu da comanda nimănui: cine o poate rula are deja acces la tot proiectul.

### 4.6b2 Agenții de suport (din A2)

Un agent de suport lucrează în aplicație la `/suport`: Panou, Solicitări, Căutare de conturi, Cont. Nu are acces la funcțiile de admin, la conversații, la programările altora, la firme sau la plăți.

**Numești un agent:** persoana își face un cont nou de client, doar pentru suport (email confirmat, fără mașini sau programări). Tu: **Platformă → Echipa de suport** → „ID cont sau email” (de ex. `C-00042`) → „Motiv” → **Numește agentul**. Contul primește un ID `E-…`. La prima intrare, agentul își configurează codul de 6 cifre; până atunci nu vede nimic.

**Retragi rolul:** în aceeași pagină, pe cardul agentului → **Retrage rolul** → motiv → **Retrage rolul**. Agentul este scos imediat din aplicație, pe toate dispozitivele; contul redevine cont de client. Tot ce a făcut rămâne în Jurnalul de audit.

**Agentul și-a pierdut telefonul:** aceeași comandă ca la 4.6b, cu adresa agentului; la următoarea intrare își configurează codul din nou.

### 4.6c Securitatea conturilor tale și a setărilor (după T36)

Partea din cod e făcută (headerele de securitate, regulile din baza de date, limitele). Ce rămâne ține de conturile tale, pe care eu nu le pot atinge. În ordinea importanței:

1. **Codul din telefon (2FA) pe toate conturile platformei.** Cine îți ia parola de la unul dintre ele poate face orice. Pornește-l pe fiecare:
   - **GitHub**: poza ta (dreapta sus) → **Settings → Password and authentication → Two-factor authentication → Enable**.
   - **Supabase**: poza ta → **Account preferences → Multi-factor authentication → Add factor**.
   - **Netlify**: **User settings → Security → Two-factor authentication → Enable**.
   - **Stripe**: **Settings (rotița) → Personal details → Two-step authentication → Add**.
   - **Resend**, **Cloudflare**, **Sentry**, firma de la care ai domeniul și **emailul tău** (Gmail: myaccount.google.com → **Security → 2-Step Verification**). Emailul e cel mai important: prin el se resetează parolele de la toate celelalte.
2. **GitHub: nimeni nu scrie direct în `main`.** Repository → **Settings → Branches → Add branch ruleset** (sau **Add rule**). Name `main`, **Enforcement status: Active**, **Target branches → Add target → Include default branch**. Bifează **Restrict deletions**, **Require a pull request before merging** (Required approvals: 0) și **Require status checks to pass**. La al doilea: **Add checks** → `Typecheck, lint, tests, build` și `Browser tests (390 / 820 / 1440 px)` → **Create**. Tu dai în continuare Merge ca acum, dar doar când testele sunt verzi.
3. **Supabase, proiectul real → Authentication**:
   - **Sign In / Providers → Email**: **Secure email change** pornit (cere confirmare pe ambele adrese); **Secure password change** pornit (cine are doar o sesiune furată nu poate schimba parola fără un cod pe email); **Minimum password length** `8`; **Password requirements** „Letters and digits” → **Save**.
   - **Attack Protection**: CAPTCHA (pasul 4.3). Dacă apare **Prevent use of leaked passwords** (pe planul Pro), pornește-l: refuză parolele apărute în scurgeri de date cunoscute.
   - **Sessions** (A6): lasă **Time-box user sessions** și **Inactivity timeout** oprite, dacă nu vrei ca și clienții și service-urile să fie deconectați. Pentru echipă (admini și agenți), sesiunea de o oră e deja impusă de baza de date. Dacă vrei totuși o limită de inactivitate pentru toți, alege cel puțin 24 h (o valoare mică, de exemplu 30 de minute, i-ar deconecta pe toți clienții care închid aplicația). **Refresh token rotation** pornit.
4. **Proiectul de test** (Partea 2) și **copiile de siguranță** (4.1), dacă nu le-ai făcut încă.

Nimic de aici nu cere cod nou și nu se vede în aplicație, în afară de cerințele pentru parolă (le arată Supabase la înregistrare).

### 4.6d Aprobarea ta înainte ca baza reală să se schimbe (după auditul din 30 oct 2026)

După fiecare Merge, acțiunea „Deploy Supabase” aplică modificările în baza de date reală. De acum așteaptă întâi aprobarea ta. Un singur pas, o singură dată:

1. GitHub → repo-ul → **Settings → Environments → New environment** → numele `production` → **Configure environment**.
2. Bifează **Required reviewers**, scrie `ServiceHubRo` și alege contul → **Save protection rules**. Lasă **Prevent self-review** nebifat (tu dai Merge și tot tu aprobi).

**Cum aprobi:** după Merge, primești email de la GitHub („Deployment review required”). Sau: repo-ul → **Actions → Deploy Supabase** → rularea galbenă → **Review deployments** → bifezi `production` → **Approve and deploy**. Fă-o după ce te-ai uitat pe linkul de test și, la o modificare mare, după o copie de siguranță (4.1).

**Verifici:** la următorul Merge, „Deploy Supabase” rămâne galben, cu „Waiting”, până apeși **Approve and deploy**. Linkurile de test (pull request-urile) nu așteaptă: ele merg doar pe proiectul de test.

### 4.7 După mutare

- **Partea 5** (ștergerea conturilor de test), chiar înainte să anunți lansarea.
- Lista „Ce verifici tu” din `docs/LAUNCH_CHECK.md`, cap-coadă, cu un service și un client reali.
- **Google Search Console** (search.google.com/search-console), ca Google să găsească site-ul repede:
  1. **Add property** → **Domain** → `service-hub.ro` → Google îți dă un rând `TXT`. Îl adaugi la firma de domeniu, lângă celelalte (nu schimbă nimic altceva), apoi apeși **Verify**.
  2. **Sitemaps** (în stânga) → scrii `sitemap.xml` → **Submit**.
  3. **URL inspection** (sus) → `https://service-hub.ro/` → **Request indexing**.
  4. După câteva zile, la **Pages** vezi ce pagini sunt în Google. Linkurile de test nu apar niciodată acolo, pentru că le spun motoarelor de căutare să nu le citească.
- Bine de știut: notificările și „Ține-mă minte” țin de adresa site-ului. Cine le-a pornit pe `service-hubapp.netlify.app` le pornește din nou pe `service-hub.ro` (după Partea 5 oricum toată lumea își face cont nou).

---

## Partea 5 — Ștergerea conturilor de test

Chiar înainte de lansare: se șterg toate conturile de client și de service din **proiectul real**, cu tot ce au făcut (mașini, programări, devize, mesaje, recenzii, abonamente, rapoarte), iar numerele încep din nou: primul client va fi **C-00001**, primul service **S-00001**, prima programare **P-000001**.

**Rămân:** conturile de admin (cu numărul lor), setările platformei (prețuri, reduceri, perioada gratuită), lista celor 151 de servicii, articolele din Centrul de ajutor și procedurile interne. Se șterg și firmele (flotele) și solicitările de suport de test. Se șterg și amprentele de cont (perioada gratuită folosită, suspendările), ca nimeni să nu fie blocat din cauza unui cont de test.

Nu se poate anula. Scriptul refuză să ruleze dacă găsește peste 300 de conturi de client și service, ca să nu poată șterge din greșeală o platformă deja folosită.

### 1. Pozele și rapoartele

În **Supabase** → proiectul real → **Storage**. Pentru fiecare dintre cele șase foldere — `logos`, `reports`, `shop-photos`, `intake-photos`, `fleet-files` și `support-files` — apasă cele trei puncte de lângă nume → **Empty bucket** → confirmă. (Fișierele nu se pot șterge din SQL; de aceea începi cu ele.)

Dacă ai pus o **păstrare legală** pe o solicitare de test, elibereaz-o întâi (admin → **Suport** → solicitarea → **Păstrare legală**): scriptul refuză cât timp există una activă.

### 2. Conturile

În **Supabase** → proiectul real → **SQL Editor** → **New query**. Copiază tot fișierul [`docs/sql/reset_before_launch.sql`](sql/reset_before_launch.sql) (pe GitHub: butonul **Copy raw file**), lipește-l și apasă **Run**. Supabase te întreabă dacă ești sigur („destructive operation”): confirmă.

**Verifici:** rezultatul arată `shops 0`, `bookings 0`, iar `accounts` este egal cu `admins`. În **Authentication → Users** rămân doar conturile de admin. Fă un cont nou de client pe site: în admin → **Clienți** apare cu numărul **C-00001**.

**Stripe (opțional):** clienții și abonamentele de probă din modul de test rămân acolo, dar nu contează: la lansare treci pe cheile reale, care pornesc goale.
