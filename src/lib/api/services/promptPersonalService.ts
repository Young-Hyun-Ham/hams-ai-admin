// services/promptPersonalService.ts

import { PersonalPrompt } from '@/lib/types/promptPersonal';

export const promptPersonalService = {
  // Get options for the first select (PROMPT)
  getPromptList: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return [
      { label: 'Pre-Processing', value: 'PRE_PROCESSING' },
      { label: 'Post-Processing', value: 'POST_PROCESSING' },
      { label: 'Validation', value: 'VALIDATION' },
    ];
  },

  // Get options for the second select (TYPE)
  getTypeList: async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return [
      { label: 'UI', value: 'UI' },
      { label: 'DOCUMENT', value: 'DOCUMENT' },
      { label: 'PROCESS', value: 'PROCESS' },
    ];
  },

  // Get options for the third select (TYPE NAME) based on selected TYPE
  getTypeNameList: async (typeValue: string) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const mockData: Record<string, { label: string; value: string }[]> = {
      UI: [
        { label: 'Booking Master', value: 'BOOKING_MASTER' },
        { label: 'Inventory', value: 'INVENTORY' },
      ],
      DOCUMENT: [
        { label: 'Invoice Template', value: 'INVOICE' },
        { label: 'Report Layout', value: 'REPORT' },
      ],
      PROCESS: [
        { label: 'Approval Flow', value: 'APPROVAL' },
        { label: 'Data Sync', value: 'SYNC' },
      ],
    };
    return mockData[typeValue] || [];
  },

  fetchPersonalPrompts: async (): Promise<PersonalPrompt[]> => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return [
      {
        promptId: 'P001',
        type: 'UI',
        version: '1',
        addtionalPrompt: 'Aliquam sed magna magna. Donec tortor...',
        default: 'Y',
        createDate: '2026-01-26',
        promptName: 'Main Prompt',
        mainPromptContent:
          'System prompt for UI logic: Double Click left list, Show Main Prompt Content',
      },
      {
        promptId: 'P002',
        type: 'DOCUMENT',
        version: '1',
        addtionalPrompt: 'Integer efficitur pellentesque mauris...',
        default: 'Y',
        createDate: '2026-01-25',
        promptName: 'Addtional Prompt',
        mainPromptContent:
          'Guidelines for document structure and automated formatting.',
      },
      {
        promptId: 'P003',
        type: 'PROCESS',
        version: '1',
        addtionalPrompt: 'Morbi vel quam sit amet nunc finibus temp...',
        default: 'Y',
        createDate: '2026-01-12',
        promptName: 'Addtional Prompt',
        mainPromptContent:
          'Logic for business process automation and state transitions.',
      },
    ];
  },
};
