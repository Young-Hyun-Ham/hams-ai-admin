import React, {
  useState,
  forwardRef,
  useImperativeHandle,
  useRef,
  useMemo,
  useEffect,
} from 'react';
import { ICellEditorParams } from 'ag-grid-community';
import {
  Box,
  ToggleButtonGroup,
  ToggleButton,
  Typography,
  Divider,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { TemplateChipType, TemplateItem } from '@/lib/types/agent';
import TemplateChip from './TemplateChip';

interface FormatPickerProps extends ICellEditorParams {
  templateList?: TemplateItem[];
}

const FormatPickerEditor = forwardRef<unknown, FormatPickerProps>(
  (props, ref) => {
    const { t } = useTranslation();
    const [selected, setSelected] = useState<TemplateItem | null>(props.value);
    const valueRef = useRef<TemplateItem | null>(props.value);
    const [category, setCategory] = useState<string>('ALL');
    const popupRef = useRef<HTMLDivElement | null>(null);
    const [flipUp, setFlipUp] = useState(false);
    const [top, setTop] = useState<number | null>(null);
    const [left, setLeft] = useState<number | null>(null);

    const templates = props.templateList || [];

    const categories = useMemo(() => {
      const seen = new Set<string>();

      const uniqueCategories = templates.filter((t) => {
        if (seen.has(t.temp_tp_cd)) return false;
        seen.add(t.temp_tp_cd);
        return true;
      });

      return [
        { key: 'ALL', label: 'ALL' },
        ...uniqueCategories.map((t) => ({
          key: t.temp_tp_cd,
          label: t.temp_tp_nm,
        })),
      ];
    }, [templates]);

    const filteredTemplates = useMemo(() => {
      if (category === 'ALL') return templates;
      return templates.filter((item) => item.temp_tp_cd === category);
    }, [category, templates]);

    useImperativeHandle(ref, () => ({
      getValue: () => {
        return valueRef.current;
      },
      isPopup: () => true,
    }));

    useEffect(() => {
      const cellEl = props.eGridCell as HTMLElement | undefined;
      if (!cellEl) return;

      requestAnimationFrame(() => {
        const cellRect = cellEl.getBoundingClientRect();

        const spaceBelow = window.innerHeight - cellRect.bottom;
        const spaceAbove = cellRect.top;

        // chỉ để quyết định flip, KHÔNG resize
        const POPUP_THRESHOLD = 280;

        const shouldFlip =
          spaceBelow < POPUP_THRESHOLD && spaceAbove > spaceBelow;

        setFlipUp(shouldFlip);

        // set vị trí theo cell
        setTop(shouldFlip ? cellRect.top : cellRect.bottom);
        setLeft(cellRect.left);
      });
    }, []);

    const handleSelect = (item: TemplateItem) => {
      try {
        if (props.node && props.node.setDataValue) {
          props.node.setDataValue(props.column, item.temp_id);
        }
        if (props.node && props.node.data) {
          props.node.data.temp_tp_cd = item.temp_tp_cd;
          props.node.data.temp_tp_nm = item.temp_tp_nm;
          props.node.data.temp_nm = item.temp_nm;
          props.node.data._isEdit = true;
        }
      } catch (e) {
        console.error('setDataValue failed', e);
      }
      setSelected(item);
      valueRef.current = item;

      setTimeout(() => {
        if (props.api) {
          props.api.stopEditing(true);
        }
      }, 0);
    };

    return (
      <Box
        ref={popupRef}
        className={`my-custom-editor-popup ${flipUp ? 'flip-up' : ''}`}
        sx={{
          position: 'fixed',
          top,
          left,
          width: '638px',
          maxHeight: '400px',
          bgcolor: '#fff',
          boxShadow: 3,
          borderRadius: 2,
          zIndex: 99999,
        }}
      >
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
              {t(c.label || '')}
            </ToggleButton>
          ))}
        </ToggleButtonGroup>

        <Divider />
        <Box
          display="grid"
          gridTemplateColumns="repeat(auto-fill, minmax(196px, 1fr))"
          gap={1}
          sx={{
            pl: 1.5,
            pr: 0.5,
            py: 1.5,
            maxHeight: '272px',
            overflowY: 'auto',
          }}
        >
          {filteredTemplates.map((item: any) => {
            const isSelected = selected?.temp_id === item.temp_id;

            return (
              <Box
                key={item.temp_id}
                onClick={() => handleSelect(item)}
                sx={{
                  border: '1px solid',
                  borderColor: isSelected ? 'primary.main' : '#D0D7EE',
                  borderRadius: 2,
                  p: 1,
                  cursor: 'pointer',
                  backgroundColor: isSelected ? '#EEF2FF' : '#fff',
                  transition: 'all 0.2s',
                  '&:hover': {
                    borderColor: 'primary.main',
                    backgroundColor: '#F8FAFF',
                    transform: 'translateY(-2px)',
                    boxShadow: 1,
                  },
                  width: '196px',
                  height: '54px',
                }}
              >
                <Box display="flex" gap="4px" overflow={'hidden'}>
                  {/* Icon Placeholder */}
                  <Box
                    width={42}
                    height={38}
                    borderRadius={1}
                    bgcolor="#EEF1F6"
                    flexShrink={0}
                  ></Box>

                  <Box sx={{ minWidth: 0 }}>
                    {' '}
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
                    <Typography fontSize={10} fontWeight={500}>
                      {item.temp_nm}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>

        {filteredTemplates.length === 0 && (
          <Typography sx={{ textAlign: 'center', color: '#999', mt: 4, mb: 4 }}>
            No templates found
          </Typography>
        )}
      </Box>
    );
  },
);

FormatPickerEditor.displayName = 'FormatPickerEditor';
export default FormatPickerEditor;
