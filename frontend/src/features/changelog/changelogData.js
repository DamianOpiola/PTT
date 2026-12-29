/**
 * What changed, newest first. Written for the people who use the tools, not for developers.
 * An item may point at a tool (`tool`, a name from the registry) or at a page (`to`).
 */
export const KINDS = Object.freeze({
  new: 'Nowość',
  better: 'Ulepszenie',
  fix: 'Poprawka',
});

export const RELEASES = Object.freeze([
  {
    id: '2026-12-29',
    date: '2026-12-29',
    title: 'Historia znów działa, a narzędzia są dokładniejsze',
    summary: 'Porządki po dużej przebudowie: naprawiona historia i kilka sytuacji, w których narzędzia się myliły.',
    items: [
      {
        kind: 'new',
        title: 'Przełącznik widoku',
        text: 'Tekst i wynik obok siebie, jeden pod drugim na całą szerokość, albo tylko jedno z nich. Wygodne przy długich liniach; wybór jest zapamiętywany.',
        to: '/',
        linkLabel: 'Wypróbuj widoki',
      },
      {
        kind: 'new',
        title: 'Tryb wysokiego kontrastu',
        text: 'Przycisk z półkolem w menu włącza czysto czarno-biały wygląd z wyraźnymi obramowaniami — w jasnej i ciemnej wersji. Strona włączy go też sama, jeśli taki tryb jest ustawiony w systemie.',
      },
      {
        kind: 'new',
        title: 'Nowe hasło e-mailem i usuwanie konta',
        text: 'Gdy zapomnisz hasła, na stronie logowania poprosisz o link do ustawienia nowego. A na stronie „Twoje konto” (kliknij swoją nazwę w menu) możesz samodzielnie usunąć konto razem z całą historią.',
        to: '/login',
        linkLabel: 'Przejdź do logowania',
      },
      {
        kind: 'new',
        title: 'Polityka prywatności i pytanie o pliki cookie',
        text: 'Przy pierwszej wizycie strona pyta o zgodę na reklamowe pliki cookie — odmowa jest tak samo łatwa jak zgoda, a decyzję można zmienić w stopce. Polityka opisuje prostym językiem, co i gdzie jest zapisywane.',
        to: '/polityka-prywatnosci',
        linkLabel: 'Przeczytaj politykę',
      },
      {
        kind: 'better',
        title: 'Ikony przy narzędziach i przyciskach',
        text: 'Każde narzędzie i każda grupa ma swoją ikonę, więc łatwiej trafić wzrokiem na to, czego się szuka.',
      },
      {
        kind: 'fix',
        title: 'Historia otwiera się poprawnie',
        text: 'Strona historii pokazywała pusty ekran, gdy był na niej choć jeden zapisany wynik. Teraz widać listę, szczegóły i można wrócić do dawnego tekstu jednym kliknięciem.',
        to: '/history',
        linkLabel: 'Zobacz historię',
      },
      {
        kind: 'fix',
        title: 'USUŃ HTML nie psuje już kodu ani zwykłego tekstu',
        text: 'Fragmenty kodu zachowują wcięcia i podział na linie, a zdanie w rodzaju „wpisz <imię> i <nazwisko>” zostaje nietknięte.',
        tool: 'strip_html',
      },
      {
        kind: 'fix',
        title: 'Numer telefonu to nie liczba',
        text: '„+48 600 123 456” czy „22 123 45 67” nie trafiają już do sumy ani średniej. Kwoty typu „1 234,50 zł” liczą się jak dawniej.',
        tool: 'column_totals',
      },
      {
        kind: 'fix',
        title: 'Lista z przecinkami nie udaje tabeli',
        text: 'Jeśli tylko część linii zawiera przecinki, tekst jest traktowany jak zwykła lista, a nie tabela z kolumnami.',
      },
      {
        kind: 'better',
        title: 'Logowanie i rejestracja mówią po polsku',
        text: 'Komunikaty o zbyt krótkim haśle, zajętej nazwie czy błędnym adresie e-mail są teraz po polsku i wskazują, którego pola dotyczą.',
      },
      {
        kind: 'new',
        title: 'Strona „Nowości”',
        text: 'Właśnie ją czytasz. Kropka w menu da znać, gdy pojawi się coś nowego.',
      },
    ],
  },
  {
    id: '2026-12-18',
    date: '2026-12-18',
    title: 'Wszystko dzieje się w Twojej przeglądarce',
    summary: 'Największa zmiana od początku: narzędzi jest prawie dwa razy więcej, wynik widać od razu, a tekst nigdzie nie jest wysyłany.',
    items: [
      {
        kind: 'new',
        title: 'Twój tekst nie opuszcza komputera',
        text: 'Wszystkie narzędzia działają lokalnie, w przeglądarce. Wynik pojawia się obok, na bieżąco — bez klikania „Przetwórz” i bez czekania na serwer.',
        to: '/',
        linkLabel: 'Otwórz narzędzia',
      },
      {
        kind: 'new',
        title: '40 narzędzi zamiast 21',
        text: 'Doszła cała grupa do tabel i danych, a do każdego narzędzia jest gotowy przykład — jedno kliknięcie i widać, co robi.',
        to: '/help',
        linkLabel: 'Zobacz wszystkie',
      },
      {
        kind: 'new',
        title: 'Tabele i pliki CSV bez Excela',
        text: 'Wybierz kolumny, posortuj lub przefiltruj wiersze po jednej z nich, policz, ile razy występuje każda wartość, albo zsumuj kolumnę z kwotami.',
        tool: 'filter_by_column',
      },
      {
        kind: 'new',
        title: 'Porównaj dwie listy',
        text: 'Kto jest na obu listach, kogo brakuje na jednej z nich, a może obie połączone bez powtórzeń? Wklej dwie listy i wybierz.',
        tool: 'compare_lists',
      },
      {
        kind: 'new',
        title: 'Wypełnij szablon danymi z listy',
        text: 'Napisz zdanie raz, a powstanie osobna wersja dla każdego wiersza — do wiadomości, linków albo etykiet.',
        tool: 'fill_template',
      },
      {
        kind: 'new',
        title: 'Zsumuj kolumnę',
        text: 'Suma, średnia, najmniejsza i największa wartość. Rozumie zapis polski („1 234,50 zł”) i angielski („$1,234.50”).',
        tool: 'column_totals',
      },
      {
        kind: 'better',
        title: 'Pliki: przeciągnij i gotowe',
        text: 'Upuść plik na pole tekstowe. Jeśli zamiast „ą” i „ę” widać krzaczki, wybierz inne kodowanie z listy pod tekstem. Wynik pobierzesz jako plik.',
      },
      {
        kind: 'better',
        title: 'Kilka kroków po kolei',
        text: '„Użyj dalej” przenosi wynik na wejście, więc można łączyć narzędzia: wyczyść, posortuj, usuń duplikaty. Do każdego kroku da się wrócić.',
      },
      {
        kind: 'better',
        title: 'Szukaj po swojemu',
        text: 'Wpisz, co chcesz zrobić — „duplikaty”, „zsumuj”, „polskie znaki” — z ogonkami lub bez. Każde narzędzie ma też własny adres, który można wysłać komuś innemu.',
      },
      {
        kind: 'new',
        title: 'Całość po polsku',
        text: 'Nazwy narzędzi, opisy, opcje, przykłady i komunikaty o błędach — wszystko w zrozumiałym języku, bez żargonu.',
      },
      {
        kind: 'fix',
        title: 'Polskie litery są traktowane poważnie',
        text: 'Sortowanie stawia „ą” obok „a”, a nie po „z”; zmiana wielkości liter działa także dla „ż”, „ó” i „ł”.',
        tool: 'sort_lines',
      },
    ],
  },
  {
    id: '2026-02-27',
    date: '2026-02-27',
    title: 'Strona pomocy',
    summary: 'Pierwszy przewodnik po narzędziach.',
    items: [
      {
        kind: 'new',
        title: 'Pomoc z przykładem do każdego narzędzia',
        text: 'Jedna strona, na której widać, co robi każde narzędzie: tekst przed i tekst po.',
        to: '/help',
        linkLabel: 'Otwórz pomoc',
      },
    ],
  },
]);

export const LATEST_RELEASE_ID = RELEASES[0].id;
