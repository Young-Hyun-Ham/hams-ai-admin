import { create } from 'zustand';

import {
  ChatMessage,
  Thread,
  ChatAnswer,
  AgentAnswerSource,
  ResponseSource,
  TrackingData,
  DropdownOption,
} from '../types/chat_v2';
import { MasterData } from '../types/commonCode';
import { commonCodeService } from '../api/services/commonCodeService';
import { getCommonOptions } from '../utils/commonCodeUtils';

type SearchMatch = {
  chatId: string;
  section: 'body' | 'source-title' | 'source-content';
  sourceKey?: string; // `${sourceType}:${sourceId}` when section starts with 'source-'
  occurrence: number; // 1-based occurrence within the section text
  unitId?: string;
  localOccurrence?: number;
};

interface ChatStoreState {
  threadHistory: Thread[];
  currentThreadId: string | null;

  // Getters
  getCurrentThread: () => Thread | null;

  // Mutations
  createThread: (
    threadID: string,
    name: string,
    description?: string,
  ) => string; // returns new threadId
  addThread: (thread: Thread) => void;
  renameThread: (threadId: string, name: string) => void;
  removeThread: (threadId: string) => void;
  setCurrentThread: (threadId: string) => void;
  addMessage: (message: ChatMessage) => void; // add to current thread
  addMessages: (messages: ChatMessage[]) => void;
  clear: () => void;
  setThreadHistorys: (threadHistorys: Thread[]) => void;
  setCurrentThreadId: (currentThreadId: string | null) => void;
  clearMessageThread: (threadId: string) => void;

  // UI/Async state
  isLoading: boolean;
  isAwaitingResponse: boolean;
  setIsLoading: (isLoading: boolean) => void;
  setAwaitingResponse: (awaiting: boolean) => void;
  waitingText: string;
  setWaitingText: (text: string) => void;

  // Search state
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  searchCaseSensitive: boolean;
  setSearchCaseSensitive: (v: boolean) => void;
  searchUseRegex: boolean;
  setSearchUseRegex: (v: boolean) => void;

  // Search navigation state
  searchMatches: SearchMatch[]; // flattened occurrences in render order
  setSearchMatches: (matches: SearchMatch[]) => void;
  searchCurrentMatchIndex: number;
  setSearchCurrentMatchIndex: (idx: number) => void;

  // Selection state
  selectedAnswer: ChatAnswer | null;
  selectedAgentAnswerSource: AgentAnswerSource | null;
  selectedSourceTypes: AgentAnswerSource['sourceType'][];
  setSelectedAnswer: (answer: ChatAnswer | null) => void;
  setSelectedAgentAnswerSource: (
    agentAnswerSource: AgentAnswerSource | null,
  ) => void;
  toggleSelectedSourceType: (type: AgentAnswerSource['sourceType']) => void;
  setSelectedSourceTypes: (types: AgentAnswerSource['sourceType'][]) => void;
  selectOnlySourceType: (type: AgentAnswerSource['sourceType']) => void;

  selectedIntentIDs: AgentAnswerSource['inttId'][];
  setSelectedIntentIDs: (types: AgentAnswerSource['inttId'][]) => void;
  selectOnlyIntentID: (type: AgentAnswerSource['inttId']) => void;

  selectedChunkIDs: ResponseSource['unitId'][];
  setSelectedChunkIDs: (types: ResponseSource['unitId'][]) => void;
  selectOnlyChunkID: (type: ResponseSource['unitId']) => void;

  // JSON Viewer state
  isJsonViewerOpen: boolean;
  jsonViewerData: string | null;
  openJsonViewer: (data: string) => void;
  closeJsonViewer: () => void;

  // Tree Viewer state
  isDataTrackingViewer: boolean;
  trackingData: TrackingData | null;
  openDataTrackingViewer: (data: TrackingData) => void;
  closeDataTrackingViewer: () => void;

  updateThreadId: (newId: string) => void;
  updateMessageChatId: (oldId: string, newId: string) => void;

  // Feedback Dropdown Options
  errorTypeOptions: DropdownOption[];
  streamOptions: DropdownOption[];
  moduleOptions: DropdownOption[];
  setModuleOptions: (moduleOptions: DropdownOption[]) => void;
  isLoadingDropdowns: boolean;
  fetchDropdownOptions: () => Promise<void>;
  streamMasterData: MasterData | null;
}

export const useChatStore = create<ChatStoreState>((set, get) => ({
  threadHistory: [],
  currentThreadId: null,
  isAwaitingResponse: false,
  selectedAnswer: null,
  selectedAgentAnswerSource: null,
  selectedSourceTypes: [],
  selectedIntentIDs: [],
  selectedChunkIDs: [],
  isJsonViewerOpen: false,
  jsonViewerData: null,
  isDataTrackingViewer: false,
  trackingData: null,
  searchQuery: '',
  searchCaseSensitive: false,
  searchUseRegex: false,
  searchMatches: [],
  searchCurrentMatchIndex: 0,
  waitingText: '',
  isLoading: false,

  errorTypeOptions: [],
  streamOptions: [],
  moduleOptions: [],
  isLoadingDropdowns: false,
  streamMasterData: null,

  fetchDropdownOptions: async () => {
    if (get().errorTypeOptions.length > 0) return; // Prevent duplicate fetches

    set({ isLoadingDropdowns: true });
    set({ isLoading: true });
    try {
      const [errorTypeOptionData, streamMasterData] = await Promise.all([
        getCommonOptions('ICD00040'),
        commonCodeService.getDataFromCommonCode('ICD00005'),
      ]);
      const errorTypeOptions = errorTypeOptionData?.codes;
      const streamOptions = streamMasterData.codes;
      set({ errorTypeOptions, streamOptions, streamMasterData });
    } catch (e) {
      console.error('Failed to fetch dropdown options', e);
    } finally {
      set({ isLoadingDropdowns: false });
      set({ isLoading: false });
    }
  },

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
      // Reset selection/JSON viewer when a new chat is created
      selectedAnswer: null,
      selectedAgentAnswerSource: null,
      selectedSourceTypes: [],
      selectedIntentIDs: [],
      isJsonViewerOpen: false,
      jsonViewerData: null,
    }));
    return threadId;
  },

  addThread: (thread: Thread) =>
    set((state) => ({
      threadHistory: [...state.threadHistory, thread],
      currentThreadId: thread.threadId,
      // Reset selection/JSON viewer when a new chat is added/opened
      selectedAnswer: null,
      selectedAgentAnswerSource: null,
      selectedSourceTypes: [],
      selectedIntentIDs: [],
      isJsonViewerOpen: false,
      jsonViewerData: null,
    })),

  renameThread: (threadId: string, name: string) =>
    set((state) => ({
      threadHistory: state.threadHistory.map((t) =>
        t.threadId === threadId
          ? { ...t, name: name, updatedAt: new Date() }
          : t,
      ),
    })),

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
      // Reset selection/JSON viewer when switching to another thread
      selectedAnswer: null,
      selectedAgentAnswerSource: null,
      selectedSourceTypes: [],
      selectedIntentIDs: [],
      isJsonViewerOpen: false,
      isDataTrackingViewer: false,
      jsonViewerData: null,
    })),

  addMessage: (message: ChatMessage) =>
    set((state) => {
      const { currentThreadId, threadHistory } = state;
      const didBootstrap = !currentThreadId;

      const updatedHistory = threadHistory.map((t) =>
        t.threadId === currentThreadId
          ? { ...t, messages: [...t.messages, message], updatedAt: new Date() }
          : t,
      );

      return {
        threadHistory: updatedHistory,
        currentThreadId,
        ...(didBootstrap
          ? {
              // Reset selection/JSON viewer when a chat is bootstrapped implicitly
              selectedAnswer: null,
              selectedAgentAnswerSource: null,
              selectedSourceTypes: [],
              selectedIntentIDs: [],
              isJsonViewerOpen: false,
              isDataTrackingViewer: false,
              jsonViewerData: null,
            }
          : {}),
      };
    }),

  addMessages: (messages: ChatMessage[]) =>
    set((state) => {
      const { currentThreadId, threadHistory } = state;
      const didBootstrap = !currentThreadId;

      const updatedHistory = threadHistory.map((t) =>
        t.threadId === currentThreadId
          ? {
              ...t,
              messages: [...t.messages, ...messages],
              updatedAt: new Date(),
            }
          : t,
      );

      return {
        threadHistory: updatedHistory,
        currentThreadId,
        ...(didBootstrap
          ? {
              // Reset selection/JSON viewer when a chat is bootstrapped implicitly
              selectedAnswer: null,
              selectedAgentAnswerSource: null,
              selectedSourceTypes: [],
              selectedIntentIDs: [],
              isJsonViewerOpen: false,
              isDataTrackingViewer: false,
              jsonViewerData: null,
            }
          : {}),
      };
    }),

  setIsLoading: (isLoading: boolean) => set(() => ({ isLoading: isLoading })),

  setAwaitingResponse: (awaiting: boolean) =>
    set(() => ({ isAwaitingResponse: awaiting })),

  setWaitingText: (text) => set({ waitingText: text }),

  setSearchQuery: (q: string) => set(() => ({ searchQuery: q })),
  setSearchCaseSensitive: (v: boolean) =>
    set(() => ({ searchCaseSensitive: v })),
  setSearchUseRegex: (v: boolean) => set(() => ({ searchUseRegex: v })),
  setSearchMatches: (matches: SearchMatch[]) =>
    set(() => ({ searchMatches: matches })),
  setSearchCurrentMatchIndex: (idx: number) =>
    set(() => ({ searchCurrentMatchIndex: idx })),

  setSelectedAnswer: (answer: ChatAnswer | null) =>
    set(() => ({ selectedAnswer: answer })),

  setSelectedAgentAnswerSource: (answer: AgentAnswerSource | null) =>
    set(() => ({ selectedAgentAnswerSource: answer })),

  toggleSelectedSourceType: (type: AgentAnswerSource['sourceType']) =>
    set((state) => {
      const relevantChunkIds: string[] =
        state.selectedAnswer?.agentSources
          ?.filter((s: AgentAnswerSource) => s.sourceType === type)
          .flatMap((s: AgentAnswerSource) =>
            (s.responses ?? [])
              .map((r: any) => r.unitId)
              .filter((id: any) => id !== undefined && id !== null),
          ) ?? [];
      return {
        selectedSourceTypes: [type],
        selectedChunkIDs: relevantChunkIds,
      };
    }),

  setSelectedSourceTypes: (types: AgentAnswerSource['sourceType'][]) =>
    set(() => ({ selectedSourceTypes: Array.from(new Set(types)) })),

  selectOnlySourceType: (type: AgentAnswerSource['sourceType']) =>
    set(() => ({ selectedSourceTypes: [type] })),

  setSelectedIntentIDs: (types: AgentAnswerSource['inttId'][]) =>
    set(() => ({ selectedIntentIDs: Array.from(new Set(types)) })),

  selectOnlyIntentID: (type: AgentAnswerSource['inttId']) =>
    set(() => ({ selectedIntentIDs: [type] })),

  setSelectedChunkIDs: (types: ResponseSource['unitId'][]) =>
    set(() => ({ selectedChunkIDs: Array.from(new Set(types)) })),

  selectOnlyChunkID: (type: ResponseSource['unitId']) =>
    set(() => ({ selectedChunkIDs: [type] })),

  openJsonViewer: (data: string) =>
    set(() => ({ isJsonViewerOpen: true, jsonViewerData: data })),

  closeJsonViewer: () =>
    set(() => ({ isJsonViewerOpen: false, jsonViewerData: null })),

  openDataTrackingViewer: (data: TrackingData) =>
    set(() => ({ isDataTrackingViewer: true, trackingData: data })),

  closeDataTrackingViewer: () =>
    set(() => ({ isDataTrackingViewer: false, trackingData: null })),

  clear: () => set({ threadHistory: [], currentThreadId: null }),

  setThreadHistorys: (threadHistory) => set({ threadHistory }),

  setCurrentThreadId: (currentThreadId) => set({ currentThreadId }),

  clearMessageThread: (threadId: string) =>
    set((state) => {
      const { threadHistory } = state;

      const updatedHistory = threadHistory.map((t) =>
        t.threadId === threadId
          ? { ...t, messages: [], updatedAt: new Date() }
          : t,
      );

      return {
        threadHistory: updatedHistory,
      };
    }),

  updateThreadId: (newId: string) =>
    set((state) => {
      const updatedHistory = state.threadHistory.map((t) =>
        t.threadId.startsWith('new-') ? { ...t, threadId: newId } : t,
      );

      // If user is currently inside that thread, update it too
      const currentThreadId = newId;
      return {
        threadHistory: updatedHistory,
        currentThreadId,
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
      // Nếu không tìm thấy (có thể đã được đổi tên từ các chunk stream trước đó), bỏ qua cập nhật state
      if (mIdx === -1) return state;

      const newMessages = [...thread.messages];
      newMessages[mIdx] = { ...newMessages[mIdx], chatId: newId };

      const newHistory = [...threadHistory];
      newHistory[tIdx] = { ...thread, messages: newMessages };

      return { threadHistory: newHistory };
    }),

  setModuleOptions: (moduleOptions: DropdownOption[]) => set({ moduleOptions }),
}));
