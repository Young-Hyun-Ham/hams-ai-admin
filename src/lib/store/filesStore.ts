import { create } from 'zustand';

import { FileFilterState } from '../types/document';

import { DocumentService } from '@/lib/api/services/documentService';
import { ChunkMenu } from '@/lib/types/chunkMenu';
import { getMenus } from '@/lib/api/services/menuChunkService';

interface MenuItem {
  id: string;
  code: string;
  title: string;
  level: number;
  path: string;
  stream: string;
  module: string;
  pgmId: string;
  children: MenuItem[];
  isOpen?: boolean;
  parentCode?: string | null;
}

interface TreeMenu {
  id: string;
  level: number;
  code: string;
  name: string;
  path: number;
  pgmId?: string | null;
  parent_code: string | null;
}

interface apiDtoSearchParams {
  pgmId: string;
  dtoNm: string;
  skip: number;
  limit: number;
}

interface SidebarStore {
  menu: MenuItem[];
  loading: boolean;
  menuType: string;
  activeId: string;
  stream: string;
  module: string;
  pgmId: string;
  searchParam: string;
  savedFilter: FileFilterState | null;
  apiDtoSearchParams: apiDtoSearchParams | null;
  setSavedFilter: (filter: FileFilterState | null) => void;
  setMenuType: (menuType: any) => void;
  fetchMenu: (menuType: any) => Promise<void>;
  setActiveId: (id: string) => void;
  setPgmId: (id: string) => void;
  setStream: (stream: string) => void;
  setModule: (module: string) => void;
  setSearchParam: (searchParam: string) => void;
  setApiDtoSearchParams: (
    apiDtoSearchParams: apiDtoSearchParams | null,
  ) => void;
  syncActiveId: () => void;
}

function buildTree(raw: any[]): MenuItem[] {
  // Map to store nodes indexed by their unique 'path'
  const nodesByPath = new Map<string, MenuItem>();

  // Step 1: Map all raw items to MenuItem objects
  raw.forEach((item) => {
    let s = item.stream;
    let m = item.module;

    if (s === undefined || s === null) {
      if (item.level === 1) {
        s = item.code;
        m = '';
      } else {
        s = item.parent_code || item.code;
        m = item.code;
      }
    }

    nodesByPath.set(item.path, {
      id: item.id,
      code: item.code,
      title: item.name,
      level: item.level,
      path: item.path,
      stream: s,
      module: m,
      pgmId: item.pgmId,
      children: [],
      parentCode: item.parent_code,
    });
  });

  const roots: MenuItem[] = [];

  // Step 2: Construct the tree structure
  nodesByPath.forEach((node) => {
    if (node.level === 1) {
      roots.push(node);
      return;
    }

    if (node.parentCode) {
      let parentFound = false;
      for (const potentialParent of nodesByPath.values()) {
        if (
          potentialParent.code === node.parentCode &&
          potentialParent.level === node.level - 1
        ) {
          potentialParent.children.push(node);
          parentFound = true;
          break;
        }
      }

      if (!parentFound) roots.push(node);
    } else {
      roots.push(node);
    }
  });

  return roots;
}

function buildTreeApiDto(raw: any[]): MenuItem[] {
  // Map to store nodes indexed by their unique 'path'
  const nodesByPath = new Map<string, MenuItem>();

  // Step 1: Map all raw items to MenuItem objects
  raw.forEach((item) => {
    let s = item.stream;
    let m = item.module;

    if (s === undefined || s === null) {
      if (item.level === 1) {
        s = item.code;
        m = '';
      } else {
        s = item.parent_code || item.code;
        m = item.code;
      }
    }

    nodesByPath.set(item.id, {
      id: item.id,
      code: item.code,
      title: item.name,
      level: item.level,
      path: item.path,
      stream: s,
      module: m,
      pgmId: item.pgmId,
      children: [],
      parentCode: item.parent_code,
    });
  });

  const roots: MenuItem[] = [];

  // Step 2: Construct the tree structure
  nodesByPath.forEach((node) => {
    if (node.level === 1) {
      roots.push(node);
      return;
    }

    if (node.parentCode) {
      let parentFound = false;
      for (const potentialParent of nodesByPath.values()) {
        if (
          potentialParent.code === node.parentCode &&
          potentialParent.level === node.level - 1
        ) {
          node.path = potentialParent.path + '.' + node.path;
          potentialParent.children.push(node);
          parentFound = true;
          break;
        }
      }

      if (!parentFound) roots.push(node);
    } else {
      roots.push(node);
    }
  });

  return roots;
}

function findMenuItem(
  items: MenuItem[],
  stream: string,
  module: string,
): MenuItem | null {
  const s = stream.toLowerCase();
  const m = module.toLowerCase();

  for (const item of items) {
    const itemStream = (item.stream || '').toLowerCase();
    const itemModule = (item.module || '').toLowerCase();

    if (itemStream === s && itemModule === m) {
      return item;
    }
    if (item.children && item.children.length > 0) {
      const found = findMenuItem(item.children, stream, module);
      if (found) return found;
    }
  }
  return null;
}

const menuType = function (value: any) {
  switch (value) {
    case 'ui':
      return 'UI';
    case 'ui_deep':
      return 'UI_DEEP';
    case 'manual':
      return 'Manual';
    case 'process':
      return 'Process';
    case 'dto':
      return 'Dto';
    case 'edge':
      return 'Edge';
    default:
      return 'Unknown';
  }
};

const buildOrderedMenu = (menus: ChunkMenu[]): ChunkMenu[] => {
  const childrenMap = new Map<string | null, ChunkMenu[]>();

  // Group by parentId
  menus.forEach((menu) => {
    const key = menu.par_hiera_id ?? null;
    if (!childrenMap.has(key)) {
      childrenMap.set(key, []);
    }
    childrenMap.get(key)!.push(menu);
  });

  // Sort each sibling group by order
  childrenMap.forEach((list) => {
    list.sort((a, b) => a.hiera_dsp_ord_nr - b.hiera_dsp_ord_nr);
  });

  const result: ChunkMenu[] = [];

  const dfs = (parentId: string | null) => {
    const children = childrenMap.get(parentId) ?? [];
    for (const child of children) {
      result.push(child);
      dfs(child.hiera_id);
    }
  };

  // Start from root
  dfs(null);

  return result;
};

const mapMenuWithLevel = (data: ChunkMenu[]): Map<string, number> => {
  const map = new Map<string, ChunkMenu>();
  const levelMap = new Map<string, number>();

  // build lookup map (NO level here)
  data.forEach((item) => {
    map.set(item.hiera_id, item);
  });

  const getLevel = (item: ChunkMenu): number => {
    // cached
    if (levelMap.has(item.hiera_id)) {
      return levelMap.get(item.hiera_id)!;
    }

    // root
    if (!item.par_hiera_id) {
      levelMap.set(item.hiera_id, 1);
      return 0;
    }

    const parent = map.get(item.par_hiera_id);
    if (!parent) {
      levelMap.set(item.hiera_id, 1);
      return 1;
    }

    const level = getLevel(parent) + 1;
    levelMap.set(item.hiera_id, level);
    return level;
  };

  data.forEach((item) => getLevel(item));

  return levelMap;
};

const mapMenuItemsToMenus = (items: ChunkMenu[]): TreeMenu[] => {
  const levelMap = mapMenuWithLevel(items);

  return items.map<TreeMenu>((item) => ({
    id: item.hiera_id,
    level: levelMap.get(item.hiera_id) ?? 1,
    code: item.hiera_id,
    name: item.hiera_menu_nm,
    path: item.hiera_dsp_ord_nr,
    pgmId: item.pgm_id,
    parent_code: item.par_hiera_id,
  }));
};

export const useSideBarFilesStore = create<SidebarStore>((set, get) => ({
  menu: [],
  loading: false,
  menuType: 'Manual',
  activeId: '',
  stream: '',
  module: '',
  pgmId: '',
  searchParam: '',
  savedFilter: null,
  apiDtoSearchParams: null,

  setActiveId: (id) => set({ activeId: id }),
  setStream: (str) => {
    set({ stream: str });
    get().syncActiveId();
  },
  setModule: (mdl) => {
    set({ module: mdl });
    get().syncActiveId();
  },
  setPgmId: (id) => set({ pgmId: id }),
  setSearchParam: (search) => set({ searchParam: search }),
  setApiDtoSearchParams: (search) => set({ apiDtoSearchParams: search }),

  setSavedFilter: (filter: FileFilterState | null) =>
    set({ savedFilter: filter }),

  syncActiveId: () => {
    const { menu, stream, module } = get();
    if (menu.length > 0 && (stream || module)) {
      const found = findMenuItem(menu, stream, module);
      if (found) {
        set({ activeId: found.id });
      }
    }
  },

  setMenuType: (t) => {
    const currentStore = get();

    // Normalize inputs to ensure case-insensitive comparison
    const incomingType = menuType(t.toLowerCase());

    const currentType = menuType(currentStore.menuType.toLowerCase());

    // Cache Check: If type matches and data exists, skip fetch
    if (currentType === incomingType && currentStore.menu.length > 0) {
      return;
    }

    // Logic Switch: Reset active ID and filters when switching sections
    set({
      menuType: incomingType,
      activeId: '',
      stream: '',
      module: '',
      savedFilter: null,
    });

    // Trigger fetch for the new type
    get().fetchMenu(incomingType);
  },

  fetchMenu: async (type) => {
    set({ loading: true });

    try {
      let code = '';
      switch (type) {
        case 'UI':
          code = 'ICD00005';
          break;
        case 'Manual':
          code = 'ICD00004';
          break;
        case 'Process':
          code = 'BPMN';
          break;
        case 'Edge':
          code = 'ICD00048';
          break;
        default:
      }
      if (type === 'Dto' || type === 'UI_DEEP') {
        const res = (await getMenus()) as ChunkMenu[];
        const order = buildOrderedMenu(res);
        const data = mapMenuItemsToMenus(order);
        const tree = buildTreeApiDto(data as unknown as any);

        set({
          menu: tree,
          loading: false,
          menuType: type,
        });

        get().syncActiveId();
      } else {
        const res = await DocumentService.getStreamMenuTree(code);
        const rawData = res.data ? res.data : res;
        const tree = buildTree(rawData as unknown as any);

        set({
          menu: tree,
          loading: false,
          menuType: type,
        });

        get().syncActiveId();
      }
    } catch (e) {
      console.error(e);
      set({ loading: false });
    }
  },
}));
