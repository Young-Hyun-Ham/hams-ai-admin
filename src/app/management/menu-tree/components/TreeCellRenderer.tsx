// components/NameCellRenderer.tsx
'use client';
import React from 'react';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';

import type { ICellRendererParams } from 'ag-grid-community';
import type { TreeMenu } from '../types/types';

export interface TreeCellRendererParams extends ICellRendererParams {
  data: TreeMenu;
  toggleNode?: (id: string) => void;
  checkHasChildren?: (id: string) => boolean;
}

const TreeCellRenderer: React.FC<TreeCellRendererParams> = (props) => {
  const { data, toggleNode, checkHasChildren } = props;
  if (!data) return null;

  const hasChildren = checkHasChildren ? checkHasChildren(data.id) : false;
  const type = data.type;

  const onToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleNode?.(data.id);
  };

  let IconToRender = null;
  if (hasChildren) {
    IconToRender = data.isExpanded ? (
      <ArrowDropUpIcon />
    ) : (
      <ArrowDropDownIcon />
    );
  }
  // Generate spacers for indentation
  const spacers = [];
  const level = data.level ?? 0;

  for (let i = 0; i < level; i++) {
    spacers.push(
      <div
        key={i}
        style={{
          width: 30,
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          flexShrink: 0,
        }}
      >
        {/* Vertical Line */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 0,
            bottom: 0,
            width: 1,
            borderLeft: '1px solid #ccc',
            transform: 'translateX(-50%)',
          }}
        />

        {/* Horizontal connector for the last indent */}
        {i === level - 1 && (
          <div
            style={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: '50%',
              height: 1,
              borderTop: '1px solid #ccc',
            }}
          />
        )}
      </div>,
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        height: '100%',
        // paddingLeft removed, using spacers
      }}
    >
      {spacers}

      <span
        onClick={hasChildren ? onToggle : undefined}
        style={{
          marginRight: 8,
          color: '#999',
          cursor: hasChildren ? 'pointer' : 'default',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 30,
          height: 20,
          userSelect: 'none',
          flexShrink: 0,
        }}
        aria-hidden="true"
      >
        {IconToRender ? IconToRender : null}
      </span>

      <span
        style={{
          fontWeight: type === 'G' ? 500 : 400,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {data.name}
      </span>
    </div>
  );
};

export default TreeCellRenderer;
