'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Box,
  Button,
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

import {
  Menu,
  MenuBatchRequest,
  AdminProgramParam,
} from '../../../lib/types/menu';
import {
  getMenus,
  batchUpdateMenus,
} from '../../../lib/api/services/menuService';
import MenuTable from './components/MenuTable';
import { getPrograms } from '../../../lib/api/services/adminProgramService';
import { AdminProgram } from '../../../lib/types/program';
import ProgramTable from '../programs/components/ProgramTable';
import SectionArea from '@/components/common/SectionArea';

const MenuManagementPage = () => {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [flatMenus, setFlatMenus] = useState<Menu[]>([]);
  const [initialMenus, setInitialMenus] = useState<Menu[]>([]);
  const [selectedMenus, setSelectedMenus] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [programSearch, setProgramSearch] = useState('');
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
  const [programs, setPrograms] = useState<AdminProgram[]>([]);
  const [selectedPrograms, setSelectedPrograms] = useState<string[]>([]);
  const [queryProgramParams, setQueryProgramParams] =
    useState<AdminProgramParam>({
      searchTxt: '',
      page: 1,
    });
  const [loadingProgram, setLoadingProgram] = useState<boolean>(true);
  const [totalPage, setTotalPage] = useState<number>(0);

  const handleMatch = () => {
    if (selectedMenus.length !== 1 || selectedPrograms.length !== 1) {
      setSnackbar({
        open: true,
        message: 'Please select exactly one menu and one program to match.',
        severity: 'warning',
      });
      return;
    }

    const menuIdToUpdate = selectedMenus[0];
    const programIdToMatch = selectedPrograms[0];

    const programToMatch = programs.find(
      (p: AdminProgram) => p.pgm_id === programIdToMatch,
    );
    if (!programToMatch) {
      setSnackbar({
        open: true,
        message: 'Selected program not found.',
        severity: 'error',
      });
      return;
    }

    const updatedFlatMenus: Menu[] = flatMenus.map((menu: Menu) => {
      if (menu.menu_id === menuIdToUpdate) {
        return {
          ...menu,
          menu_tp_cd: 'P' as const, // Ensure correct literal type
          pgm_id: programToMatch.pgm_id,
          pgm_nm: programToMatch.pgm_nm,
          pgm_link: programToMatch.pgm_link || '',
          isChanged: true,
        };
      }
      return menu;
    });

    setFlatMenus(updatedFlatMenus);
    setSnackbar({
      open: true,
      message: `Menu and program matched successfully!`,
      severity: 'success',
    });
  };

  // Apply level to Menu Tree
  function addLevelToMenus(menus: any, level = 1) {
    return menus.map((menu: any) => ({
      ...menu,
      level,
      children:
        menu.children && menu.children.length > 0
          ? addLevelToMenus(menu.children, level + 1)
          : [],
    }));
  }

  // Get level from Menu Tree
  function buildLevelMap(treeMenus: Menu[]): Record<string, number> {
    const levelMap: Record<string, number> = {};

    function traverse(menus: Menu[]) {
      for (const menu of menus) {
        levelMap[menu.menu_id] = menu.level ?? 1;
        if (menu.children && menu.children.length > 0) {
          traverse(menu.children);
        }
      }
    }

    traverse(treeMenus);
    return levelMap;
  }

  // Apply level to flat Menu from Menu Tree
  function applyLevels(flatMenus: Menu[], treeMenus: Menu[]): Menu[] {
    const levelMap = buildLevelMap(treeMenus);
    return flatMenus.map((menu) => ({
      ...menu,
      level: levelMap[menu.menu_id] ?? 1, // default level 1 if not found
    }));
  }

  const buildHierarchy = (items: Menu[]): Menu[] => {
    const itemMap = new Map<string, Menu & { children: Menu[] }>();
    items.forEach((item) => {
      itemMap.set(item.menu_id, { ...item, children: [] });
    });
    const roots: Menu[] = [];

    items.forEach((item) => {
      const mapItem = itemMap.get(item.menu_id)!;
      if (item.par_menu_id) {
        const parent = itemMap.get(item.par_menu_id);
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
        item.children.sort((a, b) => a.menu_dsp_ord - b.menu_dsp_ord);
      }
    });

    // Sort roots by sequence
    roots.sort((a, b) => a.menu_dsp_ord - b.menu_dsp_ord);
    return roots;
  };

  // Generate level for data menu
  function assignMenuLevels(menuLevel: any) {
    const hierarchicalMenus = buildHierarchy(menuLevel);
    const treeMenuLevel = addLevelToMenus(hierarchicalMenus);
    return applyLevels(menuLevel, treeMenuLevel);
  }

  const fetchInitialData = useCallback(async () => {
    try {
      setLoading(true);
      setLoadingProgram(true);
      const requestParams = {
        skip: (queryProgramParams.page - 1) * 10,
        limit: 10,
        query:
          queryProgramParams.searchTxt == ''
            ? undefined
            : queryProgramParams.searchTxt,
      };
      const [menusData, programsData] = await Promise.all([
        getMenus(),
        getPrograms(requestParams),
      ]);

      let initialFlatMenus = menusData;
      initialFlatMenus = assignMenuLevels(initialFlatMenus);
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
        query:
          queryProgramParams.searchTxt == ''
            ? undefined
            : queryProgramParams.searchTxt,
      };
      setLoadingProgram(true);
      const programsData = await getPrograms(requestParams);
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

  useEffect(() => {
    const hierarchicalMenus = buildHierarchy(flatMenus);
    setMenus(hierarchicalMenus);
  }, [flatMenus]);

  const handleAddMenu = () => {
    let parentId: string | null = null;
    if (selectedMenus.length === 1) {
      parentId = selectedMenus[0];
    }
    const siblingMenus = flatMenus.filter(
      (menu: Menu) => menu.par_menu_id === parentId,
    );
    if (parentId) {
      const levelParent =
        flatMenus.find((m: Menu) => m.menu_id === parentId)?.level ?? 0;
      if (levelParent + 1 > 4) {
        alert('Menu level limit 3');
        return;
      }
    }
    const newSequence =
      siblingMenus.length > 0
        ? Math.max(...siblingMenus.map((menu: Menu) => menu.menu_dsp_ord)) + 1
        : 1;

    const newMenu: Menu = {
      menu_id: `new-${Date.now()}`,
      menu_nm: '',
      menu_tp_cd: 'P',
      pgm_id: undefined,
      pgm_link: '',
      // roleOnly: 'N',
      use_yn: 'Y',
      menu_dsp_ord: newSequence,
      par_menu_id: parentId,
      level: parentId
        ? (flatMenus.find((m: Menu) => m.menu_id === parentId)?.level ?? 0) + 1
        : 1,
      children: [],
      isChanged: true,
      isNew: true,
    };
    setFlatMenus((prev: Menu[]) => [...prev, newMenu]);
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
            (menu: Menu) => menu.par_menu_id === menuId,
          );
          children.forEach((child: Menu) => {
            menuIdsToDelete.add(child.menu_id);
            findAllChildren(child.menu_id);
          });
        };

        selectedMenus.forEach((menuId: string) => findAllChildren(menuId));

        setFlatMenus((prev: Menu[]) =>
          prev.filter((menu: Menu) => !menuIdsToDelete.has(menu.menu_id)),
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
    const menuToMove = flatMenus.find((m: Menu) => m.menu_id === menuId);
    if (!menuToMove) return;

    const siblings = flatMenus
      .filter((m: Menu) => m.par_menu_id === menuToMove.par_menu_id)
      .sort((a: Menu, b: Menu) => a.menu_dsp_ord - b.menu_dsp_ord);

    const currentIndex = siblings.findIndex((m: Menu) => m.menu_id === menuId);

    if (direction === 'up' && currentIndex > 0) {
      const prevSibling = siblings[currentIndex - 1];
      const newFlatMenus = flatMenus.map((m: Menu) => {
        if (m.menu_id === menuId) {
          return {
            ...m,
            menu_dsp_ord: prevSibling.menu_dsp_ord,
            isChanged: true,
          };
        }
        if (m.menu_id === prevSibling.menu_id) {
          return {
            ...m,
            menu_dsp_ord: menuToMove.menu_dsp_ord,
            isChanged: true,
          };
        }
        return m;
      });
      setFlatMenus(newFlatMenus);
    } else if (direction === 'down' && currentIndex < siblings.length - 1) {
      const nextSibling = siblings[currentIndex + 1];
      const newFlatMenus = flatMenus.map((m: Menu) => {
        if (m.menu_id === menuId) {
          return {
            ...m,
            menu_dsp_ord: nextSibling.menu_dsp_ord,
            isChanged: true,
          };
        }
        if (m.menu_id === nextSibling.menu_id) {
          return {
            ...m,
            menu_dsp_ord: menuToMove.menu_dsp_ord,
            isChanged: true,
          };
        }
        return m;
      });
      setFlatMenus(newFlatMenus);
    }
  };

  const handleToggleExpand = (menuId: string) => {
    setFlatMenus((prevMenus) =>
      prevMenus.map((menu) =>
        menu.menu_id === menuId ? { ...menu, expanded: !menu.expanded } : menu,
      ),
    );
  };

  const handleMenuChange = useCallback(
    (id: string, field: keyof Menu, value: string | boolean) => {
      setFlatMenus((prevMenus) =>
        prevMenus.map((menu) => {
          if (menu.menu_id === id) {
            const updatedMenu = { ...menu, [field]: value, isChanged: true };
            if (field === 'menu_tp_cd') {
              if (value === 'P') {
                updatedMenu.pgm_link = '';
              } else if (value === 'L') {
                updatedMenu.pgm_id = undefined;
              }
            }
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
      const allMenuIds = flatMenus.map((menu: Menu) => menu.menu_id);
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
          (initialMenu: Menu) =>
            !flatMenus.some(
              (currentMenu: Menu) =>
                currentMenu.menu_id === initialMenu.menu_id,
            ),
        )
        .map((menu: Menu) => menu.menu_id);
      const newMenus = flatMenus
        .filter((menu: Menu) => menu.isNew)
        .map((menu: Menu) => {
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
        .filter((menu: Menu) => !menu.isNew && menu.isChanged)
        .map((menu: Menu) => {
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
      const updatedMenuMap: Map<string, Menu> = new Map(
        updatedMenusResult.map((menu: Menu) => [menu.menu_id, menu]),
      );

      // Process the menu list after save
      const finalMenus = flatMenus
        // 1. Filter out menus that were deleted
        .filter(
          (menu: Menu) => !deletedMenuIds.includes(menu.menu_id) && !menu.isNew,
        )
        // 2. Update menus that were modified
        .map((menu: Menu) => updatedMenuMap.get(menu.menu_id) || menu)
        // 3. Add the newly created menus
        .concat(createdMenus)
        // 4. Reset change flags
        .map((menu: Menu) => ({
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
    const flatMenuIds = new Set(flatMenus.map((menu: Menu) => menu.menu_id));
    if (initialMenus.some((menu: Menu) => !flatMenuIds.has(menu.menu_id))) {
      return false;
    }
    return flatMenus.every((menu: Menu) => !menu.isChanged);
  }, [initialMenus, flatMenus]);

  return (
    <SectionArea>
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Menu Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddMenu}
          sx={{ mr: 1 }}
          disabled={selectedMenus.length > 1}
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
          disabled={selectedMenus.length !== 1 || selectedPrograms.length !== 1}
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
          <ProgramTable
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
    </SectionArea>
  );
};

export default MenuManagementPage;
