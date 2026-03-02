import { BOOK_ABBR_TO_NUMBER, BOOK_NAME_TO_NUMBER, BOOK_NUMBER_TO_NAME, BOOK_NUMBER_TO_ABBR } from './books';

/**
 * Generate a verse UUID in the format VR-KJV-BBCCVV
 */
export function generateVerseUUID(bookNumber: number, chapter: number, verse: number): string {
  const bb = String(bookNumber).padStart(2, '0');
  const cc = String(chapter).padStart(2, '0');
  const vv = String(verse).padStart(2, '0');
  return `VR-KJV-${bb}${cc}${vv}`;
}

/**
 * Parse a verse reference in various formats:
 *   "GEN.1.1", "Genesis 1:1", "Gen 1:1", "1.1.1" (book_number.chapter.verse)
 */
export function parseVerseRef(ref: string): { bookNumber: number; chapter: number; verse: number } | null {
  if (!ref) return null;
  ref = ref.trim();

  // Format: GEN.1.1 or GENESIS.1.1
  const dotPattern = /^([A-Za-z0-9]+)\.(\d+)\.(\d+)$/;
  const dotMatch = ref.match(dotPattern);
  if (dotMatch) {
    const bookKey = dotMatch[1].toUpperCase();
    const chapter = parseInt(dotMatch[2], 10);
    const verse = parseInt(dotMatch[3], 10);
    const bookNum = resolveBookNumber(bookKey);
    if (bookNum) return { bookNumber: bookNum, chapter, verse };
  }

  // Format: Genesis 1:1 or Gen 1:1
  const colonPattern = /^(.+?)\s+(\d+):(\d+)$/;
  const colonMatch = ref.match(colonPattern);
  if (colonMatch) {
    const bookKey = colonMatch[1].trim().toUpperCase().replace(/\s+/g, '');
    const chapter = parseInt(colonMatch[2], 10);
    const verse = parseInt(colonMatch[3], 10);
    const bookNum = resolveBookNumber(bookKey);
    if (bookNum) return { bookNumber: bookNum, chapter, verse };
  }

  return null;
}

/**
 * Convert a verse ref string to a UUID
 */
export function verseRefToUUID(ref: string): string | null {
  const parsed = parseVerseRef(ref);
  if (!parsed) return null;
  return generateVerseUUID(parsed.bookNumber, parsed.chapter, parsed.verse);
}

/**
 * Resolve a book key (abbreviation or full name) to book number
 */
function resolveBookNumber(key: string): number | null {
  // Try abbreviation first
  if (BOOK_ABBR_TO_NUMBER[key] !== undefined) return BOOK_ABBR_TO_NUMBER[key];
  // Try full name
  if (BOOK_NAME_TO_NUMBER[key] !== undefined) return BOOK_NAME_TO_NUMBER[key];
  return null;
}

/**
 * Get zero-padded book folder name: "01-Genesis", "66-Revelation"
 */
export function getBookFolderName(bookNumber: number): string {
  const padded = String(bookNumber).padStart(2, '0');
  const name = BOOK_NUMBER_TO_NAME[bookNumber] || 'Unknown';
  return `${padded}-${name}`;
}

/**
 * Get the vault-relative path for a verse note
 */
export function getVersePath(
  bookNumber: number,
  bookName: string,
  chapter: number,
  verse: number,
  verseFolder: string
): string {
  const bookFolder = getBookFolderName(bookNumber);
  const chapterFolder = String(chapter).padStart(2, '0');
  const filename = `${bookName.replace(/\s+/g, '_')}_${chapter}_${verse}.md`;
  return `${verseFolder}/${bookFolder}/${chapterFolder}/${filename}`;
}

/**
 * Get the display reference for a verse: "Genesis 1:1"
 */
export function getVerseDisplay(bookName: string, chapter: number, verse: number): string {
  return `${bookName} ${chapter}:${verse}`;
}

/**
 * Get verse path from a ref string (for cross-reference linking)
 */
export function verseRefToPath(ref: string, verseFolder: string): string | null {
  const parsed = parseVerseRef(ref);
  if (!parsed) return null;
  const bookName = BOOK_NUMBER_TO_NAME[parsed.bookNumber];
  if (!bookName) return null;
  return getVersePath(parsed.bookNumber, bookName, parsed.chapter, parsed.verse, verseFolder);
}

/**
 * Get display text from a ref string
 */
export function verseRefToDisplay(ref: string): string | null {
  const parsed = parseVerseRef(ref);
  if (!parsed) return null;
  const bookName = BOOK_NUMBER_TO_NAME[parsed.bookNumber];
  if (!bookName) return null;
  return getVerseDisplay(bookName, parsed.chapter, parsed.verse);
}
