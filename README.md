# Restaurace U Modré budky – správa menu

Webová aplikace pro správu jídelního lístku restaurace. Návštěvník si prohlíží menu podle kategorií, administrátor po přihlášení jídla přidává, upravuje a maže.

## Použité technologie

- **back-end:** Node.js, Express.js, šablony EJS
- **databáze:** PostgreSQL (správa v pgAdminu), balíček `pg`
- **front-end:** HTML, CSS, JavaScript
- **session:** express-session, hesla ověřená přes bcrypt
- **chyby:** vlastní middleware pro výpis chyb (stránka `error.ejs`)

## Příprava databáze (pgAdmin)

Soubor `database.sql` s tabulkami a výchozími daty není součástí repozitáře (je v `.gitignore`), předává se zvlášť.

1. Vytvoř databázi `menuapp` (Databases → Create → Database).
2. Klikni na ni pravým tlačítkem → Query Tool.
3. Vlož celý obsah souboru `database.sql` a spusť ho (Play).
   Vytvoří se tabulky `categories`, `menu_items`, `admins` a naplní se daty.

## Spuštění

1. Nainstaluj balíčky: `npm install`
2. Zkopíruj `.env.example` jako `.env` a doplň svoje údaje k databázi (uživatel a heslo z pgAdminu)
3. Spusť server: `node --watch index.js` (nebo `npm run dev`)
4. Otevři http://localhost:3000

## Přihlášení do administrace

- e-mail: `admin@restaurace.cz`
- heslo: k dispozici v database.sql

## Stránky

| Adresa | Co dělá |
| --- | --- |
| `/` | úvodní text a přehled kategorií |
| `/category/:id` | menu – lišta s kategoriemi (vybraná je zvýrazněná) a pod ní jídla dané kategorie (název, popis, cena); odkaz Menu v hlavičce vede na `/category/1` |
| `/login` | přihlášení administrátora (s ikonou oka pro zobrazení hesla) |
| `/logout` | odhlášení |
| `/admin` | správa jídel po kategoriích – lišta s kategoriemi, `/admin?category=2` zobrazí jen polévky (jen po přihlášení) |
| `/admin/add` | přidání jídla (kategorie je předvybraná podle toho, odkud přicházíš) |
| `/admin/:id/edit` | úprava jídla |
| `/admin/:id/delete` | smazání jídla (POST, s potvrzovacím oknem) |

Neexistující stránka nebo chybné údaje zobrazí chybovou stránku:

- **400** – neplatné údaje (např. chybí název, kategorie nebo cena, cena je záporná nebo vyšší než 999 999,99 Kč)
- **404** – stránka, kategorie nebo jídlo neexistuje
- **500** – neočekávaná chyba (např. databáze); uživatel vidí obecnou hlášku, podrobnosti se vypíšou do terminálu

## Struktura

```
index.js            server, routy, připojení k databázi, middleware
database.sql        tabulky a výchozí data (nenahrává se na GitHub, předává se zvlášť)
views/              EJS šablony
  partials/         hlavička, patička a ikonky kategorií (category-icon.ejs)
public/css/         style.css (vzhled) a query.css (mobilní verze)
public/js/          login.js (zobrazení hesla), admin.js (potvrzení smazání)
.env                přístupy k databázi a SESSION_SECRET (nenahrává se na GitHub)
.env.example        vzor souboru .env
.gitignore          soubory, které se nenahrávají na GitHub
```
