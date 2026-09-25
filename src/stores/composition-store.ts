import { defineStore } from 'pinia';
import { ref, watch } from 'vue';
import type { Composition, Section, SectionVersion, SectionType, StructureDefinition } from 'src/components/models';
import { compositionService } from 'src/services';

export const useCompositionStore = defineStore('composition', () => {
  const compositions = ref<Composition[]>([]);
  const activeComposition = ref<Composition | null>(null);
  const isLoading = ref(false);
  const isSaving = ref(false);

  let autosaveTimeout: ReturnType<typeof setTimeout> | null = null;
  let preventAutosave = false;

  const fetchCompositions = async () => {
    isLoading.value = true;
    try {
      compositions.value = await compositionService.getAll();
    } catch (e) {
      console.error('Erro ao buscar composições:', e);
    } finally {
      isLoading.value = false;
    }
  };

  const selectComposition = async (id: string) => {
    preventAutosave = true;
    isLoading.value = true;
    try {
      const comp = await compositionService.getById(id);
      activeComposition.value = comp;
    } catch (e) {
      console.error('Erro ao selecionar composição:', e);
    } finally {
      isLoading.value = false;
      // Pequeno delay para reativar o autosave após renderização e mudanças de reatividade
      setTimeout(() => {
        preventAutosave = false;
      }, 300);
    }
  };

  const createComposition = async (title: string) => {
    isLoading.value = true;
    try {
      const newComp: Omit<Composition, 'id'> = {
        title,
        status: 'DRAFT',
        freewritingText: '',
        colorMap: {
          INTRO: '#78909C',
          VERSE: '#42A5F5',
          PRE_CHORUS: '#26A69A',
          CHORUS: '#EF5350',
          BRIDGE: '#AB47BC',
          OUTRO: '#5C6BC0',
        },
        sections: [],
        structures: [
          { id: 'INTRO', name: 'Introdução', color: '#78909C', isBuiltin: true },
          { id: 'VERSE', name: 'Verso', color: '#42A5F5', isBuiltin: true },
          { id: 'PRE_CHORUS', name: 'Pré-Refrão', color: '#26A69A', isBuiltin: true },
          { id: 'CHORUS', name: 'Refrão', color: '#EF5350', isBuiltin: true },
          { id: 'BRIDGE', name: 'Ponte', color: '#AB47BC', isBuiltin: true },
          { id: 'OUTRO', name: 'Finalização', color: '#5C6BC0', isBuiltin: true },
        ],
      };
      const created = await compositionService.create(newComp);
      compositions.value.push(created);
      activeComposition.value = created;
      return created;
    } catch (e) {
      console.error('Erro ao criar composição:', e);
      throw e;
    } finally {
      isLoading.value = false;
    }
  };

  const deleteComposition = async (id: string) => {
    isLoading.value = true;
    try {
      await compositionService.delete(id);
      compositions.value = compositions.value.filter((c) => c.id !== id);
      if (activeComposition.value?.id === id) {
        activeComposition.value = null;
      }
    } catch (e) {
      console.error('Erro ao deletar composição:', e);
    } finally {
      isLoading.value = false;
    }
  };

  const saveActiveComposition = async () => {
    if (!activeComposition.value || !activeComposition.value.id) return;
    isSaving.value = true;
    try {
      await compositionService.update(activeComposition.value);
      const idx = compositions.value.findIndex((c) => c.id === activeComposition.value?.id);
      if (idx !== -1) {
        compositions.value[idx] = { ...activeComposition.value };
      }
    } finally {
      isSaving.value = false;
    }
  };

  const updateCompositionKey = (key: string) => {
    if (activeComposition.value) {
      activeComposition.value.key = key;
    }
  };

  // Fluxo de autosave automático debounced
  const triggerAutosave = () => {
    if (preventAutosave) return;
    if (autosaveTimeout) {
      clearTimeout(autosaveTimeout);
    }
    autosaveTimeout = setTimeout(() => {
      void saveActiveComposition();
    }, 1500); // Salva 1.5s após a última digitação
  };

  watch(
    activeComposition,
    () => {
      triggerAutosave();
    },
    { deep: true },
  );

  // Ações de Seções
  const addSection = (type: SectionType) => {
    if (!activeComposition.value) return;
    const newSection: Section = {
      id: `sec_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      type,
      order: activeComposition.value.sections.length + 1,
      chordProgression: '',
      activeVersionId: '',
      versions: [],
    };
    const initialVersion: SectionVersion = {
      id: `ver_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      lyrics: '',
      melodyNotes: '',
    };
    newSection.versions.push(initialVersion);
    newSection.activeVersionId = initialVersion.id;

    activeComposition.value.sections.push(newSection);
  };

  const updateSectionsOrder = (sections: Section[]) => {
    if (!activeComposition.value) return;
    activeComposition.value.sections = sections.map((sec, idx) => ({
      ...sec,
      order: idx + 1,
    }));
  };

  const deleteSection = (sectionId: string) => {
    if (!activeComposition.value) return;
    activeComposition.value.sections = activeComposition.value.sections
      .filter((sec) => sec.id !== sectionId)
      .map((sec, idx) => ({ ...sec, order: idx + 1 }));
  };

  const addSectionVersion = (sectionId: string) => {
    if (!activeComposition.value) return;
    const section = activeComposition.value.sections.find((s) => s.id === sectionId);
    if (!section) return;

    const newVersion: SectionVersion = {
      id: `ver_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
      lyrics: '',
      melodyNotes: '',
    };
    section.versions.push(newVersion);
    section.activeVersionId = newVersion.id;
  };

  const deleteSectionVersion = (sectionId: string, versionId: string) => {
    if (!activeComposition.value) return;
    const section = activeComposition.value.sections.find((s) => s.id === sectionId);
    if (!section || section.versions.length <= 1) return;

    section.versions = section.versions.filter((v) => v.id !== versionId);
    if (section.activeVersionId === versionId) {
      section.activeVersionId = section.versions[0]!.id;
    }
  };

  const selectSectionVersion = (sectionId: string, versionId: string) => {
    if (!activeComposition.value) return;
    const section = activeComposition.value.sections.find((s) => s.id === sectionId);
    if (section) {
      section.activeVersionId = versionId;
    }
  };

  const updateSectionVersionContent = (
    sectionId: string,
    versionId: string,
    content: { lyrics?: string; melodyNotes?: string },
  ) => {
    if (!activeComposition.value) return;
    const section = activeComposition.value.sections.find((s) => s.id === sectionId);
    if (!section) return;
    const version = section.versions.find((v) => v.id === versionId);
    if (!version) return;

    if (content.lyrics !== undefined) version.lyrics = content.lyrics;
    if (content.melodyNotes !== undefined) version.melodyNotes = content.melodyNotes;
  };

  const updateSectionType = (sectionId: string, type: SectionType) => {
    if (!activeComposition.value) return;
    const section = activeComposition.value.sections.find((s) => s.id === sectionId);
    if (section) {
      section.type = type;
    }
  };

  const updateSectionChords = (sectionId: string, chords: string) => {
    if (!activeComposition.value) return;
    const section = activeComposition.value.sections.find((s) => s.id === sectionId);
    if (section) {
      section.chordProgression = chords;
    }
  };

  const updateSectionBpm = (sectionId: string, bpm: number) => {
    if (!activeComposition.value) return;
    const section = activeComposition.value.sections.find((s) => s.id === sectionId);
    if (section) {
      section.bpm = bpm;
    }
  };

  const updateCompositionBpm = (bpm: number) => {
    if (activeComposition.value) {
      activeComposition.value.bpm = bpm;
    }
  };

  const updateSectionCustomBpm = (sectionId: string, customBpm: boolean) => {
    if (activeComposition.value) {
      const section = activeComposition.value.sections.find((s) => s.id === sectionId);
      if (section) {
        section.customBpm = customBpm;
        if (!customBpm) {
          delete section.bpm;
        } else {
          section.bpm = activeComposition.value.bpm || 120;
        }
      }
    }
  };

  const uploadVersionAudio = async (sectionId: string, versionId: string, audioBlob: Blob) => {
    if (!activeComposition.value || !activeComposition.value.id) return;
    const section = activeComposition.value.sections.find((s) => s.id === sectionId);
    if (!section) return;
    const version = section.versions.find((v) => v.id === versionId);
    if (!version) return;

    try {
      const audioUrl = await compositionService.uploadAudio(
        activeComposition.value.id,
        sectionId,
        versionId,
        audioBlob,
      );
      version.audioUrl = audioUrl;
      await saveActiveComposition();
    } catch (e) {
      console.error('Erro ao salvar áudio da versão:', e);
    }
  };

  const updateColorMap = (type: SectionType, color: string) => {
    if (!activeComposition.value) return;
    activeComposition.value.colorMap[type] = color;
    // Sync into structures color too
    const struct = activeComposition.value.structures?.find((s) => s.id === type);
    if (struct) struct.color = color;
  };

  // ── Structure Management ──

  const ensureStructures = () => {
    if (!activeComposition.value) return;
    if (!activeComposition.value.structures) {
      activeComposition.value.structures = [
        { id: 'INTRO', name: 'Introdução', color: '#78909C', isBuiltin: true },
        { id: 'VERSE', name: 'Verso', color: '#42A5F5', isBuiltin: true },
        { id: 'PRE_CHORUS', name: 'Pré-Refrão', color: '#26A69A', isBuiltin: true },
        { id: 'CHORUS', name: 'Refrão', color: '#EF5350', isBuiltin: true },
        { id: 'BRIDGE', name: 'Ponte', color: '#AB47BC', isBuiltin: true },
        { id: 'OUTRO', name: 'Finalização', color: '#5C6BC0', isBuiltin: true },
      ];
    }
  };

  const addStructure = (name: string, color: string) => {
    if (!activeComposition.value) return;
    ensureStructures();
    const id = `CUSTOM_${Date.now()}_${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
    const struct: StructureDefinition = { id, name, color, isBuiltin: false };
    activeComposition.value.structures.push(struct);
    activeComposition.value.colorMap[id] = color;
  };

  const updateStructure = (id: string, changes: Partial<Pick<StructureDefinition, 'name' | 'color'>>) => {
    if (!activeComposition.value) return;
    ensureStructures();
    const struct = activeComposition.value.structures.find((s) => s.id === id);
    if (!struct) return;
    if (changes.name !== undefined) struct.name = changes.name;
    if (changes.color !== undefined) {
      struct.color = changes.color;
      activeComposition.value.colorMap[id] = changes.color;
    }
  };

  const deleteStructure = (id: string) => {
    if (!activeComposition.value) return;
    activeComposition.value.structures = activeComposition.value.structures.filter((s) => s.id !== id);
    delete activeComposition.value.colorMap[id];
  };


  return {
    compositions,
    activeComposition,
    isLoading,
    isSaving,
    fetchCompositions,
    selectComposition,
    createComposition,
    deleteComposition,
    saveActiveComposition,
    updateCompositionKey,
    addSection,
    updateSectionsOrder,
    deleteSection,
    addSectionVersion,
    deleteSectionVersion,
    selectSectionVersion,
    updateSectionVersionContent,
    updateSectionType,
    updateSectionChords,
    updateSectionBpm,
    updateCompositionBpm,
    updateSectionCustomBpm,
    uploadVersionAudio,
    updateColorMap,
    addStructure,
    updateStructure,
    deleteStructure,
  };
});
