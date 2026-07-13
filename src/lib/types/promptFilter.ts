/** Level-2 child node within a Prompt Group tree */
export interface PromptGroupChildItem {
  prompt_grp_id: string;
  prompt_grp_nm: string | null;
  prompt_grp_sort_ord: number | null;
}

/** Level-1 root node with nested Level-2 children */
export interface PromptGroupTreeItem {
  prompt_grp_id: string;
  prompt_grp_nm: string | null;
  prompt_grp_sort_ord: number | null;
  children: PromptGroupChildItem[];
}

/** Template item for Combobox 3 (Type Name) */
export interface PromptTemplateItem {
  prompt_temp_id: string;
  prompt_temp_nm: string | null;
}

/* ─────────────────── Hook Return Type ─────────────────── */

export interface PromptFilterState {
  /** Selected Level-1 group ID */
  promptId: string;
  /** Selected Level-2 group ID */
  typeId: string;
  /** Selected template ID */
  typeNameId: string;
}

export interface PromptFilterOptions {
  promptOptions: { label: string; value: string }[];
  typeOptions: { label: string; value: string }[];
  typeNameOptions: { label: string; value: string }[];
}

export interface UsePromptFiltersReturn {
  /** Current filter state */
  filterState: PromptFilterState;
  /** Computed combobox options */
  options: PromptFilterOptions;
  /** Loading state for the tree data */
  loading: boolean;
  /** Handler: Combobox 1 changed */
  onPromptChange: (value: string) => void;
  /** Handler: Combobox 2 changed */
  onTypeChange: (value: string) => void;
  /** Handler: Combobox 3 changed */
  onTypeNameChange: (value: string) => void;
  /** Reset all filters to 'all' */
  resetFilters: () => void;
  /** Raw tree data (for advanced usage) */
  treeData: PromptGroupTreeItem[];
}
