'use client';

import { useEffect, useState, useCallback } from 'react';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';
import { Button } from '@mui/material';

import PromptHistoryTable from './component/PromptHistoryTable';

import { MenuItem } from '@/app/management/prompt/components/Sidebar';
import DoubleSidebar from '@/app/management/prompt/components/DoubleSidebar';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import SectionArea from '@/components/common/SectionArea';
import { PromptHistoryGridRow } from '@/lib/types/promptHistory';
import FooterArea from '@/components/common/FooterArea';
import { promptHistoryService } from '@/lib/api/services/promptHistoryService';
import { promptTemplateService } from '@/lib/api/services/promptTemplateService';
import useAlert from '@/lib/hooks/useAlert';

// Main Component
export default function Page() {
  const { t } = useTranslation();
  const { showSnackbar } = useAlert();

  // --- Menu Tree ---
  const [menuData, setMenuData] = useState<MenuItem[]>([]);
  const [activeLevel1Id, setActiveLevel1Id] = useState<string>('');
  const [activeMenuId, setActiveMenuId] = useState<string>('');

  // --- Grid State ---
  const [masterRows, setMasterRows] = useState<PromptHistoryGridRow[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  // --- Save button: enabled when user checks/unchecks any default ---
  const [isDirty, setIsDirty] = useState<boolean>(false);

  // Load menu tree data on mount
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

  // Refresh menu tree (e.g. after saving default)
  const refreshMenuData = useCallback(async () => {
    try {
      const data = await promptTemplateService.getMenuData();
      setMenuData(data);
    } catch (error) {
      console.error('Failed to refresh menu data:', error);
    }
  }, []);

  /* +───+ Data Fetching +───+ */
  const handleSearch = useCallback(
    async (promptGrpId?: string) => {
      const grpId = promptGrpId || activeMenuId;
      if (!grpId) return;

      setLoading(true);
      try {
        const dataResponse = await promptHistoryService.getPromptHistoryData(
          grpId,
          null,
          null,
          null,
          null,
        );

        const rows =
          (dataResponse.items ?? []).map((r) => ({
            ...r,
            _isNew: false,
            _isEdit: false,
          })) || [];

        setMasterRows(rows);
        setIsDirty(false);
      } catch (error) {
        console.error('Search failed', error);
        setMasterRows([]);
      } finally {
        setLoading(false);
      }
    },
    [activeMenuId],
  );

  /* +───+ Sidebar Click Handlers +───+ */
  const handleLevel1Click = useCallback(
    (item: MenuItem) => {
      setActiveLevel1Id(item.id);
      setActiveMenuId(item.id);
      handleSearch(item.id);
    },
    [handleSearch],
  );

  const handleLevel2Click = useCallback(
    (item: MenuItem) => {
      setActiveMenuId(item.id);
      handleSearch(item.id);
    },
    [handleSearch],
  );

  /* +───+ Set Default Handler +───+ */
  const handleSave = useCallback(async () => {
    const checkedRows = masterRows.filter((r) => r.df_yn);
    if (checkedRows.length > 1) {
      showSnackbar(
        'error',
        t('Only one version can be set as default. Please uncheck the others.'),
      );
      return;
    }

    setSaving(true);
    try {
      if (checkedRows.length === 1) {
        // Set 1 template as default → also sets group to 'Y'
        await promptHistoryService.setDefaultPrompt(checkedRows[0].id);
      } else {
        // Uncheck all → reset all templates and group to 'N'
        await promptHistoryService.unsetDefaultPrompt(activeMenuId);
      }
      // Refresh the grid data
      await handleSearch();
      // Refresh the tree to update DEFAULT chip indicators
      await refreshMenuData();
      // Show success snackbar
      showSnackbar('success', t('Save successfully'));
    } catch (error) {
      console.error('Set default failed', error);
      showSnackbar('error', t('Save failed. Please try again.'));
    } finally {
      setSaving(false);
    }
  }, [
    masterRows,
    activeMenuId,
    handleSearch,
    refreshMenuData,
    showSnackbar,
    t,
  ]);

  /* +───+ Row Update Handler (check/uncheck default) +───+ */
  const handleRowUpdate = useCallback((updatedRows: PromptHistoryGridRow[]) => {
    setMasterRows(updatedRows);
    setIsDirty(true);
  }, []);

  return (
    <Box
      display={'flex'}
      flexDirection={'row'}
      height={'100%'}
      sx={{ minHeight: 0, gap: 1.5 }}
    >
      <AppLoadingOverlay loading={loading} />

      {/* DoubleSidebar – same as Prompt Management */}
      <DoubleSidebar
        data={menuData}
        title1="MAIN MENU"
        activeLevel1Id={activeLevel1Id}
        activeMenuId={activeMenuId}
        onLevel1ItemClick={handleLevel1Click}
        onLevel2ItemClick={handleLevel2Click}
      />

      <Box display={'flex'} flexDirection={'column'} flex={1}>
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
          <PromptHistoryTable
            rowData={masterRows}
            templateList={[]}
            onRowUpdate={handleRowUpdate}
          />
        </SectionArea>
      </Box>

      {/* Footer Actions */}
      <FooterArea>
        <Button
          size="small"
          variant="contained"
          onClick={handleSave}
          disabled={saving || !isDirty}
        >
          {saving ? t('Saving...') : t('Save')}
        </Button>
      </FooterArea>
    </Box>
  );
}
