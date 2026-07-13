'use client';
import { Box, Button, Portal } from '@mui/material';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { StructureList } from './components/StructureList';
import { AttributeList } from './components/AttributeList';

import { COLORS } from '@/lib/theme';
import { structureStore } from '@/lib/store/structureStore';
import {
  Attribute,
  AttributeReq,
  SaveStructureReq,
  Structure,
  StructureReq,
} from '@/lib/types/structure';
import { commonCodeService } from '@/lib/api/services/commonCodeService';
import { structureService } from '@/lib/api/services/structureService';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import SectionArea from '@/components/common/SectionArea';
import FooterArea from '@/components/common/FooterArea';
import useAlert from '@/lib/hooks/useAlert';

export default function Home() {
  const [loading, setLoading] = useState(true);
  const { showAlert, showSnackbar } = useAlert();
  const {
    isDirty,
    structures,
    attributes,
    selectedStructureId,
    deleteAttribute,
    setTypeOptions,
    setUIComponentOptions,
    checkUnsavedChanges,
  } = structureStore();

  const { t } = useTranslation(); // i18n
  const handleDelete = useCallback(
    async (structure_id: string, attr_seq: string) => {
      try {
        setLoading(true);
        const res = await structureService.deleteStructure(
          structure_id,
          attr_seq,
        );
        deleteAttribute(`${structure_id}_${attr_seq}`);
      } catch (error) {
        throw new Error('Failed to fetch');
      } finally {
        setLoading(false);
      }
    },
    [deleteAttribute],
  );

  const fetchData = useCallback(async () => {
    try {
      const res = await structureService.getStructures();
      const structures: Structure[] = res.map((item) => {
        const data = {
          id: item.id,
          typeCd: item.type_code,
          typeNm: item.type_name,
          attributesCount: item.attributes,
          status: item.status,
        };
        return {
          ...data,
          crudStatus: 'O',
          originalData: data,
        };
      });
      structureStore.setState({
        structures: structures,
        selectedStructureId: structures[0]?.id || null,
      });
    } catch (error) {
      throw new Error('Failed to fetch');
    }
  }, []);

  const getAttribute = useCallback(
    async (id: string) => {
      try {
        setLoading(true);
        const res = await structureService.getAttributes(id);
        const attributes: Attribute[] = res.map((item) => {
          const data = {
            id: item.structure_id + '_' + item.attribute_seq,
            structureId: item.structure_id,
            labelName: item.label_name,
            uiComponentCd: item.ui_component_code,
            uiComponentNm: item.ui_component_name,
            attribute_seq: item.attribute_seq,
            required: item.required === 'Y' ? true : false,
            columnName: item.column_name,
            status: item.status,
          };
          return {
            ...data,
            crudStatus: 'O',
            originalData: data,
          };
        });
        structureStore.setState({ attributes: attributes });
        checkUnsavedChanges();
      } catch (error) {
        throw new Error('Failed to fetch');
      } finally {
        setLoading(false);
      }
    },
    [checkUnsavedChanges],
  );

  const validateData = (
    structures: StructureReq[],
    attributes: AttributeReq[],
  ) => {
    let isValid = true;
    let error = '';
    structures.forEach((struc) => {
      if (!struc.type_code || struc.type_code.trim() === '') {
        error = `Structure: Type must not be empty`;
        isValid = false;
        return { isValid, error };
      }
    });

    attributes.forEach((attr) => {
      if (!attr.label_name || attr.label_name.trim() === '') {
        error = `Attribute: Label Name must not be empty`;
        isValid = false;
        return { isValid, error };
      } else if (attr.component_code === '') {
        error = `Attribute: UI Component must not be empty`;
        isValid = false;
        return { isValid, error };
      }
    });

    return { isValid, error };
  };

  const handleSave = useCallback(async () => {
    const currentStructures = structures;
    const currentAttributes = attributes;

    setLoading(true);
    // Structures
    const insertedStructures: StructureReq[] = currentStructures
      .filter((s) => s.crudStatus === 'I')
      .map((item) => ({
        id: item.id,
        type_code: item.typeCd,
        status: item.status,
      }));
    const updatedStructures: StructureReq[] = currentStructures
      .filter((s) => s.crudStatus === 'U')
      .map((item) => ({
        id: item.id,
        type_code: item.typeCd,
        status: item.status,
      }));

    // Attributes
    const insertedAttributes: AttributeReq[] = currentAttributes
      .filter((a) => a.crudStatus === 'I')
      .map((item) => ({
        structure_id: item.structureId,
        attribute_seq: item.attribute_seq,
        component_code: item.uiComponentCd,
        label_name: item.labelName,
        required: item.required ? 'Y' : 'N',
        column_name: item.columnName,
        status: item.status,
      }));
    const updatedAttributes: AttributeReq[] = currentAttributes
      .filter((a) => a.crudStatus === 'U')
      .map((item) => ({
        structure_id: item.structureId,
        attribute_seq: item.attribute_seq,
        component_code: item.uiComponentCd,
        label_name: item.labelName,
        required: item.required ? 'Y' : 'N',
        column_name: item.columnName,
        status: item.status,
      }));
    const requestBody: SaveStructureReq = {
      create_structure: insertedStructures,
      update_structure: updatedStructures,
      create_attribute: insertedAttributes,
      update_attribute: updatedAttributes,
    };
    try {
      const validate = validateData(
        [...insertedStructures],
        [...insertedAttributes, ...updatedAttributes],
      );
      if (!validate.isValid) {
        showAlert('error', 'Warning', validate.error);
        return;
      }
      const totalChanges =
        insertedStructures.length +
        updatedStructures.length +
        insertedAttributes.length +
        updatedAttributes.length;
      if (totalChanges > 0) {
        const res = await structureService.saveStructures(requestBody);
        if (insertedStructures.length > 0 || updatedStructures.length > 0) {
          await fetchData();
        }
        if (
          (insertedAttributes.length > 0 || updatedAttributes.length > 0) &&
          selectedStructureId
        ) {
          await getAttribute(selectedStructureId);
        }
      } else {
        showAlert('error', 'Warning', 'No changes to save.');
      }
      structureStore.setState({ isDirty: false });
    } catch (error) {
      throw new Error('Failed to fetch');
    } finally {
      setLoading(false);
    }
  }, [
    structures,
    attributes,
    showAlert,
    selectedStructureId,
    fetchData,
    getAttribute,
  ]);

  useEffect(() => {
    if (selectedStructureId && !selectedStructureId.startsWith('new_')) {
      getAttribute(selectedStructureId);
    } else {
      structureStore.setState({ attributes: [] });
    }
  }, [selectedStructureId, getAttribute]);

  const loadConstant = useCallback(
    async (id: string, setter: React.Dispatch<any>) => {
      try {
        const res = await commonCodeService.getDetailCodeList(id);
        const transformed = res.map((item) => ({
          label: item.intg_cd_val_des ?? '',
          value: item.intg_cd_val_cntn,
        }));
        setter(transformed);
      } catch (err) {
        console.error('Error fetching:', err);
        setter([]);
      }
    },
    [],
  );

  const loadAll = useCallback(
    async (tasks: any) => {
      setLoading(true);
      try {
        await Promise.all(tasks);
      } catch (err) {
        showSnackbar('error', 'Something wrong!!!');
        setLoading(false);
      }
    },
    [showSnackbar],
  );
  useEffect(() => {
    loadAll([
      fetchData(),
      loadConstant('ICD00025', setTypeOptions),
      loadConstant('ICD00024', setUIComponentOptions),
    ]);
  }, [loadAll, setTypeOptions, setUIComponentOptions, loadConstant, fetchData]);

  return (
    <Box
      sx={{
        p: 1,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        minHeight: 0,
      }}
    >
      <AppLoadingOverlay loading={loading} />
      <Box display="flex" flex={1} gap={1.5} minHeight={0} overflow="hidden">
        <SectionArea flex={3}>
          <StructureList isLoading={loading} />
        </SectionArea>

        <SectionArea flex={7}>
          <AttributeList isLoading={loading} onDelete={handleDelete} />
        </SectionArea>
      </Box>
      <FooterArea>
        <Button
          variant="contained"
          color="primary"
          onClick={handleSave}
          disabled={!isDirty}
        >
          {t('Save')}
        </Button>
      </FooterArea>
    </Box>
  );
}
