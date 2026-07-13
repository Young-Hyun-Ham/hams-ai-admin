/* eslint-disable @typescript-eslint/no-explicit-any */
type Scenario = {
  id?: string;
  category_id?: string;
  edges?: any[];
  nodes?: any[];
  job?: string;
  name: string;
  startNodeId?: string;
  description: string;
  version_yn?: boolean;
  ltst_ver_id?: any;
  depn_ver_id?: any;
  [key: string]: any;
};
/* eslint-enable @typescript-eslint/no-explicit-any */

type TreeItem = {
  id: string;
  index: number;
  label: string;
  type?: string;
  children: TreeItem[];
};

type VersionTreeItem = {
  id: string;
  index: number;
  label: string;
  type?: string;
  snro_id?: string;
  ver_id?: string;
  depn_yn?: string;
  children: VersionTreeItem[];
};

type DB_TYPE = 'fastapi' | 'firebase';

type UserInfo = {
  id: string;
  user_id: string;
  user_name: string;
  roles: string[];
  unuse_form_elements: string[];
  unuse_nodes: string[];
  node_colors?: Record<string, string>;
};

export type { Scenario, TreeItem, VersionTreeItem, DB_TYPE, UserInfo };
