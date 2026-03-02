import type { BiblePluginSettings } from './settings';
import type { EntityInfo, LinkedEntity, ResolvedXref } from './types';
import { verseRefToPath, verseRefToDisplay } from './uuid';

/**
 * Build a wikilink to an entity note with display text.
 * e.g. [[People/PER-000001_God|God]]
 */
export function entityWikilink(entity: EntityInfo, settings: BiblePluginSettings): string {
  const folder = getFolderForType(entity.type, settings);
  return `[[${folder}/${entity.filename}|${entity.name}]]`;
}

/**
 * Build a wikilink to a verse note.
 * e.g. [[Bible/Verses/43-John/01/John_1_1|John 1:1]]
 */
export function verseWikilink(ref: string, settings: BiblePluginSettings): string {
  const path = verseRefToPath(ref, settings.verseFolder);
  const display = verseRefToDisplay(ref);
  if (!path || !display) return `[[${ref}]]`;
  // Remove the .md extension for wikilinks
  const linkPath = path.replace(/\.md$/, '');
  return `[[${linkPath}|${display}]]`;
}

/**
 * Build a frontmatter-safe wikilink string for entity arrays
 */
export function entityFrontmatterLink(entity: EntityInfo, settings: BiblePluginSettings): string {
  const folder = getFolderForType(entity.type, settings);
  return `[[${folder}/${entity.filename}|${entity.name}]]`;
}

/**
 * Build a frontmatter-safe wikilink string for verse cross-refs
 */
export function verseFrontmatterLink(ref: string, settings: BiblePluginSettings): string {
  const path = verseRefToPath(ref, settings.verseFolder);
  const display = verseRefToDisplay(ref);
  if (!path || !display) return `[[${ref}]]`;
  const linkPath = path.replace(/\.md$/, '');
  return `[[${linkPath}|${display}]]`;
}

/**
 * Get the correct output folder for an entity type.
 */
export function getFolderForType(
  type: 'person' | 'place' | 'topic' | 'event',
  settings: BiblePluginSettings
): string {
  switch (type) {
    case 'person': return settings.peopleFolder;
    case 'place': return settings.placesFolder;
    case 'topic': return settings.topicsFolder;
    case 'event': return settings.eventsFolder;
  }
}

/**
 * Generate entity filename: PER-000001_God.md
 */
export function entityFilename(id: string, name: string): string {
  const safeName = name.replace(/[\\/:*?"<>|]/g, '_').replace(/\s+/g, '_');
  return `${id}_${safeName}.md`;
}
