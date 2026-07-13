// src/types/document.ts

// export type FileStatus = 'New' | 'Chunk' | 'Completed' | '-';

export interface OriginalFileGroup {
  grpId: string;
  grpName: string;
  owner: string;
  status: string;
  favorite?: boolean;
  creDate: string;
  totalFile: number;
}

export interface OriginalDocumentFile {
  fileId: string;
  fileName: string;
  docuFilTpCd?: string;
  tCd?: string;
  strmCd?: string;
  modCd?: string;
  pgmNm?: string;
  description?: string;
  grpId?: string;
  grpName?: string;
  status?: string;
  docTpCd?: string;
  docCtgyCd?: string;
  owner?: string;
  creDate: string;
  favorite?: boolean;
  rawFile?: File;
  origFilCntnTp?: string;
  thumbNail?: string;
}

export interface UserImportantDocumentFile {
  tenantId: string;
  userId: string;
  fileId: string;
  createDate: string;
  updateDate?: string;
  securityOfficeId?: string;
  deleteYn?: 'Y' | 'N';
  file?: OriginalDocumentFile; // nested file info
}

export interface UserSetting {
  userId: string;
  previewModeCode: 'LIST' | 'TILE';
  createDate: string;
  updateDate?: string;
}

export interface GroupItem {
  id: string;
  name: string;
  status: string;
  owner: string;
  uploadDate: string;
  favorite?: boolean;
  fileCount: number;
  tooltip?: string;
}

export interface FileFilterState {
  stream: string;
  module1: string;
  module2?: string;
  pageTitle?: string;
  search?: string;
  fileCategory?: string;
  flg_ctgy_cd?: string;
  fileType?: string;
  page?: number;
  pageSize?: number;
}

export interface ApiGroupItem {
  fil_grp_id: string;
  fil_grp_nm: string;
  file_count: number;
  cre_usr_id: string;
  cre_dt: string;
  del_yn: string;
}

export interface ApiFileItem {
  fil_id: string;
  orig_fil_nm: string;
  orig_fil_des: string;
  fil_grp_id: string;
  fil_grp_nm: string;
  cre_usr_id: string;
  cre_dt: string;
  docu_fil_tp_cd: string;
  t_cd: string;
  strm_cd: string;
  mod_cd: string;
  pgm_nm: string;
  fil_prcs_cd: string;
  orig_fil_cntn_tp: string;
  docu_fil_ctgy_cd: string;
  access_url: string;
}

export interface ApiResponse {
  groups: {
    items: ApiGroupItem[];
    total: number;
  };
  files: {
    items: ApiFileItem[];
    total: number;
  };
}

export interface ApiGroupDetailResponse {
  total: number;
  files: ApiFileItem[];
}

export interface ManageGroupParams {
  create?: { name: string }[];
  update?: { id: string; name: string }[];
  delete?: string[];
}

export interface ManageSaveChunkParams {
  update?: { fil_id: string }[];
}
