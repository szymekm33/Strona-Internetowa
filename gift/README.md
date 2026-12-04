# Zapowiedź na Mikołajki

Samodzielna strona prezentowa z numerycznym sercem i napisem:

> see you soon here my darling ;)

Serce jest rysowane z cyfr na canvasie. Cyfry niezależnie się zmieniają, a całość delikatnie pulsuje i reaguje na dotyk lub mysz. Napis pojawia się jak podczas pisania na klawiaturze, z migającym kursorem. Ustawienie systemowe ograniczenia ruchu pokazuje nieruchome serce i pełną wiadomość. Przycisk w prawym dolnym rogu pozwala zatrzymać animację.

## Podgląd w WebStormie

Otwórz `gift/index.html` i wybierz **Open in Browser**. Plik działa również po otwarciu bezpośrednio w przeglądarce. Nie wymaga instalacji npm, bazy ani uruchamiania całej aplikacji.

Alternatywnie w terminalu, z katalogu repozytorium:

```sh
python -m http.server 8000 --directory gift
```

Na Windows, jeśli polecenie `python` nie jest dostępne, użyj `py`.

## Wgranie na hosting

Po aktywacji hostingu wgraj do katalogu publicznego strony **tylko trzy pliki**: `index.html`, `styles.css`, `heart.js`. Zachowaj ich nazwy i wspólny katalog. Ekran zapowiedzi jest przeznaczony do bezpośredniego otwarcia z QR, bez logowania. Nie wymaga danych aplikacji ani danych dostępowych do bazy.

Najpierw potwierdź docelowy adres HTTPS i sprawdź go na telefonie. Dopiero potem wygeneruj statyczny QR z tym rzeczywistym adresem do wydrukowania. QR nie jest zabezpieczeniem dostępu.

Publikacja pełnej prywatnej aplikacji i jej kalendarza jest osobnym etapem. Ta zapowiedź nie zawiera linków ani danych kalendarza.
