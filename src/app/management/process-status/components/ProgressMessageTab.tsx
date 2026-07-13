import AddIcon from '@mui/icons-material/Add';
import { Box, Button, Typography } from '@mui/material';
import { ColDef } from 'ag-grid-community';
import { AgGridReact } from 'ag-grid-react';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { ProgressMessageTabProps, StepCodeRow } from '@/lib/types/chatPrgrSts';
import useAlert from '@/lib/hooks/useAlert';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';

export function ProgressMessageTab({
  selectedAgt,
  stepCodeOptions,
  onRowsChange,
  onRowDelete,
}: ProgressMessageTabProps) {
  const { t } = useTranslation();
  const { showAlert } = useAlert();

  const STEP_CODE_REGEX = /^[A-Za-z0-9]+(_[A-Za-z0-9]+)*$/;

  const generateTempId = () =>
    `temp_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

  const handleCellValueChanged = useCallback(
    (params: any) => {
      if (params.oldValue === params.newValue) return;

      // Validate Step Code format
      if (params.colDef.field === 'chat_prog_step_cd') {
        const value = params.newValue?.trim();

        if (!STEP_CODE_REGEX.test(value)) {
          // Revert invalid value
          params.node.setDataValue('chat_prog_step_cd', params.oldValue);

          showAlert('warning', 'Validation error', t('Step Code is invalid'));
          return;
        }
      }

      const updated = [...stepCodeOptions];
      const index = updated.findIndex(
        (r) => r.chat_prog_step_id === params.data.chat_prog_step_id,
      );

      if (index !== -1) {
        updated[index] = { ...params.data, _isEdit: true };
        onRowsChange(updated);
      }
    },
    [stepCodeOptions, onRowsChange, t],
  );

  const columnDefs = useMemo(
    () =>
      [
        {
          headerName: '#',
          valueGetter: 'node.rowIndex + 1',
          width: 40,
          cellStyle: { color: '#ccc', textAlign: 'center' },
        },
        {
          headerName: t('Step Code'),
          field: 'chat_prog_step_cd',
          width: 200,
          editable: true,
        },
        {
          headerName: t('Message'),
          field: 'chat_prog_msg_cntn',
          flex: 1.5,
          editable: true,
        },
        {
          headerName: t('Duration'),
          field: 'chat_prog_min_dp_dur',
          width: 130,
          editable: true,
          type: 'numberColumn',
        },
        {
          headerName: t('Delete'),
          type: 'deleteIcon',
          minWidth: 80,
          width: 80,
          cellRendererParams: {
            onDelete: (data: StepCodeRow) => onRowDelete(data),
          },
        },
      ] as ColDef[],
    [onRowDelete, t],
  );

  const handleAddStepCodeRow = () => {
    const newRow: StepCodeRow = {
      flowise_agt_id: selectedAgt.flowise_agt_id,
      chat_prog_step_id: generateTempId(),
      chat_prog_step_cd: '',
      chat_prog_step_ord_nr: stepCodeOptions.length + 1,
      chat_prog_msg_cntn: '',
      chat_prog_min_dp_dur: 0,
      _isNew: true,
      _isEdit: true,
    };

    const newRows = [...stepCodeOptions, newRow];
    onRowsChange(newRows);
  };

  return (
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
          {t('Steps')}
          <Box component="span">({stepCodeOptions.length})</Box>
        </Typography>

        <Button
          variant="text"
          size="small"
          startIcon={<AddIcon />}
          onClick={handleAddStepCodeRow}
        >
          {t('Add Step')}
        </Button>
      </Box>

      <Box sx={{ flexGrow: 1, width: '100%', minHeight: 0 }}>
        <div
          className="ag-theme-alpine"
          style={{ height: '100%', width: '100%' }}
        >
          <AgGridReact
            {...defaultGridOptions}
            context={{ highlightReadOnly: false }}
            rowData={stepCodeOptions}
            columnDefs={columnDefs}
            onCellValueChanged={handleCellValueChanged}
            getRowId={(params) => params.data.chat_prog_step_id}
            stopEditingWhenCellsLoseFocus={true}
          />
        </div>
      </Box>
    </Box>
  );
}
