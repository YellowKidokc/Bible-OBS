/** Raw row from verses.csv */
export interface VerseRow {
  book_number: number;
  book_name: string;
  book_abbr: string;
  chapter: number;
  verse: number;
  text: string;
}

/** Raw row from people.csv */
export interface PersonRow {
  person_id: string;
  name: string;
  description: string;
  canonical_verse: string;
  alternate_names: string;
}

/** Raw row from places.csv */
export interface PlaceRow {
  place_id: string;
  name: string;
  description: string;
  canonical_verse: string;
  modern_name: string;
}

/** Raw row from topics.csv */
export interface TopicRow {
  topic_id: string;
  topic_name: string;
  category: string;
  description: string;
}

/** Raw row from events.csv */
export interface EventRow {
  event_id: string;
  label: string;
  description: string;
  start_year_bc: string;
  end_year_bc: string;
  period: string;
}

/** Raw row from verse_entities.csv */
export interface VerseEntityRow {
  verse_ref: string;
  entity_id: string;
  entity_type: string;
  role: string;
  confidence: number;
}

/** Raw row from cross_references.csv */
export interface CrossRefRow {
  from_ref: string;
  to_ref: string;
  relationship: string;
  note: string;
}

/** Raw row from commentary CSVs */
export interface CommentaryRow {
  verse_ref: string;
  commentary_id: string;
  text: string;
}

/** Resolved entity info used during note rendering */
export interface EntityInfo {
  id: string;
  name: string;
  type: 'person' | 'place' | 'topic' | 'event';
  description: string;
  folder: string;
  filename: string;
}

/** Linked entity on a verse */
export interface LinkedEntity {
  entity: EntityInfo;
  role: string;
  confidence: number;
}

/** Cross-reference resolved for a verse */
export interface ResolvedXref {
  targetUUID: string;
  targetRef: string;
  targetPath: string;
  targetDisplay: string;
  relationship: string;
  note: string;
}

/** Import statistics */
export interface ImportStats {
  versesCreated: number;
  peopleCreated: number;
  placesCreated: number;
  topicsCreated: number;
  eventsCreated: number;
  crossRefsLinked: number;
  errors: string[];
  startTime: Date;
  endTime?: Date;
}
