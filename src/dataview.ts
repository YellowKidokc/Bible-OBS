/**
 * Dataview query helpers for Bible notes.
 * These generate Dataview codeblocks that can be embedded in notes.
 */

/**
 * Generate a Dataview query that lists all verses mentioning a person.
 */
export function queryVersesByPerson(personId: string, verseFolder: string): string {
  return [
    '```dataview',
    'TABLE reference, book',
    `FROM "${verseFolder}"`,
    `WHERE contains(file.outlinks, this.file.link)`,
    'SORT book_number ASC, chapter ASC, verse ASC',
    '```',
  ].join('\n');
}

/**
 * Generate a Dataview query that lists all verses in a topic.
 */
export function queryVersesByTopic(topicId: string, verseFolder: string): string {
  return [
    '```dataview',
    'TABLE reference, book',
    `FROM "${verseFolder}"`,
    `WHERE contains(file.outlinks, this.file.link)`,
    'SORT book_number ASC, chapter ASC, verse ASC',
    '```',
  ].join('\n');
}

/**
 * Generate a Dataview query that lists all verses in a chapter folder.
 */
export function queryChapterSummary(chapterFolder: string): string {
  return [
    '```dataview',
    'TABLE verse, reference',
    `FROM "${chapterFolder}"`,
    'SORT verse ASC',
    '```',
  ].join('\n');
}

/**
 * Generate a Dataview query that lists all people.
 */
export function queryAllPeople(peopleFolder: string): string {
  return [
    '```dataview',
    'TABLE name, uuid',
    `FROM "${peopleFolder}"`,
    'SORT name ASC',
    '```',
  ].join('\n');
}

/**
 * Generate a Dataview query that lists all places.
 */
export function queryAllPlaces(placesFolder: string): string {
  return [
    '```dataview',
    'TABLE name, uuid, modern_name',
    `FROM "${placesFolder}"`,
    'SORT name ASC',
    '```',
  ].join('\n');
}

/**
 * Generate a Dataview query for the UUID registry.
 */
export function queryUUIDRegistry(baseFolder: string): string {
  return [
    '```dataview',
    'TABLE uuid, type, name',
    `FROM "${baseFolder}"`,
    'WHERE uuid',
    'SORT uuid ASC',
    '```',
  ].join('\n');
}
