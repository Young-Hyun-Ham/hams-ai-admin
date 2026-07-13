import { create } from 'zustand';

import { User, UserField } from '../types/user';

export interface MenuAccess {
  menu: string;
  access: boolean;
}

interface UserStore {
  users: User[];
  originalUsers: User[];
  setInitialUsers: (users: User[]) => void;
  setUsers: (users: User[]) => void;
  addUser: (user: User) => void;
  removeUser: (id: string) => void;
  updateUser: (id: string, field: keyof User, value: any) => void;
  getInsertUsers: () => User[];
  getUpdateUsers: () => User[];

  selectedUserId: string | null;
  setSelectedUserId: (id: string | null) => void;

  menuAccess: MenuAccess[];
  setMenuAccess: (data: MenuAccess[]) => void;
  isDirty: boolean;
  setDirty: () => void;
  checkUnsavedChanges: () => boolean;
}

export const useUserStore = create<UserStore>((set, get) => ({
  users: [],
  originalUsers: [],

  setInitialUsers: (users) =>
    set({
      users: users,
      originalUsers: JSON.parse(JSON.stringify(users)),
      isDirty: false,
    }),
  isDirty: false,
  setUsers: (data) => set({ users: data, isDirty: false }),
  addUser: (user) => set({ users: [...get().users, user], isDirty: true }),

  removeUser: (id) => {
    set((state) => {
      return {
        users: state.users.filter((u) => u.id !== id),
      };
    });
    get().checkUnsavedChanges();
  },

  updateUser: (id, field, value) => {
    set({
      users: get().users.map((r) => {
        if (r.id !== id) return r;

        const updated = {
          ...r,
          [field]: value,
        };

        if (r.rowStatus !== 'I') {
          const original = get().originalUsers.find((o) => o.id === id);
          if (!original) {
            updated.rowStatus = 'U';
            return updated;
          }
          const hasChanged = (Object.keys(updated) as UserField[]).some(
            (key) => {
              if (key === 'rowStatus' || key === 'lang_tp_cd') return false;
              return updated[key] !== original[key];
            },
          );
          updated.rowStatus = hasChanged ? 'U' : 'S';
        }

        return updated;
      }),
    });
    get().checkUnsavedChanges();
  },
  getInsertUsers: () => get().users.filter((u) => u.rowStatus === 'I'),
  getUpdateUsers: () => get().users.filter((u) => u.rowStatus === 'U'),

  selectedUserId: null,
  setSelectedUserId: (id) => set({ selectedUserId: id }),

  menuAccess: [],
  setMenuAccess: (data) => set({ menuAccess: data }),
  setDirty: () => set({ isDirty: true }),
  checkUnsavedChanges: () => {
    const userChanges = get().users.some((u) => u.rowStatus !== 'S');
    set({ isDirty: userChanges });
    return userChanges;
  },
}));
