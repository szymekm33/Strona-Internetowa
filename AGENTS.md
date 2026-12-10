# Instrukcje pracy nad projektem

## Źródła i kolejność

Przed zmianami przeczytaj [aktualny stan](docs/CURRENT_STATE.md), README.md, docs/SPEC.md, docs/DECISIONS.md, docs/TASKS.md oraz odpowiedni moduł. Aktualne decyzje i kod mają pierwszeństwo przed historycznymi referencjami UI. Dla kalendarza przeczytaj docs/kalendarz/KALENDARZ_WDROZENIE.md, URUCHOMIENIE.md i WDROZENIE_UI_V12.md; dla wyglądu także docs/UI_UX.md oraz odpowiednie pliki design/reference/. Nie cofaj zatwierdzonej stylistyki do starej palety.

## Architektura i bezpieczeństwo

Prywatna strona dla dwóch osób, oddzielne konta bez rejestracji, wszystkie dane wspólne. Autor i uczestnicy wydarzenia są odrębni; wspólne wydarzenie zapisujemy raz. Zachowuj wybory importu AGH. Next.js 16.4.6, React, TypeScript, Tailwind, statyczny eksport, PHP/PDO i lokalna MariaDB. Ochrona sesji dotyczy całej strony, HTML, danych React i API. Wdrożenie MyDevil pozostaje do przygotowania.

Sekrety bazy, adresy prywatnych subskrypcji, tokeny i dane osobiste pozostają poza repozytorium. Testy na syntetycznych danych. Nie usuwaj wolumenów bazy. Nie używaj git clean, reset --hard ani force push. Przed zmianą sprawdź git status i istniejące lokalne zmiany. Nie nadpisuj pracy użytkownika bez uzgodnienia.

## Sposób pracy

Rozmowy tematyczne służą projektowaniu, decyzje utrwalaj w repozytorium. Użytkownik uczy się React/TypeScript/Next.js, zna podstawy Javy, Pythona i SQL. Pracuj po polsku, małymi fragmentami, krótko wyjaśniaj cel i zmiany. Gdy użytkownik chce sam pisać, zacznij od wskazówki. Infrastrukturę można wykonać samodzielnie w uzgodnionym zakresie. Nie implementuj całego zakresu naraz.

## Weryfikacja

npm ci, Docker Desktop, npm run calendar:local, http://localhost:8088/. Port 3000 służy wyłącznie podglądowi deweloperskiemu. Uruchamiaj odpowiednie testy, lint i build. Przy UI porównuj rzeczywisty widok na desktopie i telefonie, uwzględnij klawiaturę, dotyk i ograniczony ruch. Nie deklaruj testów, których nie wykonano. Raportuj ograniczenia i następny krok. Nie publikuj na hostingu ani nie scalaj/pushuj bez uzgodnienia.
