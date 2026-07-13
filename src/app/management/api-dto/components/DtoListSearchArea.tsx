'use client';

import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';

import SectionArea from '@/components/common/SectionArea';
import SelectWithLabel from '@/components/common/Select';

type SearchFilter = {
  dtoName?: string;
};

type ProgramOption = {
  value: string;
  label: string;
};

interface DtoListSearchAreaProps {
  menuOptionDto: ProgramOption[];
  handleSubmit: (dtoName: string, skip: number, limit: number) => void;
  onDtoChange: (dtoName: string) => void;
}

const DtoListSearchArea = ({
  menuOptionDto,
  handleSubmit,
  onDtoChange,
}: DtoListSearchAreaProps) => {
  const { t } = useTranslation();

  const { register, watch, setValue } = useForm<SearchFilter>({
    defaultValues: {
      dtoName: '',
    },
  });
  const selectedDtoName = watch('dtoName');

  useEffect(() => {
    if (menuOptionDto.length > 1) {
      setValue('dtoName', 'all');
    }
  }, [menuOptionDto, setValue]);

  useEffect(() => {
    if (selectedDtoName) {
      onDtoChange(selectedDtoName);
      handleSubmit(String(selectedDtoName), 0, 50);
    }
  }, [selectedDtoName, handleSubmit, onDtoChange]);

  return (
    <SectionArea flexDirection="row" flex={0}>
      <SelectWithLabel
        label={t('DTO REQ/RES')}
        size="small"
        sx={{ minWidth: 200 }}
        options={menuOptionDto}
        value={watch('dtoName') || 'all'}
        {...register('dtoName')}
      />
    </SectionArea>
  );
};

export default DtoListSearchArea;
