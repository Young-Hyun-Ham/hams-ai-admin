import { create } from 'zustand';

export type Crumb = {
  id: string;
  label: string;
  href: string;
};

interface BreadcrumbState {
  breadcrumbs: Crumb[];
  setBreadcrumbs: (crumbs: Crumb[]) => void;
}

export const useBreadcrumbStore = create<BreadcrumbState>((set) => ({
  breadcrumbs: [],
  setBreadcrumbs: (crumbs) => set({ breadcrumbs: crumbs }),
}));
