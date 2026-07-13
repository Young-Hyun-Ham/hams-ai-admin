// components/MenuGrid.tsx
'use client';

import React, {
  useMemo,
  useState,
  useCallback,
  useRef,
  forwardRef,
  useImperativeHandle,
  useEffect,
} from 'react';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-theme-quartz.css';
import {
  ColDef,
  RowClassParams,
  RowStyle,
  GridOptions,
  GetRowIdParams,
  GridApi,
  GridReadyEvent,
  CellStyle,
  themeQuartz,
} from 'ag-grid-community';
import { Box } from '@mui/material';

import TreeCellRenderer from './TreeCellRenderer';
import ActiveEditor from '../../../../components/grid/StatusEditor';
import AdminProgramNameCell from './ProgramNameCell';
import AdminProgramNameEditor from './ProgramNameEditor';
import ActiveBadgeRenderer from '../../../../components/grid/StatusBadgeRenderer';
import DeleteButtonRenderer from './DeleteButtonRenderer';
import DragHandleCell from './DragHandleCell';
import MandatoryHeader from './MandatoryHeader';

import type { TreeMenu } from '../types/types';

import {
  rangeSelectionCellClassRules,
  rangeSelectionHandlers,
} from '@/lib/grid/rangeSelection';

interface MenuTreeGridProps {
  initialData: TreeMenu[];
  height?: number | string;
  onError?: (message: string) => void;
  onDeleteRaw?: (data: any) => void;
  onRowDataChange?: (rowData: TreeMenu[]) => void;
  dataType?: 'M' | 'C' | 'E'; // M = Menu, C = Chunk, E = E-SOP
}

export interface MenuTreeGridRef {
  // Expose data
  getRowData: () => TreeMenu[];
  getDeletedIds: () => string[];
  setRowData: (data: TreeMenu[]) => void;
  setDeletedIds: (ids: string[]) => void;

  // Expose grid API helpers
  getGridApi: () => any;
  getSelectedNodes: () => any[];
  getFocusedCell: () => { rowIndex: number; column: any } | null;
  getDisplayedRowAtIndex: (index: number) => any;

  // Helper methods
  getDescendants: (parentId: string, allRows: TreeMenu[]) => string[];
  focusRow: (rowId: string) => void;
  handleAddRow: (rowType: 'G' | 'P') => void;
  handleDeleteRows: (ids: string[]) => void;

  // Change detection
  getChangedRowIds: () => Set<string>;
  getChangedRows: () => TreeMenu[];
  getNewRowIds: () => Set<string>;
  getModifiedRowIds: () => Set<string>;
}

const MenuTreeGrid = forwardRef<MenuTreeGridRef, MenuTreeGridProps>(
  (
    {
      initialData,
      height = 600,
      onError,
      onDeleteRaw,
      onRowDataChange,
      dataType = 'M',
    },
    ref,
  ) => {
    const [rowData, setRowData] = useState<TreeMenu[]>(initialData);
    const [deletedIds, setDeletedIds] = useState<string[]>([]);

    // Store original data snapshot for change detection
    const originalDataRef = useRef<Map<string, TreeMenu>>(new Map());

    useEffect(() => {
      setRowData(initialData);

      // Update original data snapshot
      const dataMap = new Map<string, TreeMenu>();
      initialData.forEach((row) => {
        dataMap.set(row.id, { ...row });
      });
      originalDataRef.current = dataMap;
    }, [initialData]);

    // Notify parent when row data changes
    useEffect(() => {
      if (onRowDataChange) {
        onRowDataChange(rowData);
      }
    }, [rowData, onRowDataChange]);

    // grid api refs
    const gridApiRef = useRef<GridApi | null>(null);
    const columnApiRef = useRef<any>(null);
    const lastFocusedCellRef = useRef<{ rowIndex: number; column: any } | null>(
      null,
    ); // Track locally

    // use correct GridReadyEvent signature
    const onGridReady = useCallback((params: GridReadyEvent) => {
      gridApiRef.current = params.api;
      columnApiRef.current = (params as any).columnApi;
    }, []);

    // toggle expand/collapse
    const toggleNode = useCallback((id: string) => {
      setRowData((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, isExpanded: !n.isExpanded } : n,
        ),
      );
    }, []);

    const checkHasChildren = useCallback(
      (id: string) => rowData.some((n) => n.parentId === id),
      [rowData],
    );

    // Helper: Check if a single row has changed
    const isRowChanged = useCallback((row: TreeMenu): boolean => {
      // New rows are always considered changed
      if (row.isNew) return true;

      const original = originalDataRef.current.get(row.id);
      if (!original) return true; // Not in original data = new row

      // Compare editable fields
      return (
        row.name !== original.name ||
        row.isActive !== original.isActive ||
        row.pgmId !== original.pgmId ||
        row.pgmNm !== original.pgmNm ||
        row.order !== original.order ||
        row.parentId !== original.parentId
      );
    }, []);

    // Get all changed row IDs
    const getChangedRowIds = useCallback((): Set<string> => {
      const changedIds = new Set<string>();
      rowData.forEach((row) => {
        if (isRowChanged(row)) {
          changedIds.add(row.id);
        }
      });
      return changedIds;
    }, [rowData, isRowChanged]);

    // Get all changed rows
    const getChangedRows = useCallback((): TreeMenu[] => {
      return rowData.filter((row) => isRowChanged(row));
    }, [rowData, isRowChanged]);

    // Get only new row IDs
    const getNewRowIds = useCallback((): Set<string> => {
      const newIds = new Set<string>();
      rowData.forEach((row) => {
        if (row.isNew || !originalDataRef.current.has(row.id)) {
          newIds.add(row.id);
        }
      });
      return newIds;
    }, [rowData]);

    // Get only modified (not new) row IDs
    const getModifiedRowIds = useCallback((): Set<string> => {
      const modifiedIds = new Set<string>();
      rowData.forEach((row) => {
        if (
          !row.isNew &&
          originalDataRef.current.has(row.id) &&
          isRowChanged(row)
        ) {
          modifiedIds.add(row.id);
        }
      });
      return modifiedIds;
    }, [rowData, isRowChanged]);

    // Get deleted IDs by comparing original data with current data
    const getDeletedIds = useCallback((): string[] => {
      const currentIds = new Set(rowData.map((row) => row.id));
      const deletedIds: string[] = [];

      // Check which IDs from original data no longer exist in current data
      originalDataRef.current.forEach((_, id) => {
        if (!currentIds.has(id)) {
          deletedIds.push(id);
        }
      });

      return deletedIds;
    }, [rowData]);

    // compute displayed rows (respect isExpanded)
    const displayedRowData = useMemo(() => {
      const idMap = new Map(rowData.map((r) => [r.id, r]));
      const isVisible = (node: TreeMenu): boolean => {
        if (node.parentId === null) return true;
        const parent = idMap.get(node.parentId);
        return parent
          ? (parent.isExpanded ?? false) && isVisible(parent)
          : true;
      };
      return rowData.filter((node) => isVisible(node));
    }, [rowData]);

    // helper: descendants
    const getDescendants = useCallback(
      (parentId: string, allRows: TreeMenu[]): string[] => {
        const children = allRows.filter((r) => r.parentId === parentId);
        const descendants: string[] = children.map((c) => c.id);
        children.forEach((c) =>
          descendants.push(...getDescendants(c.id, allRows)),
        );
        return descendants;
      },
      [],
    );
    // Helper to focus a specific row by ID
    const focusRow = useCallback((rowId: string) => {
      setTimeout(() => {
        const api = gridApiRef.current;
        if (api) {
          const node = api.getRowNode(String(rowId));
          if (node) {
            api.ensureIndexVisible(node.rowIndex as any);
            api.setFocusedCell(node.rowIndex as any, 'name');
          }
        }
      }, 100);
    }, []);

    const handleAddRow = useCallback(
      (rowType: 'G' | 'P') => {
        const focusedCell = lastFocusedCellRef.current;
        const newId = `new-${Date.now()}`;

        let parentId: string | null = null;
        let level = 0;
        let insertIndex = rowData.length;
        const newRowData = [...rowData];

        // LOGIC START
        if (focusedCell) {
          const focusedNode = gridApiRef.current?.getDisplayedRowAtIndex(
            focusedCell.rowIndex,
          );

          if (focusedNode && focusedNode.data) {
            const selectedData = focusedNode.data;
            const selectedId = selectedData.id;

            if (selectedData.type === 'G') {
              // 1. Group selected -> Add to child
              parentId = selectedId;
              level = selectedData.level + 1;

              // Find where to insert: After the group and all its current descendants
              // This ensures it appears as the last child
              const descendants = getDescendants(selectedId, rowData);
              const lastDescendantId =
                descendants.length > 0
                  ? descendants[descendants.length - 1]
                  : selectedId;
              const lastIndex = rowData.findIndex(
                (r) => r.id === lastDescendantId,
              );
              insertIndex = lastIndex + 1;

              // Auto-expand the parent Group so the new child is visible
              const parentIndex = newRowData.findIndex(
                (r) => r.id === selectedId,
              );
              if (parentIndex !== -1) {
                newRowData[parentIndex] = {
                  ...newRowData[parentIndex],
                  isExpanded: true,
                };
              }
            } else {
              // 2. Program selected -> Add below (sibling)
              parentId = selectedData.parentId;
              level = selectedData.level;

              // Insert immediately after the selected program
              // Since specific rule is "Program > add below", meaning sibling
              const currentIndex = rowData.findIndex(
                (r) => r.id === selectedId,
              );
              insertIndex = currentIndex + 1;
            }
          } else {
            // Should not happen if focusedCell is valid, but fallback to end
            parentId = null;
            level = 0;
            insertIndex = rowData.length;
          }
        } else {
          // 3. No selection -> Add to end of list
          parentId = null;
          level = 0;
          insertIndex = rowData.length;
        }

        // LEVEL VALIDATION: Check max level limits
        // Group: max level = 3 (0, 1, 2)
        // Program: max level = 4 (0, 1, 2, 3)
        const maxLevel = rowType === 'G' ? 2 : 3;
        if (level > maxLevel) {
          const itemTypeName = rowType === 'G' ? 'Group' : 'Program';
          const message = `Cannot add ${itemTypeName}: Maximum level is ${maxLevel + 1} (current level would be ${level + 1})`;
          if (onError) {
            onError(message);
          } else {
            alert(message);
          }
          return;
        }

        // Count siblings to set initial order (gets refined later)
        const siblingsCount = newRowData.filter(
          (r) => r.parentId === parentId,
        ).length;

        const newRow: TreeMenu = {
          id: newId,
          name: `New ${rowType === 'G' ? 'Group' : 'Program'}`,
          type: rowType,
          level: level,
          parentId: parentId,
          order: siblingsCount + 1,
          isExpanded: true,
          isActive: 'Y',
          isNew: true,
          dataType: dataType,
        };

        newRowData.splice(insertIndex, 0, newRow);

        // Update order numbers for siblings of the new row
        const siblings = newRowData.filter(
          (r) => r.parentId === newRow.parentId,
        );
        siblings.forEach((sibling, idx) => {
          sibling.order = idx + 1;
        });

        setRowData(newRowData);
        focusRow(newId);
      },
      [rowData, getDescendants, focusRow, dataType, onError],
    );

    const handleDeleteRows = useCallback(
      (ids: string[]) => {
        const idsToDelete = new Set<string>();

        ids.forEach((id) => {
          idsToDelete.add(id);
          const descendants = getDescendants(id, rowData);
          descendants.forEach((d) => idsToDelete.add(d));
        });

        setDeletedIds((prev) => [...prev, ...Array.from(idsToDelete)]);

        const remainingRows = rowData
          .filter((r) => !idsToDelete.has(r.id))
          .map((r) => ({ ...r })); // Clone to avoid mutating original state

        // Recalculate order (safe to mutate cloned objects)
        const grouped = new Map<string | null, TreeMenu[]>();
        remainingRows.forEach((row) => {
          if (!grouped.has(row.parentId)) grouped.set(row.parentId, []);
          grouped.get(row.parentId)!.push(row);
        });

        grouped.forEach((items) => {
          items.forEach((item, idx) => {
            item.order = idx + 1;
          });
        });

        setRowData(remainingRows);
      },
      [rowData, getDescendants],
    );

    // column definitions
    const columnDefs = useMemo<ColDef<TreeMenu>[]>(
      () => [
        {
          headerName: 'Order',
          width: 70,
          cellRenderer: DragHandleCell,
          editable: true,
          lockPosition: true,
          cellStyle: {
            display: 'flex',
            justifyContent: 'center',
            borderLeft: '1px solid var(--ag-border-color)',
            borderRight: '1px solid var(--ag-border-color)',
          },
          headerClass: 'header-purple',
          sortable: false,
        },
        {
          field: 'name',
          headerName: 'Menu Name',
          headerComponent: MandatoryHeader,
          flex: 2,
          minWidth: 200,
          cellRenderer: TreeCellRenderer,
          cellRendererParams: { toggleNode, checkHasChildren },
          editable: true,
          lockPosition: true,
          headerClass: 'header-purple',
          sortable: false,
          cellEditorParams: {
            getValidationErrors: (params: any) => {
              const value = params.value;
              if (!value || value.toString().trim() === '') {
                return ['Menu Name is mandatory'];
              }
              return null;
            },
            maxLength: 250,
          },
        },
        {
          field: 'isActive',
          headerName: 'Status',
          width: 130,
          cellRenderer: ActiveBadgeRenderer,
          editable: true,
          cellEditor: ActiveEditor,
          cellEditorPopup: true,
          lockPosition: true,
          sortable: false,
          cellStyle: {
            padding: 0,
            borderRight: '1px solid #E9ECEF',
          } as CellStyle,
        },
        {
          field: 'pgmId',
          headerName: 'Program',
          flex: 1.5,
          cellStyle: {
            padding: 0,
            borderLeft: '1px solid var(--ag-border-color)',
            borderRight: '1px solid var(--ag-border-color)',
          } as CellStyle,
          editable: (params: any) => params.data?.type === 'P',
          cellRenderer: (params: any) => (
            <AdminProgramNameCell
              pgmId={params.value}
              pgmTcd={params.data?.pgmTcd}
              pgmNm={params.data?.pgmNm}
              mode="view"
              showPlaceholder={params.data?.type === 'P'}
            />
          ),
          cellEditor: AdminProgramNameEditor,
          cellEditorPopup: true,
          cellEditorParams: (params: any) => ({
            // Use row-level dataType (from row data) or fall back to grid-level dataType
            dataType: params.data?.dataType || dataType,
          }),
          lockPosition: true,
          sortable: false,
          hide: dataType === 'E', // Hide Program column when dataType is E-SOP
        },
        {
          headerName: 'Delete',
          width: 90,
          sortable: false,
          filter: false,
          resizable: false,
          // pinned: 'right',
          cellRenderer: DeleteButtonRenderer,
          cellRendererParams: { onDelete: onDeleteRaw },
          headerClass: 'ag-center-header',
          cellStyle: {
            padding: 0,
            borderLeft: '1px solid var(--ag-border-color)',
            borderRight: '1px solid var(--ag-border-color)',
          } as CellStyle,
        },
      ],
      [toggleNode, checkHasChildren, onDeleteRaw, dataType],
    );

    // Custom row drag text - only show menu name
    const rowDragText = useCallback((params: any) => {
      const data = params.rowNode?.data as TreeMenu | undefined;
      if (!data) return params.defaultTextValue || '';

      // Just show hierarchy + name
      const indent = '  '.repeat(data.level);
      const treeConnector = data.level > 0 ? '└─ ' : '';

      // Group icon changes based on expand/collapse state
      let typeIcon = ' '; // Default for Program
      if (data.type === 'G') {
        typeIcon = data.isExpanded ? '▲ ' : '▼ ';
      }

      return `${indent}${treeConnector}${typeIcon} ${data.name}`;
    }, []);

    // gridOptions: register renderer only
    const gridOptions: GridOptions = useMemo(
      () => ({
        headerHeight: 32,
        rowHeight: 30,
        stopEditingWhenCellsLoseFocus: true,
        rowDragText: rowDragText,
        defaultColDef: {
          cellClassRules: rangeSelectionCellClassRules,
        },
        context: {
          highlightReadOnly: false,
        },
        ...rangeSelectionHandlers,
      }),
      [rowDragText],
    );

    // Set CSS variable for ghost height to match rowHeight
    useEffect(() => {
      document.documentElement.style.setProperty(
        '--ag-row-height',
        `${gridOptions.rowHeight}px`,
      );
    }, [gridOptions.rowHeight]);

    // drag state for visual feedback
    const [dragState, setDragState] = useState<{
      targetId: string | null;
      action: 'above' | 'below' | 'child' | null;
      draggingId: string | null;
      invalidTargets: Set<string>;
    }>({
      targetId: null,
      action: null,
      draggingId: null,
      invalidTargets: new Set(),
    });
    const dragActionRef = useRef<{
      targetId: string | null;
      action: 'above' | 'below' | 'child' | null;
    }>({ targetId: null, action: null });

    // Cache for invalidTargets — read via ref to avoid stale closure in onRowDragMove
    const invalidTargetsCacheRef = useRef<{
      draggingId: string | null;
      invalidTargets: Set<string>;
    }>({ draggingId: null, invalidTargets: new Set() });

    // Pre-compute descendants for the current drag target (called once per target change)
    // Eliminates O(n²) getDescendants() calls inside getRowStyle which runs per-row per-frame
    const dragTargetDescendants = useMemo(() => {
      if (!dragState.targetId) {
        return {
          allSet: new Set<string>(),
          visibleSet: new Set<string>(),
          lastVisibleId: null as string | null,
        };
      }
      const all = getDescendants(dragState.targetId, rowData);
      const allSet = new Set(all);
      const visible = displayedRowData.filter((r) => allSet.has(r.id));
      const visibleSet = new Set(visible.map((r) => r.id));
      const lastVisibleId =
        visible.length > 0 ? visible[visible.length - 1].id : null;
      return { allSet, visibleSet, lastVisibleId };
    }, [dragState.targetId, rowData, displayedRowData, getDescendants]);

    // row style to show drop target
    const getRowStyle = useCallback(
      (params: RowClassParams<TreeMenu>): RowStyle | undefined => {
        // PRIORITY 1: Valid drop feedback takes precedence over everything

        // Check if this is the target row for child action
        if (params.data?.id === dragState.targetId) {
          if (dragState.action === 'child') {
            // Parent group gets top + left + right borders
            return {
              background: '#E8DEF8', // Lavender background matching image
              borderTop: '2px solid #9575CD',
              borderLeft: '2px solid #9575CD',
              borderRight: '2px solid #9575CD',
              // If no visible descendants, also add bottom border
              ...(dragTargetDescendants.visibleSet.size === 0 && {
                borderBottom: '2px solid #9575CD',
              }),
            };
          }
          if (dragState.action === 'above')
            return { borderTop: '2px solid #5E5ADB' };
          if (dragState.action === 'below')
            return { borderBottom: '2px solid #5E5ADB' };
        }

        // Check if this is a visible descendant of the target when action is 'child'
        if (
          dragState.action === 'child' &&
          dragState.targetId &&
          params.data?.id
        ) {
          // Use pre-computed descendants (O(1) lookup instead of O(n²))
          if (dragTargetDescendants.visibleSet.has(params.data.id)) {
            const isLastVisibleDescendant =
              dragTargetDescendants.lastVisibleId === params.data.id;

            return {
              background: '#E8DEF8', // Same lavender background
              borderLeft: '2px solid #9575CD',
              borderRight: '2px solid #9575CD',
              // Last visible descendant gets bottom border to close the box
              ...(isLastVisibleDescendant && {
                borderBottom: '2px solid #9575CD',
              }),
            };
          }
        }

        // PRIORITY 2: Show invalid drop targets with blocking color (similar to child action style)
        // Show when hovering over a row with no valid drop action (action === null)
        if (
          dragState.draggingId &&
          dragState.targetId &&
          dragState.action === null &&
          params.data?.id
        ) {
          // Direct hover on target row (which has action === null, meaning invalid)
          if (params.data.id === dragState.targetId) {
            const targetData = rowData.find((r) => r.id === dragState.targetId);

            // If target is a Group, show border box around it and its visible descendants
            if (targetData && targetData.type === 'G') {
              // Target group gets top + left + right borders
              return {
                background: '#FFE5E5',
                borderTop: '2px solid #D32F2F',
                borderLeft: '2px solid #D32F2F',
                borderRight: '2px solid #D32F2F',
                cursor: 'not-allowed',
                // If no visible descendants, also add bottom border
                ...(dragTargetDescendants.visibleSet.size === 0 && {
                  borderBottom: '2px solid #D32F2F',
                }),
              };
            } else {
              // For Program items or single items, show simple border box
              return {
                background: '#FFE5E5',
                border: '2px solid #D32F2F',
                cursor: 'not-allowed',
              };
            }
          }

          // Check if current row is a descendant of the target being hovered (target is a Group)
          const targetData = rowData.find((r) => r.id === dragState.targetId);
          if (targetData && targetData.type === 'G') {
            if (dragTargetDescendants.visibleSet.has(params.data.id)) {
              const isLastVisibleDescendant =
                dragTargetDescendants.lastVisibleId === params.data.id;

              return {
                background: '#FFE5E5',
                borderLeft: '2px solid #D32F2F',
                borderRight: '2px solid #D32F2F',
                cursor: 'not-allowed',
                // Last visible descendant gets bottom border to close the box
                ...(isLastVisibleDescendant && {
                  borderBottom: '2px solid #D32F2F',
                }),
              };
            }
          }
        }

        return undefined;
      },
      [dragState, rowData, dragTargetDescendants],
    );

    // Helper: Pre-calculate all invalid targets at drag start
    const calculateAllInvalidTargets = useCallback(
      (movingNode: TreeMenu, movingSubtreeIds: string[]) => {
        const invalidTargets = new Set<string>();

        // Always mark own subtree as invalid
        movingSubtreeIds.forEach((id) => invalidTargets.add(id));

        // Helper to check if an action is valid for a given target
        const isActionValidForTarget = (
          target: TreeMenu,
          actionType: 'above' | 'below' | 'child',
        ): boolean => {
          // Programs can't have children
          if (target.type === 'P' && actionType === 'child') return false;

          // Groups can't become children of Programs (only Groups can have Group children)
          if (
            movingNode.type === 'G' &&
            target.type === 'P' &&
            actionType === 'child'
          )
            return false;

          // Can't move an item to be a child of its own descendants
          if (actionType === 'child' && movingSubtreeIds.includes(target.id))
            return false;

          // Calculate what the new parent would be for this action
          const newParentId =
            actionType === 'child' ? target.id : target.parentId;

          // Helper to calculate level based on parent
          const calculateLevel = (parentId: string | null): number => {
            if (parentId === null) return 0;
            const parent = rowData.find((r) => r.id === parentId);
            return parent ? parent.level + 1 : 0;
          };

          // Calculate the new level for the moving node
          const newLevel = calculateLevel(newParentId);
          const movingMaxLevel = movingNode.type === 'G' ? 2 : 3;

          // Check if moving node would violate its max level
          if (newLevel > movingMaxLevel) return false;

          // Check if any descendants would violate their max level
          const levelDelta = newLevel - movingNode.level;

          for (const descendantId of movingSubtreeIds) {
            if (descendantId === movingNode.id) continue;

            const descendant = rowData.find((r) => r.id === descendantId);
            if (descendant) {
              const descendantNewLevel = descendant.level + levelDelta;
              const descendantMaxLevel = descendant.type === 'G' ? 2 : 3;

              if (descendantNewLevel > descendantMaxLevel) return false;
            }
          }

          return true;
        };

        // Check all targets in rowData
        rowData.forEach((target) => {
          // Skip if already marked as invalid (own subtree)
          if (invalidTargets.has(target.id)) return;

          // Check if ANY action is valid for this target
          const hasAnyValidAction =
            isActionValidForTarget(target, 'above') ||
            isActionValidForTarget(target, 'below') ||
            isActionValidForTarget(target, 'child');

          // If no valid action exists, mark target as invalid
          if (!hasAnyValidAction) {
            invalidTargets.add(target.id);
          }
        });

        return invalidTargets;
      },
      [rowData],
    );

    // handle drag move
    const onRowDragMove = useCallback(
      (event: any) => {
        const { overIndex, node, event: mouseEvent } = event;

        // Set isDragging flag on context to suppress range selection
        const api = gridApiRef.current;
        if (api) {
          const ctx =
            (api as any).getGridOption?.('context') ??
            (api as any).gridOptionsService?.get('context');
          if (ctx && !ctx.isDragging) {
            ctx.isDragging = true;
            // Clear any active range selection to avoid visual conflict
            if (ctx.customRangeSelectionState) {
              ctx.customRangeSelectionState = null;
              api.refreshCells({ force: true });
            }
          }
        }

        if (overIndex === undefined || overIndex === null || overIndex < 0) {
          setDragState({
            targetId: null,
            action: null,
            draggingId: null,
            invalidTargets: new Set(),
          });
          dragActionRef.current = { targetId: null, action: null };
          return;
        }

        const movingId = node.data.id;
        const movingNode = rowData.find((r) => r.id === movingId);
        const targetNode = displayedRowData[overIndex];
        const targetId = targetNode?.id;

        if (!movingNode || !targetNode) {
          setDragState({
            targetId: null,
            action: null,
            draggingId: null,
            invalidTargets: new Set(),
          });
          dragActionRef.current = { targetId: null, action: null };
          return;
        }

        // Calculate invalid targets - use cache or calculate new
        const movingSubtreeIds = [
          movingId,
          ...getDescendants(movingId, rowData),
        ];

        // Only recalculate if we're starting a new drag (draggingId changed)
        const cached = invalidTargetsCacheRef.current;
        const invalidTargets =
          cached.draggingId === movingId
            ? cached.invalidTargets
            : calculateAllInvalidTargets(movingNode, movingSubtreeIds);
        // Update cache ref synchronously (no re-render, no stale closure)
        invalidTargetsCacheRef.current = {
          draggingId: movingId,
          invalidTargets,
        };

        // If hovering over invalid target (own subtree or no valid actions), set action to null but keep targetId for visual feedback
        if (invalidTargets.has(targetId)) {
          document.body.style.cursor = 'not-allowed';
          setDragState({
            targetId,
            action: null,
            draggingId: movingId,
            invalidTargets,
          });
          dragActionRef.current = { targetId, action: null };
          return;
        }

        // Helper to check if an action is valid
        const isActionValid = (
          actionType: 'above' | 'below' | 'child',
        ): boolean => {
          // Programs can't have children
          if (targetNode.type === 'P' && actionType === 'child') return false;

          // Groups can't become children of Programs (only Groups can have Group children)
          if (
            movingNode.type === 'G' &&
            targetNode.type === 'P' &&
            actionType === 'child'
          )
            return false;

          // Can't move an item to be a child of its own descendants
          if (actionType === 'child' && movingSubtreeIds.includes(targetId))
            return false;

          // Calculate what the new parent would be for this action
          const newParentId =
            actionType === 'child' ? targetId : targetNode.parentId;

          // Helper to calculate level based on parent
          const calculateLevel = (parentId: string | null): number => {
            if (parentId === null) return 0;
            const parent = rowData.find((r) => r.id === parentId);
            return parent ? parent.level + 1 : 0;
          };

          // Calculate the new level for the moving node
          const newLevel = calculateLevel(newParentId);
          const movingMaxLevel = movingNode.type === 'G' ? 2 : 3;

          // Check if moving node would violate its max level
          if (newLevel > movingMaxLevel) return false;

          // Check if any descendants would violate their max level
          const levelDelta = newLevel - movingNode.level;

          for (const descendantId of movingSubtreeIds) {
            if (descendantId === movingId) continue;

            const descendant = rowData.find((r) => r.id === descendantId);
            if (descendant) {
              const descendantNewLevel = descendant.level + levelDelta;
              const descendantMaxLevel = descendant.type === 'G' ? 2 : 3;

              if (descendantNewLevel > descendantMaxLevel) return false;
            }
          }

          return true;
        };

        let action: 'above' | 'below' | 'child' | null = 'child';

        try {
          if (
            mouseEvent &&
            typeof mouseEvent.clientX === 'number' &&
            typeof mouseEvent.clientY === 'number'
          ) {
            const x = mouseEvent.clientX;
            const y = mouseEvent.clientY;
            const els = (document.elementsFromPoint?.(x, y) || []) as Element[];

            let rowElement: HTMLElement | null = null;
            for (const el of els) {
              const candidate = (el as HTMLElement).closest
                ? ((el as HTMLElement).closest('.ag-row') as HTMLElement | null)
                : null;
              if (candidate) {
                rowElement = candidate;
                break;
              }
            }

            if (!rowElement) {
              const selector = `.ag-center-cols-container .ag-row[row-index="${overIndex}"], .ag-body-viewport .ag-row[row-index="${overIndex}"]`;
              rowElement = document.querySelector(
                selector,
              ) as HTMLElement | null;
            }

            if (rowElement) {
              const rect = rowElement.getBoundingClientRect();
              const relativeY = mouseEvent.clientY - rect.top;
              const height = rect.height || 1;
              const pct = relativeY / height;
              if (pct < 0.3) action = 'above';
              else if (pct > 0.7) action = 'below';
              else action = 'child';
            }
          }
        } catch (err) {
          console.warn('onRowDragMove error', err);
        }

        // Validate the selected action
        if (action && !isActionValid(action)) {
          action = null;
        }

        // Update body cursor based on action validity
        if (action === null) {
          document.body.style.cursor = 'not-allowed';
        } else {
          document.body.style.cursor = 'default';
        }

        setDragState({
          targetId,
          action,
          draggingId: movingId,
          invalidTargets,
        });
        dragActionRef.current = { targetId, action };
      },
      [displayedRowData, rowData, getDescendants, calculateAllInvalidTargets],
    );

    const onRowDragLeave = useCallback(() => {
      document.body.style.cursor = '';
      // Clear isDragging flag on context
      const api = gridApiRef.current;
      if (api) {
        const ctx =
          (api as any).getGridOption?.('context') ??
          (api as any).gridOptionsService?.get('context');
        if (ctx) ctx.isDragging = false;
      }
      setDragState({
        targetId: null,
        action: null,
        draggingId: null,
        invalidTargets: new Set(),
      });
      dragActionRef.current = { targetId: null, action: null };
      invalidTargetsCacheRef.current = {
        draggingId: null,
        invalidTargets: new Set(),
      };
    }, []);

    // when dragging ends -> compute tree update, setRowData, then focus moved row
    const onRowDragEnd = useCallback(
      (event: any) => {
        const { node } = event;
        const { targetId, action } = dragActionRef.current;

        document.body.style.cursor = '';
        // Clear isDragging flag on context
        const api = gridApiRef.current;
        if (api) {
          const ctx =
            (api as any).getGridOption?.('context') ??
            (api as any).gridOptionsService?.get('context');
          if (ctx) ctx.isDragging = false;
        }
        setDragState({
          targetId: null,
          action: null,
          draggingId: null,
          invalidTargets: new Set(),
        });
        dragActionRef.current = { targetId: null, action: null };
        invalidTargetsCacheRef.current = {
          draggingId: null,
          invalidTargets: new Set(),
        };

        if (!node || !targetId || !action) return;

        const movingNode = rowData.find((r) => r.id === node.data.id);
        const targetNode = rowData.find((r) => r.id === targetId);
        if (!movingNode || !targetNode) return;

        // Allow cross-group movement - Programs can move between groups freely
        const newParentId = action === 'child' ? targetId : targetNode.parentId;

        const getDescendantsLocal = (parentId: string): string[] => {
          const children = rowData.filter((r) => r.parentId === parentId);
          return [
            ...children.map((c) => c.id),
            ...children.flatMap((c) => getDescendantsLocal(c.id)),
          ];
        };

        const movingSubtreeIds = [
          movingNode.id,
          ...getDescendantsLocal(movingNode.id),
        ];

        // remove moving subtree from old list
        const newRowData = rowData.filter(
          (r) => !movingSubtreeIds.includes(r.id),
        );

        // compute insertIndex in newRowData
        const targetIndex = newRowData.findIndex((r) => r.id === targetId);
        let insertIndex = 0;
        if (action === 'child') insertIndex = targetIndex + 1;
        else if (action === 'below') {
          let i = targetIndex + 1;
          while (
            i < newRowData.length &&
            newRowData[i].level > targetNode.level
          )
            i++;
          insertIndex = i;
        } else insertIndex = targetIndex;

        // collect descendants of movingNode (to reinsert after the node)
        const descendants = rowData.filter((r) =>
          getDescendantsLocal(movingNode.id).includes(r.id),
        );
        // insert movingNode with updated parentId and its descendants
        newRowData.splice(
          insertIndex,
          0,
          { ...movingNode, parentId: newParentId },
          ...descendants,
        );

        // recompute levels (immutable)
        const idToNode = new Map<string, TreeMenu>(
          newRowData.map((r) => [r.id, { ...r }]),
        );
        const computeLevel = (id: string, depth = 0): number => {
          if (depth > 50) return 0;
          const n = idToNode.get(id);
          if (!n || n.parentId === null) return 0;
          return computeLevel(n.parentId, depth + 1) + 1;
        };
        const normalized = newRowData.map((r) => ({
          ...r,
          level: computeLevel(r.id),
        }));

        // LEVEL VALIDATION: Check max level limits after drag and drop
        // Group: max level = 3 (0, 1, 2)
        // Program: max level = 4 (0, 1, 2, 3)
        const movedItem = normalized.find((r) => r.id === movingNode.id);
        if (movedItem) {
          const maxLevel = movedItem.type === 'G' ? 2 : 3;

          // Check the moved item itself
          if (movedItem.level > maxLevel) {
            const itemTypeName = movedItem.type === 'G' ? 'Group' : 'Program';
            const message = `Cannot move ${itemTypeName}: Maximum level is ${maxLevel + 1} (target level would be ${movedItem.level + 1})`;
            if (onError) {
              onError(message);
            } else {
              alert(message);
            }
            return; // Abort the drag operation
          }

          // Check all descendants to ensure they don't exceed their limits
          for (const item of normalized) {
            if (movingSubtreeIds.includes(item.id)) {
              const itemMaxLevel = item.type === 'G' ? 2 : 3;
              if (item.level > itemMaxLevel) {
                const itemTypeName = item.type === 'G' ? 'Group' : 'Program';
                const message = `Cannot move: ${itemTypeName} "${item.name}" would exceed maximum level ${itemMaxLevel + 1} (would be ${item.level + 1})`;
                if (onError) {
                  onError(message);
                } else {
                  alert(message);
                }
                return; // Abort the drag operation
              }
            }
          }
        }

        // recompute order inside groups
        const grouped = new Map<string | null, TreeMenu[]>();
        normalized.forEach((row) => {
          if (!grouped.has(row.parentId)) grouped.set(row.parentId, []);
          grouped.get(row.parentId)!.push(row);
        });
        grouped.forEach((items) =>
          items.forEach((item, idx) => {
            item.order = idx + 1;
          }),
        );

        // Moved node will be detected as changed by data comparison

        // expand new parent
        if (newParentId !== null) {
          const p = normalized.find((r) => r.id === newParentId);
          if (p) p.isExpanded = true;
        }

        // update state (immutable)
        setRowData(normalized);

        // After grid updated, focus/scroll moved row
        const movedIdStr = String(movingNode.id);
        setTimeout(() => {
          const api = gridApiRef.current;
          if (!api) return;
          const rowNode = api.getRowNode(movedIdStr);
          if (!rowNode) {
            let foundIndex = -1;
            api.forEachNode((n) => {
              if (n.data?.id === movingNode.id) foundIndex = n.rowIndex ?? -1;
            });
            if (foundIndex >= 0) {
              try {
                api.ensureIndexVisible(foundIndex, 'middle');
                api.setFocusedCell(foundIndex, 'name');
              } catch (err) {
                /* ignore */
              }
            }
            return;
          }

          try {
            api.ensureIndexVisible(rowNode.rowIndex as any, 'middle');
            api.setFocusedCell(rowNode.rowIndex as any, 'name');
          } catch (err) {
            // ignore focus failures
          }
        }, 50);
      },
      [rowData, onError],
    );

    // when cell edit finishes -> sync React state immutably
    const onCellValueChanged = useCallback((params: any) => {
      if (!params.data) return;
      const updated = params.data;

      setRowData((prev) => {
        const newRowData = prev.map((r) =>
          r.id === updated.id ? { ...r, ...updated } : r,
        );

        // Check if parentId changed
        const originalRow = prev.find((r) => r.id === updated.id);
        if (originalRow && originalRow.parentId !== updated.parentId) {
          // Recalculate order for both old and new parent groups
          const affectedParentIds = new Set([
            originalRow.parentId,
            updated.parentId,
          ]);

          // Clone and reorder only affected siblings (immutable)
          return newRowData
            .map((row) => {
              if (!affectedParentIds.has(row.parentId)) return row;
              // Will be assigned correct order below
              return { ...row };
            })
            .map((row, _idx, arr) => {
              if (!affectedParentIds.has(row.parentId)) return row;
              // Calculate order based on position among siblings
              const siblingsBeforeMe = arr
                .filter((r) => r.parentId === row.parentId)
                .indexOf(row);
              return { ...row, order: siblingsBeforeMe + 1 };
            });
        }

        return newRowData;
      });
    }, []);

    const getRowId = useCallback(
      (params: GetRowIdParams<TreeMenu>) => params.data.id.toString(),
      [],
    );

    // Track focused cell changes
    const onCellFocused = useCallback((params: any) => {
      const focusedCell = gridApiRef.current?.getFocusedCell();
      if (focusedCell) {
        lastFocusedCellRef.current = focusedCell;
      } else {
        // If AG Grid cleared focus (user clicked empty area), clear our ref too
        lastFocusedCellRef.current = null;
      }
    }, []);

    // Expose data and helpers via ref
    useImperativeHandle(
      ref,
      () => ({
        // Data accessors
        getRowData: () => rowData,
        getDeletedIds,
        setRowData: (data: TreeMenu[]) => setRowData(data),
        setDeletedIds: (ids: string[]) => setDeletedIds(ids),

        // Grid API helpers
        getGridApi: () => gridApiRef.current,
        getSelectedNodes: () => gridApiRef.current?.getSelectedNodes() || [],
        getFocusedCell: () => lastFocusedCellRef.current,
        getDisplayedRowAtIndex: (index: number) =>
          gridApiRef.current?.getDisplayedRowAtIndex(index),

        // Helper methods
        getDescendants,
        focusRow,
        handleAddRow,
        handleDeleteRows,

        // Change detection
        getChangedRowIds,
        getChangedRows,
        getNewRowIds,
        getModifiedRowIds,
      }),
      [
        rowData,
        deletedIds,
        getDescendants,
        focusRow,
        handleAddRow,
        handleDeleteRows,
        getChangedRowIds,
        getChangedRows,
        getNewRowIds,
        getModifiedRowIds,
        getDeletedIds,
      ],
    );

    const gridTheme = useMemo(() => {
      return themeQuartz.withParams({
        columnBorder: false,
        wrapperBorder: false,
      });
    }, []);

    const onGridBlur = useCallback((e: React.FocusEvent) => {
      const relatedTarget = e.relatedTarget as HTMLElement;
      // If moving focus inside the grid, keep focus
      if (relatedTarget && e.currentTarget.contains(relatedTarget)) {
        return;
      }

      // If clicking on an external control that wants to preserve focus
      if (
        relatedTarget &&
        relatedTarget.closest('[data-keep-grid-focus="true"]')
      ) {
        return;
      }

      // Otherwise (clicked outside), clear focused cell
      gridApiRef.current?.clearFocusedCell();
      lastFocusedCellRef.current = null;
    }, []);

    return (
      <Box
        component="div"
        style={{
          height,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
        }}
        onBlur={onGridBlur}
      >
        <AgGridReact<TreeMenu>
          theme={gridTheme}
          gridOptions={gridOptions}
          rowData={displayedRowData}
          columnDefs={columnDefs}
          animateRows={true}
          rowDragManaged={false}
          onGridReady={onGridReady}
          onRowDragEnd={onRowDragEnd}
          onRowDragMove={onRowDragMove}
          onRowDragLeave={onRowDragLeave}
          getRowStyle={getRowStyle}
          getRowId={getRowId}
          onCellValueChanged={onCellValueChanged}
          onCellFocused={onCellFocused}
        />
      </Box>
    );
  },
);

MenuTreeGrid.displayName = 'MenuTreeGrid';

export default MenuTreeGrid;
