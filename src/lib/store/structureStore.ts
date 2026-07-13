import { create } from 'zustand';

import { Attribute, Structure } from '../types/structure';
import { Option } from '../types/chunk';

const isRowFullyReverted = (updatedData: any, originalData: any) => {
  if (!originalData) return false;

  for (const key in originalData) {
    if (key != 'attributesCount' && updatedData[key] !== originalData[key]) {
      return false;
    }
  }
  return true;
};

interface StructureState {
  structures: Structure[];
  attributes: Attribute[];
  selectedStructureId: string | null;
  isDirty: boolean;
  typeOptions: Option[];
  uiComponentOptions: Option[];
  // Actions
  selectStructure: (id: string | null) => void;
  checkUnsavedChanges: () => void;
  addStructure: () => void;
  updateStructure: (
    id: string,
    field: keyof Structure['originalData'],
    newValue: any,
  ) => void;
  deleteStructure: (id: string) => void;

  addAttribute: () => void;
  updateAttribute: (
    id: string,
    field: keyof Attribute['originalData'],
    newValue: any,
  ) => void;
  deleteAttribute: (id: string) => void;

  setTypeOptions: (options: Option[]) => void;
  setUIComponentOptions: (options: Option[]) => void;
}

export const structureStore = create<StructureState>((set, get) => ({
  structures: [],
  attributes: [],
  selectedStructureId: null,
  isDirty: false,
  typeOptions: [],
  uiComponentOptions: [],

  selectStructure: (id) => set({ selectedStructureId: id }),

  checkUnsavedChanges: () => {
    const { structures, attributes } = get();
    const structureDirty = structures.some(
      (s) => s.crudStatus === 'I' || s.crudStatus === 'U',
    );
    const attributeDirty = attributes.some(
      (a) => a.crudStatus === 'I' || a.crudStatus === 'U',
    );
    const dirty = structureDirty || attributeDirty;

    if (dirty !== get().isDirty) {
      set({ isDirty: dirty });
    }
  },

  addStructure: () =>
    set((state) => {
      const newId = `new_${Date.now()}`;
      const initialData = {
        id: `new_${Date.now()}`,
        typeCd: '',
        typeNm: '',
        attributesCount: 0,
      };
      const newStructure: Structure = {
        ...initialData,
        status: 'Y',
        crudStatus: 'I',
        originalData: initialData as Omit<
          Structure,
          'crudStatus' | 'originalData'
        >,
      };
      return {
        structures: [...state.structures, newStructure],
        selectedStructureId: newId,
        isDirty: true,
      };
    }),

  updateStructure: (
    id: string,
    field: keyof Structure['originalData'],
    newValue: any,
  ) => {
    set((state) => {
      const updatedStructures = state.structures.map((s) => {
        if (s.id === id) {
          let newCrudStatus = s.crudStatus;

          if (s.crudStatus !== 'I') {
            const rowAfterUpdate = { ...s, [field]: newValue };
            newCrudStatus = 'U';
            if (isRowFullyReverted(rowAfterUpdate, s.originalData)) {
              newCrudStatus = 'O';
            }
          }
          return {
            ...s,
            [field]: newValue,
            crudStatus: newCrudStatus,
          };
        }
        return s;
      });
      return {
        structures: updatedStructures,
      };
    });

    get().checkUnsavedChanges();
  },

  deleteStructure: (id) => {
    set((state) => ({
      structures: state.structures.filter((s) => s.id !== id),
      attributes: state.attributes.filter((a) => a.structureId !== id),
      selectedStructureId:
        state.selectedStructureId === id ? null : state.selectedStructureId,
    }));
    get().checkUnsavedChanges();
  },

  addAttribute: () => {
    set((state) => {
      if (!state.selectedStructureId) return state;

      if (state.attributes.length >= 10) {
        return state;
      }
      const existingSequences = new Set<number>();
      state.attributes.forEach((attr) => {
        const match = attr.columnName.match(/ATTR_VAL(\d+)/);
        if (match) {
          existingSequences.add(parseInt(match[1]));
        }
      });
      let newColumnSeq = 0;
      for (let i = 1; i <= 10; i++) {
        if (!existingSequences.has(i)) {
          newColumnSeq = i;
          break;
        }
      }
      const initialData = {
        id: `new_${Date.now()}`,
        structureId: state.selectedStructureId,
        labelName: '',
        uiComponentCd: '',
        uiComponentNm: '',
        attribute_seq: newColumnSeq,
        required: false,
        columnName: `ATTR_VAL${newColumnSeq}`,
      };
      const newAttr: Attribute = {
        ...initialData,
        status: 'Y',
        crudStatus: 'I',
        originalData: initialData as Omit<
          Attribute,
          'crudStatus' | 'originalData'
        >,
      };

      const updatedStructures = state.structures.map((s) =>
        s.id === state.selectedStructureId
          ? { ...s, attributesCount: s.attributesCount + 1 }
          : s,
      );

      return {
        structures: updatedStructures,
        attributes: [...state.attributes, newAttr],
        isDirty: true,
      };
    });
  },

  updateAttribute: (
    id: string,
    field: keyof Attribute['originalData'],
    newValue: any,
  ) => {
    set((state) => {
      const updatedAttributes = state.attributes.map((a) => {
        if (a.id === id) {
          let newCrudStatus = a.crudStatus;

          if (a.crudStatus !== 'I') {
            const rowAfterUpdate = { ...a, [field]: newValue };
            newCrudStatus = 'U';
            if (isRowFullyReverted(rowAfterUpdate, a.originalData)) {
              newCrudStatus = 'O';
            }
          }

          return {
            ...a,
            [field]: newValue,
            crudStatus: newCrudStatus,
          };
        }
        return a;
      });
      return { attributes: updatedAttributes };
    });

    get().checkUnsavedChanges();
  },

  deleteAttribute: (id) => {
    set((state) => {
      const attrToDelete = state.attributes.find((a) => a.id === id);
      if (!attrToDelete) return state;

      const updatedStructures = state.structures.map((s) =>
        s.id === attrToDelete.structureId
          ? { ...s, attributesCount: Math.max(0, s.attributesCount - 1) }
          : s,
      );

      return {
        structures: updatedStructures,
        attributes: state.attributes.filter((a) => a.id !== id),
      };
    });
    get().checkUnsavedChanges();
  },

  setTypeOptions: (options) => set({ typeOptions: options }),
  setUIComponentOptions: (options) => set({ uiComponentOptions: options }),
}));
