// types.ts
export interface TreeMenu {
  id: string;
  name: string;
  type: 'G' | 'P';
  level: number;
  parentId: string | null;
  order: number;
  isExpanded?: boolean;
  pgmId?: string | null;
  pgmTcd?: string;
  pgmNm?: string;
  isActive: 'Y' | 'N';
  isNew?: boolean;
  dataType: string; // M = Menu, C = Chunk
}

import { ICellRendererParams } from 'ag-grid-community';
export interface CustomCellRendererParams extends ICellRendererParams {
  toggleNode?: (id: string) => void;
  checkHasChildren?: (id: string) => boolean;
}
