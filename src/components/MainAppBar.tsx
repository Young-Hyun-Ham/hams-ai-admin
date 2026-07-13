'use client';

import { memo, useEffect, useState } from 'react';
import {
  AppBar,
  Box,
  Divider as MuiDivider,
  IconButton,
  TextField,
  InputAdornment,
  Typography,
  FormControl,
  Select,
  MenuItem,
} from '@mui/material';
import { Menu, Search, KeyboardArrowDown } from '@mui/icons-material';
import { SxProps, Theme } from '@mui/material';
import Link from 'next/link';

import type { SelectChangeEvent } from '@mui/material';

import NXLogo from '@/assets/logo-nx.svg';
import SolutionIcon from '@/assets/icon-solution.svg';
import FlowIcon from '@/assets/icon-flow.svg';
import { loadLanguageData } from '@/lib/i18n/i18nClient';
import UserIcon from '@/assets/icon-user-profile.svg';
import BusinessIcon from '@/assets/icon-business.svg';
import { COLORS } from '@/lib/theme';
import { useLanguageStore } from '@/lib/store/languageStore';
import { languageService } from '@/lib/api/services/languageService';

type MainAppBarProps = {
  onMenuClick?: () => void;
};

export const MainAppBar = memo(function MainAppBar({
  onMenuClick,
}: MainAppBarProps) {
  return (
    <AppBar sx={{ backgroundColor: COLORS.indigo[900] }} position="static">
      <Box
        display="flex"
        alignItems="center"
        justifyContent="space-between"
        height={48}
        px={1}
      >
        <IconButton
          onClick={onMenuClick}
          aria-label="Open side navigation"
          title="Menu"
        >
          <Menu sx={{ color: 'white' }} />
        </IconButton>
        <Link href="/home" style={{ display: 'flex', alignItems: 'center' }}>
          <NXLogo />
        </Link>
        <Box
          flexGrow={1}
          component="form"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          <TextField
            placeholder="Search"
            aria-label="Search"
            variant="outlined"
            size="small"
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search sx={{ fontSize: 16, color: COLORS.indigo[200] }} />
                  </InputAdornment>
                ),
              },
            }}
            sx={{
              mx: 1.5,
              minWidth: 336,
              '& .MuiOutlinedInput-root': {
                backgroundColor: COLORS.indigo[800],
                borderRadius: '28px',
                color: 'white',
              },
              '& .MuiOutlinedInput-input': {
                padding: '8px 12px',
                fontSize: 14,
              },
            }}
          />
        </Box>
        <ButtonSet />
      </Box>
    </AppBar>
  );
});

const ButtonSet = memo(function ButtonSet() {
  const {
    currentLanguage,
    languages,
    setLanguage: setGlobalLanguage,
    setLanguages,
  } = useLanguageStore();

  const Divider = ({ sx }: { sx?: SxProps<Theme> }) => (
    <MuiDivider
      orientation="vertical"
      sx={{
        ...{
          mx: 1.5,
          height: 28,
          backgroundColor: COLORS.indigo[800],
        },
        ...sx,
      }}
    />
  );

  const handleLanguageChange = async (event: SelectChangeEvent) => {
    const selectedLang = event.target.value as string;

    // 👇 useLanguageLoader 훅 사용
    await loadLanguageData(selectedLang);

    // 글로벌 언어 상태 업데이트 (HTML lang 속성 변경)
    setGlobalLanguage(selectedLang);
  };

  useEffect(() => {
    const fetchLanguages = async () => {
      if (languages.length > 0) return; // Only fetch if empty
      try {
        const langList = await languageService.getLanguage('Y');
        if (langList) {
          setLanguages(langList);
        }
      } catch (error) {
        console.error('Failed to load languages', error);
      }
    };
    fetchLanguages();
  }, [languages.length, setLanguages]);

  return (
    <>
      <FormControl>
        <Select
          value={currentLanguage}
          onChange={handleLanguageChange}
          displayEmpty
          inputProps={{ 'aria-label': 'Select Language' }}
          renderValue={(selected: unknown) => {
            const lang = languages.find((l) => l.lang === (selected as string));
            return lang ? lang.lang_nm : (selected as string).toUpperCase();
          }}
          style={{
            minWidth: 120,
            backgroundColor: COLORS.indigo[900],
            color: COLORS.common.white,
            height: 48,
          }}
          sx={{
            '& .MuiOutlinedInput-input': {
              paddingRight: '36px !important',
              textAlign: 'right',
            },
            '& .MuiOutlinedInput-notchedOutline, .MuiOutlinedInput-notchedOutline:hover':
              {
                borderColor: `${COLORS.indigo[900]} !important`,
              },
            '& .MuiSvgIcon-root': {
              color: 'var(--mui-palette-primary-contrastText)',
              fontSize: '20px',
            },
          }}
          IconComponent={KeyboardArrowDown}
        >
          {languages.map((language) => (
            <MenuItem key={language.lang} value={language.lang}>
              {language.lang_nm}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
      <Divider />
      <IconButton aria-label="Open Langflow" title="Langflow">
        <SolutionIcon
          onClick={() => window.open(process.env.LANGFLOW_URL, '_blank')}
          width={24}
          height={24}
        />
      </IconButton>
      <IconButton aria-label="Open Flowise" title="Flowise">
        <FlowIcon
          onClick={() => window.open(process.env.FLOWISE_URL, '_blank')}
          width={24}
          height={24}
        />
      </IconButton>
      {/* <IconButton aria-label="Open notifications" title="Notifications">
        <NotificationIcon width={24} height={24} />
      </IconButton> */}
      <Divider />
      <Box width={16} height={16} display="flex" alignItems="center">
        <BusinessIcon />
      </Box>
      <Typography ml={0.5} fontSize={12} fontWeight={500} lineHeight={1}>
        ABCDE
      </Typography>
      <Divider
        sx={{ mx: 1, height: 12, backgroundColor: COLORS.indigo[200] }}
      />
      <Typography fontSize={12} fontWeight={500}>
        SELHO
      </Typography>
      <IconButton sx={{ ml: 1 }} aria-label="Open profile" title="Profile">
        <UserIcon width={24} height={24} />
      </IconButton>
    </>
  );
});
