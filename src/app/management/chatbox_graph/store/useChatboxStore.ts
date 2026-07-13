import { create } from 'zustand';
import { ChatMessage } from '@/lib/types/chat_v2';

export interface LogicMapping {
  id: string;
  title: string;
  target: string;
  date: string;
}

export type TabType = 'source' | 'mapping' | 'explorer';
export type CitationIdType = 'ref-1' | 'ref-2' | 'ref-3';

interface ChatboxState {
  // Navigation & View States
  activeTab: TabType;
  selectedCitationId: CitationIdType;

  // Logic mapping data
  mappings: LogicMapping[];

  // Chat States
  messages: ChatMessage[];
  currentThreadId: string | null;
  isAwaitingResponse: boolean;
  waitingText: string;

  // Actions
  setActiveTab: (tab: TabType) => void;
  setSelectedCitationId: (id: CitationIdType) => void;
  addMapping: (mapping: Omit<LogicMapping, 'id' | 'date'>) => void;

  // Chat Actions
  createThread: (id: string) => void;
  setCurrentThread: (id: string | null) => void;
  addMessage: (msg: ChatMessage) => void;
  updateMessageChatId: (oldId: string, newId: string) => void;
  updateThreadId: (id: string) => void;
  setAwaitingResponse: (status: boolean) => void;
  setWaitingText: (text: string) => void;
  clearMessages: () => void;
}

export const useChatboxStore = create<ChatboxState>((set) => ({
  activeTab: 'source',
  selectedCitationId: 'ref-1',
  mappings: [
    {
      id: 'map-1',
      title: 'M&R Repair Expense Approval Logic',
      target: 'DOC-MNR-04',
      date: '2024-05-18',
    },
  ],
  messages: [],
  currentThreadId: null,
  isAwaitingResponse: false,
  waitingText: '',

  setActiveTab: (tab) => set({ activeTab: tab }),

  setSelectedCitationId: (id) =>
    set({ selectedCitationId: id, activeTab: 'source' }),

  addMapping: (mapping) =>
    set((state) => {
      const newMapping: LogicMapping = {
        id: `map-${Date.now()}`,
        title: mapping.title,
        target: mapping.target,
        date: new Date().toISOString().split('T')[0],
      };
      return {
        mappings: [newMapping, ...state.mappings],
      };
    }),

  createThread: (id) => set({ currentThreadId: id, messages: [] }),
  setCurrentThread: (id) => set({ currentThreadId: id }),
  addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
  updateMessageChatId: (oldId, newId) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.chatId === oldId ? { ...m, chatId: newId } : m,
      ),
    })),
  updateThreadId: (id) => set({ currentThreadId: id }),
  setAwaitingResponse: (status) => set({ isAwaitingResponse: status }),
  setWaitingText: (text) => set({ waitingText: text }),
  clearMessages: () => set({ messages: [] }),
}));
