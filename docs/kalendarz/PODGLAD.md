# Lokalny podgląd kalendarza do oceny interfejsu

`node scripts/calendar-preview.cjs <katalog-out> <osobny-katalog-danych> [port]`

Otwórz wydrukowany adres `/podglad/`. Narzędzie serwuje **istniejący eksport Next.js**: nie buduje nowego frontendu i nie usuwa braków plików logowania w głównej aplikacji. Używaj kompletnego eksportu poprzedniej wersji kalendarza, która komunikuje się z `/api/calendar.php`.

To lokalna makieta API z przykładowymi danymi, bez połączenia z PHP, właściwą bazą lub uczelnią. Serwer wiąże tylko `127.0.0.1`. Nie publikuj go na hostingu i nie traktuj jako implementacji autoryzacji.

Można oceniać dzień/tydzień/miesiąc, dodawać, edytować i usuwać wpisy, sprawdzać „Wolne razem”, serie oraz wybory pokazywania przykładowych zajęć AGH. Zmiany zapisują się w osobnym pliku `preview-calendar.json` w podanym katalogu. Prawdziwy import zwraca jednoznaczny komunikat o ograniczeniu podglądu. Współdzielenie między kontami i backend nie są tu testowane.

Na laptopie uruchomiono eksport z `C:\Users\macia\WebstormProjects\Strona-Internetowa\out` (wersja lokalna `4eede23`, pliki z 2026-11-20). Serwer i dane podglądu są w osobnym katalogu `C:\Users\macia\WebstormProjects\razem-kalendarz-podglad`. Źródła i dane właściwego projektu pozostają nienaruszone.

Na potrzeby dalszych prac należy najpierw uzupełnić brakujące pliki autoryzacji w repozytorium i uruchomić najnowszy frontend z prawdziwym backendem. Ten podgląd służy wyłącznie zbieraniu uwag o aktualnie dostępnym interfejsie.
