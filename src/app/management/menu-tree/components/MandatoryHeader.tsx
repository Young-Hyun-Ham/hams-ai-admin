import React from 'react';

export default function MandatoryHeader(props: any) {
  return (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <span
        style={{ color: '#d32f2f', marginRight: '4px', fontWeight: 'bold' }}
      >
        *
      </span>
      <span style={{ fontWeight: 600, color: '#333' }}>
        {props.displayName}
      </span>
    </div>
  );
}
