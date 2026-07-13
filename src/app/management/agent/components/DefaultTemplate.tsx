'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  CircularProgress,
  Divider,
} from '@mui/material';
import { useTranslation } from 'react-i18next';

import TemplateChip from './TemplateChip';

import type { TemplateChipType, TemplateTypeCode } from '@/lib/types/agent';
import type { FormatRes } from '@/lib/types/format';

import { formatService } from '@/lib/api/services/formatService';
import { commonCodeService } from '@/lib/api/services/commonCodeService';

interface Props {
  open: boolean;
  selectedTemplate?: {
    type: TemplateTypeCode;
    typeName?: string;
    name: string;
  };
  onApply: (template: FormatRes) => void;
  onClose: () => void;
}

export default function DefaultTemplate({
  open,
  selectedTemplate,
  onClose,
  onApply,
}: Props) {
  const { t } = useTranslation();

  const [category, setCategory] = useState<'ALL' | string>('ALL');
  const [selected, setSelected] = useState<FormatRes | null>(null);
  const [templates, setTemplates] = useState<FormatRes[]>([]);
  const [loading, setLoading] = useState(false);

  const [detailCodes, setDetailCodes] = useState<Record<string, string>>({});

  const categories = useMemo(() => {
    return [
      { key: 'ALL', label: 'ALL' },
      ...Object.entries(detailCodes).map(([key, label]) => ({
        key,
        label,
      })),
    ];
  }, [detailCodes]);

  useEffect(() => {
    if (!open) return;

    const initData = async () => {
      try {
        setLoading(true);

        const detailCodes =
          await commonCodeService.getDetailCodeList('ICD00026');

        const subDetailCodes = await commonCodeService.getSubDetailCodeList(
          'ICD00026',
          '',
        );

        const detailCodeMap: Record<string, string> = {};
        detailCodes.forEach((item) => {
          detailCodeMap[item.intg_cd_val_cntn] = item.intg_cd_val_des ?? '';
        });

        const subDetailCodeMap: Record<string, string> = {};
        subDetailCodes.forEach((item) => {
          subDetailCodeMap[item.intg_cd_val_sub_cntn] =
            item.intg_cd_val_sub_des ?? '';
        });

        setDetailCodes(detailCodeMap);

        const res = await formatService.getFormatList(
          null,
          null,
          null,
          'Y',
          null,
          null,
        );

        const mappedTemplates = (res.items ?? []).map((item) => ({
          ...item,
          temp_tp_nm: detailCodeMap[item.temp_tp_cd] ?? item.temp_tp_cd,
          temp_tp_sub_nm:
            subDetailCodeMap[item.temp_tp_dtl_cd] ?? item.temp_tp_dtl_cd,
        }));
        setTemplates(mappedTemplates as any);
      } catch (error) {
        console.error('Failed to load template data', error);
      } finally {
        setLoading(false);
      }
    };

    initData();
  }, [open]);

  useEffect(() => {
    if (!open || templates.length === 0) return;
    if (selectedTemplate) {
      const found = templates.find(
        (t: any) =>
          t.temp_tp_cd === selectedTemplate.type &&
          t.temp_nm === selectedTemplate.name,
      );
      setSelected(found ?? null);
      setCategory(selectedTemplate.type);
    } else {
      setSelected(null);
      setCategory('ALL');
    }
  }, [open, selectedTemplate, templates]);

  const filteredTemplates = useMemo(() => {
    if (category === 'ALL') return templates;
    return templates.filter((t: any) => t.temp_tp_cd === category);
  }, [category, templates]);

  return (
    <Dialog
      open={open}
      maxWidth="xl"
      PaperProps={{
        sx: {
          borderRadius: 3,
          width: '1044px',
          height: '640px',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      <DialogTitle sx={{ height: '48px', fontSize: '16px' }}>
        {t('Default Template Setting')}
      </DialogTitle>

      <DialogContent sx={{ p: 0 }}>
        {loading ? (
          <Box display="flex" justifyContent="center" py={10}>
            <CircularProgress />
          </Box>
        ) : (
          <>
            <Divider />
            <ToggleButtonGroup
              value={category}
              exclusive
              onChange={(_, value) => value && setCategory(value)}
              sx={{
                width: '100%',
                borderRadius: 1,
                overflow: 'hidden',
                py: 1.75,
                px: 2,
              }}
            >
              {categories.map((c) => (
                <ToggleButton
                  key={c.key}
                  value={c.key}
                  sx={{
                    flex: 1,
                    fontSize: 12,
                    borderRadius: 1.5,
                    height: 34,
                  }}
                >
                  {t(c.label)}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
            <Divider />

            <Box
              display="grid"
              gridTemplateColumns="repeat(auto-fill, minmax(196px, 1fr))"
              gap={1}
              sx={{
                p: 2,
              }}
            >
              {filteredTemplates.map((item: any) => {
                const isSelected = selected?.temp_id === item.temp_id;

                return (
                  <Box
                    key={item.temp_id}
                    onClick={() => setSelected(item)}
                    sx={{
                      border: '1px solid',
                      borderColor: isSelected ? 'primary.main' : '#D0D7EE',
                      borderRadius: 2,
                      p: 1,
                      cursor: 'pointer',
                      backgroundColor: isSelected ? '#EEF2FF' : '#fff',
                      '&:hover': {
                        borderColor: 'primary.main',
                        backgroundColor: '#F8FAFF',
                      },
                      width: '196px',
                      height: '54px',
                    }}
                  >
                    <Box display="flex" gap="4px">
                      <Box
                        width={42}
                        height={38}
                        borderRadius={1}
                        bgcolor="#EEF1F6"
                        flexShrink={0}
                      />
                      <Box>
                        <Box display="flex" gap={0.5} mb={0.5} flexWrap="wrap">
                          <TemplateChip
                            type={item.temp_tp_cd as TemplateChipType}
                            label={item.temp_tp_nm}
                            size="small"
                          />

                          {item.temp_tp_dtl_cd && (
                            <TemplateChip
                              type={item.temp_tp_dtl_cd as TemplateChipType}
                              hasIcon={false}
                              label={item.temp_tp_sub_nm}
                              size="small"
                            />
                          )}
                        </Box>
                        <Typography fontSize={12} fontWeight={500}>
                          {item.temp_nm}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                );
              })}
            </Box>
          </>
        )}
      </DialogContent>
      <DialogActions
        sx={{
          px: 3,
          height: '48px',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          borderTop: '1px solid #e0e0e0',
        }}
      >
        <Button
          onClick={onClose}
          variant="outlined"
          sx={{
            width: '76px',
            minWidth: '76px',
            height: '30px',
            fontSize: '13px',
            p: 0,
            color: '#666',
            borderColor: '#ccc',
          }}
        >
          {t('CANCEL')}
        </Button>

        <Button
          variant="contained"
          onClick={() => selected && onApply(selected)}
          sx={{
            width: '76px',
            minWidth: '76px',
            height: '30px',
            fontSize: '13px',
            p: 0,
            boxShadow: 'none',
            textTransform: 'none',
          }}
        >
          {t('APPLY')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
