'use client';

import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  alpha,
  InputBase,
  IconButton,
  Collapse,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  ArrowForward,
  Info,
  Close,
  KeyboardArrowDown,
  KeyboardArrowRight,
} from '@mui/icons-material';

import { useRouterState } from '@/context/RouterContext';
import {
  ApiDto,
  ApiInfo,
  DtoField,
  FieldMapping,
  FieldPathItem,
} from '@/lib/types/routerBuilder';

interface MappingAreaProps {
  selectedNodeId: string;
  apis: ApiInfo[];
  mappings: FieldMapping[];
  onMappingsChange: (mappings: FieldMapping[]) => void;
}

function addPathToSchema(node: DtoField, currentPath: string = '') {
  if (!node || typeof node !== 'object') return;

  const cPath = `${currentPath !== '' ? currentPath + '.' : ''}`;

  if (
    (node.type === 'ARR' || node.type === 'OBJ') &&
    Array.isArray(node.children)
  ) {
    node.path = `${cPath}${node.name}${node.type === 'ARR' ? '[]' : ''}`;
    node.children.forEach((child) => {
      if (node.type === 'ARR')
        addPathToSchema(child, `${cPath}${node.name}[0]`);
      if (node.type === 'OBJ') addPathToSchema(child, `${cPath}${node.name}`);
    });
  } else {
    node.path = `${cPath}${node.name}`;
  }
}

function additionalFieldPath(object: FieldPathItem | DtoField) {
  return {
    ...(object.type === 'ARR' && {
      type: 'ARR',
      index: '0',
    }),
  };
}

function updatePathToData(data: ApiDto) {
  data.requestDto = data.requestDto.map((node: any) => {
    addPathToSchema(node, '');
    return node;
  });
  data.responseDto = data.responseDto.map((node: any) => {
    addPathToSchema(node, '');
    return node;
  });
  return data;
}

const MappingArea = ({
  selectedNodeId,
  apis,
  mappings,
  onMappingsChange,
}: MappingAreaProps) => {
  const { t } = useTranslation();

  const { nodes, edges } = useRouterState();
  const [expandedFields, setExpandedFields] = React.useState<
    Record<string, boolean>
  >({});

  const toggleExpand = (fieldId: string) => {
    setExpandedFields((prev) => ({ ...prev, [fieldId]: !prev[fieldId] }));
  };

  const renderSourceField = (field: any, level: number, path: any[] = []) => {
    const hasChildren = field.children && field.children.length > 0;
    const isExpanded = expandedFields[field.fieldId];

    const sourceApiIdFallback =
      findDataSourceNode(selectedNodeId)?.data?.id || '';
    const sourceDtoFallback = sourceApiIdFallback
      ? apis.find((a) => a.id === sourceApiIdFallback)
      : null;

    const currentPath = [
      ...path,
      {
        fieldId: field.fieldId,
        apiId: sourceApiIdFallback,
        dtoId: field.dtoId || sourceDtoFallback?.responseDtoName || '',
        ...additionalFieldPath(field),
      },
    ];
    return (
      <React.Fragment key={field.fieldId}>
        <TableRow
          hover
          draggable={!hasChildren} // only allow dragging leaf nodes or specific structures if needed, for now all
          onDragStart={(e) => onFieldDragStart(e, field, currentPath)}
          sx={{ cursor: 'grab', '&:active': { cursor: 'grabbing' } }}
        >
          <TableCell
            sx={{ pl: `${(level > 1 ? level : 0) + level * 5}px !important` }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {hasChildren ? (
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleExpand(field.fieldId);
                  }}
                  sx={{ mr: 0.5, p: 0.2 }}
                >
                  {isExpanded ? (
                    <KeyboardArrowDown sx={{ fontSize: 16 }} />
                  ) : (
                    <KeyboardArrowRight sx={{ fontSize: 16 }} />
                  )}
                </IconButton>
              ) : (
                <Box sx={{ width: 24, mr: 0.5 }} /> // Spacer for alignment
              )}
              <Box>
                <Typography variant="body2" fontWeight={600}>
                  {field.name}
                </Typography>
              </Box>
            </Box>
          </TableCell>
          <TableCell sx={{ width: `${50 - level}%` }}>
            <Typography variant="caption" color="text.secondary">
              {field.description || 'Response field'}
            </Typography>
          </TableCell>
          <TableCell sx={{ width: 70 }}>
            <Chip
              label={field.type}
              size="small"
              sx={{
                height: 20,
                fontSize: '0.6rem',
                bgcolor: alpha('#2563eb', 0.06),
                color: '#2563eb',
                fontWeight: 700,
              }}
            />
          </TableCell>
          <TableCell sx={{ width: '30px' }}>
            <ArrowForward sx={{ fontSize: 14, color: 'divider' }} />
          </TableCell>
        </TableRow>
        {hasChildren && (
          <TableRow
            sx={{
              display: isExpanded ? 'table-row' : 'none',
              '& > td': {
                px: '0 !important',
              },
            }}
          >
            <TableCell colSpan={5} sx={{ p: 0, borderBottom: 0 }}>
              <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                <Table size="small">
                  <TableBody>
                    {field.children.map((child: any) =>
                      renderSourceField(child, level + 1, currentPath),
                    )}
                  </TableBody>
                </Table>
              </Collapse>
            </TableCell>
          </TableRow>
        )}
      </React.Fragment>
    );
  };

  const renderTargetField = (field: any, level: number, path: any[] = []) => {
    const hasChildren = field.children && field.children.length > 0;
    const isExpanded = expandedFields[field.fieldId];
    const currentMapping = mappings.find(
      (m) => m.targetFieldId === field.fieldId,
    );
    const targetApiIdFallback = selectedNodeId.startsWith('API_')
      ? selectedNodeId.split('_')[1]
      : null;
    const currentNodeFallback = nodes.find((n) => n.id === selectedNodeId);
    const resolvedTargetApiId =
      targetApiIdFallback || currentNodeFallback?.data?.id || '';
    const targetDtoFallback = resolvedTargetApiId
      ? apis.find((a) => a.id === resolvedTargetApiId)
      : null;

    const currentPath = [
      ...path,
      {
        fieldId: field.fieldId,
        apiId: resolvedTargetApiId,
        dtoId: field.dtoId || targetDtoFallback?.requestDtoName || '',
      },
    ];
    return (
      <React.Fragment key={field.fieldId}>
        <TableRow hover>
          <TableCell sx={{ pl: 2 + level * 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {hasChildren ? (
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleExpand(field.fieldId);
                  }}
                  sx={{ mr: 0.5, p: 0.2 }}
                >
                  {isExpanded ? (
                    <KeyboardArrowDown sx={{ fontSize: 16 }} />
                  ) : (
                    <KeyboardArrowRight sx={{ fontSize: 16 }} />
                  )}
                </IconButton>
              ) : (
                <Box sx={{ width: 24, mr: 0.5 }} />
              )}
              <Box>
                <Typography variant="body2" fontWeight={600}>
                  {field.name}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    {field.description}
                  </Typography>
                  <Chip
                    label={field.type}
                    size="small"
                    sx={{ height: 16, fontSize: '0.6rem' }}
                  />
                </Box>
              </Box>
            </Box>
          </TableCell>
          <TableCell
            onDrop={(e) => onFieldDrop(e, field, currentPath)}
            onDragOver={onDragOver}
            sx={{ width: '40%' }}
          >
            <Box
              sx={{
                px: 1.5,
                py: 0.75,
                border: '1px dashed',
                borderColor: currentMapping ? 'primary.main' : 'divider',
                borderRadius: 1,
                bgcolor: currentMapping ? alpha('#2563eb', 0.04) : 'grey.50',
                fontSize: '0.7rem',
                color: currentMapping ? 'primary.main' : 'text.disabled',
                minHeight: 36,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'all 0.2s',
                '&:hover': {
                  borderColor: 'primary.main',
                  bgcolor: alpha('#2563eb', 0.02),
                },
              }}
            >
              {currentMapping ? (
                <>
                  <Box>
                    <Typography
                      variant="caption"
                      sx={{ fontWeight: 700, display: 'block' }}
                    >
                      {currentMapping.sourceField}
                    </Typography>
                    {currentMapping.sourceType &&
                      currentMapping.targetType &&
                      currentMapping.sourceType !==
                        currentMapping.targetType && (
                        <Typography
                          variant="caption"
                          sx={{
                            fontSize: '0.6rem',
                            color: 'warning.main',
                            display: 'flex',
                            alignItems: 'center',
                          }}
                        >
                          <Info sx={{ fontSize: 10, mr: 0.5 }} />
                          {currentMapping.sourceType} →{' '}
                          {currentMapping.targetType} mapped
                        </Typography>
                      )}
                  </Box>
                  <IconButton
                    size="small"
                    sx={{ p: 0.2, ml: 1 }}
                    onClick={() =>
                      onMappingsChange(
                        mappings.filter(
                          (m) => m.targetFieldId !== field.fieldId,
                        ),
                      )
                    }
                  >
                    <Close sx={{ fontSize: 12 }} />
                  </IconButton>
                </>
              ) : (
                'Drop source field'
              )}
            </Box>
          </TableCell>
          <TableCell>
            <InputBase
              placeholder="Optional logic"
              value={currentMapping?.logic || ''}
              sx={{
                fontSize: '0.75rem',
                width: '100%',
                borderBottom: '1px solid',
                borderColor: 'transparent',
                '&:focus-within': { borderColor: 'primary.main' },
              }}
            />
          </TableCell>
        </TableRow>
        {hasChildren && (
          <TableRow sx={{ display: isExpanded ? 'table-row' : 'none' }}>
            <TableCell colSpan={4} sx={{ p: 0, borderBottom: 0 }}>
              <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                <Table size="small">
                  <TableBody>
                    {field.children.map((child: any) =>
                      renderTargetField(child, level + 1, currentPath),
                    )}
                  </TableBody>
                </Table>
              </Collapse>
            </TableCell>
          </TableRow>
        )}
      </React.Fragment>
    );
  };

  if (!selectedNodeId) {
    return (
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'text.disabled',
          p: 4,
        }}
      >
        <Info sx={{ fontSize: 40, mb: 2, opacity: 0.2 }} />
        <Typography variant="body1">
          {t('Select a node in the flow to configure field mappings')}
        </Typography>
      </Box>
    );
  }

  const apiId = selectedNodeId.startsWith('API_')
    ? selectedNodeId.split('_')[1]
    : null;
  const currentNode = nodes.find((n) => n.id === selectedNodeId);
  const apiIdFromData = currentNode?.data?.id;

  const targetApiInfo =
    apiId || apiIdFromData
      ? apis.find((a) => a.id === (apiId || apiIdFromData))
      : null;
  const targetDto = targetApiInfo ? updatePathToData(targetApiInfo) : null;

  // Helper to find the actual data source node recursively (skips LOGIC nodes)
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const findDataSourceNode = React.useCallback(
    (targetId: string): any => {
      const incomingEdge = edges.find(
        (e: { target: string }) => e.target === targetId,
      );
      if (!incomingEdge) return null;

      const sNode = nodes.find((n) => n.id === incomingEdge.source);
      if (!sNode) return null;

      // If it's a logic node, it doesn't provide data, so look further up
      if (sNode.type === 'LOGIC') {
        return findDataSourceNode(sNode.id);
      }

      return sNode;
    },
    [nodes, edges],
  );

  const sourceNode = findDataSourceNode(selectedNodeId);
  const sourceApiId = sourceNode?.data?.id;
  const sourceApiInfo = sourceApiId
    ? apis.find((a) => a.id === sourceApiId)
    : null;
  const sourceDto = sourceApiInfo ? updatePathToData(sourceApiInfo) : null;

  // Auto-mapping logic
  // eslint-disable-next-line react-hooks/rules-of-hooks
  React.useEffect(() => {
    if (targetDto && sourceDto && selectedNodeId) {
      const newMappings = [...mappings];
      let hasChanges = false;

      targetDto.requestDto.forEach((targetField: DtoField) => {
        // Check if target field is already mapped
        const existingMapping = mappings.find(
          (m) => m.targetFieldId === targetField.fieldId,
        );
        if (!existingMapping) {
          // Try to find a matching field name in the source DTO's response
          const matchingSourceField = sourceDto.responseDto.find(
            (s: DtoField) => s.name === targetField.name,
          );
          if (matchingSourceField) {
            const targetPath = [
              {
                fieldId: targetField.fieldId,
                apiId: apiId || apiIdFromData || '',
                dtoId: targetField.dtoId || targetDto.requestDtoName || '',
                ...additionalFieldPath(targetField),
              },
            ];
            const sourcePath = [
              {
                fieldId: matchingSourceField.fieldId,
                apiId: sourceApiId || '',
                dtoId:
                  matchingSourceField.dtoId || sourceDto.responseDtoName || '',
                ...additionalFieldPath(matchingSourceField),
              },
            ];
            newMappings.push({
              sourceFieldId: matchingSourceField.fieldId,
              sourceField:
                matchingSourceField?.path || matchingSourceField.name,
              sourceType: matchingSourceField.type,
              targetFieldId: targetField.fieldId,
              targetField: targetField?.path || targetField.name,
              targetType: targetField.type,
              sourcePath,
              targetPath,
            });
            hasChanges = true;
          }
        }
      });

      if (hasChanges) {
        onMappingsChange(newMappings);
      }
    }
  }, [
    selectedNodeId,
    sourceDto,
    targetDto,
    mappings,
    onMappingsChange,
    apiId,
    apiIdFromData,
    sourceApiId,
  ]);

  const onFieldDragStart = (
    event: React.DragEvent,
    field: any,
    path: any[],
  ) => {
    event.dataTransfer.setData('sourceFieldId', field.fieldId);
    event.dataTransfer.setData('sourceField', field?.path || field.name);
    event.dataTransfer.setData('sourceType', field.type);
    event.dataTransfer.setData('sourcePath', JSON.stringify(path));
  };

  const onFieldDrop = (
    event: React.DragEvent,
    targetField: any,
    targetPath: any[],
  ) => {
    event.preventDefault();
    const sourceFieldId = event.dataTransfer.getData('sourceFieldId');
    const sourceField = event.dataTransfer.getData('sourceField');
    const sourceType = event.dataTransfer.getData('sourceType');
    const sourcePathStr = event.dataTransfer.getData('sourcePath');
    const sourcePath = sourcePathStr ? JSON.parse(sourcePathStr) : [];
    if (sourceFieldId && sourceField && sourceType) {
      const newMapping = {
        sourceFieldId,
        sourceField,
        sourceType: sourceType,
        targetFieldId: targetField.fieldId,
        targetField: targetField?.path || targetField.name,
        targetType: targetField.type,
        sourcePath,
        targetPath,
      };

      const existingIdx = mappings.findIndex(
        (m) => m.targetFieldId === targetField.fieldId,
      );
      const newMappings = [...mappings];
      if (existingIdx > -1) {
        newMappings[existingIdx] = newMapping;
      } else {
        newMappings.push(newMapping);
      }
      onMappingsChange(newMappings);
    }
  };

  const onDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        bgcolor: 'background.paper',
      }}
    >
      {/* Content Area */}
      <Box sx={{ flexGrow: 1, p: 1 }}>
        {!targetDto ? (
          <Paper
            elevation={0}
            sx={{
              p: 1,
              bgcolor: alpha('#ed6c02', 0.04),
              border: '1px solid',
              borderColor: alpha('#ed6c02', 0.1),
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              color: '#ed6c02',
            }}
          >
            <Typography variant="body2" fontWeight={600}>
              {t('No DTO configuration found for this node.')}
            </Typography>
          </Paper>
        ) : (
          <>
            <Typography
              variant="caption"
              sx={{
                fontWeight: 800,
                color: 'text.secondary',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              {t('Output Source:')}
            </Typography>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)',
                gap: 3,
                mx: 'auto',
                width: '100%',
                flex: 1,
                minHeight: 0,
              }}
            >
              {/* Output Panel */}
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  height: '100%',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    mb: 1,
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 800,
                      color: 'text.secondary',
                      textTransform: 'uppercase',
                      letterSpacing: '0.05em',
                    }}
                  >
                    {sourceNode?.data?.label || t('Previous Step')}
                    {sourceDto && (
                      <Box
                        component="span"
                        sx={{
                          color: 'primary.main',
                          ml: 1,
                          textTransform: 'none',
                          fontWeight: 600,
                          fontSize: '0.65rem',
                          fontFamily: 'monospace',
                        }}
                      >
                        ({sourceDto.responseDtoName || t('Response DTO')})
                      </Box>
                    )}
                  </Typography>
                </Box>

                <TableContainer
                  component={Paper}
                  elevation={0}
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    width: '100% !important',
                    height: '450px',
                    overflow: 'auto !important',
                  }}
                >
                  <Table size="small" stickyHeader>
                    <TableHead sx={{ bgcolor: 'grey.50' }}>
                      <TableRow>
                        <TableCell
                          sx={{
                            fontWeight: 700,
                            color: 'text.secondary',
                            pl: 2,
                          }}
                        >
                          {t('Field')}
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 700,
                            color: 'text.secondary',
                            pl: 2,
                            width: '50%',
                          }}
                        >
                          {t('Description')}
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 700,
                            color: 'text.secondary',
                            width: 70,
                          }}
                        >
                          {t('Type')}
                        </TableCell>
                        <TableCell sx={{ width: 30 }}></TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {sourceDto ? (
                        sourceDto.responseDto.map((field: DtoField) =>
                          renderSourceField(field, 0),
                        )
                      ) : (
                        <TableRow>
                          <TableCell
                            colSpan={3}
                            sx={{
                              textAlign: 'center',
                              py: 4,
                              color: 'text.disabled',
                            }}
                          >
                            {t('Connect an earlier node to see source fields')}
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>

              {/* Input Panel */}
              <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 800,
                    color: 'text.secondary',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    mb: 1,
                    mt: 0,
                  }}
                >
                  {t('Target Fields (Request DTO)')}
                  {targetDto?.requestDtoName && (
                    <Box
                      component="span"
                      sx={{
                        color: 'primary.main',
                        ml: 1,
                        textTransform: 'none',
                        fontWeight: 600,
                        fontSize: '0.65rem',
                        fontFamily: 'monospace',
                      }}
                    >
                      ({targetDto.requestDtoName})
                    </Box>
                  )}
                </Typography>

                <TableContainer
                  component={Paper}
                  elevation={0}
                  sx={{
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    width: '100% !important',
                    height: '450px',
                    overflow: 'auto !important',
                  }}
                >
                  <Table size="small">
                    <TableHead sx={{ bgcolor: alpha('#2563eb', 0.03) }}>
                      <TableRow>
                        <TableCell
                          sx={{
                            fontWeight: 700,
                            color: 'primary.dark',
                            pl: 2,
                            width: '40%',
                          }}
                        >
                          {t('Field')}
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 700,
                            color: 'primary.dark',
                            width: '35%',
                          }}
                        >
                          {t('Source Mapping')}
                        </TableCell>
                        <TableCell
                          sx={{
                            fontWeight: 700,
                            color: 'primary.dark',
                            width: '25%',
                          }}
                        >
                          {t('Logic')}
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {targetDto.requestDto.map((field: DtoField) =>
                        renderTargetField(field, 0),
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
};

export default MappingArea;
