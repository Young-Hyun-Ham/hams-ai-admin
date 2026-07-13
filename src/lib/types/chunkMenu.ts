// 메뉴 데이터 타입 정의
export interface ChunkMenu {
  hiera_id: string; // 메뉴 ID (서버에서는 number지만 클라이언트에서는 string으로 처리)
  par_hiera_id: string | null; // 부모 메뉴 ID (최상위는 null)
  hiera_menu_nm: string; // 메뉴명
  menu_tp_cd: 'G' | 'P'; // 메뉴 타입
  pgm_id?: string | null; // 연결된 프로그램 ID
  pgm_nm?: string; // 연결된 프로그램명 (UI 표시용, API 응답에서 JOIN하여 제공)
  // roleOnly: 'Y' | 'N'; // 권한 전용 여부
  hiera_dsp_ord_nr: number; // 정렬 순서
  use_yn: 'Y' | 'N'; // 사용 여부
  children?: ChunkMenu[]; // 하위 메뉴 (계층 구조 표현용)
  level?: number; // 트리에서의 깊이 레벨 (UI 표시용)
  expanded?: boolean; // 확장 여부 (UI 표시용)
  isNew?: boolean; // 신규 생성 여부 (UI 표시용)
  isChanged?: boolean; // 변경 여부 (UI 표시용)
  hiera_tp_cd: string;
  pgm_tcd?: string;
  strm_cd?: string;
  mod_cd?: string;
}

// 메뉴 일괄 처리 요청 타입
export interface MenuBatchRequest {
  create: Omit<
    ChunkMenu,
    'children' | 'level' | 'expanded' | 'isNew' | 'isChanged' | 'pgm_nm'
  >[];
  update: Omit<
    ChunkMenu,
    'children' | 'level' | 'expanded' | 'isNew' | 'isChanged' | 'pgm_nm'
  >[];
  delete_ids: string[];
}

// 메뉴 검색 필터 타입
export interface ChunkMenuFilter {
  menuName: string;
  type: string;
  useYn: string;
  parentId?: number | null;
}
