# Wykuj

Aplikacja do nauki materiału z wykładów i ćwiczeń. Każdy wykład i każda
czytanka to osobny moduł, a każdy moduł ma te same tryby nauki:

| Tryb | Na czym polega |
| --- | --- |
| Ścieżka | Lekcje jak w Duolingo: 3 serca, błędne pytania wracają na koniec lekcji, gwiazdki za trafność, kolejna lekcja odblokowuje się po poprzedniej. Na końcu test końcowy. |
| Fiszki | Pudełka Leitnera (0–5). „Umiem” przesuwa kartę dalej i rzadziej ją pokazuje, „Nie pamiętam” wraca ją na początek. Można odwrócić kierunek: opis → pojęcie. |
| Quiz na czas | Jak Kahoot: 4 kolorowe kafelki, 20 s na pytanie, więcej punktów za szybkość i serię. |
| Pary | Pojęcie do znaczenia, 3 rundy na czas, błąd to +3 s. |
| Sortownia | Przesuwanie kart w lewo albo w prawo: dzieci czy młodzież, zielony czy czerwony ołówek, kontrola wewnętrzna czy zewnętrzna. |
| Egzamin próbny | 20 pytań zamkniętych bez podpowiedzi, próg jak na prawdziwym teście (więcej niż 50%), omówienie błędów po oddaniu. |
| Do poprawki | Pytania, na których ostatnio się pomyliłeś, aż odpowiesz dobrze. |
| Notatki | Cały wykład z oznaczeniem źródła, tabela, scenka pamięciowa do 10 zasad i słowniczek z wyszukiwarką. |

Po każdej odpowiedzi, także dobrej, widać „Dlaczego?”: czemu poprawna odpowiedź
jest poprawna, a przy błędzie także, czym jest to, co wybrałeś. Wyjaśnienia są
w lekcjach, quizie na czas, omówieniu egzaminu, parach i sortowni. Przed nową
lekcją jest krótka ściąga („Najpierw krótko”), a pytania idą od rozpoznawania
do przypominania z pamięci. Ekran wykładu ma plan nauki w 4 krokach:
przeczytaj, przejdź ścieżkę, utrwal fiszkami, sprawdź się.

Pytania częściej losują to, czego nie umiesz. Za naukę są XP, seria dni,
dzienny cel, rangi (od Świeżaka do Profesora) i odznaki.

Każda pozycja ma źródło: slajd lub skrypt, powiedziane ustnie, definicja do
zapamiętania słowo w słowo albo ★ dopowiedzenie spoza materiałów prowadzącego.
Dopowiedzenia można wyłączyć w profilu, a egzamin próbny zawsze je pomija.

## Przedmioty

| Przedmiot | Moduły |
| --- | --- |
| Metody pracy twórczej z dziećmi i młodzieżą (MPT) | Wykład 1: Specyfika · Wykład 2: Integracja grupy · Wykład 3: Zasady pracy twórczej |
| Antropologia filozoficzna (AF) | Wykład 1: Czym jest antropologia filozoficzna · Wykład 2: Fakt ludzki widziany od zewnątrz |
| Logika (LOG) | Wykład 1: Semiotyka: język i znak + przewodnik „Jak zdać logikę” |
| Procesy poznawcze: percepcja i uwaga (PP) | Wykład 1: Wprowadzenie do percepcji i uwagi |

Każdy przedmiot ma własny kolor i ikonę. Ekran startowy ma dwie zakładki:
„Wykłady” (przedmiot → wykłady, z filtrem przedmiotów) i „Ćwiczenia”
(prowadzący z grupami → półka, np. „Lektury i czytanki – po ludzku” → czytanki).
„Dalej” prowadzi do ostatnio otwartego modułu.

## Ćwiczenia: lektury i czytanki

| Prowadzący | Półka | Moduły |
| --- | --- | --- |
| Dr Wioletta Ozga (grupy 1, 2, 3, 8, 10) | Lektury i czytanki – po ludzku | Czytanka 1: Jak widzimy (Kalat „Wzrok” + Francuz „Imagia”) · Czytanka 2: Kontury, szlaki i głębia (Francuz „Imagia” + Kalat s. 162–163 + podręcznik akademicki s. 45–47) · Czytanka 3: Kolory i kora wzrokowa (Kalat, s. 150–155 i 164–168) |
| mgr Natalia Wójcicka (Podstawy psychologii i historii myśli psychologicznej) | Zajęcia i lektury | Zajęcia 1: Jak bada się psychologię · Zajęcia 2: Uczenie się i warunkowanie (+ Hock, rozdz. 3) · Zajęcia 3: Procesy poznawcze i inteligencja (+ Hock, rozdz. 4) · Zajęcia 4: Spostrzeganie i świadomość (na razie sama lektura: Hock, rozdz. 2) · Zajęcia 5: Emocje i motywacja (na razie sama lektura: Hock, rozdz. 6) · Kolokwia: Kolokwium 1 – wszystkie tezy (powtórka działów 1–4 i 6, Hock rozdz. 5 i 7 od zera) |
| Lektorat: język angielski (English for Psychology) | Kolokwia | Kolokwium 1: słownictwo, szkoły psychologii, Freud, układ nerwowy, mózg, word formation, TED „Brain control”, continuous infinitive |
| Bartłomiej Dec (Procesy poznawcze: percepcja i uwaga, ćwiczenia) | Kolokwia | Kolokwium 1: Gestalt, głębia, oko, siatkówka, barwy, szlaki, kora V1, multisensoryka, węch i smak |
| Logika – ćwiczenia (konspekt A. Lekka-Kowalik) | Kolokwia | Kolokwium: zakres z ogłoszenia – logika i semiotyka, znak, język i funkcje, kategorie składniowe (określ kategorię wyrażenia), rodzaje zdań, nazw i funktorów, treść i operacje na treści, zakresy, supozycje, kwadrat logiczny i wnioskowanie bezpośrednie |

Czytanka to zwykły moduł z `kind: "reading"` i kilkoma dodatkami:

* **Streszczenie** zamiast notatek: tematami, po ludzku, z numerami stron, które
  otwierają zdjęcie oryginału.
* **Oryginał** (`pages`, zdjęcia w `assets/<pageDir>/`): strony do przewijania
  i powiększania. To cudze książki, więc zdjęcia **nie trafiają do repozytorium**
  (`.gitignore`). `python3 tools/bundle.py --with-pages` wkleja je jako data URI
  (`Wykuj.IMG`) do prywatnej wersji w `dist-private/`, z której publikuje się artefakt.
  Zwykły `dist/` jest bez zdjęć i chowa tryb „Oryginał”.
* **Na zajęcia** (`talk`): pytania do omówienia na ćwiczeniach z wzorcową
  odpowiedzią, słowami-kluczami i uwagami; odpowiadasz na głos albo na brudno
  i oceniasz się sam. To, czego nie umiesz, wraca w następnej rundzie.
* **Widżety** w streszczeniu i we wprowadzeniu do lekcji: `<div data-widget="hamowanie">`
  to interaktywny symulator hamowania obocznego (`js/reading.js`).
* Egzamin nazywa się „kartkówką próbną”, a ramki ★ to dopowiedzenia spoza czytanki.

Wykład też może mieć pole `talk`. Wtedy tryb nazywa się „Pytania opisowe” i służy
do ćwiczenia opisowej części testu (np. Antropologia, wykład 2): piszesz odpowiedź
na brudno, odsłaniasz wzorzec ze słowami-kluczami i oceniasz się sam.

Przedmiot może mieć przewodnik po zaliczeniu (`Wykuj.registerCourse`, np.
`modules/lg-kurs.js`): zasady egzaminu, listę pytań teoretycznych z szkieletami
odpowiedzi ustnych i kartki próbne, które rozwiązuje się na brudno, odsłania
rozwiązanie i ocenia samemu. Przy zadaniach, w których krążąca odpowiedź była
błędna, jest osobna uwaga.

Moduły z Antropologii i Logiki są pisane „po ludzku”: każde pojęcie ma wyjaśnienie bez
żargonu i obok dokładne sformułowanie z materiałów, a notatki zaczynają się od
„Minimum na zaliczenie” i mają słowniczek z filozoficznego na zwykły polski.

## Dla wzrokowców

Każda fiszka ma na froncie piktogram tematu (ten sam symbol co lekcja na ścieżce).
Kluczowe mechanizmy są narysowane jako schematy w `js/figs.js`: pojawiają się
w notatkach pod blokiem „po ludzku” i na odwrocie fiszek powiązanych pojęć.
Schematy są w SVG, kolorowane motywem przedmiotu i czytelne w jasnym i ciemnym trybie.
Nowy schemat to funkcja rysująca plus wpis w `W.addFigs(idModułu, {...})` z polami
`n` (sekcja notatek), `c` (pojęcia) i `cap` (podpis). Znacznik `<!--fig:klucz-->`
w treści sekcji wstawia schemat dokładnie w tym miejscu.

## Uruchomienie

Otwórz `index.html` w przeglądarce. Wersja w jednym pliku:

```
python3 tools/bundle.py   # → dist/wykuj.html oraz dist/wykuj.artifact.html
```

Postępy zapisują się w przeglądarce. Opublikowana na claude.ai zapisuje je też
na koncie, więc działa na telefonie i komputerze.

## Nowy wykład

1. Skopiuj moduł z tego samego przedmiotu (np. `modules/af-w1.js` jako `modules/af-w2.js`)
   i podmień treść. Format ćwiczeń jest opisany w komentarzu na górze pliku.
2. Dodaj `<script src="modules/mpt-w2.js"></script>` w `index.html` obok pierwszego modułu.
3. Uruchom `python3 tools/bundle.py`.

Moduły z tym samym `course.id` grupują się pod jednym przedmiotem na ekranie startowym.
Nowy przedmiot to nowe `course.id`, skrót, `theme` (kolor: `green`, `indigo`, `teal`, `plum`
`amber` albo `rose`; kolejne dodaje się w `app.css`) i `icon`.

Moduł zajęć (np. `wj-z1.js`) to czytanka bez zdjęć stron: streszczenie prezentacji
i lektury. Pola `nouns` (`{ gen, nom, all }`, np. „zajęć”, „zajęcia”, „całych zajęć”)
zmieniają słowa w interfejsie, `notesClass: "zaj"` podpisuje wstawki ★ jako „spoza
materiałów z zajęć”, a `ghost` (`[etykieta, tytuł, opis]`) opisuje pustą kartę „kolejne”.

## Nowa czytanka

1. Zdjęcia stron do `assets/<folder>/` (przycięte, jedna strona na plik).
2. Skopiuj `modules/oz-c1.js` jako np. `modules/oz-c2.js`: ten sam `course`
   (`section: "cw"`, `groups`), ten sam `shelf`, `number: 2`, `label: "Czytanka 2"`,
   `pageDir` i lista `pages`.
3. Dodaj `<script src="modules/oz-c2.js"></script>` w `index.html` pod pierwszą czytanką
   i uruchom `python3 tools/bundle.py`.

Opcjonalne pola modułu: `plain` przy pojęciach (wyjaśnienie po ludzku), `minimum`
(lista „na zaliczenie”), `sets` (własne listy dla pytań „która to…?”), `story`, `table`,
`examNote` (gdy prowadzący nie podał progu), `sourceNames` (legenda źródeł) i `deep`
(wątki „do przemyślenia” z wykładu, pokazywane w notatkach jako rozwijane pytania).

Typy ćwiczeń: `mcq`, `tf`, `cloze`, `type`, `which`, `match`, `sort`, `multi`
(zaznacz wszystkie poprawne) i `order` (ułóż w kolejności).

Wyjaśnienia: każde ćwiczenie ma `x` (dlaczego poprawna odpowiedź jest poprawna).
`w` to lista wyjaśnień do błędnych opcji, po kolei za poprawną (w `multi` do `o`).
Listy w `sets` mają `why` (czym jest każda pozycja), a talie sortowni `why` dla obu
kategorii i opcjonalną notatkę jako trzeci element karty. Jednostka może mieć
`teach` (wprowadzenie HTML przed lekcją), `table: true` (pokaż tabelę modułu)
i `seq: true` (pytania w kolejności z pliku). Walidacja w testach pilnuje, żeby
żadne ćwiczenie nie zostało bez wyjaśnienia.

## Struktura

```
index.html          wejście, ładuje skrypty po kolei
app.css             wygląd (jasny i ciemny motyw)
js/core.js          rejestr modułów, stan, XP, serie, fiszki, synchronizacja
js/icons.js         ikony SVG
js/fx.js            dźwięki, konfetti, powiadomienia
js/exercises.js     typy ćwiczeń i składanie lekcji
js/session.js       przebieg lekcji i ekran wyniku
js/games.js         fiszki, quiz na czas, pary, sortownia, egzamin
js/screens.js       start, moduł, ścieżka, notatki, profil
js/guide.js         przewodnik „Jak zdać” i trener kartek egzaminacyjnych
js/reading.js       czytanki: oryginał, „Na zajęcia” / „Pytania opisowe”, widżety
js/app.js           router
modules/            jeden plik na wykład albo czytankę
assets/             zdjęcia stron czytanek
tools/bundle.py     składa wszystko w jeden plik HTML
```
