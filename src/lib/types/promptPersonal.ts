interface FilterState {
  prompt?: string;
  type?: string;
  typeName?: string;
}

interface PersonalPrompt {
  promptId: string;
  type: string;
  version: string;
  addtionalPrompt: string;
  default: string;
  createDate: string;
  mainPromptContent?: string;
  promptName?: string;
}

export type { FilterState, PersonalPrompt };
