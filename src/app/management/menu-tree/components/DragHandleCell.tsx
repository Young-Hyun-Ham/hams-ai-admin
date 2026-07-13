import React, { useRef, useEffect } from 'react';
import { ICellRendererParams } from 'ag-grid-community';
import DragHandleOutlinedIcon from '@mui/icons-material/DragHandleOutlined';

const DragHandleCell: React.FC<ICellRendererParams> = (params) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (ref.current) {
      // registerRowDragger is the new API in v31+, registerRowDrag was older.
      // Using any cast to support potentially either or just bypass strict typing
      const api: any = params;
      if (api.registerRowDragger) {
        api.registerRowDragger(ref.current);
      } else if (api.registerRowDrag) {
        api.registerRowDrag(ref.current);
      }
    }
  }, [params]);

  return (
    <div
      ref={ref}
      style={{
        cursor: 'grab',
        display: 'flex',
        alignItems: 'center',
        height: '100%',
      }}
    >
      <DragHandleOutlinedIcon color="action" />
    </div>
  );
};

export default DragHandleCell;
