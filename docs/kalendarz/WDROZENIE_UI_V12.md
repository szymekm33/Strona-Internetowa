# Zadanie dla Codexa: przenieś zatwierdzony kalendarz v12 do aplikacji

**Aktualizacja 2026-12-11:** wdrożenie React zostało wykonane. Użytkownik zaakceptował dalsze poprawki UI; [aktualny stan](../CURRENT_STATE.md) zastępuje nieaktualne parametry i instrukcje poniżej. Dokument zachowano jako historyczne przekazanie v12.

Przekazanie z 2026-12-10. Użytkownik chce obejrzeć i dopracować działający kalendarz zgodny z odzyskanym projektem. Zakres wdrożenia tego widoku jest uzgodniony; realizuj go kolejnymi małymi fragmentami, krótko wyjaśniając efekt po polsku.

## Stan i źródło prawdy

**Widok v12 jest wdrożony w React i gotowy do lokalnej oceny.** Otwórz [kalendarz](http://localhost:8088/kalendarz/) i zaloguj się na dotychczasowe konto.

Porównano widoki w Chrome na ekranach 1280×800 i 390×844 oraz sprawdzono kontrolki przy 320 px. Na telefonie nawigacja daty ma osobny wiersz, a tydzień przewija się we własnym kontenerze z przypiętą osią godzin i nagłówkami. Sprawdzono klawiaturę, dotyk, ograniczony ruch i menu boczne.

Przeszły lint, kompilacja oraz testy kalendarza i sesji. Na osobnej bazie sprawdzono zapis, edycję i usunięcie wspólnego wpisu, zakresy edycji serii, kolizję 08:00/08:30, filtr źródła, „Wolne razem”, formularze UR i UKEN oraz ponowny import syntetycznego pliku ICS z zachowaniem wyborów AGH. Sprawdzenie prywatnej subskrypcji AGH pozostaje po stronie właściciela.

Źródłem wyglądu i interakcji kalendarza jest [oryginalny prototyp v12](../../design/reference/razem-kalendarz-widok-dnia-v12.html), odzyskany z czatu projektowego: plik `razem-kalendarz-widok-dnia-v12.html`, wersja zapisu 18, aktualizacja 2026-11-23 14:41:56 UTC. To samodzielny HTML, który można otworzyć w przeglądarce bez serwera.

- Rozmiar oryginału: 252605 bajtów.
- SHA-256: `e1c85b7904e0e1675552d6734d6b1b5d363739c3e7abdd175520c744edd550a0`.
- Nie zmieniaj oryginału podczas implementacji. Czytaj całą kaskadę CSS: późniejsze reguły nadpisują wcześniejsze. Obrazki są osadzone w pliku.
- Dla kalendarza v12 zastępuje starszą referencję `razem-kalendarz-prototyp.html` i wcześniejsze sprzeczne opisy wyglądu. Ogólny prototyp v2 nadal opisuje pozostałe części strony. Reguły danych i sesji z planu wdrożenia pozostają obowiązujące.
- To prototyp z lokalnym stanem przeglądarki, a nie gotowa aplikacja z PHP. Przenieś wygląd do istniejących komponentów React. Nie osadzaj całej strony w iframe i nie zastępuj działającego API magazynem localStorage ani danymi demonstracyjnymi.

## Najpierw zabezpiecz właściwą wersję roboczą

Ostatnio sprawdzony właściwy projekt na komputerze **cichy** znajduje się pod `C:\Users\macia\WebstormProjects\Strona-Internetowa1`. Sprawdź bieżący stan, bo mógł się zmienić od przekazania:

- lokalny `main`: `76bbd00a564bd5e938f6d9ed1482a8bfabb27e49`, jeden commit przed `origin/main`;
- zdalny `main`: `bb1932207ada526092616cb8a54d7d5790ef2e72`;
- niezacommitowana zmiana: `app/components/Sidebar.tsx`.

Lokalny commit zawiera m.in. `AuthProvider.tsx`, `LoginHearts.tsx`, `auth.css`, `app/lib/session.ts`, `backend/site.php`, `backend/session.php`, `public/.htaccess` i testy sesji. Zdalny main nie zawierał tych plików mimo odwołań do nich. Nie cofaj projektu do starszego main, nie twórz zastępczego AuthProvider i nie nadpisuj Sidebaru. Nie pobieraj starego kodu aplikacji ze statycznego `out`.

Zacznij od `git status`, `git log` i przeglądu lokalnych różnic. Zachowaj istniejące zmiany użytkownika; twórz gałąź implementacji na podstawie aktualnego, kompletnego lokalnego kodu. Jeżeli pobierasz to przekazanie z oddzielnej gałęzi, przejmij tylko jego pliki referencji i dokumentacji albo zastosuj jego commit na właściwej bazie; rozwiąż ewentualne konflikty dokumentacji z zachowaniem obu aktualizacji. Nie używaj `reset --hard`, `git clean` ani wymuszonego push. Nie dołączaj przypadkowych lokalnych zmian do własnego commita.

W poprzedniej sesji na tym komputerze działały Next.js pod portem 3000 i PHP/MariaDB pod 8088. Najpierw sprawdź istniejące procesy. `npm run dev` służy pracy nad interfejsem, a `npm run calendar:local` uruchamia eksport i PHP według [instrukcji](URUCHOMIENIE.md). Nie zatrzymuj cudzych procesów i nie usuwaj wolumenów bazy. Starszy podgląd na innym komputerze i osobny serwer demonstracyjny nie są źródłem aktualnego kodu.

## Co dokładnie odtworzyć

| Obszar | Oczekiwany efekt |
| --- | --- |
| Dodawanie | W nagłówku tylko przycisk z ikoną **+**, bez widocznego napisu „Dodaj wydarzenie”. Rozwija dwie opcje: „Dodaj wydarzenie” i „Dodaj plan uczelniany”, z opisami z v12. Brak osobnego przycisku „Uczelnie” obok plusa. Zachowaj dostępny podpis przycisku. |
| Wybór kalendarza | Jedno rozwijane pole z ikoną kalendarza: Wszystkie, AGH, UR, UKEN, Plany ręczne, Ważne daty. Bez rzędu sześciu filtrów i bez dodatkowego widocznego napisu „Kalendarz:”. |
| Wybór widoku | **Miesiąc / Tydzień / Dzień pozostają trzema przyciskami** jak w v12. Rozwijane pole dotyczy źródła kalendarza, nie tych widoków. |
| Konto | Sam klikalny okrągły awatar S/O, bez imienia, strzałki i prostokątnego kafelka. Powiąż go z rzeczywistą sesją i istniejącymi akcjami konta; demonstracyjny wybór osoby nie może zmieniać tożsamości zalogowanego użytkownika. |
| Powierzchnie | Wierne wymiary, odstępy, kolory, gradienty, ramki i cienie z końcowych reguł v12. Spokojniejsze tło, fioletowy sidebar, kalendarz i panel wyglądające na wypukłe. Nie dodawaj nowej półki ani zagłębionej ramy według własnego pomysłu. |
| Dwie osoby | Szymek po lewej, Oliwusia po prawej. Domyślne osobiste kolory: fiolet i róż. Zachowaj zdefiniowane w v12 dekoracje misia/korony i serc, ich skalę, położenie oraz osadzone grafiki. |
| Siatka | Prawdziwa oś godzin, poprawne pozycje i wysokości wpisów oraz kolizje; czytelny nagłówek i skala przy przewijaniu. Rozszerzanie dnia tygodnia po najechaniu, z obsługą focus i dotyku. |
| Wolne razem | Wspólne pasmo przez obie kolumny, subtelne lawendowe paski i poświata zgodne z v12. Zajętość liczona z danych niezależnie od aktualnego filtra wyświetlania. |
| Uczelnie | Plus otwiera istniejący panel. Zachowaj czytelne sekcje AGH, przedmiot kontra pojedynczy termin, „Pokaż/Pomiń”, liczniki, pełne nazwy typów i informację o natychmiastowym zapisie. UR i UKEN nadal obsługują ręczne plany. |

Menu plusa musi działać myszą, dotykiem i klawiaturą, zamykać się po wyborze, kliknięciu poza nim i Escape oraz przywracać fokus. Nie kopiuj wyłącznie statycznego wyglądu bez podłączenia istniejących akcji.

## Gdzie przenosić zmiany

Najpierw przeczytaj aktualne pliki, nie zakładaj, że pozostały identyczne:

- `app/kalendarz/page.tsx`: nagłówek, wybór widoku i źródła, stan, wywołania dialogów oraz integracja z sesją.
- `app/kalendarz/CalendarViews.tsx`: renderowanie dnia, tygodnia i miesiąca, kolumny, wspólne wolne, dekoracje i hover.
- `app/kalendarz/CalendarTools.tsx`, `EventDialog.tsx`, `Dialog.tsx`: plany uczelni, formularze i obsługa okien. W razie potrzeby wydziel mały komponent menu plusa.
- `app/kalendarz/calendar.css`, `day.css`, `workspace.css`: zakresuj nowe style do kalendarza, unikaj konfliktów z logowaniem i innymi ekranami.
- `app/kalendarz/calendar.ts`: zachowaj działające obliczenia czasu, filtrowanie, kolizje i dostępność; nie przepisuj ich tylko dlatego, że demo HTML ma własne funkcje.
- `app/components/Sidebar.tsx`: zastany kod użytkownika pozostaw bez niepotrzebnych zmian. Nie dodawaj drugiego sidebaru z prototypu.
- Jeżeli wyodrębniasz grafiki z data URI do `public`, zachowaj ich oryginalną zawartość; nie zastępuj ich innymi ikonami lub emoji.

Nie zmieniaj teraz wyglądu logowania, kominka, prezentowej strony z sercem ani pozostałych modułów. To osobne zadania. Zachowaj Next.js ze statycznym eksportem, PHP i MariaDB; nowy wygląd nie wymaga wymiany architektury.

## Zachowaj istniejące funkcje i dane

Dwa oddzielne konta, wspólne dane, autor odrębny od uczestników, jeden zapis wydarzenia wspólnego. Dodawanie, edycja i usuwanie nadal korzystają z PHP i bazy. Powtarzalność obejmuje jeden termin, ten i następne oraz całą serię; nie zmieniaj sąsiednich terminów przypadkiem. Filtr źródła zmienia widoczność, nie blokowanie czasu.

W AGH zachowaj pobieranie po stronie serwera, brak duplikatów po odświeżeniu i trwałe wybory: wyjątek terminu ma pierwszeństwo przed przedmiotem, a przedmiot przed typem. Pominięte zajęcia nie blokują wolnego. Rzeczywiste adresy subskrypcji, hasła i inne sekrety nie trafiają do repozytorium ani materiałów testowych.

Nie dodawaj demonstracyjnych wpisów do rzeczywistej bazy użytkownika. Interakcje wymagające zapisu sprawdzaj na izolowanych danych syntetycznych zgodnie z obecnym sposobem testowania projektu.

## Kolejność i sprawdzenie efektu

1. Sprawdź kod, stan Git i uruchomienie. Otwórz oryginał v12 oraz aktualną aplikację przy tej samej szerokości i powiększeniu; przeczytaj też `AGENTS.md` i dotychczasowe dokumenty projektu.
2. Przenieś pasek akcji, menu plusa, select źródła i awatar. Podłącz istniejące akcje i sprawdź obsługę klawiatury.
3. Przenieś wygląd paneli i siatki, dekoracje oraz wspólne wolne. Sprawdź dzień, tydzień, miesiąc, przewijanie, hover i nakładanie wydarzeń.
4. Sprawdź dotychczasowy panel uczelni pod nowym wejściem. Nie przepisuj działającego importera w ramach zmiany wyglądu.
5. Uruchom odpowiednie istniejące kontrole: `npm run test:calendar`, `npm run lint`, `npm run build`; testy `npm run test:auth` wykonaj w kompletnym lokalnym checkoutcie z wymaganym środowiskiem według instrukcji. Odróżnij zastany błąd lub brak plików od regresji. Nie deklaruj testu, którego nie wykonano.
6. Porównaj zrzuty referencji i aplikacji w tych samych warunkach, co najmniej desktop 1280×800 i telefon 390×844. Sprawdź też wąskie 320 px: bez obciętych kontrolek i niedostępnego menu. Siatka tygodnia może przewijać się w swoim kontenerze. Uwzględnij ograniczenie ruchu. Jeśli brak narzędzia do porównania, opisz tę konkretną lukę.
7. Na syntetycznych danych sprawdź dodanie, edycję i usunięcie, wydarzenie wspólne, kolizję 08:00/08:30, zakres edycji serii, filtr źródła, niezależność „Wolne razem” od filtra i zachowanie wyborów po ponownym imporcie syntetycznego ICS. Sprawdź brak dostępu bez sesji na 8088.
8. Pokaż użytkownikowi działający kalendarz pod konkretnym lokalnym adresem do wspólnego dopracowania. Podaj zmienione pliki, rzeczywiście wykonane kontrole i pozostałe różnice. Zaktualizuj postęp dopiero po implementacji. Nie publikuj na hostingu i nie scalaj gałęzi w ramach tego przekazania.

## Kryterium gotowości do oceny użytkownika

Nowa wersja jest widoczna w działającej aplikacji React, odpowiada v12, ma sam plus i rozwijane źródło kalendarza, nadal zapisuje przez PHP i bazę, nie narusza sesji i lokalnych zmian użytkownika. Samo otwarcie oryginalnego HTML nie oznacza wdrożenia widoku.
