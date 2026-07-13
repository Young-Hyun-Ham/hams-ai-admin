import {
  alpha,
  Button as MuiButton,
  Box,
  Typography,
  TextField,
  FormControl,
  Select,
  MenuItem,
  IconButton,
  Stack,
} from '@mui/material';
import { Close } from '@mui/icons-material';
import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import useAlert from '@/lib/hooks/useAlert';
import { ConditionRule, NodeConfig } from '@/lib/types/routerBuilder';
type DraftState = {
  branchText: string;
  evaluationType: string;
  rules: ConditionRule[];
  logic: string;
  jsonPath: string;
};

type Props = {
  currentLogic: string;
  editingNodeId: string | null;
  nodeConfigs: Record<string, NodeConfig>;
  updateNodeLogic: (nodeId: string, logic: string) => void;
  updateNodeConfig: (nodeId: string, updates: Partial<NodeConfig>) => void;
};

export const useConditionEditModal = () => {
  const { showPopup: open, hidePopup: hideConditionEditModal } = useAlert();
  const draftStateRef = useRef<DraftState>({
    branchText: '',
    evaluationType: '',
    rules: [],
    logic: 'AND',
    jsonPath: '',
  });

  const showConditionEditModal = (
    title: string,
    handleCancel: () => void,
    props: Props,
  ) => {
    const nodeConfig = props.nodeConfigs[props.editingNodeId || ''];
    draftStateRef.current = {
      branchText: nodeConfig?.branch_text || '',
      evaluationType: nodeConfig?.evaluation_type || 'Slot Condition',
      rules: JSON.parse(JSON.stringify(nodeConfig?.condition?.rules || [])),
      logic: nodeConfig?.condition?.logic || 'AND',
      jsonPath: props.currentLogic || '',
    };
    const Content = () => {
      const { t } = useTranslation();
      const [branchText, setBranchText] = useState(
        draftStateRef.current.branchText,
      );
      const [evaluationType, setEvaluationType] = useState(
        draftStateRef.current.evaluationType,
      );
      const [rules, setRules] = useState<ConditionRule[]>(
        draftStateRef.current.rules,
      );
      const [logic, setLogic] = useState(draftStateRef.current.logic);
      const [jsonPath, setJsonPath] = useState(draftStateRef.current.jsonPath);

      const handleChangeRuleByKey = (
        keyType: string,
        index: number,
        value: string,
      ) => {
        const updatedRules = [...rules];
        switch (keyType) {
          case 'VALUE':
            updatedRules[index].value = value;
            break;
          case 'OPERATOR':
            updatedRules[index].operator = value;
            break;
          case 'TYPE':
            updatedRules[index].type = value;
            break;
          case 'VARIABLE':
            updatedRules[index].field = value;
            break;
        }
        setRules(updatedRules);
        draftStateRef.current.rules = updatedRules;
      };

      const handleChangeRules = (type: string, index: number) => {
        const updatedRules = [...rules];
        if ('ADD' === type) {
          updatedRules.push({
            id: Date.now().toString(),
            field: '',
            operator: 'equals',
            type: 'Value',
            value: '',
          });
        } else {
          updatedRules.splice(index, 1);
        }
        setRules(updatedRules);
        draftStateRef.current.rules = updatedRules;
      };

      return (
        <Box
          sx={{ p: 0 }}
          ref={(childElement: HTMLInputElement) => {
            if (childElement) {
              childElement.parentElement!.style.maxHeight = '600px';
              childElement.parentElement!.style.minWidth = '580px';
              childElement.parentElement!.style.overflowY = 'auto';
            }
          }}
        >
          <Typography
            variant="body2"
            sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}
          >
            {t('Branch Text')}
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={3}
            placeholder=""
            value={branchText}
            onChange={(e) => {
              setBranchText(e.target.value);
              draftStateRef.current.branchText = e.target.value;
            }}
            sx={{ mb: 1 }}
          />
          <Typography
            variant="body2"
            sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}
          >
            {t('Evaluation Type')}
          </Typography>
          <FormControl fullWidth size="small" sx={{ mb: 1 }}>
            <Select
              value={evaluationType}
              onChange={(e) => {
                setEvaluationType(e.target.value);
                draftStateRef.current.evaluationType = e.target.value;
              }}
            >
              <MenuItem value="Slot Condition">{t('Slot Condition')}</MenuItem>
              <MenuItem value="JSONPath Condition">
                {t('JSONPath Condition')}
              </MenuItem>
            </Select>
          </FormControl>
          {props.nodeConfigs[props.editingNodeId || '']?.evaluation_type !==
          'JSONPath Condition' ? (
            <Box>
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, mb: 1, color: 'text.primary' }}
              >
                {t('Conditions')}
              </Typography>
              <Box
                sx={{
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 2,
                  p: 2,
                }}
              >
                <Box
                  sx={{
                    mb: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: 600, color: 'text.secondary' }}
                  >
                    {t('Condition Logic')}
                  </Typography>
                  <Select
                    size="small"
                    value={logic}
                    onChange={(e) => {
                      setLogic(e.target.value);
                      draftStateRef.current.logic = e.target.value;
                    }}
                    sx={{
                      '& .MuiSelect-select': {
                        py: 0.5,
                        px: 1,
                        fontSize: '0.75rem',
                      },
                    }}
                  >
                    <MenuItem value="AND">{t('AND')}</MenuItem>
                    <MenuItem value="OR">{t('OR')}</MenuItem>
                  </Select>
                </Box>
                <Stack spacing={2}>
                  {rules.map((cond, index) => (
                    <Box
                      key={cond.id}
                      sx={{ display: 'flex', gap: 1, alignItems: 'center' }}
                    >
                      <TextField
                        size="small"
                        value={cond.field}
                        onChange={(e) => {
                          handleChangeRuleByKey(
                            'VARIABLE',
                            index,
                            e.target.value,
                          );
                        }}
                        sx={{ flex: 1.5 }}
                      />
                      <FormControl size="small" sx={{ flex: 1 }}>
                        <Select
                          sx={{ height: 32 }}
                          value={cond.operator || 'equals'}
                          onChange={(e) => {
                            handleChangeRuleByKey(
                              'OPERATOR',
                              index,
                              e.target.value,
                            );
                          }}
                        >
                          <MenuItem value="equals">==</MenuItem>
                          <MenuItem value="notEquals">!=</MenuItem>
                          <MenuItem value="gt">&gt;</MenuItem>
                          <MenuItem value="lt">&lt;</MenuItem>
                          <MenuItem value="gte">&gt;=</MenuItem>
                          <MenuItem value="lte">&lt;=</MenuItem>
                          <MenuItem value="exists">{t('exists')}</MenuItem>
                          <MenuItem value="notExists">
                            {t('notExists')}
                          </MenuItem>
                          <MenuItem value="empty">{t('empty')}</MenuItem>
                          <MenuItem value="notEmpty">{t('notEmpty')}</MenuItem>
                          <MenuItem value="contains">{t('contains')}</MenuItem>
                          <MenuItem value="notContains">
                            {t('notContains')}
                          </MenuItem>
                        </Select>
                      </FormControl>
                      {!['exists', 'notExists', 'empty', 'notEmpty'].includes(
                        cond.operator || 'equals',
                      ) && (
                        <>
                          <FormControl size="small" sx={{ flex: 1 }}>
                            <Select
                              sx={{ height: 32 }}
                              value={cond.type || 'Value'}
                              onChange={(e) => {
                                handleChangeRuleByKey(
                                  'TYPE',
                                  index,
                                  e.target.value,
                                );
                              }}
                            >
                              <MenuItem value="Value">{t('Value')}</MenuItem>
                              <MenuItem value="Expression">
                                {t('Expression')}
                              </MenuItem>
                            </Select>
                          </FormControl>
                          <TextField
                            size="small"
                            value={cond.value}
                            onChange={(e) => {
                              handleChangeRuleByKey(
                                'VALUE',
                                index,
                                e.target.value,
                              );
                            }}
                            sx={{ flex: 1.5 }}
                          />
                        </>
                      )}
                      <IconButton
                        size="small"
                        sx={{ border: '1px solid', borderColor: 'divider' }}
                        onClick={() => {
                          handleChangeRules('REMOVE', index);
                        }}
                      >
                        <Close fontSize="small" />
                      </IconButton>
                    </Box>
                  ))}

                  <MuiButton
                    variant="outlined"
                    fullWidth
                    sx={{
                      borderStyle: 'dashed',
                      color: 'text.secondary',
                      borderColor: 'divider',
                    }}
                    onClick={() => {
                      handleChangeRules('ADD', 0);
                    }}
                  >
                    {t('+ Add Condition')}
                  </MuiButton>
                </Stack>
              </Box>
            </Box>
          ) : (
            <Box>
              <Typography
                variant="body2"
                sx={{ fontWeight: 700, mb: 1, color: 'primary.main' }}
              >
                {t('JSONPath Condition')}
              </Typography>
              <TextField
                fullWidth
                multiline
                rows={4}
                placeholder="e.g. $.reportCount > 0"
                value={jsonPath}
                onChange={(e) => {
                  setJsonPath(e.target.value);
                  draftStateRef.current.jsonPath = e.target.value;
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    bgcolor: alpha('#2563eb', 0.02),
                    fontFamily: 'monospace',
                    fontSize: '0.9rem',
                    borderRadius: 2,
                  },
                }}
              />
            </Box>
          )}
        </Box>
      );
    };

    const Button = () => {
      const { t } = useTranslation();

      const handleConfirm = () => {
        if (!props.editingNodeId) return;

        // Commit all changes from the ref
        const { branchText, evaluationType, rules, logic, jsonPath } =
          draftStateRef.current;

        props.updateNodeConfig(props.editingNodeId, {
          branch_text: branchText,
          evaluation_type: evaluationType,
          condition: {
            rules,
            logic,
          },
        });

        props.updateNodeLogic(props.editingNodeId, jsonPath);

        hideConditionEditModal();
        handleCancel();
      };

      return (
        <Stack direction={'row'} display={'flex'} gap={1}>
          <MuiButton
            variant="outlined"
            onClick={() => {
              hideConditionEditModal();
              handleCancel();
            }}
          >
            {t('Cancel')}
          </MuiButton>
          <MuiButton onClick={handleConfirm}>{t('CONFIRM')}</MuiButton>
        </Stack>
      );
    };

    return open(title, <Content />, <Button />);
  };

  return { showConditionEditModal, hideConditionEditModal };
};
