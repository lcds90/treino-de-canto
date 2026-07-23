export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export type PlatformType =
  | 'youtube'
  | 'udemy'
  | 'hotmart'
  | 'yousician'
  | 'other'
  | 'vocalize'
  | 'melisma';

export interface RoutineTask {
  id: string;
  title: string;
  platform: PlatformType;
  mediaUrl: string;
  instructions: string;
  checklist?: ChecklistItem[];
  done?: boolean;
  order?: number;
  createdAt?: string;
  updatedAt?: string;
  bpm?: number;
  measures?: number;
  noteDuration?: 'half' | 'quarter' | 'eighth' | 'sixteenth' | 'mixed';
  includeRests?: boolean;
}

export interface ChecklistItem {
  id: string;
  label: string;
  done: boolean;
}

export interface WorkoutMetrics {
  total: number;
  completed: number;
  partial: number;
  uncompleted: number;
}

export interface WoroutTiming {
  durationSeconds: number;
  start: string | Date;
  end: string | Date;
}

export interface WorkoutSession {
  id?: string;
  date: string; // Data ISO de quando o treino foi finalizado
  metrics: WorkoutMetrics;
  tasksSnapshot: RoutineTask[]; // A "foto" dos cards no momento da finalização
  timing?: WoroutTiming;
}

export type BuiltinSectionType = 'INTRO' | 'VERSE' | 'PRE_CHORUS' | 'CHORUS' | 'BRIDGE' | 'OUTRO';
export type SectionType = string; // Built-in or user-defined

export interface StructureDefinition {
  id: string; // e.g. 'INTRO', 'VERSE', or custom UUID
  name: string; // Display name, editable
  color: string; // Hex color
  isBuiltin: boolean; // Cannot be deleted if true
}

export interface SectionVersion {
  id: string;
  lyrics: string;
  melodyNotes: string;
  audioUrl?: string;
}

export interface ChordSequenceItem {
  chord: string;
  duration: number; // in beats, e.g. 4, 2, 1
}

export interface Section {
  id: string;
  type: SectionType;
  order: number;
  chordProgression: string; // Serialized ChordSequenceItem[]
  bpm?: number;
  customBpm?: boolean;
  activeVersionId: string;
  versions: SectionVersion[];
}

export interface Composition {
  id?: string;
  title: string;
  status: 'DRAFT' | 'COMPLETED';
  freewritingText: string;
  colorMap: Record<string, string>;
  sections: Section[];
  structures: StructureDefinition[]; // User-managed structure types
  updatedAt?: string;
  key?: string;
  bpm?: number;
}
