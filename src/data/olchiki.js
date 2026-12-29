// Authentic Ol Chiki (U+1C50–U+1C7F) alphabet arranged in its traditional 5×6 matrix,
// plus modifiers, punctuation, and digits.

export const OLCHIKI_LETTER_ROWS = [
  // Row 1
  [
    { char: 'ᱚ', name: 'la', roman: 'o' },
    { char: 'ᱛ', name: 'at', roman: 't' },
    { char: 'ᱜ', name: 'ag', roman: 'g' },
    { char: 'ᱝ', name: 'ang', roman: 'ng' },
    { char: 'ᱞ', name: 'al', roman: 'l' },
  ],
  // Row 2
  [
    { char: 'ᱟ', name: 'laa', roman: 'a' },
    { char: 'ᱠ', name: 'aak', roman: 'k' },
    { char: 'ᱡ', name: 'aaj', roman: 'j' },
    { char: 'ᱢ', name: 'aam', roman: 'm' },
    { char: 'ᱣ', name: 'aaw', roman: 'w' },
  ],
  // Row 3
  [
    { char: 'ᱤ', name: 'li', roman: 'i' },
    { char: 'ᱥ', name: 'is', roman: 's' },
    { char: 'ᱦ', name: 'ih', roman: 'h' },
    { char: 'ᱧ', name: 'iny', roman: 'ny' },
    { char: 'ᱨ', name: 'ir', roman: 'r' },
  ],
  // Row 4
  [
    { char: 'ᱩ', name: 'lu', roman: 'u' },
    { char: 'ᱪ', name: 'uc', roman: 'c' },
    { char: 'ᱫ', name: 'ud', roman: 'd' },
    { char: 'ᱬ', name: 'unn', roman: 'nn' },
    { char: 'ᱭ', name: 'uy', roman: 'y' },
  ],
  // Row 5
  [
    { char: 'ᱮ', name: 'le', roman: 'e' },
    { char: 'ᱯ', name: 'ep', roman: 'p' },
    { char: 'ᱰ', name: 'edd', roman: 'ḍ' },
    { char: 'ᱱ', name: 'en', roman: 'n' },
    { char: 'ᱲ', name: 'err', roman: 'ṛ' },
  ],
  // Row 6
  [
    { char: 'ᱳ', name: 'lo', roman: 'o' },
    { char: 'ᱴ', name: 'ott', roman: 'ṭ' },
    { char: 'ᱵ', name: 'ob', roman: 'b' },
    { char: 'ᱶ', name: 'ov', roman: 'v' },
    { char: 'ᱷ', name: 'oh', roman: 'h' },
  ],
];

// Six vowels & common digraph hint helpers
export const OLCHIKI_VOWELS = ['ᱚ', 'ᱟ', 'ᱤ', 'ᱩ', 'ᱮ', 'ᱳ'];

export const OLCHIKI_MODIFIERS = [
  { char: 'ᱸ', name: 'Mu Ttuddag (nasal)', roman: '~' },
  { char: 'ᱹ', name: 'Gaahlaa Ttuddaag', roman: '·' },
  { char: 'ᱺ', name: 'Mu-Gaahlaa Ttuddaag', roman: '̃·' },
  { char: 'ᱻ', name: 'Relaa (length)', roman: 'ː' },
  { char: 'ᱼ', name: 'Phaarkaa (glottal)', roman: '\'' },
  { char: 'ᱽ', name: 'Ahad (deglottal)', roman: 'ʔ' },
  { char: '᱾', name: 'Mucaad (period)', roman: '.' },
  { char: '᱿', name: 'Double Mucaad', roman: '||' },
  { char: ',', name: 'Comma', roman: ',' },
  { char: '?', name: 'Question mark', roman: '?' },
  { char: '!', name: 'Exclamation mark', roman: '!' },
  { char: '—', name: 'Dash', roman: '—' },
];

export const OLCHIKI_DIGITS = [
  { char: '᱐', name: 'Zero', roman: '0' },
  { char: '᱑', name: 'One', roman: '1' },
  { char: '᱒', name: 'Two', roman: '2' },
  { char: '᱓', name: 'Three', roman: '3' },
  { char: '᱔', name: 'Four', roman: '4' },
  { char: '᱕', name: 'Five', roman: '5' },
  { char: '᱖', name: 'Six', roman: '6' },
  { char: '᱗', name: 'Seven', roman: '7' },
  { char: '᱘', name: 'Eight', roman: '8' },
  { char: '᱙', name: 'Nine', roman: '9' },
];
