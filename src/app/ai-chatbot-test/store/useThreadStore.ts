import { create } from 'zustand';
import { ChatMessage, Thread } from '@/lib/types/chat_v2';

interface ThreadState {
  threadHistory: Thread[];
  currentThreadId: string | null;

  // Getters
  getCurrentThread: () => Thread | null;

  // Mutations
  createThread: (
    threadID: string,
    name: string,
    description?: string,
  ) => string;
  addThread: (thread: Thread) => void;
  renameThread: (threadId: string, name: string) => void;
  removeThread: (threadId: string) => void;
  setCurrentThread: (threadId: string) => void;
  addMessage: (message: ChatMessage) => void;
  addMessages: (messages: ChatMessage[]) => void;
  clear: () => void;
  setThreadHistorys: (threadHistorys: Thread[]) => void;
  setCurrentThreadId: (currentThreadId: string | null) => void;
  clearMessageThread: (threadId: string) => void;
  updateThreadId: (newId: string) => void;
  updateMessageChatId: (oldId: string, newId: string) => void;
}

export const useThreadStore = create<ThreadState>((set, get) => ({
  threadHistory: [],
  currentThreadId: null,

  getCurrentThread: () => {
    const { currentThreadId, threadHistory } = get();
    if (!currentThreadId) return null;
    return threadHistory.find((t) => t.threadId === currentThreadId) || null;
  },

  createThread: (threadID, name, description = '') => {
    const now = new Date();
    const threadId = threadID;
    const newThread: Thread = {
      threadId,
      name,
      description,
      createdAt: now,
      updatedAt: now,
      messages: [],
    };
    set((state) => ({
      threadHistory: [newThread, ...state.threadHistory],
      currentThreadId: threadId,
    }));
    return threadId;
  },

  addThread: (thread: Thread) =>
    set((state) => ({
      threadHistory: [...state.threadHistory, thread],
      currentThreadId: thread.threadId,
    })),

  // ── findIndex: chỉ clone thread cần rename, không map toàn bộ ──
  renameThread: (threadId: string, name: string) =>
    set((state) => {
      const idx = state.threadHistory.findIndex((t) => t.threadId === threadId);
      if (idx === -1) return state;

      const newHistory = [...state.threadHistory];
      newHistory[idx] = { ...newHistory[idx], name, updatedAt: new Date() };
      return { threadHistory: newHistory };
    }),

  removeThread: (threadId: string) =>
    set((state) => {
      const filtered = state.threadHistory.filter(
        (t) => t.threadId !== threadId,
      );
      const isRemovingCurrent = state.currentThreadId === threadId;
      return {
        threadHistory: filtered,
        currentThreadId: isRemovingCurrent
          ? filtered.length > 0
            ? filtered[filtered.length - 1].threadId
            : null
          : state.currentThreadId,
      };
    }),

  setCurrentThread: (threadId: string) =>
    set((state) => ({
      currentThreadId: state.threadHistory.some((t) => t.threadId === threadId)
        ? threadId
        : state.currentThreadId,
    })),

  // ── findIndex: chỉ clone thread hiện tại, không map toàn bộ ──
  addMessage: (message: ChatMessage) =>
    set((state) => {
      const { currentThreadId, threadHistory } = state;
      const idx = threadHistory.findIndex(
        (t) => t.threadId === currentThreadId,
      );
      if (idx === -1) return state;

      const thread = threadHistory[idx];
      const newHistory = [...threadHistory];
      newHistory[idx] = {
        ...thread,
        messages: [...thread.messages, message],
        updatedAt: new Date(),
      };
      return { threadHistory: newHistory };
    }),

  // ── findIndex: tương tự addMessage ──
  addMessages: (messages: ChatMessage[]) =>
    set((state) => {
      const { currentThreadId, threadHistory } = state;
      const idx = threadHistory.findIndex(
        (t) => t.threadId === currentThreadId,
      );
      if (idx === -1) return state;

      const thread = threadHistory[idx];
      const newHistory = [...threadHistory];
      newHistory[idx] = {
        ...thread,
        messages: [...thread.messages, ...messages],
        updatedAt: new Date(),
      };
      return { threadHistory: newHistory };
    }),

  clear: () => set({ threadHistory: [], currentThreadId: null }),
  setThreadHistorys: (threadHistory) => set({ threadHistory }),
  setCurrentThreadId: (currentThreadId) => set({ currentThreadId }),

  // ── findIndex: chỉ clone thread cần xoá messages ──
  clearMessageThread: (threadId: string) =>
    set((state) => {
      const idx = state.threadHistory.findIndex((t) => t.threadId === threadId);
      if (idx === -1) return state;

      const newHistory = [...state.threadHistory];
      newHistory[idx] = {
        ...newHistory[idx],
        messages: [],
        updatedAt: new Date(),
      };
      return { threadHistory: newHistory };
    }),

  updateThreadId: (newId: string) =>
    set((state) => {
      const idx = state.threadHistory.findIndex((t) =>
        t.threadId.startsWith('new-'),
      );
      if (idx === -1) return state;

      const newHistory = [...state.threadHistory];
      newHistory[idx] = { ...newHistory[idx], threadId: newId };
      return {
        threadHistory: newHistory,
        currentThreadId: newId,
      };
    }),

  updateMessageChatId: (oldId: string, newId: string) =>
    set((state) => {
      const { currentThreadId, threadHistory } = state;
      const tIdx = threadHistory.findIndex(
        (t) => t.threadId === currentThreadId,
      );
      if (tIdx === -1) return state;

      const thread = threadHistory[tIdx];
      const mIdx = thread.messages.findIndex((m) => m.chatId === oldId);
      if (mIdx === -1) return state;

      const newMessages = [...thread.messages];
      newMessages[mIdx] = { ...newMessages[mIdx], chatId: newId };

      const newHistory = [...threadHistory];
      newHistory[tIdx] = { ...thread, messages: newMessages };

      return { threadHistory: newHistory };
    }),
}));
