'use client';

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Button,
  Container,
  Typography,
  Toolbar,
  Snackbar,
  Alert,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  TextField,
  InputAdornment,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import SaveIcon from '@mui/icons-material/Save';
import SearchIcon from '@mui/icons-material/Search';

import { ChunkMenu, MenuBatchRequest } from '../../../lib/types/chunkMenu';
import {
  getMenus,
  batchUpdateMenus,
} from '../../../lib/api/services/menuChunkService';
import MenuTable from './components/ChunkMenuTable';
import ProgramRefTable from '../programs/components/UiProgramTable';

import { ProgramRef } from '@/lib/types/program';
import { uiProgramService } from '@/lib/api/services/uiProgramService';
import { UiProgramParam } from '@/lib/types/menu';

const ChunkMenuManagementPage = () => {
  const [menus, setMenus] = useState<ChunkMenu[]>([]);
  const [flatMenus, setFlatMenus] = useState<ChunkMenu[]>([]);
  const [initialMenus, setInitialMenus] = useState<ChunkMenu[]>([]);
  const [selectedMenus, setSelectedMenus] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadingProgram, setLoadingProgram] = useState<boolean>(true);
  const [programSearch, setProgramSearch] = useState('');
  const [totalPage, setTotalPage] = useState<number>(0);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'info' | 'warning';
  } | null>(null);
  const [dialog, setDialog] = useState<{
    open: boolean;
    title: string;
    content: string;
    onConfirm: () => void;
  } | null>(null);
  const [programs, setPrograms] = useState<ProgramRef[]>([]);
  const [selectedPrograms, setSelectedPrograms] = useState<string[]>([]);
  const [queryProgramParams, setQueryProgramParams] = useState<UiProgramParam>({
    searchTxt: '',
    page: 1,
  });

  const handleMatch = () => {
    if (selectedMenus.length !== 1) {
      setSnackbar({
        open: true,
        message: 'Please select exactly one menu to match.',
        severity: 'warning',
      });
      return;
    }

    const menuIdToUpdate = selectedMenus[0];
    const programIdToMatch = selectedPrograms;

    const programToMatch = programs.filter((p: ProgramRef) =>
      programIdToMatch.includes(p.pgm_id),
    );
    if (programToMatch.length < 1) {
      setSnackbar({
        open: true,
        message: 'Selected program not found.',
        severity: 'error',
      });
      return;
    }
    const menuInfos = [...initialMenus, ...flatMenus].filter((m: ChunkMenu) =>
      selectedMenus.includes(m.hiera_id),
    );
    if (menuInfos[0].menu_tp_cd === 'P' && !!menuInfos[0].pgm_id) {
      setSnackbar({
        open: true,
        message: 'Cannot match program for the type Program.',
        severity: 'warning',
      });
      return;
    }
    const siblingMenus = flatMenus.filter(
      (menu: ChunkMenu) => menu.par_hiera_id === menuIdToUpdate,
    );
    const updateMenus: ChunkMenu[] = [];
    programToMatch.forEach((program: ProgramRef, index) => {
      const duplicatePrograms = flatMenus.find(
        (menu: ChunkMenu) =>
          menu.par_hiera_id === menuIdToUpdate &&
          program.pgm_id === (menu.pgm_id ?? ''),
      );
      if (!duplicatePrograms) {
        const newSequence =
          siblingMenus.length > 0
            ? Math.max(
                ...siblingMenus.map((menu: ChunkMenu) => menu.hiera_dsp_ord_nr),
              ) + 1
            : 1;

        const newMenu: ChunkMenu = {
          hiera_id: `new-${Date.now()}${index}-${Math.floor(
            Math.random() * 1000,
          )}`,
          hiera_menu_nm: program.pgm_nm,
          menu_tp_cd: 'P' as const,
          pgm_id: program.pgm_id,
          use_yn: 'Y',
          hiera_dsp_ord_nr: newSequence,
          par_hiera_id: menuIdToUpdate,
          level: menuIdToUpdate
            ? (flatMenus.find((m: ChunkMenu) => m.hiera_id === menuIdToUpdate)
                ?.level ?? 0) + 1
            : 1,
          children: [],
          isChanged: true,
          isNew: true,
          hiera_tp_cd: 'C',
        };
        updateMenus.push(newMenu);
      }
    });
    setSelectedPrograms([]);
    setFlatMenus((prev: ChunkMenu[]) => [...prev, ...updateMenus]);
    setSnackbar({
      open: true,
      message: `Menu and program matched successfully!`,
      severity: 'success',
    });
  };

  const fetchInitialData = useCallback(async () => {
    try {
      setLoading(true);
      setLoadingProgram(true);
      const requestParams = {
        skip: (queryProgramParams.page - 1) * 10,
        limit: 10,
        pgm_id:
          queryProgramParams.searchTxt == ''
            ? null
            : queryProgramParams.searchTxt,
      };
      const [menusData, programsData] = await Promise.all([
        getMenus(), // tenId, stgId
        uiProgramService.getUiPrograms(requestParams),
      ]);

      const initialFlatMenus = menusData;
      setFlatMenus(initialFlatMenus);
      setInitialMenus(initialFlatMenus);
      setPrograms(programsData.items);
      setTotalPage(Math.ceil(programsData.total / 10));
    } catch (error) {
      console.error('Error fetching initial data:', error);
      setSnackbar({
        open: true,
        message: 'Failed to load data.',
        severity: 'error',
      });
    } finally {
      setLoading(false);
      setLoadingProgram(false);
    }
  }, []);

  const loadProgramRefData = useCallback(async () => {
    try {
      const requestParams = {
        skip: (queryProgramParams.page - 1) * 10,
        limit: 10,
        pgm_id:
          queryProgramParams.searchTxt == ''
            ? null
            : queryProgramParams.searchTxt,
      };
      setLoadingProgram(true);
      const programsData = await uiProgramService.getUiPrograms(requestParams);
      setPrograms(programsData.items);
      setTotalPage(Math.ceil(programsData.total / 10));
    } catch (error) {
      console.error('Error fetching initial data:', error);
      setSnackbar({
        open: true,
        message: 'Failed to load data.',
        severity: 'error',
      });
    } finally {
      setLoadingProgram(false);
    }
  }, [queryProgramParams]);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  useEffect(() => {
    loadProgramRefData();
  }, [queryProgramParams]);

  const buildHierarchy = (items: ChunkMenu[]): ChunkMenu[] => {
    const itemMap = new Map<string, ChunkMenu & { children: ChunkMenu[] }>();
    items.forEach((item) => {
      itemMap.set(item.hiera_id, { ...item, children: [] });
    });

    const roots: ChunkMenu[] = [];

    items.forEach((item) => {
      const mapItem = itemMap.get(item.hiera_id)!;
      if (item.par_hiera_id) {
        const parent = itemMap.get(item.par_hiera_id);
        if (parent) {
          parent.children.push(mapItem);
        } else {
          roots.push(mapItem);
        }
      } else {
        roots.push(mapItem);
      }
    });

    // Sort children by sequence
    itemMap.forEach((item) => {
      if (item.children && item.children.length > 0) {
        item.children.sort((a, b) => a.hiera_dsp_ord_nr - b.hiera_dsp_ord_nr);
      }
    });

    // Sort roots by sequence
    roots.sort((a, b) => a.hiera_dsp_ord_nr - b.hiera_dsp_ord_nr);

    return roots;
  };

  useEffect(() => {
    const hierarchicalMenus = buildHierarchy(flatMenus);
    setMenus(hierarchicalMenus);
  }, [flatMenus]);

  const handleAddMenu = () => {
    let parentId: string | null = null;
    if (selectedMenus.length === 1) {
      parentId = selectedMenus[0];
    }
    const menuInfos = [...flatMenus].filter((m: ChunkMenu) =>
      selectedMenus.includes(m.hiera_id),
    );
    if (selectedMenus.length == 1 && !!menuInfos[0].pgm_id) {
      setSnackbar({
        open: true,
        message: 'Cannot add a menu for the type Program.',
        severity: 'warning',
      });
      return;
    }
    const siblingMenus = flatMenus.filter(
      (menu: ChunkMenu) => menu.par_hiera_id === parentId,
    );
    const newSequence =
      siblingMenus.length > 0
        ? Math.max(
            ...siblingMenus.map((menu: ChunkMenu) => menu.hiera_dsp_ord_nr),
          ) + 1
        : 1;

    const newMenu: ChunkMenu = {
      hiera_id: `new-${Date.now()}`,
      hiera_menu_nm: '',
      menu_tp_cd: 'G',
      pgm_id: undefined,
      use_yn: 'Y',
      hiera_dsp_ord_nr: newSequence,
      par_hiera_id: parentId,
      level: parentId
        ? (flatMenus.find((m: ChunkMenu) => m.hiera_id === parentId)?.level ??
            0) + 1
        : 1,
      children: [],
      isChanged: true,
      isNew: true,
      hiera_tp_cd: 'C',
    };
    setFlatMenus((prev: ChunkMenu[]) => [...prev, newMenu]);
  };

  const handleDeleteMenu = () => {
    if (selectedMenus.length === 0) {
      setSnackbar({
        open: true,
        message: 'Please select a menu to delete.',
        severity: 'warning',
      });
      return;
    }

    setDialog({
      open: true,
      title: 'Delete Menu',
      content: `Are you sure you want to delete ${selectedMenus.length} selected menu(s)? This action cannot be undone.`,
      onConfirm: () => {
        const menuIdsToDelete = new Set(selectedMenus);

        // Recursively find all children of the selected menus
        const findAllChildren = (menuId: string) => {
          const children = flatMenus.filter(
            (menu: ChunkMenu) => menu.par_hiera_id === menuId,
          );
          children.forEach((child: ChunkMenu) => {
            menuIdsToDelete.add(child.hiera_id);
            findAllChildren(child.hiera_id);
          });
        };

        selectedMenus.forEach((menuId: string) => findAllChildren(menuId));

        setFlatMenus((prev: ChunkMenu[]) =>
          prev.filter((menu: ChunkMenu) => !menuIdsToDelete.has(menu.hiera_id)),
        );
        setSelectedMenus([]);
        setSnackbar({
          open: true,
          message: 'Menu(s) deleted successfully.',
          severity: 'success',
        });
      },
    });
  };

  const handleMoveMenu = (menuId: string, direction: 'up' | 'down') => {
    const menuToMove = flatMenus.find((m: ChunkMenu) => m.hiera_id === menuId);
    if (!menuToMove) return;

    const siblings = flatMenus
      .filter((m: ChunkMenu) => m.par_hiera_id === menuToMove.par_hiera_id)
      .sort(
        (a: ChunkMenu, b: ChunkMenu) => a.hiera_dsp_ord_nr - b.hiera_dsp_ord_nr,
      );

    const currentIndex = siblings.findIndex(
      (m: ChunkMenu) => m.hiera_id === menuId,
    );

    if (direction === 'up' && currentIndex > 0) {
      const prevSibling = siblings[currentIndex - 1];
      const newFlatMenus = flatMenus.map((m: ChunkMenu) => {
        if (m.hiera_id === menuId) {
          return {
            ...m,
            hiera_dsp_ord_nr: prevSibling.hiera_dsp_ord_nr,
            isChanged: true,
          };
        }
        if (m.hiera_id === prevSibling.hiera_id) {
          return {
            ...m,
            hiera_dsp_ord_nr: menuToMove.hiera_dsp_ord_nr,
            isChanged: true,
          };
        }
        return m;
      });
      setFlatMenus(newFlatMenus);
    } else if (direction === 'down' && currentIndex < siblings.length - 1) {
      const nextSibling = siblings[currentIndex + 1];
      const newFlatMenus = flatMenus.map((m: ChunkMenu) => {
        if (m.hiera_id === menuId) {
          return {
            ...m,
            hiera_dsp_ord: nextSibling.hiera_dsp_ord_nr,
            isChanged: true,
          };
        }
        if (m.hiera_id === nextSibling.hiera_id) {
          return {
            ...m,
            hiera_dsp_ord: menuToMove.hiera_dsp_ord_nr,
            isChanged: true,
          };
        }
        return m;
      });
      setFlatMenus(newFlatMenus);
    }
  };

  const handleToggleExpand = (menuId: string) => {
    console.log(menuId);
    setFlatMenus((prevMenus) =>
      prevMenus.map((menu) =>
        menu.hiera_id === menuId ? { ...menu, expanded: !menu.expanded } : menu,
      ),
    );
  };

  const handleMenuChange = useCallback(
    (id: string, field: keyof ChunkMenu, value: string | boolean) => {
      setFlatMenus((prevMenus) =>
        prevMenus.map((menu) => {
          if (menu.hiera_id === id) {
            const updatedMenu = { ...menu, [field]: value, isChanged: true };
            // if (field === 'menu_tp_cd') {
            //   if (value === 'P') {
            //     // updatedMenu.menu_link = '';
            //   }
            // }
            return updatedMenu;
          }
          return menu;
        }),
      );
    },
    [],
  );

  const handleSelectMenu = (id: string, checked: boolean) => {
    setSelectedMenus((prev: string[]) =>
      checked ? [...prev, id] : prev.filter((menuId: string) => menuId !== id),
    );
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allMenuIds = flatMenus.map((menu: ChunkMenu) => menu.hiera_id);
      setSelectedMenus(allMenuIds);
    } else {
      setSelectedMenus([]);
    }
  };

  const handleSave = useCallback(async () => {
    try {
      setLoading(true);

      const deletedMenuIds = initialMenus
        .filter(
          (initialMenu: ChunkMenu) =>
            !flatMenus.some(
              (currentMenu: ChunkMenu) =>
                currentMenu.hiera_id === initialMenu.hiera_id,
            ),
        )
        .map((menu: ChunkMenu) => menu.hiera_id);

      const newMenus = flatMenus
        .filter((menu: ChunkMenu) => menu.isNew)
        .map((menu: ChunkMenu) => {
          const {
            children,
            level,
            expanded,
            isNew,
            isChanged,
            pgm_nm: programName,
            ...rest
          } = menu;
          return rest;
        });

      const updatedMenus = flatMenus
        .filter((menu: ChunkMenu) => !menu.isNew && menu.isChanged)
        .map((menu: ChunkMenu) => {
          const {
            children,
            level,
            expanded,
            isNew,
            isChanged,
            pgm_nm: programName,
            ...rest
          } = menu;
          return rest;
        });

      const payload: MenuBatchRequest = {
        create: newMenus,
        update: updatedMenus,
        delete_ids: deletedMenuIds,
      };

      const result = await batchUpdateMenus(payload);

      // The response contains created and updated menus
      const { created: createdMenus = [], updated: updatedMenusResult = [] } =
        result;

      // Create a map of updated menus for quick lookup
      const updatedMenuMap: Map<string, ChunkMenu> = new Map(
        updatedMenusResult.map((menu: ChunkMenu) => [menu.hiera_id, menu]),
      );

      // Process the menu list after save
      const finalMenus = flatMenus
        // 1. Filter out menus that were deleted
        .filter(
          (menu: ChunkMenu) =>
            !deletedMenuIds.includes(menu.hiera_id) && !menu.isNew,
        )
        // 2. Update menus that were modified
        .map((menu: ChunkMenu) => updatedMenuMap.get(menu.hiera_id) || menu)
        // 3. Add the newly created menus
        .concat(createdMenus)
        // 4. Reset change flags
        .map((menu: ChunkMenu) => ({
          ...menu,
          isNew: false,
          isChanged: false,
        }));

      setFlatMenus(finalMenus);
      setInitialMenus(finalMenus); // Update initial state after saving
      setSelectedMenus([]);
      setSelectedPrograms([]);

      setSnackbar({
        open: true,
        message: 'Menus saved successfully!',
        severity: 'success',
      });
    } catch (error) {
      console.error('Failed to save menus:', error);
      setSnackbar({
        open: true,
        message: 'Failed to save menus.',
        severity: 'error',
      });
    } finally {
      setLoading(false);
    }
  }, [flatMenus, setFlatMenus, initialMenus, setInitialMenus]);

  // Compare initial and current flatMenus to enable/disable save button
  const isSaveDisabled = useMemo(() => {
    if (initialMenus.length !== flatMenus.length) {
      return false;
    }
    const flatMenuIds = new Set(
      flatMenus.map((menu: ChunkMenu) => menu.hiera_id),
    );
    if (
      initialMenus.some((menu: ChunkMenu) => !flatMenuIds.has(menu.hiera_id))
    ) {
      return false;
    }
    return flatMenus.every((menu: ChunkMenu) => !menu.isChanged);
  }, [initialMenus, flatMenus]);

  return (
    <Container maxWidth={false}>
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Chunk Menu Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddMenu}
          sx={{ mr: 1 }}
        >
          Add Menu
        </Button>
        <Button
          variant="contained"
          color="error"
          startIcon={<DeleteIcon />}
          onClick={handleDeleteMenu}
          disabled={selectedMenus.length === 0}
          sx={{ mr: 1 }}
        >
          Delete
        </Button>
        <Button
          variant="contained"
          onClick={handleMatch}
          disabled={selectedMenus.length !== 1 || selectedPrograms.length < 1}
          sx={{ mr: 1 }}
        >
          Match
        </Button>
        <Button
          variant="contained"
          color="primary"
          startIcon={<SaveIcon />}
          onClick={handleSave}
          disabled={isSaveDisabled}
        >
          Save
        </Button>
      </Toolbar>
      <Box sx={{ display: 'flex', gap: 2 }}>
        <Box sx={{ flex: 1 }}>
          <MenuTable
            menus={menus}
            selectedMenus={selectedMenus}
            onSelectMenu={handleSelectMenu}
            onSelectAll={handleSelectAll}
            onMenuChange={handleMenuChange}
            onToggleExpand={handleToggleExpand}
            loading={loading}
            onMoveMenu={handleMoveMenu}
            programs={programs}
            onProgramSearchChange={setProgramSearch}
          />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Box sx={{ mb: 2 }}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="프로그램 이름으로 검색..."
              value={programSearch}
              onChange={(e) => setProgramSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const newParam = { page: 1, searchTxt: programSearch };
                  setQueryProgramParams(newParam);
                }
              }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  backgroundColor: 'background.paper',
                },
              }}
            />
          </Box>
          <ProgramRefTable
            queryProgramParams={queryProgramParams}
            setQueryProgramParams={setQueryProgramParams}
            programs={programs}
            selectedPrograms={selectedPrograms}
            onSelectionChange={setSelectedPrograms}
            onProgramChange={(program) => {
              // Optional handler for program changes
              console.log('Program changed:', program);
            }}
            loadingProgram={loadingProgram}
            totalPage={totalPage}
          />
        </Box>
      </Box>
      {snackbar && (
        <Snackbar
          open={snackbar.open}
          autoHideDuration={6000}
          onClose={() => setSnackbar(null)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert
            onClose={() => setSnackbar(null)}
            severity={snackbar.severity}
            sx={{ width: '100%' }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      )}
      {dialog && (
        <Dialog open={dialog.open} onClose={() => setDialog(null)}>
          <DialogTitle>{dialog.title}</DialogTitle>
          <DialogContent>
            <DialogContentText>{dialog.content}</DialogContentText>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDialog(null)}>Cancel</Button>
            <Button
              onClick={() => {
                dialog.onConfirm();
                setDialog(null);
              }}
            >
              Confirm
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Container>
  );
};

export default ChunkMenuManagementPage;
