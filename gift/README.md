# Zapowiedź na Mikołajki — wersja 3

Samodzielna strona prezentowa z przestrzennym sercem oraz wiadomością:

> see you soon here my darling ;)

## Wygląd i animacja

- Duże serce na jasnym śliwkowym tle. Cyfry mają stałą czerwień, a wplecione słowa są jasno różowe, pogrubione i czytelniejsze. Bez losowych białych znaków i silnego rozmycia.
- Rzędy są nieprzerwanym ciągiem cyfr z wplecionymi słowami **Oliwusia**, **Szymek**, **razem.**, **kochamCię** i **naszawspólnaprzestrzeń**. Przykład: `0147Oliwusia9302Szymek582razem.`.
- Pełny obrót 360° trwa 36 sekund. Przed nim i po nim serce pozostaje z przodu przez 8 sekund. Cykl trwa 52 sekundy, ze stałym środkiem i znakami frontem do widza, bez ściskania czcionki.
- Przed obrotem miękkie mignięcie z lewej (4,8 s), następnie na środku (6,3 s).
- Półprzezroczysta tylna warstwa kodu i nieco lżejszy środek podczas obrotu tworzą wrażenie pustej bryły.
- W tle **KC<3**, **Oliweńcia**, **słoneczko**, **skarb** i pozostałe czułe słowa płyną od lewej do prawej. Znikają za sylwetką serca.
- Rysowane sześciopromienne płatki śniegu i małe serduszka spadają z góry na dół z lekkim dryfem. Zastępują cyfrowe płatki i losowe literki.
- Wiadomość wpisuje się raz, litera po literze w oknie terminala w stylu macOS z trzema dekoracyjnymi kółkami. Kursor mruga po zakończeniu.
- Bez odbicia i bez przycisku pauzy. Systemowe ograniczenie ruchu pokazuje statyczne serce i pełną wiadomość. Ukrycie karty zatrzymuje obliczenia animacji.

## Podgląd w WebStormie

Otwórz `gift/index.html` i wybierz **Open in Browser**. Plik działa również bezpośrednio w przeglądarce. Nie wymaga npm, bazy ani uruchamiania pełnej aplikacji.

Alternatywnie w terminalu, z katalogu repozytorium:

```sh
python -m http.server 8000 --directory gift
```

Na Windows zamiast `python` można użyć `py`.

## Aktualizacja hostingu

Strona jest publikowana pod adresem `https://razem.usermd.net`. W menedżerze plików katalog to `domains/razem.usermd.net/public_html`.

Przed aktualizacją zachowaj poprzednią wersję. Wgraj **trzy pliki**: `index.html`, `styles.css`, `heart.js`, z zastąpieniem obecnych. Po wgraniu sprawdź nazwy: menedżer potrafi utworzyć `index-1.html` zamiast zastąpić istniejący plik. Strona główna musi nazywać się `index.html`.

Odnośniki do stylów i skryptu mają oznaczenie wersji `?v=3`, aby odświeżyć pamięć podręczną po aktualizacji. Po kolejnych zmianach zwiększ tę wersję w HTML.

Zapowiedź otwiera się bez logowania, nie korzysta z danych prywatnej aplikacji. Publikacja kalendarza i logowania pozostaje osobnym etapem. QR do prezentu powinien prowadzić do docelowego adresu HTTPS, po sprawdzeniu go na telefonie.
