type ModuleChunkImageMenuTreeItemProps = {
  id: string;
  index: number;
  level: number;
  label: string;
  pgm_id?: string | null;
  strm_cd?: string;
  strm_nm?: string;
  mod_cd?: string;
  mod_nm?: string | null;
  elem_id: string;
  parent_code: string | null;
  children: ModuleChunkImageMenuTreeItemProps[];
};

interface ChunkListReqOrder {
  docu_fil_id: string;
  elem_id: string;
  chnk_id: string;
  chnk_ord_nr: number;
}

interface ChunkCardReq {
  docu_fil_id: string;
  elem_id: string;
  chnk_id: string;
  chnk_ord_nr: number;
  strm_cd: string;
  mod_cd: string;
  chnk_ti_cntn: string;
  chnk_txt_val: string;
  chnk_pgm_nr: string;
  chnk_sts_cd: 'INI' | 'EDT' | 'EMB';
}

interface ChunkListRes {
  chnk_id: string;
  elem_id: string;
  chnk_sts_nm: string;
  docu_fil_id: string;
  chnk_ti_cntn: string;
  chnk_pgm_nr: string;
  pgm_tcd: string;
  strm_cd: string;
  mod_cd: string;
  chnk_sts_cd: 'INI' | 'EDT' | 'EMB';
  chnk_ord_nr: number;
  chnk_txt_val: string;
  upd_dt: Date;
}

interface ChunkProps {
  $name: 'PROPS_UI';
  title: string;
  status: 'INI' | 'EDT' | 'EMB';
  statusName: string;
  content: string;
  progressId: string;
  docu_fil_id: string;
  elementId: string;
  programId: string;
  pgm_tcd: string;
  strm_cd: string;
  mod_cd: string;
  attachedFile: {
    file: File;
    description: string;
  }[];
  order: number;
  embeddingAt: Date | null;
  updatedAt: Date | null;
  createdAt: Date | null;
  isNew?: boolean;
}

type ModuleChunksState = {
  chunks: ChunkProps[];
  selectedChunk: ChunkProps | null;
  setChunks: (chunks: ChunkProps[]) => void;
  updateChunk: (updated: ChunkProps) => void;
  setSelectedChunk: (chunk: ChunkProps | null) => void;
  addChunk: (chunk: ChunkProps) => void;
  removeChunk: (progressId: string) => void;
  cleanupNewEmptyChunks: (excludeProgressId?: string) => void;
  reset: () => void;
};

interface ModuleTableProps {
  strm_cd: string;
  mod_cd: string;
  docu_fil_nm: string;
  docu_fil_ver: string;
  docu_fil_des: string;
  docu_fil_ownr_id: string;
  docu_fil_tp_cd: string;
  docu_fil_ctgy_cd: string;
  docu_fil_id: string;
}

interface ChunkEmbedReq {
  docu_fil_id: string;
  elem_id: string;
  chnk_id: string;
  strm_cd: string;
  mod_cd: string;
  chnk_ord_nr: number;
  chnk_ti_cntn: string;
  chnk_txt_val: string;
  chnk_sts_cd: 'INI' | 'EDT' | 'EMB';
}

interface ProgramRes {
  pgm_id: string;
  pgm_nm: string;
  strm_cd: string;
  mod_cd: string;
  pgm_tcd: string;
}

export type {
  ChunkListReqOrder,
  ChunkCardReq,
  ChunkEmbedReq,
  ChunkListRes,
  ChunkProps,
  ModuleChunkImageMenuTreeItemProps,
  ModuleChunksState,
  ModuleTableProps,
  ProgramRes,
};
