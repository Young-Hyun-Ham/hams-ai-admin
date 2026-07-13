'use client';

import React, { useState } from 'react';
import { Box, Tab, Tabs, Typography } from '@mui/material';

import SumaryTab from './components/SumaryTab';
import CommunityTab from './components/CommunityTab';
import CustomTab from './components/CustomTab';
import AdditionalFeaturesTab from './components/AdditionalFeaturesTab';
import GroupSubtotalTab from './components/GroupSubtotalTab';
import PivotTab from './components/PivotTab';

import SectionArea from '@/components/common/SectionArea';
import FooterArea from '@/components/common/FooterArea';
interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`ag-grid-tabpanel-${index}`}
      aria-labelledby={`ag-grid-tab-${index}`}
      {...other}
      style={{ height: '100%' }}
    >
      {value === index && (
        <Box
          sx={{
            p: 1,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {children}
        </Box>
      )}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `ag-grid-tab-${index}`,
    'aria-controls': `ag-grid-tabpanel-${index}`,
  };
}

export default function AgGridExamplesPage() {
  const [value, setValue] = useState(0);

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  return (
    <Box>
      <SectionArea
        sx={{
          width: '100%',
          height: '100vh',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: '#f8fafc',
        }}
      >
        <Box
          sx={{
            borderBottom: 1,
            borderColor: 'divider',
          }}
        >
          <Typography variant="h5" sx={{ mb: 0, fontWeight: 'bold' }}>
            AG Grid Implementations
          </Typography>
          <Tabs
            value={value}
            onChange={handleChange}
            aria-label="AG Grid features tabs"
          >
            <Tab label="1. Summary" {...a11yProps(0)} />
            <Tab label="2. Custom Implementation" {...a11yProps(1)} />
            <Tab label="3. Native Support" {...a11yProps(2)} />
            <Tab label="4. Additional Features" {...a11yProps(3)} />
            <Tab label="5. Group Subtotals (Community)" {...a11yProps(4)} />
            <Tab label="5. Pivot (Community)" {...a11yProps(5)} />
          </Tabs>
        </Box>

        <Box sx={{ flex: 1, overflow: 'hidden' }}>
          <CustomTabPanel value={value} index={0}>
            <SumaryTab />
          </CustomTabPanel>

          <CustomTabPanel value={value} index={1}>
            <CustomTab />
          </CustomTabPanel>

          <CustomTabPanel value={value} index={2}>
            <CommunityTab />
          </CustomTabPanel>

          <CustomTabPanel value={value} index={3}>
            <AdditionalFeaturesTab />
          </CustomTabPanel>

          <CustomTabPanel value={value} index={4}>
            <GroupSubtotalTab />
          </CustomTabPanel>

          <CustomTabPanel value={value} index={5}>
            <PivotTab />
          </CustomTabPanel>
        </Box>
      </SectionArea>
      <FooterArea></FooterArea>
    </Box>
  );
}
