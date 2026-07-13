'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  Backdrop,
  Box,
  Button,
  CircularProgress,
  Paper,
  Typography,
  Chip,
  Stack,
  Snackbar,
  Alert,
  Checkbox,
  FormControlLabel,
} from '@mui/material';
import { DataGrid, GridColDef, GridRowSelectionModel } from '@mui/x-data-grid';
import RefreshIcon from '@mui/icons-material/Refresh';
import UpgradeIcon from '@mui/icons-material/Upgrade';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';

import { COLORS } from '@/lib/theme';
import { packageService, PackageInfo } from '@/lib/api/services/packageService';

interface SnackbarState {
  open: boolean;
  message: string;
  severity: 'success' | 'error' | 'warning' | 'info';
}

export default function PackageManagementPage() {
  const [packages, setPackages] = useState<PackageInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [showOnlyOutdated, setShowOnlyOutdated] = useState(true);
  const [selectedRows, setSelectedRows] = useState<GridRowSelectionModel>({
    type: 'include',
    ids: new Set(),
  });
  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: '',
    severity: 'info',
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await packageService.fetchRequirements();
      const packages = Array.isArray(data) ? data : [];
      setPackages(packages);

      // 기본으로 업데이트 가능한 패키지 선택
      const outdatedIds = packages
        .filter((p) => p.is_outdated)
        .map((p) => p.name);

      setSelectedRows({
        type: 'include',
        ids: new Set(outdatedIds),
      });

      setSnackbar({
        open: true,
        message: `Loaded ${packages.length} packages`,
        severity: 'success',
      });
    } catch (error) {
      console.error('Load error:', error);
      setSnackbar({
        open: true,
        message: 'Failed to load packages',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSelectAllOutdated = () => {
    const outdatedIds = visiblePackages()
      .filter((p) => p.is_outdated)
      .map((p) => p.name);

    setSelectedRows({
      type: 'include',
      ids: new Set(outdatedIds),
    });

    setSnackbar({
      open: true,
      message: `Selected ${outdatedIds.length} outdated packages`,
      severity: 'info',
    });
  };

  const handleUpgrade = async () => {
    const selectedIds = Array.from(selectedRows.ids) as string[];

    if (selectedIds.length === 0) {
      setSnackbar({
        open: true,
        message: 'No packages selected',
        severity: 'warning',
      });
      return;
    }

    setUpdating(true);
    try {
      const response = await packageService.upgradeRequirements(selectedIds);

      if (response.status === 'OK') {
        setSnackbar({
          open: true,
          message: `requirements.txt updated. Updated packages: ${response.updated_packages.join(
            ', ',
          )}`,
          severity: 'success',
        });
        await loadData();
      } else if (response.status === 'NO_CHANGES') {
        setSnackbar({
          open: true,
          message: 'No changes made. Packages may already be up to date.',
          severity: 'info',
        });
      } else if (response.status === 'NO_OP') {
        setSnackbar({
          open: true,
          message: 'No packages selected',
          severity: 'warning',
        });
      }
    } catch (error) {
      console.error('Upgrade error:', error);
      setSnackbar({
        open: true,
        message: 'An error occurred during upgrade',
        severity: 'error',
      });
    } finally {
      setUpdating(false);
    }
  };

  const visiblePackages = (): PackageInfo[] => {
    return packages.filter((p) => (showOnlyOutdated ? p.is_outdated : true));
  };

  const columns: GridColDef[] = [
    {
      field: 'name',
      headerName: 'Package Name',
      flex: 1,
      minWidth: 200,
    },
    {
      field: 'pinned_version',
      headerName: 'Requirements Version',
      width: 150,
      renderCell: (params) => params.value || '-',
    },
    {
      field: 'current_version',
      headerName: 'Current/Installed',
      width: 150,
      renderCell: (params) => params.value || '-',
    },
    {
      field: 'latest_version',
      headerName: 'Latest Version',
      width: 150,
      renderCell: (params) => params.value || '-',
    },
    {
      field: 'is_outdated',
      headerName: 'Status',
      width: 150,
      renderCell: (params) => {
        const isOutdated = params.value as boolean;
        return (
          <Chip
            label={isOutdated ? 'Update Available' : 'Up to date'}
            size="small"
            color={isOutdated ? 'error' : 'default'}
            variant={isOutdated ? 'filled' : 'outlined'}
          />
        );
      },
    },
  ];

  const selectedCount = selectedRows.ids.size;

  return (
    <Box
      display="flex"
      flexDirection="column"
      height="100%"
      sx={{ minHeight: 0 }}
    >
      <Backdrop
        open={loading || updating}
        sx={{
          position: 'absolute',
          color: '#fff',
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <CircularProgress sx={{ color: 'yellow' }} />
      </Backdrop>

      {/* Header Section */}
      <Paper sx={{ p: 2, mb: 2, borderRadius: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 'bold', mb: 1 }}>
          Python Package Management
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Manage Python packages and update requirements.txt
        </Typography>

        {/* Filter & Actions */}
        <Paper sx={{ p: 1.5, backgroundColor: '#F9FAFB', borderRadius: 2 }}>
          <Stack
            direction="row"
            spacing={1}
            alignItems="center"
            flexWrap="wrap"
          >
            <FormControlLabel
              control={
                <Checkbox
                  checked={showOnlyOutdated}
                  onChange={(e) => setShowOnlyOutdated(e.target.checked)}
                  icon={<CheckBoxOutlineBlankIcon />}
                  checkedIcon={<CheckBoxIcon />}
                  size="small"
                />
              }
              label="Show only outdated packages"
            />

            <Box flex={1} />

            <Button
              size="small"
              variant="outlined"
              startIcon={<CheckBoxIcon />}
              onClick={handleSelectAllOutdated}
              disabled={loading || updating}
            >
              Select All Outdated
            </Button>

            <Button
              size="small"
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={loadData}
              disabled={loading || updating}
            >
              Refresh
            </Button>
          </Stack>
        </Paper>
      </Paper>

      {/* Data Grid */}
      <Box
        sx={{
          flex: 1,
          bgcolor: 'white',
          borderRadius: 2,
          boxShadow: 1,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            p: 2,
            borderBottom: 1,
            borderColor: COLORS.blueGrey[100],
          }}
        >
          <Typography variant="h6">
            Package List ({visiblePackages().length} items)
            {selectedCount > 0 && (
              <Chip
                label={`${selectedCount} selected`}
                size="small"
                color="primary"
                sx={{ ml: 1 }}
              />
            )}
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button
              size="small"
              variant="contained"
              startIcon={<UpgradeIcon />}
              onClick={handleUpgrade}
              disabled={updating || loading || selectedCount === 0}
              color="primary"
            >
              Update Selected ({selectedCount})
            </Button>
          </Stack>
        </Box>

        <Box sx={{ flex: 1, minHeight: 0 }}>
          <DataGrid
            rows={visiblePackages()}
            columns={columns}
            getRowId={(row) => row.name}
            pagination
            pageSizeOptions={[10, 20, 50, 100]}
            initialState={{
              pagination: { paginationModel: { pageSize: 50 } },
            }}
            checkboxSelection
            isRowSelectable={(params) => params.row.is_outdated}
            rowSelectionModel={selectedRows}
            onRowSelectionModelChange={(newSelection) => {
              setSelectedRows(newSelection);
            }}
            disableRowSelectionOnClick
            sx={{
              border: 'none',
              '& .MuiDataGrid-cell:focus': {
                outline: 'none',
              },
              '& .MuiDataGrid-row:hover': {
                backgroundColor: 'action.hover',
              },
            }}
          />
        </Box>

        {/* Footer Note */}
        <Box
          sx={{
            p: 2,
            borderTop: 1,
            borderColor: COLORS.blueGrey[100],
            backgroundColor: '#F9FAFB',
          }}
        >
          <Typography variant="caption" color="text.secondary">
            * This screen only modifies the <strong>requirements.txt</strong>{' '}
            file. Actual package installation occurs during the Docker build
            phase at the next deployment.
          </Typography>
        </Box>
      </Box>

      {/* Snackbar */}
      {snackbar.open && (
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            onClose={() => setSnackbar({ ...snackbar, open: false })}
            severity={snackbar.severity}
            sx={{ width: '100%' }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      )}
    </Box>
  );
}
