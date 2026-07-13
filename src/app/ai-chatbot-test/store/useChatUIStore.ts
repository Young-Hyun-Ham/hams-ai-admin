import { create } from 'zustand';
import {
  ChatAnswer,
  AgentAnswerSource,
  ResponseSource,
  TrackingData,
} from '@/lib/types/chat_v2';

type SearchMatch = {
  chatId: string;
  section: 'body' | 'source-title' | 'source-content';
  sourceKey?: string;
  occurrence: number;
  unitId?: string;
  localOccurrence?: number;
};

interface ChatUIState {
  // Search state
  searchQuery: string;
  searchCaseSensitive: boolean;
  searchUseRegex: boolean;
  searchMatches: SearchMatch[];
  searchCurrentMatchIndex: number;

  // Selection state
  selectedAnswer: ChatAnswer | null;
  selectedAgentAnswerSource: AgentAnswerSource | null;
  selectedSourceTypes: AgentAnswerSource['sourceType'][];
  selectedIntentIDs: AgentAnswerSource['inttId'][];
  selectedChunkIDs: ResponseSource['unitId'][];

  // Panel states
  isJsonViewerOpen: boolean;
  jsonViewerData: string | null;
  isDataTrackingViewer: boolean;
  trackingData: TrackingData | null;

  // Actions
  setSearchQuery: (q: string) => void;
  setSearchCaseSensitive: (v: boolean) => void;
  setSearchUseRegex: (v: boolean) => void;
  setSearchMatches: (matches: SearchMatch[]) => void;
  setSearchCurrentMatchIndex: (idx: number) => void;

  setSelectedAnswer: (answer: ChatAnswer | null) => void;
  setSelectedAgentAnswerSource: (
    agentAnswerSource: AgentAnswerSource | null,
  ) => void;
  toggleSelectedSourceType: (type: AgentAnswerSource['sourceType']) => void;
  setSelectedSourceTypes: (types: AgentAnswerSource['sourceType'][]) => void;
  selectOnlySourceType: (type: AgentAnswerSource['sourceType']) => void;
  setSelectedIntentIDs: (types: AgentAnswerSource['inttId'][]) => void;
  selectOnlyIntentID: (type: AgentAnswerSource['inttId']) => void;
  setSelectedChunkIDs: (types: ResponseSource['unitId'][]) => void;
  selectOnlyChunkID: (type: ResponseSource['unitId']) => void;

  openJsonViewer: (data: string) => void;
  closeJsonViewer: () => void;
  openDataTrackingViewer: (data: TrackingData) => void;
  closeDataTrackingViewer: () => void;
}

export const useChatUIStore = create<ChatUIState>((set) => ({
  searchQuery: '',
  searchCaseSensitive: false,
  searchUseRegex: false,
  searchMatches: [],
  searchCurrentMatchIndex: 0,

  selectedAnswer: null,
  selectedAgentAnswerSource: null,
  selectedSourceTypes: [],
  selectedIntentIDs: [],
  selectedChunkIDs: [],

  isJsonViewerOpen: false,
  jsonViewerData: null,
  isDataTrackingViewer: false,
  trackingData: null,

  setSearchQuery: (q) => set({ searchQuery: q }),
  setSearchCaseSensitive: (v) => set({ searchCaseSensitive: v }),
  setSearchUseRegex: (v) => set({ searchUseRegex: v }),
  setSearchMatches: (matches) => set({ searchMatches: matches }),
  setSearchCurrentMatchIndex: (idx) => set({ searchCurrentMatchIndex: idx }),

  setSelectedAnswer: (answer) => set({ selectedAnswer: answer }),
  setSelectedAgentAnswerSource: (source) =>
    set({ selectedAgentAnswerSource: source }),
  toggleSelectedSourceType: (type) =>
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
  setSelectedSourceTypes: (types) =>
    set({ selectedSourceTypes: Array.from(new Set(types)) }),
  selectOnlySourceType: (type) => set({ selectedSourceTypes: [type] }),
  setSelectedIntentIDs: (types) =>
    set({ selectedIntentIDs: Array.from(new Set(types)) }),
  selectOnlyIntentID: (type) => set({ selectedIntentIDs: [type] }),
  setSelectedChunkIDs: (types) =>
    set({ selectedChunkIDs: Array.from(new Set(types)) }),
  selectOnlyChunkID: (type) => set({ selectedChunkIDs: [type] }),

  openJsonViewer: (data) =>
    set({ isJsonViewerOpen: true, jsonViewerData: data }),
  closeJsonViewer: () => set({ isJsonViewerOpen: false, jsonViewerData: null }),
  openDataTrackingViewer: (data) =>
    set({ isDataTrackingViewer: true, trackingData: data }),
  closeDataTrackingViewer: () =>
    set({ isDataTrackingViewer: false, trackingData: null }),
}));
