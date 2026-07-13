interface UserSearchParams {
  usr_id?: string;
  usr_nm?: string;
  use_yn?: string;
}

interface GetUsers {
  ten_id: string;
  stg_id: string;
  usr_id: string;
  usr_nm: string;
  usr_pwd: string | null;
  mob_fone_nr: string | null;
  usr_eml: string | null;
  lang_tp_cd: string | null;
  use_yn: string | null;
  cre_dt: Date | null;
  cre_usr_id: string | null;
  upd_dt: Date | null;
  upd_usr_id: string | null;
}

interface User {
  id: string;
  usr_id: string;
  usr_nm: string;
  mob_fone_nr: string | null;
  usr_eml: string | null;
  lang_tp_cd: string | null;
  use_yn: string | null;
  rowStatus: 'S' | 'U' | 'I';
}

type UserField = keyof User;

interface UpsertUsers {
  usr_id: string;
  usr_nm: string | null;
  usr_pwd?: string | null;
  mob_fone_nr: string | null;
  usr_eml: string | null;
  lang_tp_cd: string | null;
  use_yn: string | null;
}

interface UsersReq {
  insert_users: UpsertUsers[];
  update_users: UpsertUsers[];
}

interface Option {
  label: string;
  value: string;
}

interface GridValidateError {
  rowIndex: number | null;
  column: { field: string; header: string };
  message: string;
}
export type {
  GetUsers,
  UpsertUsers,
  UserSearchParams,
  Option,
  User,
  UsersReq,
  UserField,
  GridValidateError,
};
