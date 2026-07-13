import { create } from 'zustand';
import { DropdownOption } from '@/lib/types/chat_v2';
import { MasterData } from '@/lib/types/commonCode';
import { commonCodeService } from '@/lib/api/services/commonCodeService';
import { getCommonOptions } from '@/lib/utils/commonCodeUtils';

export interface SavedFeedbackData {
  author: string;
  errorType: string;
  requestDetails: string;
  customerService: string;
  module: string;
  assignee: string;
}

interface FeedbackState {
  errorTypeOptions: DropdownOption[];
  streamOptions: DropdownOption[];
  isLoadingDropdowns: boolean;
  streamMasterData: MasterData | null;
  savedFeedbacks: Record<string, SavedFeedbackData>;
  setSavedFeedback: (
    convId: string,
    chatId: string,
    answerSeq: number,
    data: SavedFeedbackData,
  ) => void;
  getSavedFeedback: (
    convId: string,
    chatId: string,
    answerSeq: number,
  ) => SavedFeedbackData | undefined;
  fetchDropdownOptions: () => Promise<void>;
}

export const useFeedbackStore = create<FeedbackState>((set, get) => ({
  errorTypeOptions: [],
  streamOptions: [],
  isLoadingDropdowns: false,
  streamMasterData: null,
  savedFeedbacks: {},

  setSavedFeedback: (convId, chatId, inttId, data) =>
    set((state) => ({
      savedFeedbacks: {
        ...state.savedFeedbacks,
        [`${convId}_${chatId}_${inttId}`]: data,
      },
    })),

  getSavedFeedback: (convId, chatId, inttId) =>
    get().savedFeedbacks[`${convId}_${chatId}_${inttId}`],

  fetchDropdownOptions: async () => {
    if (get().errorTypeOptions.length > 0) return;

    set({ isLoadingDropdowns: true });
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
    }
  },
}));
