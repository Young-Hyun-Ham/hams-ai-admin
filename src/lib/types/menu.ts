// 메뉴 데이터 타입 정의
export interface Menu {
  menu_id: string; // 메뉴 ID (서버에서는 number지만 클라이언트에서는 string으로 처리)
  par_menu_id: string | null; // 부모 메뉴 ID (최상위는 null)
  menu_nm: string; // 메뉴명
  menu_tp_cd: 'G' | 'P'; // 메뉴 타입
  pgm_id?: string; // 연결된 프로그램 ID
  // programNo?: string; // 연결된 프로그램 번호
  pgm_nm?: string; // 연결된 프로그램명 (UI 표시용, API 응답에서 JOIN하여 제공)
  pgm_link?: string; // 링크 URL
  menu_dsp_ord: number; // 정렬 순서
  use_yn: 'Y' | 'N'; // 사용 여부
  children?: Menu[]; // 하위 메뉴 (계층 구조 표현용)
  level?: number; // 트리에서의 깊이 레벨 (UI 표시용)
  expanded?: boolean; // 확장 여부 (UI 표시용)
  isNew?: boolean; // 신규 생성 여부 (UI 표시용)
  isChanged?: boolean; // 변경 여부 (UI 표시용)
}

export interface MenuAdmin {
  menu_id: string;
  par_menu_id: string | null;
  menu_nm: string;
  menu_tp_cd: string;
  pgm_id: string | null;
  menu_dsp_ord: number;
  use_yn: string;
  pgm_nm?: string;
  pgm_link?: string;
  cre_dt?: string;
  upd_dt?: string;

  level?: number;
}

export interface MenuChangeSet {
  create: MenuAdmin[];
  update: MenuAdmin[];
  delete_ids: string[];
}

// 메뉴 일괄 처리 요청 타입
export interface MenuBatchRequest {
  create: Omit<
    Menu,
    'children' | 'level' | 'expanded' | 'isNew' | 'isChanged' | 'pgm_nm'
  >[];
  update: Omit<
    Menu,
    'children' | 'level' | 'expanded' | 'isNew' | 'isChanged' | 'pgm_nm'
  >[];
  delete_ids: string[];
}

// 메뉴 검색 필터 타입
export interface MenuFilter {
  menuName: string;
  type: string;
  useYn: string;
  parentId?: number | null;
}

export interface UiProgramParam {
  searchTxt: string;
  page: number;
}

export interface AdminProgramParam {
  searchTxt: string;
  page: number;
}
