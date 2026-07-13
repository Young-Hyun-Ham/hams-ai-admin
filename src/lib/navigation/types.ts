// FastAPI 백엔드 응답 형식 (snake_case)
export interface NavigationConfigResponse {
  menu_id: string;
  menu_nm: string;
  description?: string;
  par_menu_id?: string;
  menu_dsp_ord: number;
  pgm_id?: string;
  use_yn: boolean;
  icon?: string;
  pgm_link?: string;
  permissions?: string[];
  metadata?: Record<string, any>;
  cre_dt?: string;
  upd_dt?: string;
}

// 내부에서 사용하는 형식 (camelCase)
export interface NavigationConfig {
  id: string;
  label: string;
  menuValue?: string;
  description?: string;
  parentId?: string;
  order: number;
  isActive: boolean;
  icon?: string;
  path?: string;
  permissions?: string[];
  metadata?: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
}

export interface NavigationItem {
  id: string;
  label: string;
  menuValue?: string;
  description?: string;
  parentId?: string;
  path?: string;
  icon?: string;
  index?: number;
  children?: NavigationItem[];
  permissions?: string[];
  metadata?: Record<string, any>;
}

export interface NavigationManagerOptions {
  enableCache?: boolean;
  cacheTimeout?: number;
  fallbackToDefault?: boolean;
}
