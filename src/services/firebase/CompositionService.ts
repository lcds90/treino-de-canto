import { collection, getDocs, doc, setDoc, deleteDoc, getDoc, addDoc } from 'firebase/firestore';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { db, auth } from 'src/boot/firebase';
import type { Composition } from 'src/components/models';
import type { ICompositionService } from '../interfaces/ICompositionService';
import type { ILogger } from '../interfaces/ILogger';

/**
 * Aguarda o Firebase Auth inicializar e retorna o usuário atual.
 * Necessário porque `auth.currentUser` é null durante os primeiros ciclos
 * da aplicação (race condition de inicialização do SDK).
 */
const waitForAuth = (): Promise<User | null> =>
  new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(user);
    });
  });

// Helpers para IndexedDB para armazenar os Blobs de áudio localmente no browser
const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('audio_cache_db', 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains('audios')) {
        database.createObjectStore('audios');
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(new Error(request.error ? request.error.message : 'Falha ao abrir IndexedDB'));
  });
};

export const saveAudioToIndexedDB = async (key: string, blob: Blob): Promise<string> => {
  const database = await openDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('audios', 'readwrite');
    const store = tx.objectStore('audios');
    store.put(blob, key);
    tx.oncomplete = () => resolve(`localdb://${key}`);
    tx.onerror = () =>
      reject(new Error(tx.error ? tx.error.message : 'Falha na transação de escrita'));
  });
};

export const getAudioFromIndexedDB = async (key: string): Promise<Blob | null> => {
  const database = await openDB();
  return new Promise((resolve, reject) => {
    const tx = database.transaction('audios', 'readonly');
    const store = tx.objectStore('audios');
    const request = store.get(key);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () =>
      reject(new Error(request.error ? request.error.message : 'Falha na leitura'));
    tx.onerror = () =>
      reject(new Error(tx.error ? tx.error.message : 'Falha na transação de leitura'));
  });
};

export class FirebaseCompositionService implements ICompositionService {
  constructor(private logger: ILogger) {}

  private async getCompositionsCollection() {
    const user = await waitForAuth();
    if (!user) throw new Error('Usuário não autenticado');
    return collection(db, 'users', user.uid, 'compositions');
  }

  private async getCompositionDoc(id: string) {
    const user = await waitForAuth();
    if (!user) throw new Error('Usuário não autenticado');
    return doc(db, 'users', user.uid, 'compositions', id);
  }

  async getAll(): Promise<Composition[]> {
    return this.logger.track('GET_ALL_COMPOSITIONS', 'compositions', null, async () => {
      const user = await waitForAuth();
      if (!user) return [];
      const col = await this.getCompositionsCollection();
      const querySnapshot = await getDocs(col);
      return querySnapshot.docs.map((doc) => ({
        ...doc.data(),
        id: doc.id,
      })) as Composition[];
    });
  }

  async getById(id: string): Promise<Composition | null> {
    return this.logger.track('GET_COMPOSITION_BY_ID', `compositions/${id}`, null, async () => {
      const docRef = await this.getCompositionDoc(id);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        return {
          ...docSnap.data(),
          id: docSnap.id,
        } as Composition;
      }
      return null;
    });
  }

  async create(composition: Omit<Composition, 'id'>): Promise<Composition> {
    return this.logger.track('CREATE_COMPOSITION', 'compositions', composition, async () => {
      const dataToSave: Record<string, unknown> = { ...composition };
      delete dataToSave.id;

      const now = new Date().toISOString();
      dataToSave.createdAt = now;
      dataToSave.updatedAt = now;

      const col = await this.getCompositionsCollection();
      const docRef = await addDoc(col, dataToSave);
      return { ...dataToSave, id: docRef.id } as Composition;
    });
  }

  async update(composition: Composition): Promise<void> {
    if (!composition.id) throw new Error('ID da composição não fornecido para atualização');
    return this.logger.track(
      'UPDATE_COMPOSITION',
      `compositions/${composition.id}`,
      composition,
      async () => {
        const docRef = await this.getCompositionDoc(composition.id!);
        const dataToUpdate: Record<string, unknown> = { ...composition };
        delete dataToUpdate.id;

        dataToUpdate.updatedAt = new Date().toISOString();

        await setDoc(docRef, dataToUpdate, { merge: true });
      },
    );
  }

  async delete(id: string): Promise<void> {
    return this.logger.track('DELETE_COMPOSITION', `compositions/${id}`, null, async () => {
      const docRef = await this.getCompositionDoc(id);
      await deleteDoc(docRef);
    });
  }

  async uploadAudio(
    compositionId: string,
    sectionId: string,
    versionId: string,
    audioBlob: Blob,
  ): Promise<string> {
    return this.logger.track(
      'UPLOAD_AUDIO',
      `compositions/${compositionId}/sections/${sectionId}/versions/${versionId}/audio`,
      null,
      async () => {
        const key = `${compositionId}_${sectionId}_${versionId}`;
        const localUrl = await saveAudioToIndexedDB(key, audioBlob);
        return localUrl;
      },
    );
  }
}
