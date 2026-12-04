# Zapowiedź na Mikołajki — wersja 2

Samodzielna strona prezentowa z przestrzennym sercem oraz napisem:

> see you soon here my darling ;)

## Wygląd i animacja

- Duże serce z cyfr i wplecionych słów, z żywymi czerwieniami i różami na jaśniejszym śliwkowym tle.
- Poziome rzędy są nieprzerwanym ciągiem cyfr z wplecionymi słowami **Oliwusia**, **Szymek**, **razem.**, **kochamCię** i **naszawspólnaprzestrzeń**. Przykład: `0147Oliwusia9302Szymek582razem.`. Nie ma odstępów między liczbami a słowami.
- Pełny obrót o 360° wokół pionowej osi: 5 sekund z przodu, 16 sekund obrotu, 3 sekundy po powrocie. Cykl powtarza się bez przeskoku. Środek serca pozostaje w miejscu; obracają się pozycje znaków w przestrzeni, a same znaki są zawsze ustawione frontem do widza, bez obracania, ściskania ani odbijania czcionki.
- Śnieg z drobnych cyfrowych płatków (jedna cyfra, trzy cyfry, jedna cyfra) spadający z góry na dół z lekkim dryfem, swobodnie unoszące się literki w tle, delikatne pulsowanie i różowa poświata. Bez odbicia i bez przycisku pauzy.
- Kadr uwzględnia górne łuki, pełen obrót i maksymalne pulsowanie.
- Wiadomość wpisuje się raz, litera po literze. Kursor mruga po zakończeniu.
- Systemowe ograniczenie ruchu pokazuje statyczne serce i pełną wiadomość. Ukrycie karty zatrzymuje obliczenia animacji.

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

Odnośniki do stylów i skryptu mają oznaczenie wersji `?v=2`, aby odświeżyć pamięć podręczną po aktualizacji. Po kolejnych zmianach zwiększ tę wersję w HTML.

Zapowiedź otwiera się bez logowania, nie korzysta z danych prywatnej aplikacji. Publikacja kalendarza i logowania pozostaje osobnym etapem. QR do prezentu powinien prowadzić do docelowego adresu HTTPS, po sprawdzeniu go na telefonie.
