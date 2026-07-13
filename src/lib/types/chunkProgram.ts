interface FilterState {
  search?: string;
}

interface ChunkProgram {
  pgmId: string;
  pgmNm: string;
  pgmTcd?: string;
  strmCd: string;
  modCd: string;
  pgmDes?: string;
  isFlag?: string;
  tempId?: string;
}

interface ChunkProgramRespone {
  pgm_id: string;
  pgm_tcd: string;
  pgm_nm: string;
  strm_cd: string;
  mod_cd: string;
  pgm_des: string;
  use_yn?: string;
  cre_dt?: string;
  upd_dt?: string;
}

interface ApiListChunkProgramResponse {
  items: ChunkProgramRespone[];
  total?: number;
}

export type {
  FilterState,
  ChunkProgram,
  ChunkProgramRespone,
  ApiListChunkProgramResponse,
};
