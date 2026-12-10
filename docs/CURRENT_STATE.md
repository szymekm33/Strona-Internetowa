# Aktualny stan projektu — 2026-12-11

## Wersja zaakceptowana lokalnie

Kalendarz v12 z poprawkami zaakceptowanymi przez użytkownika. Na tym etapie nie przebudowujemy wyglądu bez uzgodnienia. Aktualna implementacja i ten dokument mają pierwszeństwo przed historycznymi prototypami v2/v12 w zakresie zmienionych elementów.

| Element | Aktualna wartość |
| --- | --- |
| Tło strony po zalogowaniu | jednolity róż #F6B4D3, bez gradientu i rozjaśnienia |
| Sidebar | #B51E58 |
| Kafelki ikon / hover | #CD326B / #BC255E |
| Aktywny kafelek | #A3174D, jasne obramowanie #FFD1E4 |
| Ikony | białe SVG, 29 px, lekko wypukłe kafelki 51 × 51 px, radius 17 px |
| Menu | 76 px zwinięte, 252 px rozwinięte; hover, klawiatura i menu mobilne |
| Etykiety menu | Segoe UI Variable / Segoe UI / Arial, 16 px, waga 400 |
| Logo Razem. | 25 px, waga 500, ten sam krój |
| Panel kalendarza | lawendowy gradient #EEDEFF / #E9D8FA / #E8D5F8 |
| Siatka i oś godzin | #F0E2FA / #E6D3F7 |

- Nagłówek: widoki miesiąc/tydzień/dzień i wybór źródła po lewej; data, Dzisiaj, Wolne razem oraz mały plus po prawej. Lupa nad siatką, przed przedziałami wolnego czasu; wyszukuje załadowane wydarzenia i prowadzi do ich edycji.
- Plus udostępnia dodawanie wydarzeń oraz planów uczelnianych. Dzień: dwie kolumny bez środkowej pionowej kreski i bez inicjałów S/O w nagłówkach. Tydzień również bez tych inicjałów. Awatar zalogowanego konta pozostaje.
- TypingCrumb: wyłącznie „razem. / Nazwa podstrony”, 18 px na desktopie, 14 px na wąskim ekranie. Pisanie 85 ms/znak, pełny tekst 1500 ms (dwa mignięcia kursora), kasowanie 55 ms/znak, przerwa 1800 ms. Alternatywny napis i rozjaśnienie tła zostały odrzucone. Ograniczony ruch wyłącza animację.
- Logowania i prezentowej strony z sercem nie przebudowujemy w ramach tych zmian.

## Architektura i stan funkcji

Next.js statyczny eksport, React/TypeScript/Tailwind, PHP/PDO i MariaDB lokalnie. Schemat backend/schema.sql definiuje sześć tabel: users, calendars, events, event_participants, calendar_settings, agh_choices. Dwa konta, wspólne dane, odrębni autorzy i uczestnicy. Rozszerzenia bazy dla pozostałych modułów pozostają planem, nie istniejącymi tabelami.

Kalendarz lokalnie obejmuje trzy widoki, CRUD, serie, filtry, plany uczelni, import ICS, wolne terminy i wyszukiwanie. Drag & drop, automatyczna synchronizacja między przeglądarkami, powiadomienia i prywatna subskrypcja AGH pozostają do wykonania lub weryfikacji. Pozostałe moduły są szkieletem; nie deklarujemy ich gotowości.

## Uruchomienie i kontrole

- Node.js, Docker Desktop, npm ci, npm run calendar:local; właściwy adres http://localhost:8088/.
- npm run dev: tylko podgląd deweloperski. Ochronę PHP testujemy na 8088.
- Kontrole: npm run test:calendar, npm run test:auth, npm run lint, npm run build.
- Przegląd układu laptopa: Chrome DevTools, Desktop, 1470 × 850 CSS px (orientacyjna symulacja MacBooka Air 13, nie test Safari). Wcześniejszy podgląd nie wykazał poziomego przepełnienia.
- Sekrety i dane lokalne nie trafiają do repozytorium: .calendar-local/, backend/config.php, pliki .env*, wolumen bazy, prywatne eksporty i zdjęcia.

## Następny etap

1. Zachować zaakceptowany stan w Git; po sprawdzeniu gałęzi opublikować go za zgodą właściciela.
2. Przygotować MyDevil: sprawdzić dostęp i wersje PHP/MySQL, zgodność schematu, prywatną konfigurację, ochronę dokumentów i API, HTTPS, kopie zapasowe i odtwarzanie. Pierwsze wdrożenie nie jest jeszcze wykonane.
3. Projektować wspomnienia (albumy, wpisy, zdjęcia), potem cele i marzenia, wyjazdy, powiadomienia/pocztę. Dashboard i docelowy ekran logowania później. Nowe tabele wprowadzać migracjami, bez usuwania danych produkcyjnych.

Nie stosować reset --hard, git clean ani force push. Przed zmianami czytać aktualny kod, AGENTS.md i odpowiednią specyfikację. Starsze prototypy pozostają referencją historyczną.
