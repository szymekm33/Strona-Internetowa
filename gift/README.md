# Zapowiedź na Mikołajki — wersja 6

Samodzielna strona prezentowa z przestrzennym sercem oraz dwiema naprzemiennymi wiadomościami:

> see you soon here my darling ;)
>
> love u my little princess Olivia hihi

## Wygląd i animacja

- Wygląd i miękka czerwono-różowa paleta bazują na zaakceptowanej wersji 2.
- Rzędy są nieprzerwanym ciągiem cyfr i słów. Maksymalnie **pięć całych słów naraz** jest wyróżnionych różem; algorytm rozpoznaje istniejące całe słowa w ciągu i zmienia wyłącznie ich kolor. Mają identyczną czcionkę, grubość, przezroczystość i ruch jak otaczające znaki; nie są osobną warstwą ani niezależnie przesuwanym napisem. Przykładowe słowa: Oliwusia, Szymek, razem., kochamCię, naszawspólnaprzestrzeń, KC<3, Oliweńcia, słoneczko, skarb.
- Środek serca pozostaje w miejscu; pełny obrót trwa 36 sekund, a znaki są zawsze frontem do widza. Przed obrotem i po nim serce zatrzymuje się z przodu na 8 sekund. Miękkie mignięcie z lewej, a następnie na środku pozostaje przed obrotem.
- W tle są **wyłącznie sześciopromienne płatki śniegu i serduszka**, spadające w dół z lekkim dryfem. Czułe słowa zostały przeniesione do serca. Cząstki są maskowane za całym obrysem serca i aktualnie widocznymi wierszami napisu, również w przerwach między znakami.
- Płatki i serduszka uciekają przed kursorem. Kliknięcie myszą lub dotknięcie ekranu rozpycha pobliskie elementy na boki i tworzy krótki rozprysk drobnych płatków oraz serduszek. Elementy łagodnie wracają do opadania; liczba cząstek jest ograniczona przy wielu kliknięciach.
- Wiadomości wpisują się naprzemiennie, litera po literze. Po 3 sekundach zatrzymania tekst stopniowo się kasuje, a po krótkiej przerwie wpisuje się kolejna wiadomość. Kursor miga podczas zatrzymania. Subtelne, półprzezroczyste czarne tło rośnie wraz z napisem. Bez okna terminala i jego kółek.
- Miękka eliptyczna poświata pod czubkiem serca delikatnie pulsuje i daje wrażenie lewitowania. Bez odbijania znaków i bez przycisku pauzy. Systemowe ograniczenie ruchu wyłącza animacje i rozpryski. Ukrycie karty zatrzymuje obliczenia animacji.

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

Odnośniki do stylów i skryptu mają oznaczenie wersji `?v=6`, aby odświeżyć pamięć podręczną po aktualizacji. Po kolejnych zmianach zwiększ tę wersję w HTML.

Zapowiedź otwiera się bez logowania, nie korzysta z danych prywatnej aplikacji. Publikacja kalendarza i logowania pozostaje osobnym etapem. QR do prezentu powinien prowadzić do docelowego adresu HTTPS, po sprawdzeniu go na telefonie.
