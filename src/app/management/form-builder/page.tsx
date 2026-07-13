'use client';

import { Button, Box, Typography } from '@mui/material';
import dynamic from 'next/dynamic';
import { useState, useEffect, useRef } from 'react';

import 'bootstrap/dist/css/bootstrap.min.css'; // Bootstrap이 없다면 설치 필요
import '@formio/js/dist/formio.full.min.css';
import SectionArea from '@/components/common/SectionArea';
import { COLORS } from '@/lib/theme';
import { commonCodeService } from '@/lib/api/services/commonCodeService';

const FormBuilder = dynamic(
  () => import('@formio/react').then((mod) => mod.FormBuilder),
  { ssr: false },
);
const Form = dynamic(() => import('@formio/react').then((mod) => mod.Form), {
  ssr: false,
});

const builderOptions = {
  builder: {
    data: false,
    premium: false,
  },
};

export default function FormBuilderTestPage() {
  const [formJson, setFormJson] = useState<any>(null);

  const [formSubmission, setFormSubmission] = useState<{ data: any }>({
    data: {
      external_options_data: [],
    },
  });
  const [formPOC, setFormPOC] = useState<any>({
    display: 'form',
    components: [
      {
        label: 'external data',
        key: 'external_options_data',
        type: 'hidden',
        input: true,
        tableView: false,
      },
      {
        label: 'Select',
        labelPosition: 'left-left',
        key: 'my_select',
        type: 'select',
        widget: 'choicesjs',
        input: true,
        dataSrc: 'custom',
        data: {
          custom: 'values = data.external_options_data ?? [];',
        },
        valueProperty: 'value',
        template: '<span>{{ item.label }}</span>',
        clearOnRefresh: true,
        refreshOn: 'external_options_data',
        validate: {
          required: true,
          onlyAvailableItems: true,
        },
      },
      {
        label: 'Text Logic',
        description: 'Disable & Fill value when Select is Logic',
        applyMaskOn: 'change',
        tableView: true,
        validateWhenHidden: false,
        key: 'textField',
        logic: [
          {
            name: 'Auto Lock and Fill',
            trigger: {
              type: 'simple',
              simple: {
                show: true,
                when: 'my_select',
                eq: 'testLogic',
              },
            },
            actions: [
              {
                name: 'Lock Field',
                type: 'property',
                property: {
                  label: 'Disabled',
                  value: 'disabled',
                  type: 'boolean',
                },
                state: true,
              },
              {
                name: 'Auto Fill Text',
                type: 'value',
                value: "value = 'Automatic value from logic';",
              },
            ],
          },
        ],
        type: 'textfield',
        input: true,
      },
      {
        label: 'Test Condition',
        description: 'Show when Select is Condition',
        applyMaskOn: 'change',
        tableView: true,
        validateWhenHidden: false,
        key: 'testCondition',
        conditional: {
          show: true,
          when: 'my_select',
          eq: 'showCondition',
        },
        type: 'textfield',
        input: true,
      },
    ],
  });
  const [loadingText, setLoadingText] = useState<string>(
    'Trigger data change using postMessage:',
  );

  useEffect(() => {
    function handleMessage(event: MessageEvent) {
      if (event.origin !== window.origin) return;

      if (event.data.type === 'SET_SELECT_OPTIONS') {
        const options = event.data.payload;
        setFormSubmission((prev) => ({
          data: {
            ...prev.data,
            external_options_data: options,
            my_select: options.length > 0 ? options[0].value : '',
          },
        }));
      }
    }
    handleDataCustom(); // Set default custom options on load

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const handleFetchDataSelect = async (id: string) => {
    try {
      setLoadingText(`Fetching.........`);
      const res = await commonCodeService.getDataFromCommonCode(id);
      window.postMessage(
        {
          type: 'SET_SELECT_OPTIONS',
          payload: res.codes,
        },
        window.origin,
      );
      setLoadingText(`Data for ${id} set.`);
    } catch (error) {
      setLoadingText('Failed to fetch data. Check console for details.');
      console.error('Failed to fetch data:', error);
    }
  };

  const handleDataCustom = () => {
    const customOptions = [
      { value: 'showCondition', label: 'Condition' },
      { value: 'testLogic', label: 'Logic' },
      { value: 'customOption', label: 'Custom Option' },
    ];
    window.postMessage(
      {
        type: 'SET_SELECT_OPTIONS',
        payload: customOptions,
      },
      window.origin,
    );
    setLoadingText('Custom options set.');
  };

  return (
    <Box
      display="flex"
      flexDirection="column"
      height="100%"
      sx={{ p: 2, minHeight: 0, gap: 1.5 }}
    >
      <Box display="flex" flex={1} gap={1.5} minHeight={0} overflow="hidden">
        <SectionArea flex={8} overflow="auto">
          <Typography
            variant="body2"
            fontWeight={600}
            mb={1}
            color={COLORS.blueGrey[900]}
          >
            Form Builder Packing Test
          </Typography>
          <FormBuilder
            options={builderOptions}
            onChange={(form) => setFormJson(form)}
          />
          <SectionArea>
            <Form form={formJson} src={'#'} />
          </SectionArea>
        </SectionArea>

        <SectionArea flex={2}>
          <Typography
            variant="body2"
            fontWeight={600}
            mb={1}
            color={COLORS.blueGrey[900]}
          >
            POC Test postMessage
          </Typography>
          <SectionArea>
            <Form form={formPOC} submission={formSubmission} src="#" />
            <pre style={{ textAlign: 'center', color: COLORS.blueGrey[700] }}>
              {loadingText}
            </pre>
            <Box display="flex" gap={1} justifyContent="center">
              <Button variant="contained" onClick={() => handleDataCustom()}>
                custom
              </Button>
              <Button
                variant="contained"
                onClick={() => handleFetchDataSelect('ICD00004')}
              >
                ICD00004
              </Button>
              <Button
                variant="contained"
                onClick={() => handleFetchDataSelect('ICD00005')}
              >
                ICD00005
              </Button>
            </Box>
          </SectionArea>
        </SectionArea>
      </Box>
    </Box>
  );
}
