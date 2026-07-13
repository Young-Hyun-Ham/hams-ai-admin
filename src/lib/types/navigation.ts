export type NavigationItem = {
  label: string;
  menuValue?: string;
  description?: string;
  parentId?: string;
  id: string;
  index?: number;
  path?: string;
  children?: NavigationItem[];
};
