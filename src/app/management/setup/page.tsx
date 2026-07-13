'use client';

import { Box, Button, Divider, Grid, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useCallback, useEffect, useMemo, useState } from 'react';

import Sidebar from '../files/components/SideBarMenuUploadFile';
import MasterPromptEditor from './components/MasterPromptEditor';
import InspectorPanel from './components/InspectorPanel';
import DetailGrid from './components/DetailGrid';

import { ModuleMenuTreeItemProps } from '@/lib/types/bpmn';
import { compareObjectsByHierarchicalId } from '@/lib/utils/Utils';
import { MasterRecord, Marker, Rule } from '@/lib/types/setup';
import SectionArea from '@/components/common/SectionArea';
import FooterArea from '@/components/common/FooterArea';
import { roleMasterService } from '@/lib/api/services/roleMasterService';
import { useSideBarFilesStore } from '@/lib/store/filesStore';

const INITIAL_RULES: Rule[] = [
  // 1단계 계층 규칙 (BACKBONE_INCLUDE)
  {
    id: 101,
    master_id: 1,
    rule_type: 'BACKBONE_INCLUDE',
    source: 'L1',
    target: 'L2',
    relation: '[:INCLUDE]',
    shape: 'CURVE',
    color: '#94A3B8',
    sourceMarker: 'SQUARE',
    targetMarker: 'NONE',
    prompt: '대분류 하위 프로세스 구성 수립',
    status: 'ACTIVE',
  },
  {
    id: 102,
    master_id: 1,
    rule_type: 'BACKBONE_INCLUDE',
    source: 'L2',
    target: 'L3',
    relation: '[:INCLUDE]',
    shape: 'CURVE',
    color: '#94A3B8',
    sourceMarker: 'SQUARE',
    targetMarker: 'NONE',
    prompt: '중분류 하위 프로세스 구성 수립',
    status: 'ACTIVE',
  },
  {
    id: 103,
    master_id: 1,
    rule_type: 'BACKBONE_INCLUDE',
    source: 'L3',
    target: 'L4',
    relation: '[:INCLUDE]',
    shape: 'CURVE',
    color: '#94A3B8',
    sourceMarker: 'SQUARE',
    targetMarker: 'NONE',
    prompt: '소분류 하위 태스크 구성 수립',
    status: 'ACTIVE',
  },

  // 2단계 세부 관계 규칙 (SEMANTIC_RELATION)
  {
    id: 201,
    master_id: 1,
    rule_type: 'SEMANTIC_RELATION',
    source: 'L4',
    target: 'L4',
    relation: '[:NEXT]',
    shape: 'SOLID',
    color: '#2563EB',
    sourceMarker: 'NONE',
    targetMarker: 'ARROW',
    prompt: '업무 절차상 반드시 선행되어야 하는 프로세스 연결',
    status: 'ACTIVE',
  },
  {
    id: 202,
    master_id: 1,
    rule_type: 'SEMANTIC_RELATION',
    source: 'L3',
    target: 'L3',
    relation: '[:FLOW]',
    shape: 'SOLID',
    color: '#10B981',
    sourceMarker: 'NONE',
    targetMarker: 'ARROW',
    prompt: '내용상 선행/후행 업무 순서 흐름 연결, 거시적 업무 흐름',
    status: 'ACTIVE',
  },
  {
    id: 203,
    master_id: 1,
    rule_type: 'SEMANTIC_RELATION',
    source: 'L4',
    target: 'L4',
    relation: '[:LINK]',
    shape: 'DASHED',
    color: '#94A3B8',
    sourceMarker: 'DOT',
    targetMarker: 'DOT',
    prompt: '스트림 장벽 없는 이종 L4 노드 간의 비순차적 연관 관계 명세',
    status: 'ACTIVE',
  },
  {
    id: 204,
    master_id: 1,
    rule_type: 'SEMANTIC_RELATION',
    source: 'PROCESS_BUILDER',
    target: 'L4',
    relation: '[:CALL]',
    shape: 'CORNER',
    color: '#A855F7',
    sourceMarker: 'NONE',
    targetMarker: 'ARROW',
    prompt: '외부 프로세스 빌더 액티비티와의 교차 결합 상태 표시',
    status: 'ACTIVE',
  },
  {
    id: 205,
    master_id: 1,
    rule_type: 'SEMANTIC_RELATION',
    source: 'USER_GUIDE_L4',
    target: 'L4',
    relation: '[:GUIDE]',
    shape: 'DASHED',
    color: '#FF823A',
    sourceMarker: 'NONE',
    targetMarker: 'DOT',
    prompt: '사용자가 수행해야 하는 절차 및 사용자 가이드',
    status: 'ACTIVE',
  },
  {
    id: 206,
    master_id: 1,
    rule_type: 'SEMANTIC_RELATION',
    source: 'CONFIG_GUIDE_L4',
    target: 'L4',
    relation: '[:CONFIG]',
    shape: 'DASHED',
    color: '#FF823A',
    sourceMarker: 'NONE',
    targetMarker: 'DOT',
    prompt: '동작하기 위해 사전에 필요한 시스템 파라미터 값 정의',
    status: 'ACTIVE',
  },
  {
    id: 207,
    master_id: 1,
    rule_type: 'SEMANTIC_RELATION',
    source: 'BUSINESS_RULE_L4',
    target: 'L4',
    relation: '[:RULE]',
    shape: 'DASHED',
    color: '#EF4444',
    sourceMarker: 'NONE',
    targetMarker: 'DOT',
    prompt: '반드시 준수해야 하는 제약 조건 및 통제 정책',
    status: 'ACTIVE',
  },
  {
    id: 208,
    master_id: 1,
    rule_type: 'SEMANTIC_RELATION',
    source: 'EXEC_SCENARIO_L4',
    target: 'L4',
    relation: '[:EXEC]',
    shape: 'DASHED',
    color: '#FF823A',
    sourceMarker: 'NONE',
    targetMarker: 'DOT',
    prompt: '여러 Task를 순서대로 엮어 만든 E2E 실행검증 경로',
    status: 'ACTIVE',
  },
  {
    id: 209,
    master_id: 1,
    rule_type: 'SEMANTIC_RELATION',
    source: 'IMPACT_ANALYSIS_L4',
    target: 'L4',
    relation: '[:IMPACT]',
    shape: 'DASHED',
    color: '#FF823A',
    sourceMarker: 'NONE',
    targetMarker: 'DOT',
    prompt: 'A 노드(정책/값) 변경 시 B 노드(L3)에 미치는 직접적 영향성',
    status: 'ACTIVE',
  },
];

const DEFAULT_MARKERS: Marker[] = [
  { id: 'NONE', name: '없음' },
  { id: 'ARROW', name: '화살표(▶)' },
  { id: 'DOT', name: '원형(●)' },
  { id: 'SQUARE', name: '네모(■)' },
  { id: 'DIAMOND', name: '마름모(◆)' },
];

const categories: ModuleMenuTreeItemProps[] = [
  {
    id: '1',
    index: '1',
    prcs_flow_id: '1',
    label: 'HIERARCHY (계층)',
    children: [
      {
        id: '[:INCLUDE]',
        index: '1',
        prcs_flow_id: '1',
        label: '[:INCLUDE] - 포함 관계',
        children: [],
      },
    ],
  },
  {
    id: '2',
    index: '2',
    prcs_flow_id: '2',
    label: 'WORKFLOW (업무)',
    children: [
      {
        id: '[:NEXT]',
        index: '1',
        prcs_flow_id: '2',
        label: '[:NEXT] - 다음 절차',
        children: [],
      },
      {
        id: '[:FLOW]',
        index: '2',
        prcs_flow_id: '2',
        label: '[:FLOW] - 흐름 제어',
        children: [],
      },
      {
        id: '[:LINK]',
        index: '3',
        prcs_flow_id: '2',
        label: '[:LINK] - 양방향 연관',
        children: [],
      },
      {
        id: '[:CALL]',
        index: '4',
        prcs_flow_id: '2',
        label: '[:CALL] - 외부 프로세스',
        children: [],
      },
    ],
  },
  {
    id: '3',
    index: '3',
    prcs_flow_id: '3',
    label: 'SEMANTIC (참조/제약)',
    children: [
      {
        id: '[:GUIDE]',
        index: '1',
        prcs_flow_id: '3',
        label: '[:GUIDE] - 가이드 문서',
        children: [],
      },
      {
        id: '[:RULE]',
        index: '2',
        prcs_flow_id: '3',
        label: '[:RULE] - 룰 문서',
        children: [],
      },
      {
        id: '[:CONFIG]',
        index: '3',
        prcs_flow_id: '3',
        label: '[:CONFIG] - CONFIG 문서',
        children: [],
      },
      {
        id: '[:EXEC]',
        index: '4',
        prcs_flow_id: '3',
        label: '[:EXEC] - 실행 시나리오 문서',
        children: [],
      },
      {
        id: '[:IMPACT]',
        index: '5',
        prcs_flow_id: '3',
        label: '[:IMPACT] - 영향도 분석 문서',
        children: [],
      },
    ],
  },
];

interface RelationPreset {
  rule_type: 'BACKBONE_INCLUDE' | 'SEMANTIC_RELATION';
  source: string;
  target: string;
  shape: 'SOLID' | 'DASHED' | 'CURVE' | 'CORNER';
  color: string;
  sourceMarker: string;
  targetMarker: string;
  prompt: string;
}

const RELATION_PRESETS: Record<string, RelationPreset> = {
  '[:INCLUDE]': {
    rule_type: 'BACKBONE_INCLUDE',
    source: 'L1',
    target: 'L2',
    shape: 'CURVE',
    color: '#94A3B8',
    sourceMarker: 'SQUARE',
    targetMarker: 'NONE',
    prompt: '수직 계층 구성 추가',
  },
  '[:NEXT]': {
    rule_type: 'SEMANTIC_RELATION',
    source: 'L4',
    target: 'L4',
    shape: 'SOLID',
    color: '#2563EB',
    sourceMarker: 'NONE',
    targetMarker: 'ARROW',
    prompt: '업무 절차상 반드시 선행되어야 하는 프로세스 연결',
  },
  '[:FLOW]': {
    rule_type: 'SEMANTIC_RELATION',
    source: 'L3',
    target: 'L3',
    shape: 'SOLID',
    color: '#10B981',
    sourceMarker: 'NONE',
    targetMarker: 'ARROW',
    prompt: '내용상 선행/후행 업무 순서 흐름 연결, 거시적 업무 흐름',
  },
  '[:LINK]': {
    rule_type: 'SEMANTIC_RELATION',
    source: 'L4',
    target: 'L4',
    shape: 'DASHED',
    color: '#94A3B8',
    sourceMarker: 'DOT',
    targetMarker: 'DOT',
    prompt: '스트림 장벽 없는 이종 L4 노드 간의 비순차적 연관 관계 명세',
  },
  '[:CALL]': {
    rule_type: 'SEMANTIC_RELATION',
    source: 'PROCESS_BUILDER',
    target: 'L4',
    shape: 'CORNER',
    color: '#A855F7',
    sourceMarker: 'NONE',
    targetMarker: 'ARROW',
    prompt: '외부 프로세스 빌더 액티비티와의 교차 결합 상태 표시',
  },
  '[:GUIDE]': {
    rule_type: 'SEMANTIC_RELATION',
    source: 'USER_GUIDE_L4',
    target: 'L4',
    shape: 'DASHED',
    color: '#FF823A',
    sourceMarker: 'NONE',
    targetMarker: 'DOT',
    prompt: '사용자가 수행해야 하는 절차 및 사용자 가이드',
  },
  '[:CONFIG]': {
    rule_type: 'SEMANTIC_RELATION',
    source: 'CONFIG_GUIDE_L4',
    target: 'L4',
    shape: 'DASHED',
    color: '#FF823A',
    sourceMarker: 'NONE',
    targetMarker: 'DOT',
    prompt: '동작하기 위해 사전에 필요한 시스템 파라미터 값 정의',
  },
  '[:RULE]': {
    rule_type: 'SEMANTIC_RELATION',
    source: 'BUSINESS_RULE_L4',
    target: 'L4',
    shape: 'DASHED',
    color: '#EF4444',
    sourceMarker: 'NONE',
    targetMarker: 'DOT',
    prompt: '반드시 준수해야 하는 제약 조건 및 통제 정책',
  },
  '[:EXEC]': {
    rule_type: 'SEMANTIC_RELATION',
    source: 'EXEC_SCENARIO_L4',
    target: 'L4',
    shape: 'DASHED',
    color: '#FF823A',
    sourceMarker: 'NONE',
    targetMarker: 'DOT',
    prompt: '여러 Task를 순서대로 엮어 만든 E2E 실행검증 경로',
  },
  '[:IMPACT]': {
    rule_type: 'SEMANTIC_RELATION',
    source: 'IMPACT_ANALYSIS_L4',
    target: 'L4',
    shape: 'DASHED',
    color: '#FF823A',
    sourceMarker: 'NONE',
    targetMarker: 'DOT',
    prompt: 'A 노드(정책/값) 변경 시 B 노드(L3)에 미치는 직접적 영향성',
  },
};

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

export default function Page() {
  const { setMenuType } = useSideBarFilesStore();
  const { t } = useTranslation();
  //---
  const [masterRecord, setMasterRecord] = useState<MasterRecord>({
    pipeline_name: '해운물류 지식 그래프 파이프라인 수집 세트',
    global_prompt:
      '당신은 해운/물류 도메인 지식 그래프 추출기입니다. 업로드된 문서 청크(Chunk)와 시멘틱 데이터를 분석하여, 아래 [매핑 룰 테이블]의 기준에 따라 노드 간의 관계(Edge)를 식별하고 매핑하세요...\n\n[추출 원칙]...',
  });

  const [detailRules, setDetailRules] = useState<Rule[]>(INITIAL_RULES);
  const [selectedRuleId, setSelectedRuleId] = useState<number | null>(205);
  const [markerRegistry, setMarkerRegistry] =
    useState<Marker[]>(DEFAULT_MARKERS);
  const [activeRelationCode, setActiveRelationCode] =
    useState<string>('[:INCLUDE]');

  const handleSidebarClick = (stream: string, module: string) => {
    console.log(stream + '_' + module);
  };

  // Memoized currently selected rule configuration
  const selectedRule = useMemo(() => {
    return detailRules.find((r) => r.id === selectedRuleId) || null;
  }, [detailRules, selectedRuleId]);

  // Hidden features preservation toggles
  const [showAdminControls, setShowAdminControls] = useState<boolean>(false);

  const loadRoleMaster = useCallback(async (targetApiId: string) => {
    try {
      const res = await roleMasterService.getRoleMasterPrompt(targetApiId);
      if (Array.isArray(res)) {
        const transformed: MasterRecord[] = res.map((item) => ({
          pipeline_name: item?.extr_rule_ctgy_cd ?? '',
          global_prompt: item?.extr_rule_mstr_prompt_cntn ?? '',
        }));

        if (transformed.length > 0) {
          setMasterRecord(transformed[0]);
        }
      }
    } catch (error) {
      console.error('Failed to load API:', error);
    }
  }, []);
  // Grid editing change handler
  const handleRuleChange = useCallback(
    (id: number, field: keyof Rule, value: any) => {
      setDetailRules((prev) =>
        prev.map((rule) => {
          if (rule.id !== id) return rule;

          const updated = { ...rule, [field]: value };

          // Link constraint normalization: target must equal source
          if (rule.relation === '[:LINK]' && field === 'source') {
            updated.target = value;
          }
          return updated;
        }),
      );
    },
    [],
  );

  // Inspector change wrapper
  const handleInspectorPropertyChange = useCallback(
    (field: keyof Rule, value: any) => {
      if (selectedRuleId !== null) {
        handleRuleChange(selectedRuleId, field, value);
      }
    },
    [selectedRuleId, handleRuleChange],
  );

  // Add rule operation with preset defaults
  const handleAddRule = useCallback(() => {
    const newId =
      detailRules.length > 0
        ? Math.max(...detailRules.map((r) => r.id)) + 1
        : 101;
    const isBackbone = activeRelationCode === '[:INCLUDE]';
    const preset = RELATION_PRESETS[activeRelationCode];

    if (!preset) return;

    const newRule: Rule = {
      id: newId,
      master_id: 1,
      rule_type: preset.rule_type,
      source: preset.source,
      target: preset.target,
      relation: activeRelationCode,
      shape: preset.shape,
      color: preset.color,
      sourceMarker: preset.sourceMarker,
      targetMarker: preset.targetMarker,
      prompt: isBackbone
        ? '수직 계층 구성 추가'
        : `새로 등록된 ${activeRelationCode} 추출 조건 프롬프트`,
      status: 'ACTIVE',
    };

    setDetailRules((prev) => [...prev, newRule]);
    setSelectedRuleId(newId);
  }, [detailRules, activeRelationCode]);

  // Delete row operations
  const handleRuleDelete = useCallback(
    (id: number) => {
      setDetailRules((prev) => {
        const remaining = prev.filter((r) => r.id !== id);

        // Auto-re-select next active row inside inspector
        const targetType =
          activeRelationCode === '[:INCLUDE]'
            ? 'BACKBONE_INCLUDE'
            : 'SEMANTIC_RELATION';
        const activeGroup = remaining.filter((r) => {
          if (r.rule_type !== targetType) return false;
          return (
            activeRelationCode === '[:INCLUDE]' ||
            r.relation === activeRelationCode
          );
        });

        if (activeGroup.length > 0) {
          setSelectedRuleId(activeGroup[0].id);
        } else {
          setSelectedRuleId(null);
        }

        return remaining;
      });
    },
    [activeRelationCode],
  );

  // Custom marker registration
  const handleAddMarkerRegistry = useCallback((id: string, name: string) => {
    setMarkerRegistry((prev) => [
      ...prev,
      { id, name: `${name}(${id.slice(0, 1)})` },
    ]);
  }, []);

  //---

  const [menuTree, setMenuTree] = useState<ModuleMenuTreeItemProps[]>([]);
  const { selected: initialSelectedItem } = useMemo(
    () => getInitialSelection(menuTree),
    [menuTree],
  );
  const [selectedTreeItem, setSelectedTreeItem] =
    useState<ModuleMenuTreeItemProps | null>(initialSelectedItem);

  const loadAll = useCallback(async (tasks: any) => {
    // setLoading(true);
    try {
      await Promise.all(tasks);
    } catch (err) {
      // setLoading(false);
    } finally {
      // setLoading(false);
    }
  }, []);

  const loadMenuTreeData = useCallback(async () => {
    try {
      setMenuTree(categories);
    } catch (err) {
      console.error('Error fetching:', err);
    }
  }, []);

  const handleMenuTreeItemClick = (item: ModuleMenuTreeItemProps) => {
    setSelectedTreeItem(item);
    if (item.children && item.children.length === 0) {
      setActiveRelationCode(item.id);
    }
  };

  useEffect(() => {
    if (initialSelectedItem) {
      const timer = setTimeout(() => {
        setSelectedTreeItem(initialSelectedItem);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [initialSelectedItem]);

  useEffect(() => {
    setMenuType('edge');
    const fetchData = async () => {
      await loadAll([loadMenuTreeData(), loadRoleMaster('id00001')]);
    };
    fetchData();
  }, [loadAll, loadMenuTreeData, loadRoleMaster, setMenuType]);

  return (
    <Box
      display="flex"
      flexDirection="column"
      height="100%"
      sx={{ minHeight: 0 }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          gap: 2,
          width: '100%',
          height: '100%',
        }}
      >
        <Box>
          <Sidebar
            title={t('Edge Relation Type Management')}
            onMenuClick={handleSidebarClick}
          />
        </Box>

        <Box
          sx={{
            flex: 1,
            minWidth: 0,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              height: '100%',
              overflow: 'hidden',
              gap: 1.5,
            }}
          >
            <Box
              sx={{
                height: '200px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <SectionArea>
                <MasterPromptEditor
                  globalPrompt={masterRecord.global_prompt}
                  onPromptChange={(val) =>
                    setMasterRecord({ ...masterRecord, global_prompt: val })
                  }
                />
              </SectionArea>
            </Box>

            <Box
              sx={{
                flex: 1,
                minHeight: 0,
              }}
            >
              <Grid container spacing={2} sx={{ height: '100%' }}>
                <Grid size={{ xs: 12, md: 8 }} sx={{ height: '100%' }}>
                  <DetailGrid
                    rules={detailRules}
                    selectedRuleId={selectedRuleId}
                    activeRelationCode={activeRelationCode}
                    onRuleSelect={setSelectedRuleId}
                    onRuleChange={handleRuleChange}
                    onRuleDelete={handleRuleDelete}
                    onAddRule={handleAddRule}
                  />
                </Grid>

                <Grid size={{ xs: 12, md: 4 }} sx={{ height: '100%' }}>
                  <InspectorPanel
                    selectedRule={selectedRule}
                    markerRegistry={markerRegistry}
                    onRulePropertyChange={handleInspectorPropertyChange}
                    onAddMarkerRegistry={handleAddMarkerRegistry}
                    showAdminControls={showAdminControls}
                  />
                </Grid>
              </Grid>
            </Box>
          </Box>
        </Box>
      </Box>
      <FooterArea>
        <Button variant="contained" onClick={() => {}}>
          {t('Save')}
        </Button>
      </FooterArea>
    </Box>
  );
}
