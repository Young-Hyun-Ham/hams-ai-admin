'use client';

import React from 'react';
import { Box, Grid, Typography, IconButton, Stack } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { useTranslation } from 'react-i18next';
import {
  UseFormRegister,
  UseFormSetValue,
  FieldErrors,
  Control,
  FieldPath,
  useWatch,
} from 'react-hook-form';

import MonacoEditor from '../../format/components/MonacoEditor';
import MessageRoleItem from './MessageRoleItem';
import ExpandableTextDialog from './ExpandableTextDialog';
import ExpandableEditorDialog from './ExpandableEditorDialog';

import InputWithLabel from '@/components/common/Input';
import SelectWithLabel from '@/components/common/Select';
import MultiSelectWithLabel from '@/components/common/MultiSelectWithLabel';
import SectionArea from '@/components/common/SectionArea';
import { PromptManageData, MessageRole } from '@/lib/types/promptTemplate';
import { Option } from '@/lib/types/commonCode';

/* ── Isolated watcher components (only these re-render on field change) ── */

const WatchedExpandableTextDialog: React.FC<{
  control: Control<PromptManageData>;
  name: FieldPath<PromptManageData>;
  title: string;
  placeholder: string;
  setValue: UseFormSetValue<PromptManageData>;
}> = React.memo(({ control, name, title, placeholder, setValue }) => {
  const value = (useWatch({ control, name }) as string) || '';
  return (
    <ExpandableTextDialog
      title={title}
      value={value}
      onChange={(val: string) => setValue(name, val as any)}
      placeholder={placeholder}
    />
  );
});

WatchedExpandableTextDialog.displayName = 'WatchedExpandableTextDialog';

const WatchedJsonSchemaEditor: React.FC<{
  control: Control<PromptManageData>;
  setValue: UseFormSetValue<PromptManageData>;
}> = React.memo(({ control, setValue }) => {
  const { t } = useTranslation();
  const value =
    (useWatch({
      control,
      name: 'promptOput.promptOputJsonFmtCntn' as FieldPath<PromptManageData>,
    }) as string) || '';
  return (
    <MonacoEditor
      label={t('JSON SCHEMA')}
      language="json"
      value={value}
      onChange={(val) =>
        setValue(
          'promptOput.promptOputJsonFmtCntn' as FieldPath<PromptManageData>,
          val as any,
        )
      }
      extraAction={
        <ExpandableEditorDialog
          title={t('JSON SCHEMA')}
          language="json"
          value={value}
          onChange={(val) =>
            setValue(
              'promptOput.promptOputJsonFmtCntn' as FieldPath<PromptManageData>,
              val as any,
            )
          }
        />
      }
    />
  );
});

WatchedJsonSchemaEditor.displayName = 'WatchedJsonSchemaEditor';

/* ── Main Form ── */

interface PromptFormProps {
  register: UseFormRegister<PromptManageData>;
  control: Control<PromptManageData>;
  setValue: UseFormSetValue<PromptManageData>;
  errors?: FieldErrors<PromptManageData>;
  isApiTemplate: boolean;
  messageRoles: MessageRole[];
  onAddRole: () => void;
  onDeleteRole: (index: number) => void;
  onRoleChange: (index: number, newRole: string) => void;
  onContentChange: (index: number, newContent: string) => void;
  typeOptions: Option[];
  roleOptions?: Option[];
  promptOputDataTpCd?: string;
  isEdit?: boolean;
}

const PromptForm: React.FC<PromptFormProps> = React.memo(
  ({
    register,
    control,
    setValue,
    errors,
    isApiTemplate,
    messageRoles,
    onAddRole,
    onDeleteRole,
    onRoleChange,
    onContentChange,
    typeOptions,
    roleOptions,
    promptOputDataTpCd,
    isEdit,
  }) => {
    const { t } = useTranslation();

    return (
      <SectionArea
        sx={{
          flex: 1,
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Grid
          container
          spacing={2}
          sx={{
            flex: 1,
            minHeight: 0,
          }}
        >
          <Grid
            size={{ xs: 12, md: 5.4 }}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              minHeight: 0,
              height: '100%',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1,
                flex: 1,
                minHeight: 0,
              }}
            >
              {/* --- NAME --- */}
              <Box gap={1}>
                <Typography variant="caption" fontWeight="bold" gutterBottom>
                  {t('NAME ')}
                  <span style={{ marginLeft: '2px', color: '#D32F2F' }}>
                    (*)
                  </span>
                </Typography>
                <InputWithLabel
                  noLabel
                  placeholder={t('Please Input Prompt Name')}
                  fullWidth
                  size="medium"
                  disabled={isEdit}
                  error={!!errors?.promptTempNm}
                  helperText={errors?.promptTempNm?.message}
                  {...register('promptTempNm', {
                    required: t('Name is required'),
                  })}
                />
              </Box>

              {/* --- MESSAGE ROLE --- */}
              <Box
                sx={{
                  flex: 1,
                  width: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  minHeight: 0,
                  gap: 1.5,
                }}
              >
                <SectionArea
                  sx={{
                    flex: 1,
                    minHeight: 180,
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Typography variant="caption" fontWeight="bold">
                      {t('MESSAGE ROLE')}
                    </Typography>
                    <IconButton
                      size="small"
                      onClick={onAddRole}
                      sx={{ border: '1px solid #ddd', width: 24, height: 24 }}
                    >
                      <AddIcon fontSize="small" />
                    </IconButton>
                  </Box>

                  <Stack
                    spacing={1}
                    sx={{
                      flex: 1,
                      overflowY: 'auto',
                      minHeight: 0,
                    }}
                  >
                    {messageRoles.map((item, index) => (
                      <MessageRoleItem
                        key={item.promptMsgId || `new-${index}`}
                        role={item.promptMsgRoleCd}
                        content={item.promptMsgCntn}
                        roleOptions={roleOptions}
                        onRoleChange={(newRole: string) =>
                          onRoleChange(index, newRole)
                        }
                        onContentChange={(newContent: string) =>
                          onContentChange(index, newContent)
                        }
                        onDelete={() => onDeleteRole(index)}
                      />
                    ))}
                  </Stack>
                </SectionArea>

                {/* --- TEMPLATE DESCRIPTION --- */}
                <Box
                  sx={{
                    height: 192,
                    pb: 1.5,
                    flexShrink: 0,
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Typography variant="caption" fontWeight={500} m="2px">
                      {isApiTemplate
                        ? t('TEXT ANALYZER')
                        : t('TEMPLATE DESCRIPTION')}
                    </Typography>
                    <WatchedExpandableTextDialog
                      control={control}
                      name="promptTempDes"
                      title={
                        isApiTemplate
                          ? t('TEXT ANALYZER')
                          : t('TEMPLATE DESCRIPTION')
                      }
                      setValue={setValue}
                      placeholder={t('Please Input Prompt Template Content')}
                    />
                  </Box>
                  <InputWithLabel
                    noLabel
                    multiline
                    minRows={4}
                    placeholder={t('Please Input Prompt Template Content')}
                    fullWidth
                    fullHeight
                    sx={{ flex: 1, minHeight: 0 }}
                    {...register('promptTempDes')}
                  />
                </Box>
              </Box>
            </Box>
          </Grid>

          <Grid
            size={{ xs: 12, md: 6.6 }}
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              minHeight: 0,
            }}
          >
            {!isApiTemplate ? (
              <Box
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  minHeight: 0,
                }}
              >
                <Typography variant="caption" gutterBottom fontWeight="bold">
                  {t('JSON VALIDATION DESCRIPTION')}
                </Typography>
                <SectionArea
                  sx={{
                    flex: 1,
                    minHeight: 0,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1.5,
                  }}
                >
                  <InputWithLabel
                    label={t('KEY')}
                    placeholder=""
                    fullWidth
                    size="medium"
                    {...register('promptOput.promptOputKey')}
                  />

                  <SelectWithLabel
                    label={t('TYPE')}
                    size="medium"
                    fullWidth
                    options={typeOptions}
                    {...register('promptOput.promptOputDataTpCd')}
                    value={promptOputDataTpCd || ''}
                    onChange={(e) => {
                      setValue(
                        'promptOput.promptOputDataTpCd',
                        e.target.value as string,
                      );
                    }}
                    sx={{ minWidth: 160 }}
                  />

                  <Box
                    sx={{
                      flex: 1,
                      minHeight: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      width: '100%',
                      gap: 1.5,
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        flex: 1,
                        minHeight: 0,
                        width: '100%',
                      }}
                    >
                      <WatchedJsonSchemaEditor
                        control={control}
                        setValue={setValue}
                      />
                    </Box>

                    <Box
                      sx={{
                        height: 192,
                        width: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                      >
                        <Typography variant="caption" fontWeight={500} m="2px">
                          {t('DESCRIPTION')}
                        </Typography>
                        <WatchedExpandableTextDialog
                          control={control}
                          name={
                            'promptOput.promptOputDes' as FieldPath<PromptManageData>
                          }
                          title={t('DESCRIPTION')}
                          setValue={setValue}
                          placeholder={t(
                            'Please Input Additional Description Prompt Content',
                          )}
                        />
                      </Box>
                      <InputWithLabel
                        noLabel
                        multiline
                        minRows={5}
                        placeholder={t(
                          'Please Input Additional Description Prompt Content',
                        )}
                        fullWidth
                        size="medium"
                        fullHeight
                        sx={{ flex: 1, minHeight: 0 }}
                        {...register('promptOput.promptOputDes')}
                      />
                    </Box>
                  </Box>
                </SectionArea>
              </Box>
            ) : (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.5,
                  height: '100%',
                  minHeight: 0,
                }}
              >
                {/* --- FILTERING DESCRIPTION --- */}
                <Box
                  sx={{
                    flex: 1,
                    minHeight: 0,
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Typography
                      variant="caption"
                      fontWeight="bold"
                      gutterBottom
                    >
                      {t('FILTERING DESCRIPTION')}
                    </Typography>
                    <WatchedExpandableTextDialog
                      control={control}
                      name="promptFltDes"
                      title={t('FILTERING DESCRIPTION')}
                      setValue={setValue}
                      placeholder={t(
                        'Please Input Data Filtering Prompt Content',
                      )}
                    />
                  </Box>
                  <InputWithLabel
                    noLabel
                    multiline
                    minRows={5}
                    placeholder={t(
                      'Please Input Data Filtering Prompt Content',
                    )}
                    fullWidth
                    fullHeight
                    {...register('promptFltDes')}
                  />
                </Box>

                {/* --- MAPPING DESCRIPTION --- */}
                <Box
                  sx={{
                    flex: 1,
                    minHeight: 0,
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Typography
                      variant="caption"
                      fontWeight="bold"
                      gutterBottom
                    >
                      {t('MAPPING DESCRIPTION')}
                    </Typography>
                    <WatchedExpandableTextDialog
                      control={control}
                      name="promptMapDes"
                      title={t('MAPPING DESCRIPTION')}
                      setValue={setValue}
                      placeholder={t(
                        'Please Input Code Mapping Rule Prompt Content',
                      )}
                    />
                  </Box>
                  <InputWithLabel
                    noLabel
                    multiline
                    minRows={5}
                    placeholder={t(
                      'Please Input Code Mapping Rule Prompt Content',
                    )}
                    fullWidth
                    fullHeight
                    {...register('promptMapDes')}
                  />
                </Box>

                {/* --- DESCRIPTION --- */}
                <Box
                  sx={{
                    flex: 1,
                    minHeight: 0,
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Typography
                      variant="caption"
                      fontWeight="bold"
                      gutterBottom
                    >
                      {t('ADDITIONAL DESCRIPTION')}
                    </Typography>
                    <WatchedExpandableTextDialog
                      control={control}
                      name="promptAddDes"
                      title={t('ADDITIONAL DESCRIPTION')}
                      setValue={setValue}
                      placeholder={t(
                        'Please Input Additional Description Prompt Content',
                      )}
                    />
                  </Box>
                  <InputWithLabel
                    noLabel
                    multiline
                    minRows={5}
                    placeholder={t(
                      'Please Input Additional Description Prompt Content',
                    )}
                    fullWidth
                    fullHeight
                    {...register('promptAddDes')}
                  />
                </Box>
              </Box>
            )}
          </Grid>
        </Grid>
      </SectionArea>
    );
  },
);

PromptForm.displayName = 'PromptForm';

export default PromptForm;
