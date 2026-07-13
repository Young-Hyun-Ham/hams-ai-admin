import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  IconButton,
  Typography,
} from '@mui/material';
import { Settings, X } from 'lucide-react';
import { AgGridReact } from 'ag-grid-react';
import { ColDef, ICellRendererParams } from 'ag-grid-community';
import {
  defaultGridOptions,
  defaultGridTheme,
} from '@/lib/grid/defaultGridOptions';
import SectionArea from '@/components/common/SectionArea';
import FooterArea from '@/components/common/FooterArea';

interface MappingRuleDefinitionsDialogProps {
  open: boolean;
  onClose: () => void;
}

interface MappingRuleRow {
  startingPointType: string;
  destinationType: string;
  edgeType: string;
  edgeColor: string;
}

/** Custom cell renderer for the Edge type column – shows a coloured monospace badge */
const EdgeTypeCellRenderer = (params: ICellRendererParams<MappingRuleRow>) => {
  const color = params.data?.edgeColor ?? '#64748b';
  return (
    <span
      style={{
        color,
        fontFamily: 'monospace',
        fontWeight: 600,
        fontSize: '0.85rem',
      }}
    >
      {params.value}
    </span>
  );
};

/** Custom cell renderer for the Line Design column – draws a coloured dashed line */
const LineDesignCellRenderer = (
  params: ICellRendererParams<MappingRuleRow>,
) => {
  const color = params.data?.edgeColor ?? '#64748b';
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'left',
        height: '100%',
        width: '100%',
      }}
    >
      <Box
        sx={{
          borderBottom: `2.5px dashed ${color}`,
          width: 70,
          opacity: 0.85,
        }}
      />
    </Box>
  );
};

const MAPPING_RULES: MappingRuleRow[] = [
  {
    startingPointType: 'User Guide',
    destinationType: 'L4 Task',
    edgeType: '[:GUIDE]',
    edgeColor: '#1c6de7',
  },
  {
    startingPointType: 'Config Guide',
    destinationType: 'L4 Task',
    edgeType: '[:CONFIG]',
    edgeColor: '#a855f7',
  },
  {
    startingPointType: 'Business Rule',
    destinationType: 'L4 Task',
    edgeType: '[:RULE]',
    edgeColor: '#ef4444',
  },
];

const MappingRuleDefinitionsDialog: React.FC<
  MappingRuleDefinitionsDialogProps
> = ({ open, onClose }) => {
  const { t } = useTranslation();

  const columnDefs = useMemo<ColDef<MappingRuleRow>[]>(
    () => [
      {
        field: 'startingPointType',
        headerName: t('Starting point type'),
        minWidth: 150,
        flex: 1,
        cellStyle: { fontWeight: 600, color: '#0f172a' },
      },
      {
        field: 'destinationType',
        headerName: t('Destination type'),
        minWidth: 120,
        flex: 1,
      },
      {
        field: 'edgeType',
        headerName: t('Edge type'),
        minWidth: 120,
        flex: 1,
        cellRenderer: EdgeTypeCellRenderer,
      },
      {
        headerName: t('Line Design'),
        minWidth: 120,
        flex: 1,
        sortable: false,
        cellRenderer: LineDesignCellRenderer,
      },
    ],
    [t],
  );

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      PaperProps={{
        sx: {
          bgcolor: '#ffffff',
          color: '#0f172a',
          borderRadius: '20px',
          p: 3.5,
          maxWidth: '850px',
          width: '100%',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
          border: '1px solid #e2e8f0',
        },
      }}
    >
      <DialogContent sx={{ p: 0, position: 'relative', overflow: 'hidden' }}>
        {/* Close icon */}
        <IconButton
          onClick={onClose}
          sx={{
            position: 'absolute',
            right: -8,
            top: -8,
            color: '#64748b',
            '&:hover': { color: '#0f172a', bgcolor: '#f1f5f9' },
          }}
        >
          <X size={20} />
        </IconButton>

        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
          <Settings size={22} style={{ color: '#2563eb' }} />
          <Typography
            variant="h6"
            sx={{ fontWeight: 700, fontSize: '1.15rem', color: '#0f172a' }}
          >
            {t('Common Mapping Rule')}
          </Typography>
        </Box>

        {/* Description */}
        <Typography
          sx={{
            color: '#475569',
            fontSize: '0.875rem',
            mb: 3,
            lineHeight: 1.6,
          }}
        >
          {t('This standard definition is automatically injected as a ')}
          <strong style={{ color: '#0f172a', fontWeight: 700 }}>
            {t('parsing prompt rule for LLM inference')}
          </strong>
          {t(
            ' when building the secondary structure of the Business Knowledge Graph in all modules of the enterprise, and acts as a backend cypher generation condition during user drag-and-drop mapping.',
          )}
        </Typography>

        {/* ag-Grid table */}
        {/* <Box
          sx={{
            width: '100%',
            mb: 3,
            borderRadius: '12px',
            border: '1px solid #e2e8f0',
            overflowY: 'hidden',
          }}
        >
          <AgGridReact<MappingRuleRow>
            rowData={MAPPING_RULES}
            columnDefs={columnDefs}
            defaultColDef={{
              ...defaultGridOptions.defaultColDef,
              editable: false,
              sortable: false,
              filter: false,
              resizable: false,
            }}
            domLayout="autoHeight"
            headerHeight={36}
            rowHeight={42}
            suppressCellFocus
            suppressHorizontalScroll
          />
        </Box> */}
        <SectionArea
          sx={{
            gap: 1.5,
            p: 1,

            '& .ag-header': {
              borderTop: '1px solid #e0e0e0',
              backgroundColor: 'white',
            },
            '& .ag-root-wrapper': {
              border: 'none',
              borderRadius: 0,
            },
          }}
        >
          <Box
            className="ag-theme-quartz"
            height="100%"
            display="flex"
            flexDirection="column"
            borderRadius={1}
          >
            <Box
              px={1.5}
              py={1}
              display="flex"
              alignItems="center"
              justifyContent="space-between"
            >
              <Typography variant="subtitle1" component="h1" fontWeight="bold">
                {t('Mapping Rule Definitions')}
                <Box component="span">({MAPPING_RULES.length})</Box>
              </Typography>
            </Box>

            <Box flex={1}>
              <AgGridReact<MappingRuleRow>
                {...defaultGridOptions}
                columnDefs={columnDefs}
                stopEditingWhenCellsLoseFocus={true}
                rowData={MAPPING_RULES}
                pagination={false}
                domLayout="autoHeight"
              />
            </Box>
          </Box>
        </SectionArea>
      </DialogContent>
    </Dialog>
  );
};

export default MappingRuleDefinitionsDialog;
