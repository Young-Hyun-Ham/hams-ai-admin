'use client';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  CellValueChangedEvent,
  ColDef,
  ICellEditorParams,
} from 'ag-grid-community';
// import AutocompleteSelectCellEditor from 'ag-grid-autocomplete-editor';

import AddIcon from '@mui/icons-material/Add';
import WebAssetOutlinedIcon from '@mui/icons-material/WebAssetOutlined';
import { useParams, useSearchParams } from 'next/navigation';

import FilterBar from './components/FilterBar';
import { useUnsavedGuard } from './hooks/useUnsavedGuard';
import DataTable from './components/DataListTable';

import {
  DataListRow,
  ExpandRow,
  FilterState,
  WordRow,
} from '@/lib/types/intent';
import { intentService } from '@/lib/api/services/intentService';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import { defaultGridOptions } from '@/lib/grid/defaultGridOptions';
import 'ag-grid-autocomplete-editor/dist/main.css';
import SectionArea from '@/components/common/SectionArea';
import FooterArea from '@/components/common/FooterArea';
import PaperAgGrid from '@/components/grid/PaperAgGrid';
import { CommonUdcOutput } from '@/lib/types/commonCode';
import AgGridCellRender from '@/components/grid/AgGridCellRender';
import useAlert from '@/lib/hooks/useAlert';

export default function Page() {
  const { t } = useTranslation();
  const { showConfirm, showSnackbar } = useAlert();
  const [loading, setLoading] = useState<boolean>(false);
  const [doubleClick, setDoubleClick] = useState<boolean>(false);
  const [dataSelected, setDataSelected] = useState<DataListRow>();
  const [dataListRow, setDataListRow] = useState<DataListRow[]>([]);
  const [deleteDataList, setDeleteDataList] = useState<DataListRow[]>([]);
  const [expandRow, setExpandRow] = useState<ExpandRow[]>([]);
  const [deleteExpandList, setDeleteExpandList] = useState<ExpandRow[]>([]);
  const [wordRow, setWordRow] = useState<WordRow[]>([]);
  const [deleteWordList, setDeleteWordList] = useState<WordRow[]>([]);
  const params = useSearchParams();
  const intentId = params.get('id') || '';

  const [filter, setFilter] = useState<FilterState>({
    stream: intentId ? 'all' : '',
    module: 'all',
    pageTitle: 'all',
    search: intentId || '',
  });

  const gridApiDataList = useRef<any>(null);
  const gridApiExpand = useRef<any>(null);
  const gridApiWord = useRef<any>(null);

  const handleDeleteExpand = useCallback(
    async (row: ExpandRow) => {
      const confirmed = await showConfirm(
        t('Delete Expand Question'),
        t('Are you sure you want to delete Expand Question?'),
      );
      if (!confirmed) return;
      if (row.flag !== 'C') {
        setDeleteExpandList((prev) => [...prev, row]);
      }
      setExpandRow((prevRows) => {
        const rowToDeleteIndex = prevRows.findIndex(
          (item) => item.id === row.id,
        );
        return [
          ...prevRows.slice(0, rowToDeleteIndex),
          ...prevRows.slice(rowToDeleteIndex + 1),
        ];
      });
    },
    [showConfirm, t],
  );

  const expandColumnsAGGrid: ColDef<ExpandRow>[] = useMemo(
    () => [
      {
        field: 'intentId',
        headerName: t('Intent ID'),
        minWidth: 220,
        flex: 1,
      },
      {
        field: 'expandQuestion',
        headerName: t('Expand Question'),
        minWidth: 440,
        flex: 2,
        editable: true,
      },
      {
        headerName: '',
        minWidth: 50,
        width: 50,
        type: 'deleteIcon',
        cellRendererParams: { onDelete: handleDeleteExpand },
      },
    ],
    [handleDeleteExpand, t],
  );

  const dataListColumnsAGGrid: ColDef<DataListRow>[] = useMemo(
    () => [
      { field: 'type', headerName: t('Type'), flex: 0.7, minWidth: 120 },
      {
        field: 'processId',
        headerName: t('Process ID'),
        flex: 0.9,
        minWidth: 150,
      },
      { field: 'intentId', headerName: t('Intent ID'), flex: 1, minWidth: 200 },
      {
        field: 'mainQuestion',
        headerName: t('Main Question'),
        flex: 2,
        minWidth: 470,
        cellRenderer: (p: any) => (
          <Typography variant="body2" noWrap title={p.data?.mainQuestion}>
            {p.data?.mainQuestion}
          </Typography>
        ),
      },
    ],
    [t],
  );

  const hasAnyFlag = (
    rows: { flag?: 'C' | 'U' | string }[],
    flags: ReadonlySet<string>,
  ) => Array.isArray(rows) && rows.some((r) => r?.flag && flags.has(r.flag));

  const getHasUnsaved = React.useCallback(() => {
    const createdOrUpdated =
      hasAnyFlag(expandRow, new Set(['C', 'U'])) ||
      hasAnyFlag(wordRow, new Set(['C', 'U']));

    const deleted =
      (deleteDataList?.length ?? 0) > 0 ||
      (deleteExpandList?.length ?? 0) > 0 ||
      (deleteWordList?.length ?? 0) > 0;

    return createdOrUpdated || deleted;
  }, [deleteDataList, deleteExpandList, deleteWordList, expandRow, wordRow]);

  const { confirmUnsaved, UnsavedDialog } = useUnsavedGuard(getHasUnsaved);

  const resetData = () => {
    setDataSelected(undefined);
    setDoubleClick(false);
    setDeleteDataList([]);
    setDeleteExpandList([]);
    setDeleteWordList([]);
    setExpandRow([]);
    setWordRow([]);
  };

  const handleRowDoubleClick = async ({ row }: { row: DataListRow }) => {
    const ok = await confirmUnsaved();
    if (!ok) return;
    resetData();
    setDataSelected(row);
    setDoubleClick(true);
    if (row.typeCd.toUpperCase() === 'API') {
      try {
        setLoading(true);
        const [expandRes, wordRes] = await Promise.all([
          intentService.getListExpandQuestion({ id: row.intentId }),
          intentService.getListWordData({ id: row.intentId }),
        ]);
        setExpandRow(expandRes);
        setWordRow(wordRes);
      } catch (err) {
        showSnackbar('error', 'Something went wrong!!!');
        console.error('Fail to load sub data for Data List: ', err);
        setDataSelected(undefined);
        setDoubleClick(false);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleDeleteDataList = useCallback(async (row: DataListRow) => {
    const confirmed = await showConfirm(
      t('Delete Main Question'),
      t(`Are you sure you want to delete "${row.intentId}"?`),
    );
    if (!confirmed) return;
    if (row.flag !== 'C') {
      setDeleteDataList((prev) => [...prev, row]);
    }
    setDataListRow((prevRows) => {
      const rowToDeleteIndex = prevRows.findIndex((item) => item.id === row.id);
      return [
        ...prevRows.slice(0, rowToDeleteIndex),
        ...prevRows.slice(rowToDeleteIndex + 1),
      ];
    });
    if (row.intentId === dataSelected?.intentId) {
      setDoubleClick(false);
      setDataSelected(undefined);
    }
  }, []);

  const handleDeleteWord = useCallback(
    async (row: WordRow) => {
      const confirmed = await showConfirm(
        t('Delete Word Data'),
        t('Are you sure you want to delete Word Data?'),
      );
      if (!confirmed) return;
      if (row.flag !== 'C') {
        setDeleteWordList((prev) => [...prev, row]);
      }
      setWordRow((prevRows) => {
        const rowToDeleteIndex = prevRows.findIndex(
          (item) => item.id === row.id,
        );
        return [
          ...prevRows.slice(0, rowToDeleteIndex),
          ...prevRows.slice(rowToDeleteIndex + 1),
        ];
      });
    },
    [showConfirm, t],
  );

  const onExpandCellValueChanged = useCallback(
    (params: CellValueChangedEvent<ExpandRow>) => {
      const updatedRow = params.data;
      console.log(updatedRow);

      setExpandRow((prevRows) => {
        return prevRows.map((row) => {
          if (row.id === updatedRow.id) {
            const flag = updatedRow.flag === 'C' ? 'C' : 'U';
            return { ...updatedRow, flag };
          }
          return row;
        });
      });
    },
    [],
  );

  const onWordCellValueChanged = useCallback(
    (params: CellValueChangedEvent<WordRow>) => {
      const updatedRow = params.data;

      setWordRow((prevRows) => {
        return prevRows.map((row) => {
          if (row.id === updatedRow.id) {
            const flag = updatedRow.flag === 'C' ? 'C' : 'U';
            return { ...updatedRow, flag };
          }
          return row;
        });
      });
    },
    [],
  );

  const scrollToLastRow = (api: any, rows: any[]) => {
    if (api && rows.length > 0) {
      setTimeout(() => {
        const lastIndex = rows.length - 1;
        try {
          if (typeof api.ensureIndexVisible === 'function') {
            api.ensureIndexVisible(lastIndex, 'bottom');
          }
        } catch (err) {
          console.warn('Scroll to index failed:', err);
        }
      }, 150);
    }
  };

  const handleAddExpand = () => {
    const lastestSeq =
      expandRow.length > 0 ? expandRow[expandRow.length - 1].id : '0';
    const seq = parseInt(lastestSeq.toString()) + 1;
    const newRow: ExpandRow = {
      id: seq.toString(),
      intentId: dataSelected?.intentId ?? '',
      expandQuestion: '',
      flag: 'C',
    };

    setExpandRow((prev) => {
      const updated = [...prev, newRow];
      scrollToLastRow(gridApiExpand.current, updated);
      return updated;
    });
  };

  const handleAddWord = () => {
    const lastestSeq =
      wordRow.length > 0 ? wordRow[wordRow.length - 1].id : '0';
    const seq = parseInt(lastestSeq.toString()) + 1;

    const newRow: WordRow = {
      id: seq.toString(),
      intentId: dataSelected?.intentId ?? '',
      showWordData: '',
      wordData: '',
      wordId: '',
      flag: 'C',
    };

    setWordRow((prev) => {
      const updated = [...prev, newRow];
      scrollToLastRow(gridApiWord.current, updated);
      return updated;
    });
  };

  const handleSearchAction = async (data: FilterState) => {
    try {
      setLoading(true);
      resetData();
      const res = await intentService.getIntentDataList(data);
      setDataListRow(res);
    } catch (error) {
      console.error('Error fetching Data List: ', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (intentId) {
      queueMicrotask(() => {
        handleSearchAction(filter);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getGridData = (api: any) => {
    const rowData: any[] = [];
    if (api) {
      api.forEachNode((node: any) => rowData.push(node.data));
    }
    return rowData;
  };

  const handleSaveAction = async () => {
    setLoading(true);
    try {
      gridApiExpand.current?.stopEditing();
      gridApiWord.current?.stopEditing();
      const expandRowData = getGridData(gridApiExpand.current) as ExpandRow[];
      const wordRowData = getGridData(gridApiWord.current) as WordRow[];

      const toDelete = new Set<string>(
        deleteDataList.map((item) => item.intentId),
      );
      const notDeleted = <T extends { intentId: string }>(r: T) =>
        !toDelete.has(r.intentId);
      const byFlag =
        (flag: 'C' | 'U') =>
        <T extends { flag?: string }>(r: T) =>
          r.flag === flag;

      const mapExpand = (r: ExpandRow) => ({
        intt_id: r.intentId,
        intt_seq: r.id,
        intt_txt_val: r.expandQuestion,
      });

      const mapWordCreate = (r: WordRow) => ({
        intt_id: r.intentId,
        intt_seq: r.id,
        dmn_tag_id: r.wordId,
        dmn_tag_nm: r.wordData,
      });

      const mapWordUpdate = (r: WordRow) => ({
        intt_id: r.intentId,
        intt_seq: r.id,
        dmn_tag_id: r.wordId,
        dmn_tag_nm: r.wordData,
      });

      const section = <T, U>(
        rows: T[],
        filters: Array<(x: T) => boolean>,
        mapper: (x: T) => U,
      ) => rows.filter((x) => filters.every((f) => f(x))).map(mapper);

      const requestBody = {
        deleted_data_list: deleteDataList.map((item) => ({
          intt_id: item.intentId,
        })),
        create_expand_question: section(
          expandRowData,
          [notDeleted, byFlag('C')],
          mapExpand,
        ),
        create_word_data: section(
          wordRowData,
          [notDeleted, byFlag('C')],
          mapWordCreate,
        ),
        delete_expand_question: section(
          deleteExpandList,
          [notDeleted],
          mapExpand,
        ),
        delete_word_data: section(deleteWordList, [notDeleted], mapWordUpdate),
        update_expand_question: section(
          expandRowData,
          [notDeleted, byFlag('U')],
          mapExpand,
        ),
        update_word_data: section(
          wordRowData,
          [notDeleted, byFlag('U')],
          mapWordUpdate,
        ),
      };

      await intentService.batchDataForIntent(requestBody);
      await handleSearchAction(filter);
    } catch (err) {
      console.error('Can not save data: ', err);
    } finally {
      setLoading(false);
    }
  };

  const wordColumnsAGGrid: ColDef<WordRow>[] = useMemo(
    () => [
      {
        field: 'intentId',
        headerName: t('Intent ID'),
        minWidth: 170,
        flex: 1,
      },
      { field: 'wordId', hide: true },
      { field: 'wordData', hide: true },
      {
        field: 'showWordData',
        headerName: t('Word Data'),
        // cellEditor: AutocompleteSelectCellEditor,
        // cellEditorParams: (params: any) => {
        //   return {
        //     autocomplete: {
        //       fetch: (
        //         cellEditor: any,
        //         text: string,
        //         update: (items: any) => void,
        //       ) => {
        //         const match = text || cellEditor.eInput.value || '';
        //         intentService
        //           .getWordDataByName(match)
        //           .then((res: any) => {
        //             const items = res.map((d: any) => ({
        //               value: d.dmn_tag_id,
        //               label: d.dmn_tag_nm,
        //             }));
        //             update(items);
        //           })
        //           .catch(() => update([]));
        //       },
        //       onSelect: (item: any, editor: any) => {
        //         const selectedTag = item?.label ? item : editor;

        //         if (selectedTag && params.node) {
        //           params.value = selectedTag.label;
        //           params.node.setDataValue('wordData', selectedTag.label);
        //           params.stopEditing();
        //           params.api.refreshCells({
        //             rowNodes: [params.node],
        //             force: true,
        //           });
        //         }
        //       },
        //       strict: false,
        //       autoselectfirst: false,
        //     },
        //     placeholder: 'Search Word Data...',
        //   };
        // },
        cellEditor: PaperAgGrid,
        cellEditorPopup: true,
        cellEditorParams: (params: any) => ({
          bizType: 'udcKeyCombo',
          bizKey: 'word_data',
          is_display_chip: false,
          handleSelect: ({
            item,
            props,
          }: {
            item: CommonUdcOutput;
            props: ICellEditorParams;
          }) => {
            props.node?.setDataValue('wordId', item.value01);
            props.node?.setDataValue('wordData', item.value02);
            props.node?.setDataValue('showWordData', item.value02);
            props.api?.stopEditing(true);
          },
        }),
        valueFormatter: (params) => {
          const displayValue = params.value ?? params.data?.wordData;
          if (!displayValue) return '';
          return typeof displayValue === 'object'
            ? displayValue.label
            : displayValue;
        },
        minWidth: 250,
        flex: 2,
        editable: true,
      },
      {
        headerName: '',
        minWidth: 50,
        width: 50,
        type: 'deleteIcon',
        cellRendererParams: { onDelete: handleDeleteWord },
      },
    ],
    [handleDeleteWord, t],
  );

  const openSubDetailList = () => {
    if (dataSelected?.typeCd?.toUpperCase() === 'API') {
      return (
        <SectionArea flex={5}>
          <SectionArea>
            <DataTable<ExpandRow>
              {...defaultGridOptions}
              onGridReady={(params: { api: any }) => {
                gridApiExpand.current = params.api;
              }}
              columns={expandColumnsAGGrid}
              onCellValueChanged={onExpandCellValueChanged}
              title={t('Expand Question')}
              rows={expandRow}
              action={
                <Button
                  variant="text"
                  onClick={handleAddExpand}
                  startIcon={<AddIcon />}
                  sx={{
                    fontWeight: 500,
                    fontSize: '13px',
                  }}
                >
                  {t('ADD QUESTION')}
                </Button>
              }
            />
          </SectionArea>
          <SectionArea
            sx={{
              '& .ag-root-wrapper': {
                overflow: 'visible',
              },
            }}
          >
            <DataTable<WordRow>
              {...defaultGridOptions}
              onGridReady={(params: { api: any }) => {
                gridApiWord.current = params.api;
              }}
              columns={wordColumnsAGGrid}
              onCellValueChanged={onWordCellValueChanged}
              title={t('Word Data')}
              rows={wordRow}
              action={
                <Button
                  variant="text"
                  onClick={handleAddWord}
                  startIcon={<AddIcon />}
                  sx={{
                    fontWeight: 500,
                    fontSize: '13px',
                  }}
                >
                  {t('ADD WORD')}
                </Button>
              }
            />
          </SectionArea>
        </SectionArea>
      );
    }
    return <></>;
  };

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0 }}
    >
      <AppLoadingOverlay loading={loading} />
      <FilterBar
        confirmUnsaved={confirmUnsaved}
        setData={setFilter}
        setLoading={setLoading}
        onSearch={handleSearchAction}
        resetData={() => {
          setDataListRow([]);
          resetData();
        }}
      />
      <Box
        display="flex"
        flexDirection={'row'}
        flex={1}
        gap={1.5}
        minHeight={0}
        overflow="hidden"
      >
        <SectionArea flex={7}>
          <DataTable<DataListRow>
            {...defaultGridOptions}
            onGridReady={(params: { api: any }) => {
              gridApiDataList.current = params.api;
            }}
            columns={[
              ...dataListColumnsAGGrid,
              {
                headerName: t('Delete'),
                minWidth: 80,
                width: 80,
                type: 'deleteIcon',
                cellRendererParams: { onDelete: handleDeleteDataList },
              },
            ]}
            handleRowDoubleClick={(row) => handleRowDoubleClick({ row } as any)}
            title={t('Main Question')}
            total={dataListRow.length}
            noRowsOverlayMessage={t('No registered Main Question.')}
            rows={dataListRow}
          />
        </SectionArea>
        {doubleClick && openSubDetailList()}
        {!doubleClick && dataListRow.length > 0 && (
          <SectionArea flex={5}>
            <Box
              sx={{
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                color: 'text.secondary',
              }}
            >
              <WebAssetOutlinedIcon
                sx={{ fontSize: 40, mb: 1.5, color: '#DDE4EA' }}
              />
              <Typography variant="body1" sx={{ color: '#DDE4EA' }}>
                {t('Click Main Question on the left to view')}
              </Typography>
              <Typography variant="body1" sx={{ color: '#DDE4EA' }}>
                {t('the detailed infomation.')}
              </Typography>
            </Box>
          </SectionArea>
        )}
      </Box>
      <FooterArea>
        <Button
          size="small"
          variant="contained"
          onClick={handleSaveAction}
          disabled={!getHasUnsaved()}
        >
          {t('Save')}
        </Button>
      </FooterArea>
      <UnsavedDialog />
    </Box>
  );
}
