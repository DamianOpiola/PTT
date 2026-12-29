/**
 * Icons (Font Awesome, solid) for tool groups and for each tool.
 * A test checks that every tool has one.
 */
export const CATEGORY_ICONS = Object.freeze({
  Linie: 'bars',
  Tekst: 'font',
  'Tabele i dane': 'table',
  'Wielkość liter': 'text-height',
  Kodowanie: 'key',
});

export const TOOL_ICONS = Object.freeze({
  remove_empty_lines: 'compress',
  remove_duplicates: 'clone',
  count_duplicates: 'chart-simple',
  compare_lists: 'code-compare',
  sort_lines: 'arrow-down-a-z',
  reverse_lines: 'arrows-up-down',
  shuffle_lines: 'shuffle',
  number_lines: 'list-ol',
  keep_lines: 'scissors',
  join_lines: 'link',
  split_into_lines: 'bars-staggered',
  normalize_newlines: 'arrow-turn-down',
  find_replace: 'magnifying-glass',
  filter_contains: 'filter',
  filter_lines: 'tags',
  extract_matches: 'at',
  clean_whitespace: 'broom',
  trim_lines: 'crop-simple',
  add_prefix_suffix: 'indent',
  remove_diacritics: 'language',
  strip_html: 'code',
  fill_template: 'envelope-open-text',
  extract_column: 'table-columns',
  sort_by_column: 'arrow-down-wide-short',
  filter_by_column: 'sliders',
  dedupe_by_column: 'fingerprint',
  count_by_column: 'chart-column',
  column_totals: 'calculator',
  convert_delimiter: 'right-left',
  wrap_list: 'quote-right',
  align_columns: 'table-cells',
  format_json: 'file-code',
  uppercase: 'arrow-up',
  lowercase: 'arrow-down',
  title_case: 'heading',
  sentence_case: 'paragraph',
  base64_encode: 'lock',
  base64_decode: 'lock-open',
  url_encode: 'globe',
  url_decode: 'earth-europe',
});

const FALLBACK_ICON = 'wand-magic-sparkles';

export function toolIcon(name) {
  return TOOL_ICONS[name] ?? FALLBACK_ICON;
}

export function categoryIcon(category) {
  return CATEGORY_ICONS[category] ?? FALLBACK_ICON;
}
