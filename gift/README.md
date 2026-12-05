# Zapowiedź na Mikołajki — wersja 7

Samodzielna strona prezentowa z przestrzennym sercem oraz dwiema naprzemiennymi wiadomościami:

> see you soon here my darling ;)
>
> love u my little princess Olivia hihi

## Wygląd i animacja

- Wejście z wersji 1: przez pierwsze 1,55 s rozproszone cyfry i słowa materializują się w serce, bez obracania kształtów liter. Po złożeniu zachowane są parametry serca wersji 6. Przy ograniczonym ruchu serce jest od razu złożone.

- Wygląd i miękka czerwono-różowa paleta bazują na zaakceptowanej wersji 2.
- Rzędy są nieprzerwanym ciągiem cyfr i słów. Maksymalnie **pięć całych słów naraz** jest wyróżnionych różem; algorytm rozpoznaje istniejące całe słowa w ciągu i zmienia wyłącznie ich kolor. Mają identyczną czcionkę, grubość, przezroczystość i ruch jak otaczające znaki; nie są osobną warstwą ani niezależnie przesuwanym napisem. Przykładowe słowa: Oliwusia, Szymek, razem., kochamCię, naszawspólnaprzestrzeń, KC<3, Oliweńcia, słoneczko, skarb.
- Środek serca pozostaje w miejscu; pełny obrót trwa 36 sekund, a znaki są zawsze frontem do widza. Przed obrotem i po nim serce zatrzymuje się z przodu na 8 sekund. Miękkie mignięcie z lewej, a następnie na środku pozostaje przed obrotem.
- W tle są **wyłącznie sześciopromienne płatki śniegu i serduszka**, spadające w dół z lekkim dryfem. Czułe słowa zostały przeniesione do serca. Cząstki są maskowane za całym obrysem serca i aktualnie widocznymi wierszami napisu, również w przerwach między znakami.
- Płatki i serduszka uciekają przed kursorem. Kliknięcie myszą lub dotknięcie ekranu rozpycha pobliskie elementy na boki i tworzy krótki rozprysk drobnych płatków oraz serduszek. Elementy łagodnie wracają do opadania; liczba cząstek jest ograniczona przy wielu kliknięciach.
- Wiadomości wpisują się naprzemiennie, litera po literze. Po 3 sekundach zatrzymania tekst stopniowo się kasuje, a po krótkiej przerwie wpisuje się kolejna wiadomość. Kursor miga podczas zatrzymania. Subtelne, półprzezroczyste czarne tło rośnie wraz z napisem. Bez okna terminala i jego kółek. Ostatnie widoczne słowo i kursor są nierozdzielną grupą. Na telefonie (do 600 px szerokości) końcowe „hihi” drugiej wiadomości przechodzi do następnego wiersza razem z kursorem; wąskie telefony mają odpowiednio mniejszą czcionkę. Układ rezerwuje miejsce, więc serce nie przesuwa się podczas zmiany napisu.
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

Na hostingu opublikowano i sprawdzono wersję 6; publikacja wersji 7 pozostaje do potwierdzenia. Aby zachować starsze pliki, animacja i style działają tam jako `heart-v6.js` oraz `styles-v6.css`, a aktywny `index.html` odwołuje się do tych nazw z `?v=6`. W repozytorium pozostają standardowe nazwy `heart.js` i `styles.css` do podglądu lokalnego.

Przy kolejnej aktualizacji zachowaj poprzednią wersję i najpierw wgraj skrypt oraz style pod nowymi, jednoznacznymi nazwami. Dopiero po ich wgraniu zaktualizuj odnośniki w aktywnym `index.html` przez edytor, bez przenoszenia lub usuwania pliku głównego. Menedżer potrafi utworzyć `index-1.html` przy konflikcie, dlatego samo wysłanie plików nie oznacza aktualizacji strony głównej. Zwiększ oznaczenie wersji i sprawdź animację pod docelowym HTTPS.

Zapowiedź otwiera się bez logowania, nie korzysta z danych prywatnej aplikacji. Publikacja kalendarza i logowania pozostaje osobnym etapem. QR do prezentu powinien prowadzić do docelowego adresu HTTPS, po sprawdzeniu go na telefonie.
