'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';

import { promptFilterService } from '@/lib/api/services/promptFilterService';
import type {
  PromptFilterState,
  PromptGroupTreeItem,
  PromptTemplateItem,
  UsePromptFiltersReturn,
} from '@/lib/types/promptFilter';

const ALL_VALUE = 'all';
const ALL_OPTION = { label: 'All', value: ALL_VALUE };

export function usePromptFilters(): UsePromptFiltersReturn {
  /* ───────────── Raw data from APIs ───────────── */
  const [treeData, setTreeData] = useState<PromptGroupTreeItem[]>([]);
  const [templateList, setTemplateList] = useState<PromptTemplateItem[]>([]);
  const [loading, setLoading] = useState(false);

  /* ───────────── Selected IDs ───────────── */
  const [filterState, setFilterState] = useState<PromptFilterState>({
    promptId: ALL_VALUE,
    typeId: ALL_VALUE,
    typeNameId: ALL_VALUE,
  });

  /* ═══════════════════════════════════════════════
   * STEP 1: Fetch full group tree on mount
   * ═══════════════════════════════════════════════ */
  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        const tree = await promptFilterService.getPromptGroupTree();
        if (!cancelled) {
          setTreeData(tree);
        }
      } catch (err) {
        console.error('[usePromptFilters] Failed to load group tree:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  /* ═══════════════════════════════════════════════
   * STEP 2: Derive Combobox 1 options from tree (Level-1 roots)
   * ═══════════════════════════════════════════════ */
  const promptOptions = useMemo(() => {
    const items = treeData.map((node) => ({
      label: node.prompt_grp_nm ?? '',
      value: node.prompt_grp_id,
    }));
    return [ALL_OPTION, ...items];
  }, [treeData]);

  /* ═══════════════════════════════════════════════
   * STEP 3: Derive Combobox 2 options from tree (Level-2 children)
   *         Recalculated whenever promptId changes.
   * ═══════════════════════════════════════════════ */
  const typeOptions = useMemo(() => {
    if (filterState.promptId === ALL_VALUE) {
      // When "All" is selected, show all Level-2 children across all groups
      const allChildren = treeData.flatMap((node) =>
        node.children.map((child) => ({
          label: child.prompt_grp_nm ?? '',
          value: child.prompt_grp_id,
        })),
      );
      return [ALL_OPTION, ...allChildren];
    }

    // Find the selected Level-1 node and extract its children
    const selectedRoot = treeData.find(
      (node) => node.prompt_grp_id === filterState.promptId,
    );
    const children = (selectedRoot?.children ?? []).map((child) => ({
      label: child.prompt_grp_nm ?? '',
      value: child.prompt_grp_id,
    }));
    return [ALL_OPTION, ...children];
  }, [treeData, filterState.promptId]);

  /* ═══════════════════════════════════════════════
   * STEP 4: Derive Combobox 3 options from template API response
   * ═══════════════════════════════════════════════ */
  const typeNameOptions = useMemo(() => {
    const items = templateList.map((t) => ({
      label: t.prompt_temp_nm ?? '',
      value: t.prompt_temp_id,
    }));
    return [ALL_OPTION, ...items];
  }, [templateList]);

  /**
   * Combobox 1 (Prompt) changed:
   * → Reset Type + Type Name IDs
   * → Clear template list (Combobox 3 data)
   */
  const onPromptChange = useCallback((value: string) => {
    setFilterState({
      promptId: value,
      typeId: ALL_VALUE,
      typeNameId: ALL_VALUE,
    });
    setTemplateList([]);
  }, []);

  const onTypeChange = useCallback(async (value: string) => {
    setFilterState((prev) => ({
      ...prev,
      typeId: value,
      typeNameId: ALL_VALUE,
    }));

    // Fetch Combobox 3 data if a specific group is selected
    if (value !== ALL_VALUE) {
      try {
        const templates = await promptFilterService.getPromptTemplates(value);
        setTemplateList(templates);
      } catch (err) {
        console.error('[usePromptFilters] Failed to load templates:', err);
        setTemplateList([]);
      }
    } else {
      setTemplateList([]);
    }
  }, []);

  const onTypeNameChange = useCallback((value: string) => {
    setFilterState((prev) => ({
      ...prev,
      typeNameId: value,
    }));
  }, []);

  /**
   * Reset all filters back to initial state.
   */
  const resetFilters = useCallback(() => {
    setFilterState({
      promptId: ALL_VALUE,
      typeId: ALL_VALUE,
      typeNameId: ALL_VALUE,
    });
    setTemplateList([]);
  }, []);

  /* ───────────── Return ───────────── */
  return {
    filterState,
    options: {
      promptOptions,
      typeOptions,
      typeNameOptions,
    },
    loading,
    onPromptChange,
    onTypeChange,
    onTypeNameChange,
    resetFilters,
    treeData,
  };
}
