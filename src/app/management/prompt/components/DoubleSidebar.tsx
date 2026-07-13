import React, { useMemo } from 'react';
import Sidebar, { MenuItem } from './Sidebar';

export interface DoubleSidebarProps {
  data: MenuItem[];
  title1?: string;
  activeLevel1Id: string;
  activeMenuId: string;
  onLevel1ItemClick: (item: MenuItem) => void;
  onLevel2ItemClick: (item: MenuItem) => void;
}

const DoubleSidebar: React.FC<DoubleSidebarProps> = React.memo(
  ({
    data,
    title1 = 'MAIN MENU',
    activeLevel1Id,
    activeMenuId,
    onLevel1ItemClick,
    onLevel2ItemClick,
  }) => {
    const sidebar1Data = useMemo(() => {
      return data.map((item) => ({
        ...item,
        children: undefined,
      }));
    }, [data]);

    const activeParent = useMemo(() => {
      return data.find((item) => item.id === activeLevel1Id);
    }, [data, activeLevel1Id]);

    const sidebar2Data = useMemo(() => {
      return activeParent?.children || [];
    }, [activeParent]);

    const activeLevel1Title = activeParent ? activeParent.label : 'DETAILS';

    return (
      <>
        <Sidebar
          title={title1}
          data={sidebar1Data}
          activeId={activeLevel1Id}
          onItemClick={onLevel1ItemClick}
        />

        <Sidebar
          title={activeLevel1Title}
          data={sidebar2Data}
          activeId={activeMenuId}
          onItemClick={onLevel2ItemClick}
        />
      </>
    );
  },
);

DoubleSidebar.displayName = 'DoubleSidebar';

export default DoubleSidebar;
