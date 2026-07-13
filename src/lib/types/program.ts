// This file defines the Program interface

export interface Program {
  pgm_id: string; // Changed from id?: number
  pgm_nm: string;
  pgm_tcd?: string | null;
  pgm_des?: string; // Changed to optional string
  use_yn: 'Y' | 'N';
  cre_dt?: string;
  upd_dt?: string;
}

export interface AdminProgram extends Program {
  pgm_link?: string; // Changed to optional string
  pup_yn: 'Y' | 'N'; // Changed to optional boolean
}

export interface ProgramRef extends Program {
  strm_cd?: string;
  mod_cd?: string;
}

interface ErrorProgramAdmin {
  program: string;
  description: string;
}

export interface BatchAdminProgramsResponse {
  created: AdminProgram[];
  updated: AdminProgram[];
  deleted: number[];
  status: string;
  errors: ErrorProgramAdmin[];
}

export interface AdminProgramsResponse {
  items: AdminProgram[];
  total: number;
  page: number;
  size: number;
}

export interface ProgramsResponse {
  items: Program[];
  total: number;
  page: number;
  size: number;
}

export interface ProgramsDefnResponse {
  items: ProgramRef[];
  total: number;
  page: number;
  size: number;
}

export interface ProgramQueryParams {
  search?: string;
  pgm_id?: string | null;
  pgm_nm?: string;
  use_yn?: string;
  limit?: number;
  skip?: number;
}
