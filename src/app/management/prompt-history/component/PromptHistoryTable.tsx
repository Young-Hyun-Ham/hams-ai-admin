'use client';

import React, { useMemo, useRef, useState, useCallback } from 'react';
import { AgGridReact } from 'ag-grid-react';
import {
  Box,
  Typography,
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  TextField,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslation } from 'react-i18next';

import type { ColDef, RowDoubleClickedEvent } from 'ag-grid-community';

import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { PromptHistoryGridRow } from '@/lib/types/promptHistory';

interface PromptHistoryTableProps {
  rowData: PromptHistoryGridRow[];
  templateList: any[];
  onDeleteRow?: (row: PromptHistoryGridRow) => void;
  onRowUpdate: (updatedRows: PromptHistoryGridRow[]) => void;
  onRowDoubleClick?: (row: PromptHistoryGridRow) => void;
}

function PromptHistoryTable({
  rowData,
  templateList,
  onDeleteRow,
  onRowUpdate,
  onRowDoubleClick,
}: PromptHistoryTableProps) {
  const { t } = useTranslation();
  const gridRef = useRef<AgGridReact<PromptHistoryGridRow>>(null);

  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState<PromptHistoryGridRow | null>(
    null,
  );

  const handleRowDoubleClicked = useCallback(
    (event: RowDoubleClickedEvent<PromptHistoryGridRow>) => {
      if (!event.data) return;

      setSelectedRow(event.data);
      setDetailOpen(true);
    },
    [],
  );

  const onCellValueChanged = useCallback(
    (event: any) => {
      event.data._isEdit = true;

      const updatedRows: PromptHistoryGridRow[] = [];
      event.api.forEachNode((node: any) => {
        updatedRows.push(node.data);
      });

      onRowUpdate([...updatedRows]);
    },
    [onRowUpdate],
  );
  const columnDefs = useMemo<ColDef<PromptHistoryGridRow>[]>(
    () => [
      {
        headerName: t('Default'),
        field: 'df_yn',
        width: 120,
        type: 'checkboxColumn',
        editable: true,
      },
      {
        headerName: t('Type'),
        field: 'prmpt_tp',
        width: 200,
        editable: false,
      },
      {
        headerName: t('Prompt Name'),
        field: 'prmpt_tp_nm',
        width: 250,
        editable: false,
      },
      {
        headerName: t('Version'),
        field: 'ver',
        width: 100,
        editable: false,
      },
      {
        headerName: t('Main Prompt'),
        field: 'mn_prmpt',
        width: 300,
        editable: false,
      },
      {
        headerName: t('Additional Prompt'),
        field: 'add_prmpt',
        width: 300,
        editable: false,
      },
      {
        headerName: t('Create Date'),
        field: 'cre_dt',
        width: 150,
        editable: false,
        type: 'dateColumn',
      },
    ],
    [t, onDeleteRow, templateList],
  );

  return (
    <Box
      className="ag-theme-quartz"
      sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}
    >
      <Box px={1.5} py={1}>
        <Typography variant="subtitle1" component="h1" fontWeight="bold">
          {t('Custom List')}
          <Box component="span">({rowData.length})</Box>
        </Typography>
      </Box>

      <Box
        sx={{
          flex: 1,
          width: '100%',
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
        <AgGridReact<PromptHistoryGridRow>
          ref={gridRef}
          {...defaultGridOptions}
          rowData={rowData}
          context={{ highlightReadOnly: false }}
          popupParent={document.getElementById('my-modal-container')}
          stopEditingWhenCellsLoseFocus={true}
          columnDefs={columnDefs}
          pagination={false}
          onCellValueChanged={onCellValueChanged}
          noRowsOverlayComponentParams={{
            message: t('Please search the data'),
          }}
          onRowDoubleClicked={handleRowDoubleClicked}
        />
      </Box>

      <Dialog
        open={detailOpen}
        onClose={() => setDetailOpen(false)}
        fullWidth
        maxWidth="xl"
        PaperProps={{
          sx: {
            width: '92vw',
            height: '85vh',
            maxWidth: '1600px',
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {t('Prompt Detail')}

          <IconButton size="small" onClick={() => setDetailOpen(false)}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent sx={{ height: '100%', p: 2 }}>
          {selectedRow && (
            <Box
              sx={{
                display: 'flex',
                gap: 2,
                height: '100%',
              }}
            >
              <Box
                sx={{
                  flex: 4,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                  minWidth: 0,
                }}
              >
                <Box>
                  <Typography variant="caption">{t('Prompt Name')}</Typography>

                  <TextField
                    fullWidth
                    size="small"
                    value={selectedRow.prmpt_tp_nm || ''}
                    InputProps={{
                      readOnly: true,
                    }}
                  />
                </Box>

                <Box
                  sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography variant="caption">{t('Main Prompt')}</Typography>

                  <TextField
                    fullWidth
                    multiline
                    value={selectedRow.mn_prmpt || ''}
                    InputProps={{
                      readOnly: true,
                    }}
                    sx={{
                      flex: 1,
                      '& .MuiInputBase-root': {
                        height: '100%',
                        alignItems: 'flex-start',
                      },
                    }}
                  />
                </Box>
              </Box>

              <Box
                sx={{
                  flex: 6,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                  minWidth: 0,
                }}
              >
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr',
                    gap: 1.5,
                  }}
                >
                  <Box>
                    <Typography variant="caption">{t('Version')}</Typography>

                    <TextField
                      fullWidth
                      size="small"
                      value={selectedRow.ver || ''}
                      InputProps={{
                        readOnly: true,
                      }}
                    />
                  </Box>

                  <Box>
                    <Typography variant="caption">{t('Type')}</Typography>

                    <TextField
                      fullWidth
                      size="small"
                      value={selectedRow.prmpt_tp || ''}
                      InputProps={{
                        readOnly: true,
                      }}
                    />
                  </Box>

                  <Box>
                    <Typography variant="caption">
                      {t('Create Date')}
                    </Typography>

                    <TextField
                      fullWidth
                      size="small"
                      value={selectedRow.cre_dt || ''}
                      InputProps={{
                        readOnly: true,
                      }}
                    />
                  </Box>
                </Box>

                <Box
                  sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography variant="caption">{t('Message Role')}</Typography>

                  <TextField
                    fullWidth
                    multiline
                    value={selectedRow.msg_role || ''}
                    InputProps={{
                      readOnly: true,
                    }}
                    sx={{
                      flex: 1,
                      '& .MuiInputBase-root': {
                        height: '100%',
                        alignItems: 'flex-start',
                      },
                    }}
                  />
                </Box>

                <Box
                  sx={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography variant="caption">{t('Json Schema')}</Typography>

                  <TextField
                    fullWidth
                    multiline
                    value={selectedRow.json_schema || ''}
                    InputProps={{
                      readOnly: true,
                    }}
                    sx={{
                      flex: 1,
                      '& .MuiInputBase-root': {
                        height: '100%',
                        alignItems: 'flex-start',
                        fontFamily: 'monospace',
                      },
                    }}
                  />
                </Box>
              </Box>
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}

export default React.memo(PromptHistoryTable);
