// src/pages/GrafanaPage.tsx
import React from 'react';

const GrafanaPage: React.FC = () => {
  const grafanaUrl =
    'http://202.20.84.65/grafana/d/rYdddlPWk/node-exporter-full?orgId=1&from=now-24h&to=now&timezone=browser&var-datasource=PBFA97CFB590B2093&var-job=node-exporter&var-nodename=12b5b0b55bba&var-node=node-exporter:9100&var-diskdevices=%5Ba-z%5D%2B%7Cnvme%5B0-9%5D%2Bn%5B0-9%5D%2B%7Cmmcblk%5B0-9%5D%2B&refresh=1m&kiosk';

  return (
    <>
      <div style={{ width: '100%', height: 'calc(100vh - 120px)' }}>
        <iframe
          src={grafanaUrl}
          style={{ width: '100%', height: '100%', border: 'none' }}
          title="Grafana Dashboard"
        ></iframe>
      </div>
    </>
  );
};

export default GrafanaPage;
