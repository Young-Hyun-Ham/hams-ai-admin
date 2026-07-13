import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { ModuleRegistry, AllCommunityModule } from 'ag-grid-community';
import {
  Paper,
  Box,
  Typography,
  Button,
  Select,
  InputBase,
  IconButton,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import { useTranslation } from 'react-i18next';

import { Rule, Option } from '@/lib/types/setup';

ModuleRegistry.registerModules([AllCommunityModule]);

interface DetailGridProps {
  rules: Rule[];
  selectedRuleId: number | null;
  activeRelationCode: string;
  onRuleSelect: (id: number) => void;
  onRuleChange: (id: number, field: keyof Rule, value: any) => void;
  onRuleDelete: (id: number) => void;
  onAddRule: () => void;
}

const SHAPE_OPTIONS: Option[] = [
  { value: 'SOLID', text: '실선 (Solid)' },
  { value: 'DASHED', text: '점선 (Dashed)' },
  { value: 'CURVE', text: '곡선 (Curve)' },
  { value: 'CORNER', text: 'L자형 (Corner)' },
];

const COLOR_OPTIONS: Option[] = [
  { value: '#94A3B8', text: 'Gray' },
  { value: '#2563EB', text: 'Blue' },
  { value: '#10B981', text: 'Emerald' },
  { value: '#FF823A', text: 'Orange' },
  { value: '#A855F7', text: 'Purple' },
  { value: '#EF4444', text: 'Red' },
];

const STATUS_OPTIONS: Option[] = [
  { value: 'ACTIVE', text: 'ACTIVE (활성)' },
  { value: 'INACTIVE', text: 'INACTIVE (비활성)' },
];

const NODE_OPTIONS: Option[] = [
  { value: 'L1', text: 'L1 Stream (대분류)' },
  { value: 'L2', text: 'L2 Module (중분류)' },
  { value: 'L3', text: 'L3 Process (소분류)' },
  { value: 'L4', text: 'L4 Task (태스크)' },
  { value: 'USER_GUIDE_L4', text: "User's Guide L4 Task" },
  { value: 'CONFIG_GUIDE_L4', text: 'Config Guide L4 Task' },
  { value: 'BUSINESS_RULE_L4', text: 'Business Rule L4 Task' },
  { value: 'EXEC_SCENARIO_L4', text: 'Execution Scenario L4 Task' },
  { value: 'IMPACT_ANALYSIS_L4', text: 'Impact Analysis L4 Task' },
  { value: 'PROCESS_BUILDER', text: 'Process flow (외부 연동선)' },
];

function getSourceOptionsForRelation(
  relationCode: string,
  ruleType: 'BACKBONE_INCLUDE' | 'SEMANTIC_RELATION',
): Option[] {
  if (ruleType === 'BACKBONE_INCLUDE' || relationCode === '[:INCLUDE]') {
    return NODE_OPTIONS.filter((opt) => opt.value.startsWith('L'));
  }

  switch (relationCode) {
    case '[:FLOW]':
      return NODE_OPTIONS.filter((o) => o.value === 'L3');
    case '[:LINK]':
      return NODE_OPTIONS.filter((o) => o.value === 'L3' || o.value === 'L4');
    case '[:CALL]':
      return NODE_OPTIONS.filter((o) => o.value === 'PROCESS_BUILDER');
    case '[:GUIDE]':
      return NODE_OPTIONS.filter((o) => o.value === 'USER_GUIDE_L4');
    case '[:CONFIG]':
      return NODE_OPTIONS.filter((o) => o.value === 'CONFIG_GUIDE_L4');
    case '[:RULE]':
      return NODE_OPTIONS.filter((o) => o.value === 'BUSINESS_RULE_L4');
    case '[:EXEC]':
      return NODE_OPTIONS.filter((o) => o.value === 'EXEC_SCENARIO_L4');
    case '[:IMPACT]':
      return NODE_OPTIONS.filter((o) => o.value === 'IMPACT_ANALYSIS_L4');
    default:
      return NODE_OPTIONS;
  }
}

/**
 * Returns filtered target node options based on relation code, rule type, and selected source node.
 */
function getTargetOptionsForRelation(
  relationCode: string,
  ruleType: 'BACKBONE_INCLUDE' | 'SEMANTIC_RELATION',
  sourceValue: string,
): Option[] {
  if (ruleType === 'BACKBONE_INCLUDE' || relationCode === '[:INCLUDE]') {
    return NODE_OPTIONS.filter((opt) => opt.value.startsWith('L'));
  }

  switch (relationCode) {
    case '[:FLOW]':
      return NODE_OPTIONS.filter((o) => o.value === 'L3');
    case '[:LINK]':
      // The target node must match the selected source node exactly
      return NODE_OPTIONS.filter((o) => o.value === sourceValue);
    case '[:CALL]':
      return NODE_OPTIONS.filter((o) => o.value === 'L3' || o.value === 'L4');
    case '[:GUIDE]':
    case '[:CONFIG]':
    case '[:RULE]':
    case '[:EXEC]':
    case '[:IMPACT]':
      return NODE_OPTIONS.filter((o) => o.value === 'L4');
    default:
      return NODE_OPTIONS;
  }
}

// INLINE CUSTOM CELL RENDERERS
const SourceSelectRenderer = (props: any) => {
  const { data, value, onChange } = props;
  const options = getSourceOptionsForRelation(data.relation, data.rule_type);

  return (
    <Select
      native
      value={value}
      onChange={(e) => onChange(data.id, 'source', e.target.value)}
      size="small"
      fullWidth
      variant="outlined"
      sx={{
        fontSize: '11px',
        fontWeight: 'bold',
        color: '#1e293b',
        height: 28,
        '& .MuiNativeSelect-select': {
          py: 0.5,
          pl: 1,
        },
        '& fieldset': {
          borderColor: '#e2e8f0',
        },
        '&:hover fieldset': {
          borderColor: '#94a3b8',
        },
        '&.Mui-focused fieldset': {
          borderColor: '#2563eb',
        },
      }}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.text}
        </option>
      ))}
    </Select>
  );
};

const TargetSelectRenderer = (props: any) => {
  const { data, value, onChange } = props;
  const options = getTargetOptionsForRelation(
    data.relation,
    data.rule_type,
    data.source,
  );

  return (
    <Select
      native
      value={value}
      onChange={(e) => onChange(data.id, 'target', e.target.value)}
      size="small"
      fullWidth
      variant="outlined"
      sx={{
        fontSize: '11px',
        fontWeight: 'bold',
        color: '#1e293b',
        height: 28,
        '& .MuiNativeSelect-select': {
          py: 0.5,
          pl: 1,
        },
        '& fieldset': {
          borderColor: '#e2e8f0',
        },
        '&:hover fieldset': {
          borderColor: '#94a3b8',
        },
        '&.Mui-focused fieldset': {
          borderColor: '#2563eb',
        },
      }}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.text}
        </option>
      ))}
    </Select>
  );
};

const ShapeSelectRenderer = (props: any) => {
  const { data, value, onChange } = props;

  return (
    <Select
      native
      value={value}
      onChange={(e) => onChange(data.id, 'shape', e.target.value)}
      size="small"
      fullWidth
      variant="outlined"
      sx={{
        fontSize: '11px',
        color: '#334155',
        height: 28,
        '& .MuiNativeSelect-select': {
          py: 0.5,
          pl: 1,
        },
        '& fieldset': {
          borderColor: '#e2e8f0',
        },
        '&:hover fieldset': {
          borderColor: '#94a3b8',
        },
        '&.Mui-focused fieldset': {
          borderColor: '#2563eb',
        },
      }}
    >
      {SHAPE_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.text}
        </option>
      ))}
    </Select>
  );
};

const ColorSelectRenderer = (props: any) => {
  const { data, value, onChange } = props;

  return (
    <Select
      native
      value={value}
      onChange={(e) => onChange(data.id, 'color', e.target.value)}
      size="small"
      fullWidth
      variant="outlined"
      sx={{
        fontSize: '11px',
        fontFamily: 'monospace',
        color: value,
        height: 28,
        '& .MuiNativeSelect-select': {
          py: 0.5,
          pl: 1,
        },
        '& fieldset': {
          borderColor: '#e2e8f0',
        },
        '&:hover fieldset': {
          borderColor: '#94a3b8',
        },
        '&.Mui-focused fieldset': {
          borderColor: '#2563eb',
        },
      }}
    >
      {COLOR_OPTIONS.map((opt) => (
        <option key={opt.value} value={opt.value} style={{ color: opt.value }}>
          {opt.text}
        </option>
      ))}
    </Select>
  );
};

const PromptInputRenderer = (props: any) => {
  const { data, value, onChange } = props;
  const [localVal, setLocalVal] = useState(value || '');
  const [prevValue, setPrevValue] = useState(value || '');

  if (value !== prevValue) {
    setLocalVal(value || '');
    setPrevValue(value || '');
  }

  const commitValue = () => {
    if (localVal !== value) {
      onChange(data.id, 'prompt', localVal);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      commitValue();
    }
  };

  return (
    <InputBase
      value={localVal}
      onChange={(e) => setLocalVal(e.target.value)}
      onBlur={commitValue}
      onKeyDown={handleKeyDown}
      placeholder="display_label 입력"
      fullWidth
      sx={{
        fontSize: '11px',
        fontWeight: 500,
        color: '#334155',
        border: '1px solid #e2e8f0',
        borderRadius: 1,
        px: 1,
        py: 0.25,
        height: 28,
        transition: 'all 0.2s',
        backgroundColor: 'transparent',
        '&:hover': {
          borderColor: '#94a3b8',
        },
        '&.Mui-focused': {
          borderColor: '#2563eb',
          backgroundColor: '#ffffff',
        },
      }}
    />
  );
};

const StatusSelectRenderer = (props: any) => {
  const { data, value, onChange } = props;

  return (
    <Select
      native
      value={value}
      onChange={(e) => onChange(data.id, 'status', e.target.value)}
      size="small"
      fullWidth
      variant="outlined"
      sx={{
        fontSize: '11px',
        fontWeight: 'bold',
        color: value === 'ACTIVE' ? '#059669' : '#94a3b8',
        height: 28,
        '& .MuiNativeSelect-select': {
          py: 0.5,
          pl: 1,
        },
        '& fieldset': {
          borderColor: '#e2e8f0',
        },
        '&:hover fieldset': {
          borderColor: '#94a3b8',
        },
        '&.Mui-focused fieldset': {
          borderColor: '#2563eb',
        },
      }}
    >
      {STATUS_OPTIONS.map((opt) => (
        <option
          key={opt.value}
          value={opt.value}
          style={{ color: opt.value === 'ACTIVE' ? '#059669' : '#94a3b8' }}
        >
          {opt.text}
        </option>
      ))}
    </Select>
  );
};

const DeleteButtonRenderer = (props: any) => {
  const { data, onDelete } = props;
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
        width: '100%',
      }}
    >
      <IconButton
        onClick={(e) => {
          e.stopPropagation();
          onDelete(data.id);
        }}
        size="small"
        sx={{
          color: '#ef4444',
          '&:hover': {
            color: '#b91c1c',
            backgroundColor: '#fef2f2',
          },
          padding: 0.5,
        }}
      >
        <DeleteIcon fontSize="small" sx={{ fontSize: '1.1rem' }} />
      </IconButton>
    </Box>
  );
};

export default function DetailGrid({
  rules,
  selectedRuleId,
  activeRelationCode,
  onRuleSelect,
  onRuleChange,
  onRuleDelete,
  onAddRule,
}: DetailGridProps) {
  // Filter rules by relation code
  const { t } = useTranslation();
  const displayRowData = useMemo(() => {
    const isBackbone = activeRelationCode === '[:INCLUDE]';
    const targetType = isBackbone ? 'BACKBONE_INCLUDE' : 'SEMANTIC_RELATION';

    let filtered = rules.filter((r) => r.rule_type === targetType);
    if (!isBackbone) {
      filtered = filtered.filter((r) => r.relation === activeRelationCode);
    }
    return filtered;
  }, [rules, activeRelationCode]);

  // Identity logic
  const getRowId = useCallback((params: any) => {
    return params.data.id.toString();
  }, []);

  const handleRowClick = useCallback(
    (event: any) => {
      onRuleSelect(event.data.id);
    },
    [onRuleSelect],
  );

  const gridOptions = useMemo(
    () => ({
      rowSelection: 'single' as const,
      suppressRowClickSelection: false,
      headerHeight: 38,
      rowHeight: 44,
    }),
    [],
  );

  // Row styling for highlighted visual identity
  const rowClassRules = useMemo(
    () => ({
      'active-row': (params: any) => params.data?.id === selectedRuleId,
    }),
    [selectedRuleId],
  );

  // Column definitions memoized to prevent render storm
  const columnDefs = useMemo<any[]>(
    () => [
      {
        field: 'source',
        headerName: '시작점',
        flex: 1.2,
        cellRenderer: SourceSelectRenderer,
        cellRendererParams: { onChange: onRuleChange },
        sortable: false,
        filter: false,
      },
      {
        field: 'target',
        headerName: '도착점',
        flex: 1.2,
        cellRenderer: TargetSelectRenderer,
        cellRendererParams: { onChange: onRuleChange },
        sortable: false,
        filter: false,
      },
      {
        field: 'shape',
        headerName: '선 모양',
        flex: 1,
        cellRenderer: ShapeSelectRenderer,
        cellRendererParams: { onChange: onRuleChange },
        sortable: false,
        filter: false,
      },
      {
        field: 'color',
        headerName: '선 색상',
        flex: 1,
        cellRenderer: ColorSelectRenderer,
        cellRendererParams: { onChange: onRuleChange },
        sortable: false,
        filter: false,
      },
      {
        field: 'prompt',
        headerName: '세부 룰 전용 프롬프트 (display_label)',
        flex: 2.2,
        cellRenderer: PromptInputRenderer,
        cellRendererParams: { onChange: onRuleChange },
        sortable: false,
        filter: false,
      },
      {
        field: 'status',
        headerName: '상태코드 (status)',
        flex: 1.2,
        cellRenderer: StatusSelectRenderer,
        cellRendererParams: { onChange: onRuleChange },
        sortable: false,
        filter: false,
      },
      {
        field: 'actions',
        headerName: '삭제',
        width: 50,
        cellRenderer: DeleteButtonRenderer,
        cellRendererParams: { onDelete: onRuleDelete },
        sortable: false,
        filter: false,
        cellClass: 'ag-center-cols-viewport',
      },
    ],
    [onRuleChange, onRuleDelete],
  );

  const gridTitle = useMemo(() => {
    if (activeRelationCode === '[:INCLUDE]') {
      return `📁 ${activeRelationCode}`;
    }
    return `🔗 ${activeRelationCode}`;
  }, [activeRelationCode]);

  return (
    <Paper
      variant="outlined"
      sx={{
        p: 3,
        borderRadius: 3,
        borderColor: '#e2e8f0',
        backgroundColor: '#ffffff',
        boxShadow:
          '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: 350,
        height: '100%',
      }}
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .ag-theme-quartz {
          --ag-font-size: 12px;
          --ag-font-family: inherit;
          --ag-border-color: transparent !important;
          --ag-row-border-color: #f1f5f9 !important;
          --ag-header-background-color: #f8fafc !important;
          --ag-header-column-separator-display: none !important;
          --ag-odd-row-background-color: transparent !important;
          --ag-background-color: transparent !important;
        }
        .ag-theme-quartz .ag-root-wrapper {
          border: none !important;
          border-radius: 8px !important;
        }
        .ag-theme-quartz .ag-header {
          border-bottom: 1px solid #e2e8f0 !important;
        }
        .ag-theme-quartz .ag-row {
          border-bottom: 1px solid #f1f5f9 !important;
        }
        .ag-theme-quartz .ag-cell {
          border: none !important;
          display: flex !important;
          align-items: center !important;
          padding-left: 6px !important;
          padding-right: 6px !important;
        }
        .active-row .ag-cell {
          background-color: #f0f6ff !important;
        }
        .active-row {
          border-left: 4px solid #2563eb !important;
        }
        .ag-theme-quartz .ag-header-cell-label {
          font-weight: 700;
          color: #64748b;
        }
        `,
        }}
      />
      <Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 2.5,
          }}
        >
          <Typography
            variant="subtitle2"
            sx={{ fontWeight: 700, color: '#1e293b' }}
          >
            {gridTitle === '[:INCLUDE]'
              ? gridTitle
                  .concat(' ')
                  .concat(t('Backbone hierarchy definition list'))
              : gridTitle
                  .concat(' ')
                  .concat(t('List of Detailed Knowledge Link Definitions'))}
          </Typography>
          <Button
            onClick={onAddRule}
            variant="contained"
            size="small"
            sx={{
              backgroundColor: '#2563eb',
              textTransform: 'none',
              fontWeight: 700,
              fontSize: '0.75rem',
              borderRadius: 2,
              px: 2,
              py: 0.75,
              boxShadow: 'none',
              '&:hover': {
                backgroundColor: '#1d4ed8',
                boxShadow: 'none',
              },
            }}
          >
            + {t('Add Rule')} ({t('Add Row')})
          </Button>
        </Box>

        <Box className="ag-theme-quartz" sx={{ width: '100%', height: 260 }}>
          <AgGridReact
            rowData={displayRowData}
            columnDefs={columnDefs}
            getRowId={getRowId}
            onRowClicked={handleRowClick}
            rowClassRules={rowClassRules}
            {...gridOptions}
          />
        </Box>
      </Box>
    </Paper>
  );
}
