// src/services/chord-synthesizer.ts
import { audioSynthesizer } from './audio-synthesizer';

const ROOT_MIDI: Record<string, number> = {
  'C': 60, 'C#': 61, 'DB': 61,
  'D': 62, 'D#': 63, 'EB': 63,
  'E': 64,
  'F': 65, 'F#': 66, 'GB': 66,
  'G': 67, 'G#': 68, 'AB': 68,
  'A': 69, 'A#': 70, 'BB': 70,
  'B': 71
};

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const ENHARMONICS: Record<string, string> = {
  'A#': 'Bb',
  'C#': 'Db',
  'D#': 'Eb',
  'F#': 'Gb',
  'G#': 'Ab'
};

const FLAT_KEYS = ['F', 'Bb', 'Eb', 'Ab', 'Db', 'Gb', 'Dm', 'Gm', 'Cm', 'Fm', 'Bbm', 'Ebm'];

export const getScaleNotes = (key: string): string[] => {
  if (!key) return [];
  
  const parts = key.split(' ');
  const root = parts[0];
  if (!root) return [];
  const isMinor = parts[1]?.toLowerCase() === 'minor';
  
  const rootIdx = NOTE_NAMES.indexOf(root);
  if (rootIdx === -1) return [];
  
  const intervals = isMinor 
    ? [0, 2, 3, 5, 7, 8, 10] 
    : [0, 2, 4, 5, 7, 9, 11];
    
  const isFlatKey = FLAT_KEYS.includes(root + (isMinor ? 'm' : ''));
  
  return intervals.map((interval) => {
    const idx = (rootIdx + interval) % 12;
    const note = NOTE_NAMES[idx];
    if (!note) return '';
    if (isFlatKey && ENHARMONICS[note]) {
      return ENHARMONICS[note] || '';
    }
    return note;
  });
};

export const getHarmonicFieldChords = (key: string): string[] => {
  if (!key) return ['C', 'G', 'Am', 'F', 'Dm', 'Em', 'D', 'A'];
  
  const parts = key.split(' ');
  const root = parts[0];
  if (!root) return ['C', 'G', 'Am', 'F', 'Dm', 'Em', 'D', 'A'];
  
  const isMinor = parts[1]?.toLowerCase() === 'minor';
  const rootIdx = NOTE_NAMES.indexOf(root);
  if (rootIdx === -1) return ['C', 'G', 'Am', 'F', 'Dm', 'Em', 'D', 'A'];
  
  const isFlatKey = FLAT_KEYS.includes(root + (isMinor ? 'm' : ''));
  
  const getNoteName = (rootIndex: number, interval: number): string => {
    const idx = (rootIndex + interval) % 12;
    const note = NOTE_NAMES[idx];
    if (!note) return '';
    if (isFlatKey && ENHARMONICS[note]) {
      return ENHARMONICS[note] || '';
    }
    return note;
  };
  
  if (isMinor) {
    // i, ii°, III, iv, v, VI, VII (ex: Am, Bdim, C, Dm, Em, F, G)
    const notes: [string, string, string, string, string, string, string] = [
      getNoteName(rootIdx, 0),
      getNoteName(rootIdx, 2),
      getNoteName(rootIdx, 3),
      getNoteName(rootIdx, 5),
      getNoteName(rootIdx, 7),
      getNoteName(rootIdx, 8),
      getNoteName(rootIdx, 10),
    ];
    return [
      notes[0] + 'm',
      notes[1] + 'dim',
      notes[2],
      notes[3] + 'm',
      notes[4] + 'm',
      notes[5],
      notes[6]
    ];
  } else {
    // I, ii, iii, IV, V, vi, vii° (ex: C, Dm, Em, F, G, Am, Bdim)
    const notes: [string, string, string, string, string, string, string] = [
      getNoteName(rootIdx, 0),
      getNoteName(rootIdx, 2),
      getNoteName(rootIdx, 4),
      getNoteName(rootIdx, 5),
      getNoteName(rootIdx, 7),
      getNoteName(rootIdx, 9),
      getNoteName(rootIdx, 11),
    ];
    return [
      notes[0],
      notes[1] + 'm',
      notes[2] + 'm',
      notes[3],
      notes[4],
      notes[5] + 'm',
      notes[6] + 'dim'
    ];
  }
};

export const getChordNotes = (chordName: string): number[] => {
  if (!chordName) return [];
  
  const name = chordName.trim();
  if (name.length === 0) return [];
  
  let root = name.charAt(0).toUpperCase();
  let rest = name.slice(1);
  
  if (rest.startsWith('#') || rest.toLowerCase().startsWith('b')) {
    root += rest.charAt(0).toUpperCase();
    rest = rest.slice(1);
  }
  
  // Normaliza o root com letra maiúscula para os flats ("Db" -> "DB")
  if (root.endsWith('b')) {
    root = root.substring(0, 1) + 'B';
  }
  
  const baseMidi = ROOT_MIDI[root];
  if (baseMidi === undefined) return [];
  
  // Transpõe o acorde para a oitava 3 para um som encorpado de acompanhamento
  const rootMidi = baseMidi - 12;
  
  const isDiminished = rest.toLowerCase().includes('dim') || rest.includes('º') || rest.includes('°');
  const isHalfDiminished = rest.toLowerCase().includes('m7b5') || rest.includes('ø');
  const isMinor = rest.toLowerCase().includes('m') && !rest.toLowerCase().includes('maj') && !isDiminished && !isHalfDiminished;
  const isAugmented = rest.toLowerCase().includes('aug') || rest.includes('+');
  const isSuspended = rest.toLowerCase().includes('sus');
  
  let third = 4;
  let fifth = 7;
  
  if (isMinor) {
    third = 3;
  } else if (isDiminished || isHalfDiminished) {
    third = 3;
    fifth = 6;
  } else if (isAugmented) {
    third = 4;
    fifth = 8;
  } else if (isSuspended) {
    third = rest.includes('2') ? 2 : 5; // sus2 ou sus4
  }
  
  const notes = [rootMidi, rootMidi + third, rootMidi + fifth];
  
  // Extensões de Sétima (7 / maj7 / 7M)
  const has7 = rest.includes('7');
  const isMaj7 = rest.toLowerCase().includes('maj7') || rest.includes('7M') || rest.toLowerCase().includes('maj');
  
  if (has7 || isMaj7) {
    if (isHalfDiminished) {
      notes.push(rootMidi + 10); // m7b5 tem sétima menor
    } else if (isDiminished) {
      notes.push(rootMidi + 9); // dim7 tem sétima diminuta
    } else if (isMinor) {
      notes.push(rootMidi + 10); // m7
    } else if (isMaj7) {
      notes.push(rootMidi + 11); // maj7 / 7M
    } else {
      notes.push(rootMidi + 10); // 7 dominante
    }
  }
  
  // Extensões de Nona (9)
  if (rest.includes('9')) {
    notes.push(rootMidi + 14);
  }
  
  // Extensões de Décima Primeira (11)
  if (rest.includes('11')) {
    notes.push(rootMidi + 17);
  }
  
  // Extensões de Décima Terceira (13)
  if (rest.includes('13')) {
    notes.push(rootMidi + 21);
  }
  
  return notes;
};

export const midiToFreq = (midi: number): number => {
  return 440 * Math.pow(2, (midi - 69) / 12);
};

export const playChord = async (chordName: string, duration = 1.0): Promise<void> => {
  const notes = getChordNotes(chordName);
  if (notes.length === 0) {
    // Silêncio / Acorde não reconhecido
    return new Promise((resolve) => setTimeout(resolve, duration * 1000));
  }
  
  const playPromises = notes.map((note) => {
    const freq = midiToFreq(note);
    return audioSynthesizer.playNote(freq, duration);
  });
  
  await Promise.all(playPromises);
};

export interface PlaybackItem {
  sectionId: string;
  sectionIndex: number;
  sectionType: string;
  chordIndex: number;
  chord: string;
  duration: number; // Duração em tempos (beats)
  bpm: number;
}

export class ChordSynthesizer {
  private isPlaying = false;
  private onStepCallback: ((item: PlaybackItem) => void) | null = null;
  private onFinishedCallback: (() => void) | null = null;

  onStep(cb: (item: PlaybackItem) => void) {
    this.onStepCallback = cb;
  }

  onFinished(cb: () => void) {
    this.onFinishedCallback = cb;
  }

  stop() {
    this.isPlaying = false;
    audioSynthesizer.stopAll();
  }

  get active(): boolean {
    return this.isPlaying;
  }

  async playSong(items: PlaybackItem[]) {
    this.stop();
    this.isPlaying = true;

    for (const item of items) {
      if (!this.isPlaying) break;

      if (this.onStepCallback) {
        this.onStepCallback(item);
      }

      const beatDurationSeconds = 60 / item.bpm;
      const durationSeconds = item.duration * beatDurationSeconds;

      await playChord(item.chord, durationSeconds);
    }

    this.isPlaying = false;
    if (this.onFinishedCallback) {
      this.onFinishedCallback();
    }
  }
}

export const chordSynthesizer = new ChordSynthesizer();
