'use client';

import { useState, useMemo, useEffect } from 'react';
import { Box, Paper, Typography, TextField, Button } from '@mui/material';
import { AgGridReact } from 'ag-grid-react';
import {
  ColDef,
  RowDoubleClickedEvent,
  themeQuartz,
  GridApi,
} from 'ag-grid-community';
import { useTranslation } from 'react-i18next';

import DoubleSidebar from '../prompt/components/DoubleSidebar';
import { MenuItem } from '../prompt/components/Sidebar';
import ExpandableTextDialog from '../prompt/components/ExpandableTextDialog';

import FooterArea from '@/components/common/FooterArea';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import { promptTemplateService } from '@/lib/api/services/promptTemplateService';
import { promptHistoryService } from '@/lib/api/services/promptHistoryService';
import { PromptPersonalItem } from '@/lib/types/promptHistory';
import SectionArea from '@/components/common/SectionArea';
import { COLORS } from '@/lib/constants/color';
import useAlert from '@/lib/hooks/useAlert';

export default function PersonalPromptManagement() {
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();
  const [rowData, setRowData] = useState<PromptPersonalItem[]>([]);
  const [selectedRow, setSelectedRow] = useState<PromptPersonalItem | null>(
    null,
  );
  const [personalPrompt, setPersonalPrompt] = useState('');
  const [isMenuSelected, setIsMenuSelected] = useState(false);
  const [menuData, setMenuData] = useState<MenuItem[]>([]);
  const [activeLevel1Id, setActiveLevel1Id] = useState<string>('');
  const [activeMenuId, setActiveMenuId] = useState<string>('');
  const [gridApi, setGridApi] = useState<GridApi | null>(null);
  const { showSnackbar, showConfirm } = useAlert();

  const [originalPersonalPrompt, setOriginalPersonalPrompt] = useState('');

  useEffect(() => {
    const loadMenu = async () => {
      try {
        const data = await promptTemplateService.getMenuData();
        setMenuData(data);
        if (data.length > 0) {
          setActiveLevel1Id(data[0].id);
        }
      } catch (error) {
        console.error('Failed to load menu data:', error);
      }
    };

    loadMenu();
  }, []);

  const confirmDiscardChanges = async (): Promise<boolean> => {
    if (!isChanged) return true;

    const confirmed = await showConfirm(
      t('Warning'),
      t('You have unsaved changes. Discard them?'),
    );

    if (confirmed) {
      setOriginalPersonalPrompt(personalPrompt);
    }

    return confirmed;
  };

  const handleLevel1Click = async (item: MenuItem) => {
    const confirmed = await confirmDiscardChanges();
    if (!confirmed) {
      return;
    }

    setSelectedRow(null);
    setActiveLevel1Id(item.id);
    setActiveMenuId(item.id);
    setIsMenuSelected(true);
  };

  const handleMenuClick = async (item: MenuItem) => {
    const confirmed = await confirmDiscardChanges();
    if (!confirmed) {
      return;
    }

    setSelectedRow(null);
    setPersonalPrompt('');
    setOriginalPersonalPrompt('');
    setRowData([]);
    setActiveMenuId(item.id);
    setIsMenuSelected(true);
  };

  useEffect(() => {
    if (!activeMenuId) return;

    const fetchData = async () => {
      setLoading(true);

      try {
        const res = (await promptHistoryService.getPromptPersonalInfo(
          activeMenuId,
        )) as {
          datas?: PromptPersonalItem[];
        };
        setRowData(Array.isArray(res) ? res : (res?.datas ?? []));
      } catch (error) {
        console.error('Failed to get prompt personal:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeMenuId]);

  const gridTheme = useMemo(() => {
    return themeQuartz.withParams({
      columnBorder: { style: 'solid' },
      wrapperBorder: false,
    });
  }, []);

  const columnDefs = useMemo<ColDef[]>(
    () => [
      {
        field: 'prompt_temp_nm',
        headerName: t('Prompt Name'),
        flex: 1,
        minWidth: 150,
      },
      {
        field: 'prsn_prompt_des',
        headerName: t('Personal Prompt'),
        flex: 2,
        minWidth: 200,
        tooltipField: t('Personal Prompt'),
      },
      {
        field: 'prompt_temp_ver',
        headerName: t('Ver.'),
        width: 50,
        cellStyle: { textAlign: 'center' },
        valueFormatter: (params) => {
          if (params.value == null) return '';
          return String(parseInt(params.value, 10));
        },
      },
      {
        field: 'cre_dt',
        headerName: t('Create Date'),
        width: 130,
        valueFormatter: (params) => {
          if (!params.value) return '';
          return new Date(params.value).toISOString().split('T')[0];
        },
      },
    ],
    [],
  );

  const onRowDoubleClicked = async (
    event: RowDoubleClickedEvent<PromptPersonalItem>,
  ) => {
    if (event.data) {
      const confirmed = await confirmDiscardChanges();
      if (!confirmed) {
        return;
      }
      setSelectedRow(event.data);
      const prompt_prsn = event.data.prsn_prompt_des || '';
      setPersonalPrompt(prompt_prsn);
      setOriginalPersonalPrompt(prompt_prsn);
    }
  };
  const isChanged = personalPrompt !== originalPersonalPrompt;

  const handleSave = async (): Promise<void> => {
    if (!selectedRow) return;

    try {
      setLoading(true);

      await promptHistoryService.upsertPromptPersonal(
        selectedRow.prompt_temp_id,
        personalPrompt,
        'N',
      );

      setRowData((prev) =>
        prev.map((item) =>
          item.prompt_temp_id === selectedRow.prompt_temp_id
            ? {
                ...item,
                prsn_prompt_des: personalPrompt,
              }
            : item,
        ),
      );

      setSelectedRow((prev) =>
        prev
          ? {
              ...prev,
              prsn_prompt_des: personalPrompt,
            }
          : prev,
      );

      setOriginalPersonalPrompt(personalPrompt);

      setTimeout(() => {
        if (!gridApi) return;

        const node = gridApi.getRowNode(selectedRow.prompt_temp_id);

        if (node) {
          node.setSelected(true);
          gridApi.ensureNodeVisible(node);
        }
      }, 0);

      showSnackbar('success', t('Saved successfully.'));
    } catch (error) {
      console.error('Save failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatJsonLikeText = (value?: string): string => {
    if (!value) return '';

    let text = String(value).trim();

    if (text.length >= 2 && text.startsWith('"') && text.endsWith('"')) {
      text = text.slice(1, -1);
    }

    text = text
      .replace(/\\r\\n/g, '\n')
      .replace(/\\n/g, '\n')
      .replace(/\\r/g, '\n')
      .replace(/\\"/g, '"')
      .replace(/\\\\/g, '\\');

    try {
      const parsed = JSON.parse(text);
      return JSON.stringify(parsed, null, 2);
    } catch {
      return text
        .replace(/\{/g, '\n{\n')
        .replace(/\}/g, '\n}\n')
        .replace(/,\s*"/g, ',\n"')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
    }
  };

  const buildPromptMain = (row: PromptPersonalItem | null): string => {
    if (!row) return '';

    const before = row.prompt_main_before_json ?? '';
    const jsonPart = row.prompt_main_json ?? '';
    const after = row.prompt_main_after_json ?? '';

    let result = before;

    if (jsonPart.trim()) {
      result +=
        '\n\n' +
        t('JSON VALIDATION DESCRIPTION') +
        '\n' +
        formatJsonLikeText(jsonPart);
    }

    if (after.trim()) {
      result += after;
    }

    return result;
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'row',
        gap: 1.5,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
      }}
    >
      <AppLoadingOverlay loading={loading} />

      <DoubleSidebar
        data={menuData}
        title1="Foundry"
        activeLevel1Id={activeLevel1Id}
        activeMenuId={activeMenuId}
        onLevel1ItemClick={handleLevel1Click}
        onLevel2ItemClick={handleMenuClick}
      />

      <Box
        sx={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        {isMenuSelected ? (
          <>
            <SectionArea>
              <Box
                sx={{
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  gap: 1.5,
                  overflow: 'hidden',
                  minWidth: 0,
                }}
              >
                <Paper
                  sx={{
                    flex: 1,
                    minWidth: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    border: '1px solid #E5E7EB',
                  }}
                >
                  <Box
                    sx={{
                      p: 1.5,
                      borderBottom: '1px solid #E5E7EB',
                      bgcolor: '#F9FAFB',
                    }}
                  >
                    <Typography fontWeight={700}>
                      {t('Personal Prompt List')} ({rowData?.length})
                    </Typography>
                  </Box>

                  <Box
                    className="ag-theme-quartz"
                    sx={{
                      flex: '1 1 45%',
                      minWidth: 200,
                      height: '100%',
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
                    <AgGridReact
                      {...defaultGridOptions}
                      context={{ highlightReadOnly: false }}
                      theme={gridTheme}
                      rowData={rowData}
                      columnDefs={columnDefs}
                      getRowId={(params) => params.data.prompt_temp_id}
                      onGridReady={(params) => {
                        setGridApi(params.api);
                      }}
                      onRowDoubleClicked={onRowDoubleClicked}
                      onSelectionChanged={(event) => {
                        if (event.api.getSelectedRows().length === 0) {
                          setSelectedRow(null);
                        }
                      }}
                    />
                  </Box>
                </Paper>

                <Paper
                  sx={{
                    flex: '0 0 35%',
                    minWidth: 200,
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                    border: '1px solid #E5E7EB',
                  }}
                >
                  <Box
                    sx={{
                      p: 1.5,
                      borderBottom: '1px solid #E5E7EB',
                      bgcolor: '#F9FAFB',
                    }}
                  >
                    <Typography fontWeight={700}>
                      {t('Prompt Detail')}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      flex: 1,
                      overflowY: 'auto',
                      p: 2,
                    }}
                  >
                    {selectedRow ? (
                      <Box display="flex" flexDirection="column" gap={2}>
                        <Box display="flex" flexDirection="column" gap={1.5}>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1.5,
                            }}
                          >
                            <Typography
                              sx={{
                                width: 90,
                                fontSize: 13,
                                //fontWeight: 600,
                                flexShrink: 0,
                              }}
                            >
                              {t('Prompt Name')}
                            </Typography>

                            <TextField
                              fullWidth
                              size="small"
                              value={selectedRow.prompt_temp_nm || ''}
                              slotProps={{
                                input: {
                                  readOnly: true,
                                },
                              }}
                            />
                          </Box>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1.5,
                            }}
                          >
                            <Typography
                              sx={{
                                width: 90,
                                fontSize: 13,
                                //fontWeight: 600,
                                flexShrink: 0,
                              }}
                            >
                              {t('Version')}
                            </Typography>

                            <TextField
                              fullWidth
                              size="small"
                              value={`${Math.floor(selectedRow.prompt_temp_ver ?? 0)}`}
                              slotProps={{
                                input: {
                                  readOnly: true,
                                },
                              }}
                            />
                          </Box>
                        </Box>

                        <Box>
                          <Typography variant="caption">
                            {t('Main Prompt')}
                          </Typography>

                          <TextField
                            fullWidth
                            multiline
                            minRows={10}
                            value={buildPromptMain(selectedRow)}
                          />
                        </Box>

                        <Box>
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              mb: 0.5,
                            }}
                          >
                            <Typography variant="caption">
                              {t('Personal Prompt')}
                            </Typography>

                            <ExpandableTextDialog
                              title={t('Personal Prompt')}
                              value={personalPrompt}
                              onChange={setPersonalPrompt}
                              placeholder={t(
                                'Please Input Personal Prompt Content',
                              )}
                            />
                          </Box>

                          <TextField
                            fullWidth
                            multiline
                            minRows={5}
                            value={personalPrompt}
                            onChange={(e) => setPersonalPrompt(e.target.value)}
                          />
                        </Box>
                      </Box>
                    ) : (
                      <Box
                        sx={{
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: 'text.disabled',
                          textAlign: 'center',
                        }}
                      >
                        {t('Select row to show detail')}
                      </Box>
                    )}
                  </Box>
                </Paper>
              </Box>
            </SectionArea>
          </>
        ) : (
          <Box
            sx={{
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: COLORS.blueGrey[300],
              fontSize: '18px',
              fontWeight: 500,
              userSelect: 'none',
              opacity: 0.9,
            }}
          >
            {t('Please choose items in menu Prompt')}
          </Box>
        )}

        <FooterArea>
          <Button
            size="small"
            variant="contained"
            disabled={loading || !selectedRow || !isChanged}
            onClick={handleSave}
          >
            {t('Save')}
          </Button>
        </FooterArea>
      </Box>
    </Box>
  );
}
