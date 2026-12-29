/**
 * Plain-text description of the site for AI agents and scrapers (served as /llms.txt and
 * /llms-full.txt). Built from the tool registry and the changelog, so it cannot drift from the app:
 * every example is computed by running the tool.
 */
import { OPERATIONS, groupOperations, runExample } from './registry.js';
import { RELEASES } from '../../changelog/changelogData.js';

const SITE_NAME = 'PTT - Powerful Text Transformer';
const RECENT_RELEASES = 2;

const SUMMARY = [
  `> PTT to darmowa strona z ${OPERATIONS.length} narzędziami do przetwarzania tekstu i danych w formie tabeli`,
  '> (listy, CSV, logi, tekst skopiowany z PDF-a, e-maila czy arkusza). Jest dla osób bez wiedzy technicznej:',
  '> wkleja się tekst albo upuszcza plik, wybiera narzędzie i od razu widzi wynik. Interfejs jest po polsku.',
  '>',
  `> In English: PTT is a free website with ${OPERATIONS.length} tools for cleaning up and transforming text and`,
  '> table-like data (lists, CSV, logs). It targets non-technical users, the interface is in Polish, and all',
  '> processing happens in the visitor\'s browser.',
];

const FACTS = [
  'Tekst nie jest nigdzie wysyłany: wszystkie narzędzia działają lokalnie w przeglądarce użytkownika.',
  'Nie trzeba zakładać konta. Konto jest potrzebne tylko do zapisywania wyników w historii.',
  'Wynik pojawia się na bieżąco obok tekstu; można go skopiować, pobrać jako plik albo użyć jako wejście kolejnego narzędzia (kilka kroków po kolei).',
  'Obsługuje duże teksty i pliki tekstowe (.txt, .csv, .log, .json…); rozpoznaje kodowanie pliku i pozwala je zmienić, gdy polskie litery wyglądają źle.',
  'Rozumie polskie litery (sortowanie, wielkość liter) oraz liczby w zapisie polskim („1 234,50 zł”) i angielskim („$1,234.50”).',
  'Nie obsługuje plików binarnych (PDF, Word, Excel, obrazy) — najpierw trzeba zapisać dane jako tekst lub CSV.',
];

const FOR_AGENTS = [
  'Każde narzędzie ma własny adres: /?tool=NAZWA (nazwy poniżej). To najlepszy link do podania użytkownikowi.',
  'Adres otwiera narzędzie, ale nie przyjmuje tekstu ani opcji — użytkownik wkleja tekst sam, w przeglądarce.',
  'Strona jest aplikacją działającą w przeglądarce (JavaScript); bez JavaScriptu widać tylko krótki opis. Pełny opis funkcji jest w tym pliku.',
  'Opisane tu narzędzia są przeznaczone do użycia przez człowieka na stronie; nie mają odpowiednika w postaci API.',
];

const PAGES = [
  ['/', 'Narzędzia — główna strona'],
  ['/help', 'Pomoc — wszystkie narzędzia z przykładem „przed” i „po”'],
  ['/nowosci', 'Nowości — co się zmieniło'],
  ['/polityka-prywatnosci', 'Polityka prywatności'],
  ['/llms-full.txt', 'Pełny opis dla agentów: opcje i przykład każdego narzędzia'],
];

const bullets = (items) => items.map((item) => `- ${item}`);
const toolPath = (operation, siteUrl) => `${siteUrl}/?tool=${operation.name}`;

function header(siteUrl) {
  return [`# ${SITE_NAME}`, '', ...SUMMARY, '', '## Najważniejsze fakty', '', ...bullets(FACTS), '',
    '## Wskazówki dla agentów AI', '', ...bullets(FOR_AGENTS), '',
    '## Strony', '', ...PAGES.map(([path, text]) => `- [${text}](${siteUrl}${path})`), ''];
}

function recentChanges() {
  return RELEASES.slice(0, RECENT_RELEASES).flatMap((release) => [
    `### ${release.date} — ${release.title}`, '',
    ...bullets(release.items.map((item) => `${item.title}: ${item.text}`)), '',
  ]);
}

function indented(text) {
  return text.split('\n').map((line) => `    ${line}`);
}

function describeOption(param) {
  const required = param.required ? ' (wymagane)' : '';
  const choices = param.type === 'choice' ? ` — do wyboru: ${param.choices.join(' | ')}` : '';
  return `${param.description}${required}${choices}`;
}

function toolDetails(operation, siteUrl) {
  const example = runExample(operation);
  const usedOptions = Object.entries(example.params).map(([name, value]) => {
    const label = operation.parameters.find((param) => param.name === name)?.description ?? name;
    return `${label} = ${JSON.stringify(value)}`;
  });
  return [
    `### ${operation.label}`, '',
    operation.description, '',
    `- Adres: ${toolPath(operation, siteUrl)}`,
    `- Nazwa techniczna: ${operation.name}`,
    ...(operation.parameters.length > 0 ? ['- Opcje:', ...operation.parameters.map((param) => `  - ${describeOption(param)}`)] : []),
    '', 'Przykład — przed:', '', ...indented(example.input), '',
    ...(usedOptions.length > 0 ? [`Ustawione opcje: ${usedOptions.join('; ')}`, ''] : []),
    'Przykład — po:', '', ...indented(example.output), '',
  ];
}

/**
 * Short overview: what the site is and one line per tool.
 * `siteUrl` (e.g. "https://example.com", no trailing slash) makes the links absolute.
 */
export function buildLlmsTxt(siteUrl = '') {
  const tools = groupOperations().flatMap(({ category, operations }) => [
    `## Narzędzia: ${category}`, '',
    ...operations.map((operation) => `- [${operation.label}](${toolPath(operation, siteUrl)}): ${operation.description}`), '',
  ]);
  return [...header(siteUrl), ...tools, '## Ostatnie zmiany', '', ...recentChanges()].join('\n');
}

/** Everything: options and a worked example for every tool. */
export function buildLlmsFullTxt(siteUrl = '') {
  const tools = groupOperations().flatMap(({ category, operations }) => [
    `## Narzędzia: ${category}`, '', ...operations.flatMap((operation) => toolDetails(operation, siteUrl)),
  ]);
  return [...header(siteUrl), ...tools, '## Ostatnie zmiany', '', ...recentChanges()].join('\n');
}

const SITE_PAGES = ['/', '/help', '/nowosci', '/polityka-prywatnosci'];

/** sitemap.xml: the pages and every tool's own address. Needs the public address of the site. */
export function buildSitemap(siteUrl) {
  const paths = [...SITE_PAGES, ...OPERATIONS.map((operation) => toolPath(operation, ''))];
  const urls = paths.map((path) => `  <url><loc>${siteUrl}${path.replace(/&/g, '&amp;')}</loc></url>`);
  return ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls, '</urlset>', ''].join('\n');
}

export function buildRobotsTxt(siteUrl = '') {
  return [
    `# ${SITE_NAME}`,
    '# Opis funkcji strony dla agentów AI i wyszukiwarek: /llms.txt (krótki) oraz /llms-full.txt (pełny).',
    'User-agent: *', 'Allow: /', 'Disallow: /api/',
    ...(siteUrl ? ['', `Sitemap: ${siteUrl}/sitemap.xml`] : []), '',
  ].join('\n');
}
