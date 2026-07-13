'use client';

import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { Box, Button } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';

import { MenuItem } from './components/Sidebar';
import DoubleSidebar from './components/DoubleSidebar';
import PromptForm from './components/PromptForm';

import FooterArea from '@/components/common/FooterArea';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import useAlert from '@/lib/hooks/useAlert';
import { promptTemplateService } from '@/lib/api/services/promptTemplateService';
import { commonCodeService } from '@/lib/api/services/commonCodeService';
import { Option } from '@/lib/types/commonCode';
import {
  PromptTemplate,
  PromptManageData,
  MessageRole,
  DEFAULT_FORM_VALUES,
  DEFAULT_MESSAGE_ROLES,
} from '@/lib/types/promptTemplate';

export default function PromptPage() {
  const { t } = useTranslation();
  const { showSnackbar, showAlert, showConfirm } = useAlert();

  const {
    control,
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    getValues,
    formState: { errors },
  } = useForm<PromptManageData>({ defaultValues: DEFAULT_FORM_VALUES });

  const [menuData, setMenuData] = useState<MenuItem[]>([]);
  const [messageRoles, setMessageRoles] = useState<MessageRole[]>(
    DEFAULT_MESSAGE_ROLES.map((r) => ({ ...r })),
  );
  const [activeLevel1Id, setActiveLevel1Id] = useState<string>('');
  const [activeMenuId, setActiveMenuId] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [currentTemplateId, setCurrentTemplateId] = useState<string | null>(
    null,
  );
  const [currentTemplateDfVal, setCurrentTemplateDfVal] = useState<
    string | null
  >(null);
  const [isNameDisabled, setIsNameDisabled] = useState<boolean>(false);
  const [typeOptions, setTypeOptions] = useState<Option[]>([]);
  const [roleOptions, setRoleOptions] = useState<Option[]>([]);

  const dynamicDefaultMessageRoles = useMemo<MessageRole[]>(() => {
    if (roleOptions.length > 0) {
      return roleOptions.map((opt) => ({
        promptMsgId: null,
        promptMsgRoleCd: opt.value,
        promptMsgCntn: '',
      }));
    }
    return DEFAULT_MESSAGE_ROLES.map((r) => ({ ...r }));
  }, [roleOptions]);

  // Synchronize dynamic default roles initially once loaded
  useEffect(() => {
    setMessageRoles(dynamicDefaultMessageRoles.map((r) => ({ ...r })));
  }, [dynamicDefaultMessageRoles]);

  const isApiTemplate = useMemo(() => {
    const targetId = activeMenuId || activeLevel1Id;
    let found = false;
    const findNode = (nodes: MenuItem[]) => {
      for (const node of nodes) {
        if (node.id === targetId) {
          if (node.isAPITemplate) found = true;
          return;
        }
        if (node.children) findNode(node.children);
      }
    };
    findNode(menuData);
    return found;
  }, [activeMenuId, activeLevel1Id, menuData]);

  const fetchMenuData = useCallback(async () => {
    try {
      const data = await promptTemplateService.getMenuData();
      setMenuData(data);
      if (data.length > 0) {
        setActiveLevel1Id((prev) => prev || data[0].id);
      }
    } catch (error) {
      console.error('Failed to load menu data:', error);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    const loadCommonCodes = async () => {
      try {
        const [typeRes, roleRes] = await Promise.all([
          commonCodeService.getDataFromCommonCode('ICD00045'),
          commonCodeService.getDataFromCommonCode('ICD00044'),
        ]);
        if (cancelled) return;
        if (typeRes && typeRes.codes) {
          setTypeOptions([{ label: t('None'), value: '' }, ...typeRes.codes]);
        }
        if (roleRes && roleRes.codes) {
          setRoleOptions(roleRes.codes);
        }
      } catch (error) {
        console.error('Failed to load common codes:', error);
      }
    };

    const loadAll = async () => {
      setIsLoading(true);
      await Promise.all([fetchMenuData(), loadCommonCodes()]);
      if (!cancelled) setIsLoading(false);
    };

    loadAll();

    return () => {
      cancelled = true;
    };
  }, [fetchMenuData]);

  const populateForm = useCallback(
    (data: PromptTemplate) => {
      setCurrentTemplateId(data.prompt_temp_id);
      setCurrentTemplateDfVal(data.prompt_temp_df_val || null);
      // setIsNameDisabled(true);
      reset({
        promptGrpId: data.prompt_grp_id,
        promptTempId: data.prompt_temp_id,
        promptTempNm: data.prompt_temp_nm,
        promptTempVer: data.prompt_temp_ver || '',
        promptTempDes: data.prompt_temp_des,
        promptOput: {
          promptOputKey: data.prompt_oput?.prompt_oput_key || '',
          promptOputDataTpCd: data.prompt_oput?.prompt_oput_data_tp_cd || '',
          promptOputJsonFmtCntn:
            data.prompt_oput?.prompt_oput_json_fmt_cntn || '',
          promptOputDes: data.prompt_oput?.prompt_oput_des || '',
        },
        promptFltDes: data.prompt_fltr_des || '',
        promptMapDes: data.prompt_mapp_des || '',
        promptAddDes: data.prompt_add_des || '',
      });

      if (data.prompt_msg && data.prompt_msg.length > 0) {
        setMessageRoles(
          data.prompt_msg
            .sort((a, b) => a.prompt_msg_seq - b.prompt_msg_seq)
            .map((msg) => ({
              promptMsgId: msg.prompt_msg_id,
              promptMsgRoleCd: msg.prompt_msg_role_cd.toUpperCase(),
              promptMsgCntn: msg.prompt_msg_cntn,
            })),
        );
      } else {
        setMessageRoles(dynamicDefaultMessageRoles.map((r) => ({ ...r })));
      }
    },
    [reset, dynamicDefaultMessageRoles],
  );

  const buildPayload = (formData: PromptManageData) => ({
    prompt_temp_id: currentTemplateId || undefined,
    prompt_grp_id: activeMenuId,
    prompt_temp_nm: formData.promptTempNm,
    prompt_temp_des: formData.promptTempDes,
    prompt_fltr_des: formData.promptFltDes || '',
    prompt_mapp_des: formData.promptMapDes || '',
    prompt_add_des: formData.promptAddDes || '',
    prompt_msg: messageRoles
      .filter((msg) => msg.promptMsgCntn && msg.promptMsgCntn.trim() !== '')
      .map((msg, index) => ({
        prompt_msg_id: msg.promptMsgId,
        prompt_msg_role_cd: msg.promptMsgRoleCd,
        prompt_msg_cntn: msg.promptMsgCntn,
        prompt_msg_seq: index + 1,
      })),
    prompt_oput: (() => {
      const oput = {
        prompt_oput_key: formData.promptOput?.promptOputKey || '',
        prompt_oput_data_tp_cd: formData.promptOput?.promptOputDataTpCd || '',
        prompt_oput_json_fmt_cntn:
          formData.promptOput?.promptOputJsonFmtCntn || '',
        prompt_oput_des: formData.promptOput?.promptOputDes || '',
      };
      const hasValue = Object.values(oput).some((v) => v !== '');
      return hasValue ? oput : null;
    })(),
  });

  // const handleNew = useCallback(() => {
  //   if (currentTemplateId) {
  //     const currentName = getValues('promptTempNm') || '';
  //     // setCurrentTemplateId(null);
  //     reset({
  //       ...DEFAULT_FORM_VALUES,
  //       promptTempNm: currentName,
  //     });
  //     setIsNameDisabled(true);
  //   } else {
  //     setCurrentTemplateId(null);
  //     reset(DEFAULT_FORM_VALUES);
  //     setIsNameDisabled(false);
  //   }
  //   setMessageRoles(dynamicDefaultMessageRoles.map((r) => ({ ...r })));
  // }, [currentTemplateId, reset, getValues, dynamicDefaultMessageRoles]);

  const onSearch = useCallback(
    async (menuId: string) => {
      console.log('SEARCH');
      if (!menuId) return;
      try {
        setIsLoading(true);
        const result = await promptTemplateService.searchPromptTemplate({
          prompt_grp_id: menuId,
        });
        if (result) {
          populateForm(result);
        } else {
          // Find the selected menu item's label to use as default template name
          const findLabel = (nodes: MenuItem[]): string => {
            for (const node of nodes) {
              if (node.id === menuId) return node.label;
              if (node.children) {
                const found = findLabel(node.children);
                if (found) return found;
              }
            }
            return '';
          };
          const menuLabel = findLabel(menuData);

          setCurrentTemplateId(null);
          setCurrentTemplateDfVal(null);
          reset({ ...DEFAULT_FORM_VALUES, promptTempNm: menuLabel });
          // setIsNameDisabled(false);
          setMessageRoles(dynamicDefaultMessageRoles.map((r) => ({ ...r })));
        }
      } catch (error) {
        console.error('Search failed:', error);
      } finally {
        setIsLoading(false);
      }
    },
    [populateForm, reset, dynamicDefaultMessageRoles, menuData],
  );

  const validateJsonTemplate = (value: string): boolean => {
    if (!value.trim()) return true;

    try {
      const normalized = value.replace(
        /\{\{[\s\S]*?\}\}/g,
        '"__PLACEHOLDER__"',
      );

      JSON.parse(normalized);

      return true;
    } catch {
      return false;
    }
  };

  const onSave = async (formData: PromptManageData) => {
    const jsonContent =
      formData.promptOput?.promptOputJsonFmtCntn?.trim() ?? '';

    if (jsonContent && !validateJsonTemplate(jsonContent)) {
      await showAlert(
        'warning',
        t('Notice'),
        t('JSON Validation Description is not a valid JSON format.'),
      );
      return;
    }

    if (!activeMenuId) {
      await showAlert(
        'warning',
        t('Notice'),
        t('Please select a prompt group before saving.'),
      );
      return;
    }
    try {
      setIsLoading(true);
      const payload = buildPayload(formData);
      const result = await promptTemplateService.createPromptTemplate(payload);
      console.log('Saved successfully (new version):', result);
      if (result) {
        populateForm(result);
      }
      showSnackbar('success', t('Saved successfully.'));
    } catch (error) {
      console.error('Save failed:', error);
      showSnackbar('error', t('Save failed.'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = useCallback(async () => {
    if (!currentTemplateId) {
      console.warn('No template selected to delete.');
      return;
    }
    const confirmed = await showConfirm(
      t('Delete'),
      t('Are you sure you want to delete this template?'),
    );
    if (!confirmed) return;
    try {
      setIsLoading(true);
      await promptTemplateService.deletePromptTemplate(currentTemplateId);
      console.log('Deleted successfully:', currentTemplateId);
      showSnackbar('success', t('Deleted successfully.'));
      if (currentTemplateDfVal === 'Y') {
        await fetchMenuData();
      }
      await onSearch(activeMenuId);
    } catch (error) {
      console.error('Delete failed:', error);
      showSnackbar('error', t('Delete failed.'));
    } finally {
      setIsLoading(false);
    }
  }, [
    currentTemplateId,
    currentTemplateDfVal,
    activeMenuId,
    onSearch,
    fetchMenuData,
    showConfirm,
    showSnackbar,
    t,
  ]);

  const handleAddRole = useCallback(() => {
    const defaultRole = roleOptions.length > 0 ? roleOptions[0].value : 'USER';
    setMessageRoles((prev) => [
      ...prev,
      { promptMsgId: null, promptMsgRoleCd: defaultRole, promptMsgCntn: '' },
    ]);
  }, [roleOptions]);

  const handleDeleteRole = useCallback((index: number) => {
    setMessageRoles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleRoleChange = useCallback((index: number, newRole: string) => {
    setMessageRoles((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, promptMsgRoleCd: newRole } : item,
      ),
    );
  }, []);

  const handleContentChange = useCallback(
    (index: number, newContent: string) => {
      setMessageRoles((prev) =>
        prev.map((item, i) =>
          i === index ? { ...item, promptMsgCntn: newContent } : item,
        ),
      );
    },
    [],
  );

  const handleLevel1Click = useCallback(
    (item: MenuItem) => {
      setActiveLevel1Id(item.id);
      setActiveMenuId(item.id);
      onSearch(item.id);
    },
    [onSearch],
  );

  const handleLevel2Click = useCallback(
    (item: MenuItem) => {
      setActiveMenuId(item.id);
      onSearch(item.id);
    },
    [onSearch],
  );

  const promptOputDataTpCd = watch('promptOput.promptOputDataTpCd') || '';

  return (
    <Box display="flex" gap={1} flexDirection="row" height="100%">
      <AppLoadingOverlay loading={isLoading} />

      <DoubleSidebar
        data={menuData}
        title1="MAIN MENU"
        activeLevel1Id={activeLevel1Id}
        activeMenuId={activeMenuId}
        onLevel1ItemClick={handleLevel1Click}
        onLevel2ItemClick={handleLevel2Click}
      />

      <Box
        display="flex"
        flexDirection="column"
        flex={1}
        overflow="hidden"
        height="100%"
      >
        <PromptForm
          register={register}
          control={control}
          errors={errors}
          setValue={setValue}
          isApiTemplate={isApiTemplate}
          messageRoles={messageRoles}
          onAddRole={handleAddRole}
          onDeleteRole={handleDeleteRole}
          onRoleChange={handleRoleChange}
          onContentChange={handleContentChange}
          typeOptions={typeOptions}
          roleOptions={roleOptions}
          promptOputDataTpCd={promptOputDataTpCd}
          isEdit={isNameDisabled}
        />
      </Box>

      <FooterArea>
        <Button
          size="small"
          variant="contained"
          disabled={isLoading || !currentTemplateId}
          onClick={handleDelete}
        >
          {t('Delete')}
        </Button>
        <Button
          size="small"
          variant="contained"
          disabled={isLoading || !activeMenuId || !!currentTemplateId}
          onClick={handleSubmit(onSave)}
        >
          {t('New')}
        </Button>
        <Button
          size="small"
          variant="contained"
          disabled={isLoading || !activeMenuId || !currentTemplateId}
          onClick={handleSubmit(onSave)}
        >
          {t('Save')}
        </Button>
      </FooterArea>
    </Box>
  );
}
