/**
 * Complete Bible book data — abbreviations, names, and number mappings.
 */

/** Abbreviation (uppercase) → book number */
export const BOOK_ABBR_TO_NUMBER: Record<string, number> = {
  GEN: 1, EXO: 2, LEV: 3, NUM: 4, DEU: 5, JOS: 6, JDG: 7, RUT: 8,
  '1SA': 9, '2SA': 10, '1KI': 11, '2KI': 12, '1CH': 13, '2CH': 14,
  EZR: 15, NEH: 16, EST: 17, JOB: 18, PSA: 19, PRO: 20, ECC: 21,
  SNG: 22, ISA: 23, JER: 24, LAM: 25, EZK: 26, DAN: 27, HOS: 28,
  JOL: 29, AMO: 30, OBA: 31, JON: 32, MIC: 33, NAM: 34, HAB: 35,
  ZEP: 36, HAG: 37, ZEC: 38, MAL: 39, MAT: 40, MRK: 41, LUK: 42,
  JHN: 43, ACT: 44, ROM: 45, '1CO': 46, '2CO': 47, GAL: 48, EPH: 49,
  PHP: 50, COL: 51, '1TH': 52, '2TH': 53, '1TI': 54, '2TI': 55,
  TIT: 56, PHM: 57, HEB: 58, JAS: 59, '1PE': 60, '2PE': 61,
  '1JN': 62, '2JN': 63, '3JN': 64, JUD: 65, REV: 66,
};

/** Full name (uppercase) → book number */
export const BOOK_NAME_TO_NUMBER: Record<string, number> = {
  GENESIS: 1, EXODUS: 2, LEVITICUS: 3, NUMBERS: 4, DEUTERONOMY: 5,
  JOSHUA: 6, JUDGES: 7, RUTH: 8,
  '1SAMUEL': 9, '2SAMUEL': 10, '1KINGS': 11, '2KINGS': 12,
  '1CHRONICLES': 13, '2CHRONICLES': 14,
  EZRA: 15, NEHEMIAH: 16, ESTHER: 17, JOB: 18,
  PSALMS: 19, PSALM: 19, PROVERBS: 20, ECCLESIASTES: 21,
  SONGOFSOLOMON: 22, SONGOFSONGS: 22,
  ISAIAH: 23, JEREMIAH: 24, LAMENTATIONS: 25, EZEKIEL: 26,
  DANIEL: 27, HOSEA: 28, JOEL: 29, AMOS: 30,
  OBADIAH: 31, JONAH: 32, MICAH: 33, NAHUM: 34,
  HABAKKUK: 35, ZEPHANIAH: 36, HAGGAI: 37, ZECHARIAH: 38,
  MALACHI: 39, MATTHEW: 40, MARK: 41, LUKE: 42,
  JOHN: 43, ACTS: 44, ROMANS: 45,
  '1CORINTHIANS': 46, '2CORINTHIANS': 47,
  GALATIANS: 48, EPHESIANS: 49, PHILIPPIANS: 50, COLOSSIANS: 51,
  '1THESSALONIANS': 52, '2THESSALONIANS': 53,
  '1TIMOTHY': 54, '2TIMOTHY': 55, TITUS: 56, PHILEMON: 57,
  HEBREWS: 58, JAMES: 59,
  '1PETER': 60, '2PETER': 61,
  '1JOHN': 62, '2JOHN': 63, '3JOHN': 64,
  JUDE: 65, REVELATION: 66, REVELATIONS: 66,
};

/** Book number → canonical name */
export const BOOK_NUMBER_TO_NAME: Record<number, string> = {
  1: 'Genesis', 2: 'Exodus', 3: 'Leviticus', 4: 'Numbers', 5: 'Deuteronomy',
  6: 'Joshua', 7: 'Judges', 8: 'Ruth',
  9: '1 Samuel', 10: '2 Samuel', 11: '1 Kings', 12: '2 Kings',
  13: '1 Chronicles', 14: '2 Chronicles',
  15: 'Ezra', 16: 'Nehemiah', 17: 'Esther', 18: 'Job',
  19: 'Psalms', 20: 'Proverbs', 21: 'Ecclesiastes',
  22: 'Song of Solomon',
  23: 'Isaiah', 24: 'Jeremiah', 25: 'Lamentations', 26: 'Ezekiel',
  27: 'Daniel', 28: 'Hosea', 29: 'Joel', 30: 'Amos',
  31: 'Obadiah', 32: 'Jonah', 33: 'Micah', 34: 'Nahum',
  35: 'Habakkuk', 36: 'Zephaniah', 37: 'Haggai', 38: 'Zechariah',
  39: 'Malachi', 40: 'Matthew', 41: 'Mark', 42: 'Luke',
  43: 'John', 44: 'Acts', 45: 'Romans',
  46: '1 Corinthians', 47: '2 Corinthians',
  48: 'Galatians', 49: 'Ephesians', 50: 'Philippians', 51: 'Colossians',
  52: '1 Thessalonians', 53: '2 Thessalonians',
  54: '1 Timothy', 55: '2 Timothy', 56: 'Titus', 57: 'Philemon',
  58: 'Hebrews', 59: 'James',
  60: '1 Peter', 61: '2 Peter',
  62: '1 John', 63: '2 John', 64: '3 John',
  65: 'Jude', 66: 'Revelation',
};

/** Book number → standard abbreviation */
export const BOOK_NUMBER_TO_ABBR: Record<number, string> = {
  1: 'GEN', 2: 'EXO', 3: 'LEV', 4: 'NUM', 5: 'DEU',
  6: 'JOS', 7: 'JDG', 8: 'RUT',
  9: '1SA', 10: '2SA', 11: '1KI', 12: '2KI',
  13: '1CH', 14: '2CH',
  15: 'EZR', 16: 'NEH', 17: 'EST', 18: 'JOB',
  19: 'PSA', 20: 'PRO', 21: 'ECC',
  22: 'SNG',
  23: 'ISA', 24: 'JER', 25: 'LAM', 26: 'EZK',
  27: 'DAN', 28: 'HOS', 29: 'JOL', 30: 'AMO',
  31: 'OBA', 32: 'JON', 33: 'MIC', 34: 'NAM',
  35: 'HAB', 36: 'ZEP', 37: 'HAG', 38: 'ZEC',
  39: 'MAL', 40: 'MAT', 41: 'MRK', 42: 'LUK',
  43: 'JHN', 44: 'ACT', 45: 'ROM',
  46: '1CO', 47: '2CO',
  48: 'GAL', 49: 'EPH', 50: 'PHP', 51: 'COL',
  52: '1TH', 53: '2TH',
  54: '1TI', 55: '2TI', 56: 'TIT', 57: 'PHM',
  58: 'HEB', 59: 'JAS',
  60: '1PE', 61: '2PE',
  62: '1JN', 63: '2JN', 64: '3JN',
  65: 'JUD', 66: 'REV',
};
