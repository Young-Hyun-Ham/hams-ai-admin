'use client';

import { Box, IconButton, Typography } from '@mui/material';
import { useCallback, useEffect, useMemo, useState, useRef } from 'react';

import BpmnEditor, { BpmnEditorHandle } from './components/BpmnEditor';

import { ModuleMenuTreeItemProps } from '@/lib/types/bpmn';
import { COLORS } from '@/lib/theme';
import { bpmnService } from '@/lib/api/services/bpmnService';
import MenuTree from '@/app/management/bpmn/components/MenuTree';
import LeftPanelOpenIcon from '@/assets/icon-left-panel-open.svg';
import LeftPanelCloseIcon from '@/assets/icon-left-panel-close.svg';
import { compareObjectsByHierarchicalId } from '@/lib/utils/Utils';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';

function getInitialSelection(items: ModuleMenuTreeItemProps[]): {
  selected: ModuleMenuTreeItemProps | null;
  expandedIds: string[];
} {
  if (!items || items.length === 0) {
    return { selected: null, expandedIds: [] };
  }
  const first = [...items].sort(compareObjectsByHierarchicalId)[0];
  if (first.children && first.children.length > 0) {
    const firstChild = [...first.children].sort(
      compareObjectsByHierarchicalId,
    )[0];
    return { selected: firstChild, expandedIds: [first.id] };
  }
  return { selected: first, expandedIds: [] };
}

export default function ModuleBpmnList() {
  const idParam = 'start';
  const [menuTree, setMenuTree] = useState<ModuleMenuTreeItemProps[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isMenuCollapsed, setIsMenuCollapsed] = useState(false);

  const editorRef = useRef<BpmnEditorHandle>(null);
  const [editorReady, setEditorReady] = useState(false);

  const { selected: initialSelectedItem } = useMemo(
    () => getInitialSelection(menuTree),
    [menuTree],
  );

  const [selectedTreeItem, setSelectedTreeItem] =
    useState<ModuleMenuTreeItemProps | null>(initialSelectedItem);

  // Reset selectedChunk only when selectedTreeItem or selectedRow changes

  const loadMenuTreeData = useCallback(async () => {
    try {
      const res = await bpmnService.getMenuTree();

      setMenuTree(res);
    } catch (err) {
      console.error('Error fetching:', err);
    }
  }, []);

  const loadAll = useCallback(async (tasks: any) => {
    setLoading(true);
    try {
      await Promise.all(tasks);
    } catch (err) {
      alert('Something wrong!!!');
      setLoading(false);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadBpmnFlow = useCallback(async (id: any, label: any) => {
    if (editorRef.current) {
      await editorRef.current.loadBPMN(id, label);
    }
  }, []);

  // Called by BPMNEditor when it finishes initializing
  const handleEditorReady = useCallback(() => {
    setEditorReady(true);
  }, []);

  useEffect(() => {
    setSelectedTreeItem(initialSelectedItem);
  }, [initialSelectedItem]);

  useEffect(() => {
    if (selectedTreeItem && idParam) {
      loadBpmnFlow(selectedTreeItem.index, selectedTreeItem.label);
    }
  }, [selectedTreeItem, editorReady]);

  useEffect(() => {
    if (idParam) {
      loadAll([loadMenuTreeData()]);
    }
  }, [idParam, loadAll, loadMenuTreeData]);

  return (
    <Box
      flex={1}
      sx={{ minHeight: 0 }}
      height={'100%'}
      display={'flex'}
      flexDirection={'column'}
      id="box_1"
    >
      <AppLoadingOverlay loading={loading} />

      <Box
        bgcolor={'white'}
        border={1}
        borderColor={COLORS.blueGrey[100]}
        flexGrow={1}
        height={'100%'}
        minHeight={0}
        overflow={'hidden'}
        borderRadius={2}
        display={'flex'}
        flexDirection={'row'}
        color={'black'}
        id="box_2"
      >
        <Box
          aria-label="Menu Tree"
          aria-expanded={!isMenuCollapsed}
          borderRight={1}
          borderColor={COLORS.blueGrey[100]}
          width={isMenuCollapsed ? '46px' : '264px'}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            minHeight: 0,
            transition: 'width 240ms ease-in-out',
            willChange: 'width',
            height: '100%',
          }}
        >
          <Box
            display={'flex'}
            alignItems={'center'}
            gap={0.5}
            px={0.5}
            py={1}
            borderBottom={isMenuCollapsed ? 0 : 1}
            borderColor={COLORS.blueGrey[100]}
          >
            <IconButton
              aria-label={
                isMenuCollapsed ? 'Expand Menu Tree' : 'Collapse Menu Tree'
              }
              onClick={() => setIsMenuCollapsed((prev) => !prev)}
            >
              {isMenuCollapsed ? <LeftPanelOpenIcon /> : <LeftPanelCloseIcon />}
            </IconButton>
            <Typography
              fontSize={14}
              fontWeight={500}
              color="text.primary"
              sx={{
                transition: 'opacity 200ms ease, transform 200ms ease',
                opacity: isMenuCollapsed ? 0 : 1,
                transform: isMenuCollapsed ? 'translateX(-4px)' : 'none',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              Register Process
            </Typography>
          </Box>
          <Box
            sx={{
              flex: 1,
              width: '264px',
              minWidth: '264px',
              overflowY: 'auto',
              overflowX: 'hidden',
              transition: 'opacity 200ms ease, transform 200ms ease',
              willChange: 'transform, opacity',
              opacity: isMenuCollapsed ? 0 : 1,
              transform: isMenuCollapsed ? 'translateX(-218px)' : 'none',
              pointerEvents: isMenuCollapsed ? 'none' : 'auto',
            }}
            aria-hidden={isMenuCollapsed}
          >
            <MenuTree
              items={menuTree}
              ariaLabel="Menu Tree"
              selectedId={selectedTreeItem?.id}
              onSelect={(_, item) => {
                setSelectedTreeItem(item);
              }}
            />
          </Box>
        </Box>
        <Box
          flexGrow={1}
          flexBasis={'auto'}
          // borderRight={0}
          // border={1}
          borderColor={COLORS.blueGrey[100]}
          color={'#f000'}
        >
          <BpmnEditor
            ref={editorRef}
            setLoading={setLoading}
            fileName="my-process.bpmn"
            onReady={handleEditorReady}
          />
        </Box>
      </Box>
      <Box />
    </Box>
  );
}
