/**
 * [인수인계 보강 - 타입/직렬화]
 * - 서버 응답 직렬화 주의: Date 필드는 API에서 문자열(ISO)로 전달됩니다.
 *   UI에서는 Date 객체로 쓰고 있으므로, 페치 시 파싱 단계에서 변환이 필요합니다.
 *   예) new Date(row.date)
 * - 파일 첨부: 현재 `attachedFile.file`은 File 타입으로 정의되어 있으나,
 *   서버 저장 후에는 URL(string)로 내려올 수 있습니다. 연동 시 매핑 레이어에서
 *   `{ file: File | string }` 형태를 내부 모델로 흡수하거나, 표시 전환 시 분기하세요.
 * - 식별자: `progressId`는 서버가 부여/보장하도록 설계합니다(클라이언트 생성 지양).
 */
type ModuleFilter = {
  stream?: string;
  module?: string;
  type?: string;
  category?: string;
  search?: string;
  skip?: number;
  limit?: number;
};

interface ChunkCardReq {
  ten_id: string;
  stg_id: string;
  docu_fil_id: string;
  elem_id: string;
  chnk_id: string;
  chnk_ord_nr: number;
  strm_cd: string;
  mod_cd: string;
  chnk_ti_cntn: string;
  chnk_txt_val: string;
  chnk_sts_cd: 'INI' | 'EDT' | 'EMB';
  cre_usr_id: string;
  upd_usr_id: string;
  sec_ofc_id: string;
}

interface ChunkSaveRes {
  ten_id: string;
  stg_id: string;
  docu_fil_id: string;
  elem_id: string;
  chnk_id: string;
  chnk_ord_nr: number;
  chnk_ti_cntn: string;
  chnk_txt_val: string;
  chnk_sts_cd: 'INI' | 'EDT' | 'EMB';
  chnk_sts_nm: string;
  cre_usr_id: string;
  upd_usr_id: string;
  sec_ofc_id: string;
}

interface ApiResponseConstant {
  intg_cd_val_cntn: string;
  intg_cd_val_des: string;
}

interface OriginalFile {
  access_url: string;
  expires_in_seconds: number;
}

interface Option {
  label: string;
  value: string;
  code?: string;
}

interface ModuleTableProps {
  strm_cd: string;
  strm_nm: string;
  mod_cd: string;
  mod_nm: string;
  docu_fil_nm: string;
  docu_fil_ver: string;
  docu_fil_des: string;
  docu_fil_ownr_id: string;
  docu_fil_tp_cd: string;
  docu_fil_tp_nm: string;
  docu_fil_ctgy_cd: string;
  docu_fil_ctgy_nm: string;
  docu_fil_id: string;
}

interface ChunkBbox {
  page: number;
  left: number;
  top: number;
  width: number;
  height: number;
}

/**
 * Response from the chunk info API (getChunkInfoByChnkId).
 * Contains chunk position, text, and bounding boxes for PDF highlight.
 */
interface ChunkInfoRes {
  chnk_id: string;
  docu_fil_id: string;
  chnk_ti_cntn: string;
  chnk_txt_val: string;
  page_no: number;
  bboxes: ChunkBbox[];
}

interface ChunkListRes {
  chnk_id: string;
  elem_id: string;
  chnk_sts_nm: string;
  docu_fil_id: string;
  chnk_ti_cntn: string;
  chnk_sts_cd: 'INI' | 'EDT' | 'EMB';
  chnk_ord_nr: number;
  chnk_txt_val: string;
  upd_dt: Date;
  bboxes?: ChunkBbox[]; // multi-bbox system
}

interface ChunkListReqOrder {
  ten_id: string;
  stg_id: string;
  docu_fil_id: string;
  elem_id: string;
  chnk_id: string;
  chnk_ord_nr: number;
  upd_usr_id: string;
  sec_ofc_id: string;
}

interface ChunkEmbedReq {
  ten_id: string;
  stg_id: string;
  docu_fil_id: string;
  elem_id: string;
  chnk_id: string;
  strm_cd: string;
  mod_cd: string;
  chnk_ord_nr: number;
  chnk_ti_cntn: string;
  chnk_txt_val: string;
  chnk_sts_cd: 'INI' | 'EDT' | 'EMB';
  cre_usr_id: string;
  upd_usr_id: string;
  sec_ofc_id: string;
}

type ModuleMenuTreeItemProps = {
  id: string;
  index: number;
  label: string;
  children: ModuleMenuTreeItemProps[];
};

type EsopMenuTreeItemProps = {
  id: string;
  index: number;
  label: string;
  stream: string;
  module: string;
  stream_nm: string;
  module_nm: string;
  docu_id: string;
  docu_nm: string;
  path: string;
  children: EsopMenuTreeItemProps[];
};

interface ChunkProps {
  $name: 'PROPS_DOCS';
  title: string;
  status: 'INI' | 'EDT' | 'EMB';
  statusName: string;
  content: string;
  progressId: string;
  elementId: string;
  attachedFile: {
    file: File;
    description: string;
  }[];
  order: number;
  embeddingAt: Date | null;
  updatedAt: Date | null;
  createdAt: Date | null;
  isNew?: boolean;
  bbox?: ChunkBbox; // Deprecated, use bboxes
  bboxes?: ChunkBbox[]; // multi-bbox system
}

interface ReponseMessage {
  message: string;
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

export type {
  ModuleFilter,
  ModuleTableProps,
  ModuleMenuTreeItemProps,
  ChunkProps,
  ModuleChunksState,
  Option,
  ApiResponseConstant,
  ChunkBbox,
  ChunkInfoRes,
  ChunkListRes,
  ChunkCardReq,
  ChunkListReqOrder,
  ChunkEmbedReq,
  OriginalFile,
  ChunkSaveRes,
  ReponseMessage,
  EsopMenuTreeItemProps,
};
