import type { Composition } from 'src/components/models';

export interface ICompositionService {
  getAll(): Promise<Composition[]>;
  getById(id: string): Promise<Composition | null>;
  create(composition: Omit<Composition, 'id'>): Promise<Composition>;
  update(composition: Composition): Promise<void>;
  delete(id: string): Promise<void>;
  uploadAudio(
    compositionId: string,
    sectionId: string,
    versionId: string,
    audioBlob: Blob,
  ): Promise<string>;
}
