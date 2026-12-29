/**
 * Turning a piece of a web page (HTML) into plain text.
 */
const LINE_BREAK_TAGS_RE =
  /<(?:br|hr)\s*\/?>|<\/(?:p|div|li|tr|h[1-6]|table|ul|ol|dt|dd|blockquote|section|article|header|footer|pre)\s*>/gi;
const CELL_END_RE = /<\/t[dh]\s*>/gi;
// A tag may contain quoted attribute values, and those may contain ">".
const TAG_RE = /<\/?[a-zA-Z](?:"[^"<]*"|'[^'<]*'|[^<>"'])*["']?>|<[!?][^<>]*>/g;
const WHITESPACE_RE = /\s+/g;
const AROUND_TAB_RE = / *\t */g;
const ENTITY_RE = /&(#x[0-9a-f]+|#\d+|[a-z]+\d*);/gi;
const SPACES_RE = /[ \u00A0]+/g;
const MANY_NEWLINES_RE = /\n{3,}/g;
const HEX_PREFIX_LENGTH = 2;
const MAX_CODE_POINT = 0x10ffff;

const NAMED_ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  ndash: '–', mdash: '—', hellip: '…', copy: '©', reg: '®', trade: '™', euro: '€',
  laquo: '«', raquo: '»', bdquo: '„', ldquo: '“', rdquo: '”', lsquo: '‘', rsquo: '’',
  deg: '°', middot: '·', bull: '•', times: '×', divide: '÷', plusmn: '±', frac12: '½',
  pound: '£', yen: '¥', cent: '¢', sect: '§', para: '¶', szlig: 'ß',
};

// Accented letters: "&eacute;" -> é and, with a capital first letter, "&Eacute;" -> É.
const LETTER_ENTITIES = {
  aacute: 'á', agrave: 'à', acirc: 'â', auml: 'ä', atilde: 'ã', aring: 'å', aogon: 'ą',
  eacute: 'é', egrave: 'è', ecirc: 'ê', euml: 'ë', eogon: 'ę',
  iacute: 'í', igrave: 'ì', icirc: 'î', iuml: 'ï',
  oacute: 'ó', ograve: 'ò', ocirc: 'ô', ouml: 'ö', otilde: 'õ', oslash: 'ø',
  uacute: 'ú', ugrave: 'ù', ucirc: 'û', uuml: 'ü',
  ccedil: 'ç', cacute: 'ć', ntilde: 'ñ', nacute: 'ń', sacute: 'ś', scaron: 'š',
  zacute: 'ź', zdot: 'ż', zcaron: 'ž', lstrok: 'ł', yacute: 'ý',
};

const ENTITIES = {
  ...NAMED_ENTITIES,
  ...LETTER_ENTITIES,
  ...Object.fromEntries(
    Object.entries(LETTER_ENTITIES).map(([name, letter]) => [
      name[0].toUpperCase() + name.slice(1),
      letter.toUpperCase(),
    ])
  ),
};

// Content that is never meant to be read: [opening text, closing text]
const HIDDEN_BLOCKS = [
  ['<!--', '-->'],
  ['<script', '</script>'],
  ['<style', '</style>'],
  ['<title', '</title>'],
];
// With these tags present the text is a real page, where line breaks in the source mean nothing.
const PAGE_MARKUP_RE = /<(?:br|p|div|table|tr|li|h[1-6]|body|html)\b/i;

/** Cut out everything between `open` and `close` (to the end of the text if never closed). */
function removeBlocks(text, [open, close]) {
  const lower = text.toLowerCase();
  // Lower-casing can change the length for a few exotic letters; then search as typed.
  const haystack = lower.length === text.length ? lower : text;
  const kept = [];
  let position = 0;
  let start = haystack.indexOf(open, position);
  while (start !== -1) {
    kept.push(text.slice(position, start));
    const end = haystack.indexOf(close, start);
    position = end === -1 ? text.length : end + close.length;
    start = haystack.indexOf(open, position);
  }
  kept.push(text.slice(position));
  return kept.join('');
}

// Stand-ins for a line break and a space inside <pre>, where the layout is the content.
const PRE_NEWLINE = '\uE000';
const PRE_SPACE = '\uE001';
const PRE_EDGE = '\uE002';
const PRE_EDGE_RE = /\n*\uE002\n*/g;
const PRE_OPEN = '<pre';
const PRE_CLOSE = '</pre>';

/** Shield the inside of every <pre> block, so its line breaks and indentation survive the clean-up. */
function protectPreBlocks(text) {
  const lower = text.toLowerCase();
  if (lower.length !== text.length) return text;
  const parts = [];
  let position = 0;
  let start = lower.indexOf(PRE_OPEN, position);
  while (start !== -1) {
    const bodyStart = lower.indexOf('>', start) + 1;
    const end = lower.indexOf(PRE_CLOSE, start);
    if (bodyStart === 0 || end === -1 || bodyStart > end) break;
    const body = text
      .slice(bodyStart, end)
      .replace(/^\n/, '')
      .replace(/\n/g, PRE_NEWLINE)
      .replace(/[ \t]/g, PRE_SPACE);
    parts.push(text.slice(position, start), PRE_EDGE, body, PRE_EDGE);
    position = end + PRE_CLOSE.length;
    start = lower.indexOf(PRE_OPEN, position);
  }
  parts.push(text.slice(position));
  return parts.join('');
}

function restorePreBlocks(text) {
  return text.replace(PRE_EDGE_RE, '\n').replaceAll(PRE_NEWLINE, '\n').replaceAll(PRE_SPACE, ' ').replace(/^\n+|\n+$/g, '');
}

const KNOWN_TAGS = new Set(
  ('a abbr address article aside audio b blockquote body br button caption center cite code col colgroup dd del ' +
    'details div dl dt em fieldset figcaption figure font footer form h1 h2 h3 h4 h5 h6 head header hr html i ' +
    'iframe img input ins label legend li link main mark meta nav ol optgroup option p picture pre q s section ' +
    'select small source span strike strong sub summary sup svg table tbody td textarea tfoot th thead time tr ' +
    'tt u ul video').split(' ')
);
const TAG_NAME_RE = /^<\/?([a-zA-Z][\w:-]*)/;
const CLOSING_TAG_RE = /<\/([a-zA-Z][\w:-]*)\s*>/g;

/**
 * "x <y and z> w" is ordinary text, not a tag. Something in angle brackets counts as a tag when it is
 * a known HTML element, is closed somewhere in the text, or is written like one (attributes, <my-tag>).
 */
function isRealTag(tag, closedNames) {
  const name = TAG_NAME_RE.exec(tag)?.[1].toLowerCase();
  if (!name) return true; // <!DOCTYPE …>, <?xml …?>
  return KNOWN_TAGS.has(name) || closedNames.has(name) || /[-:]/.test(name) || tag.includes('=') || tag.endsWith('/>');
}

function decodeEntity(match, body) {
  if (body[0] !== '#') {
    return ENTITIES[body] ?? NAMED_ENTITIES[body.toLowerCase()] ?? match;
  }
  const isHex = body[1] === 'x' || body[1] === 'X';
  const code = isHex ? Number.parseInt(body.slice(HEX_PREFIX_LENGTH), 16) : Number.parseInt(body.slice(1), 10);
  return Number.isInteger(code) && code > 0 && code <= MAX_CODE_POINT ? String.fromCodePoint(code) : match;
}

export const stripHtml = {
  name: 'strip_html',
  label: 'USUŃ HTML',
  category: 'Tekst',
  description:
    'Zamienia fragment strony internetowej lub e-maila (HTML) na zwykły tekst: usuwa znaczniki, a zostawia słowa.',
  keywords: ['tags', 'html to text', 'web page', 'markup', 'strip', 'plain text', 'entities', '&nbsp;', '&amp;'],
  parameters: [],
  example: { input: '<p>Witaj <b>świecie</b> &amp; przyjaciele!</p><ul><li>jeden</li><li>dwa</li></ul>' },
  run: (text) => {
    const visible = protectPreBlocks(HIDDEN_BLOCKS.reduce(removeBlocks, text.replace(/\r\n?/g, '\n')));
    const flowed = PAGE_MARKUP_RE.test(visible) ? visible.replace(WHITESPACE_RE, ' ') : visible;
    const closedNames = new Set(Array.from(flowed.matchAll(CLOSING_TAG_RE), (match) => match[1].toLowerCase()));
    const cleaned = flowed
      .replace(LINE_BREAK_TAGS_RE, '\n')
      .replace(CELL_END_RE, '\t')
      .replace(TAG_RE, (tag) => (isRealTag(tag, closedNames) ? '' : tag))
      .replace(ENTITY_RE, decodeEntity)
      .split('\n')
      .map((line) => line.replace(SPACES_RE, ' ').replace(AROUND_TAB_RE, '\t').trim())
      .filter((line, index, lines) => line !== '' || lines[index - 1] !== '')
      .join('\n')
      .replace(MANY_NEWLINES_RE, '\n\n')
      .trim();
    return restorePreBlocks(cleaned);
  },
};
