'use client';

import React, { useState, useRef } from 'react';
import { Box, Tabs, Tab, Button } from '@mui/material';
import { Save as SaveIcon } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

import ExcelUploadModal from './components/ExcelUploadModal';
import DictionaryTab, { DictionanyTabRef } from './components/DictionaryTab';
import NewTagCandidates from './components/NewTagCandidates';
import TagHistory from './components/TagHistory';

import FooterArea from '@/components/common/FooterArea';
import SectionArea from '@/components/common/SectionArea';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function CustomTabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <Box
      component={'div'}
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
      style={{ height: '100%' }}
    >
      {value === index && <Box sx={{ py: 0, height: '100%' }}>{children}</Box>}
    </Box>
  );
}

export default function TagManagementPage() {
  const [tabValue, setTabValue] = useState(0);
  const { t } = useTranslation();
  const [isExcelModalOpen, setIsExcelModalOpen] = useState(false);
  const dictionaryTabRef = useRef<DictionanyTabRef>(null);

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleExcelUpload = (file: File) => {
    setIsExcelModalOpen(false);
  };

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0 }}
    >
      <SectionArea>
        <Tabs
          value={tabValue}
          onChange={handleTabChange}
          sx={{
            minHeight: 32,
            '& .MuiTabs-indicator': {
              backgroundColor: '#5c67f2',
              height: '3px',
              borderRadius: '3px 3px 0 0',
            },
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: '700',
              fontSize: '15px',
              color: '#94a3b8',
              minWidth: '160px',
              py: 1.5,
              '&.Mui-selected': { color: '#5c67f2' },
              '&:hover': { color: '#6366f1' },
            },
          }}
        >
          <Tab label={t('Dictionary')} />
          <Tab label={t('Candidates')} />
          <Tab label={t('History')} />
        </Tabs>

        <CustomTabPanel value={tabValue} index={0}>
          <DictionaryTab
            ref={dictionaryTabRef}
            onOpenUploadModal={() => setIsExcelModalOpen(true)}
          />
        </CustomTabPanel>

        <CustomTabPanel value={tabValue} index={1}>
          <NewTagCandidates />
        </CustomTabPanel>

        <CustomTabPanel value={tabValue} index={2}>
          <TagHistory />
        </CustomTabPanel>

        <ExcelUploadModal
          open={isExcelModalOpen}
          onClose={() => setIsExcelModalOpen(false)}
          onUpload={handleExcelUpload}
        />
      </SectionArea>
      {/* Floating Save Button at bottom-right of viewport */}
      <FooterArea>
        {tabValue === 0 && (
          <Button
            variant="contained"
            disableElevation
            onClick={() => {
              if (tabValue === 0) {
                dictionaryTabRef.current?.saveData();
              }
            }}
            startIcon={<SaveIcon sx={{ fontSize: '18px' }} />}
          >
            {t('Save')}
          </Button>
        )}
      </FooterArea>
    </Box>
  );
}
