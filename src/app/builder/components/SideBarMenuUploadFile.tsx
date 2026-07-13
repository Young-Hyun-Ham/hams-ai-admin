'use client';

import React, { useMemo, useState, useRef, useEffect } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Collapse,
  Divider,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
} from '@mui/material';
import ExpandLess from '@mui/icons-material/ExpandLess';
import ExpandMore from '@mui/icons-material/ExpandMore';
import ChevronRight from '@mui/icons-material/ChevronRight';
import KeyboardCommandKeyIcon from '@mui/icons-material/KeyboardCommandKey';
import { useTranslation } from 'react-i18next';
import { Edit } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { useBuilderStore } from '../store';
import ScenarioEditModal from './modals/ScenarioEditModal';
import { Scenario } from '../types/types';

import { useSideBarFilesStore } from '@/lib/store/filesStore';
import LeftPanelCloseIcon from '@/assets/icon-left-panel-close.svg';
import LeftPanelOpenIcon from '@/assets/icon-left-panel-open.svg';
import { COLORS } from '@/lib/constants/color';
import SectionArea from '@/components/common/SectionArea';
import { Chip } from '@/components/common/Chip';

const SIDEBAR_WIDTH = 350;
const COLLAPSED_WIDTH = 60;

interface MenuItem {
  id: string;
  code: string;
  title: string;
  level: number;
  stream: string;
  module: string;
  pgmId: string;
  path: string;
  children: MenuItem[];
  isOpen?: boolean;
  scenarioData?: any;
  isScenario?: boolean;
}

// --- COMPONENT ITEM
interface SidebarItemProps {
  item: MenuItem;
  activeId: string;
  parentCode?: string;
  isSidebarOpen: boolean;
  onMenuClick?: (
    stream: string,
    module: string,
    isLeaf: boolean,
    itemId: string,
    pgmId: string,
    scenarioData?: any,
    isScenario?: boolean,
  ) => void;
}
const SidebarItem: React.FC<SidebarItemProps> = ({
  item,
  activeId,
  parentCode,
  isSidebarOpen,
  onMenuClick,
}) => {
  const [open, setOpen] = useState(false);
  const hasChildren = item.children && item.children.length > 0;
  const ltstVerText = item.scenarioData?.ltst_ver_id
    ? `Latest: ${item.scenarioData?.ltst_ver_id || '-'}`
    : '';
  const depnVerText = item.scenarioData?.depn_ver_id
    ? `Deploy: ${item.scenarioData?.depn_ver_id || '-'}`
    : '';

  const isSelected = activeId === item.id;
  const isRoot = item.level === 1;

  const hasActiveChild = useMemo(() => {
    if (!hasChildren || !activeId) {
      return false;
    }

    const containsActive = (children: MenuItem[]): boolean => {
      return children.some(
        (child) =>
          child.id === activeId ||
          (child.children && containsActive(child.children)),
      );
    };

    return containsActive(item.children);
  }, [activeId, hasChildren, item.children]);

  const handleSelect = () => {
    let stream = '';
    let module = '';
    let pgmId = '';
    if (item.stream === undefined) {
      stream = isRoot ? item.code : parentCode || item.code;
      module = isRoot ? '' : item.code;
    } else {
      stream = item.stream;
      module = item.module;
    }
    const isLeaf = !hasChildren;
    if (item.pgmId === undefined) {
      pgmId = isRoot ? item.pgmId : '';
    } else {
      pgmId = item.pgmId;
    }
    onMenuClick?.(
      stream,
      module,
      isLeaf,
      item.id,
      pgmId,
      item.scenarioData,
      item.isScenario,
    );
  };

  const handleExpand = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setOpen(!open);
  };

  if (!isSidebarOpen) return null;
  const paddingLeft = isRoot ? 2 : item.level * 2 + 2;

  return (
    <>
      <ListItemButton
        onClick={handleSelect}
        sx={{
          pl: paddingLeft,
          py: 0.5,
          bgcolor: isSelected
            ? isRoot
              ? '#28234A'
              : '#BABCD1'
            : item.level > 1
              ? '#F5F6FA'
              : 'transparent',
          color: isSelected && isRoot ? '#FFFFFF' : '#1F2937',
          borderBottom: `1px solid ${COLORS.blueGrey[100]}`,
          borderLeft: isSidebarOpen
            ? `1px solid ${COLORS.blueGrey[100]}`
            : 'none',
          borderRight: isSidebarOpen
            ? `1px solid ${COLORS.blueGrey[100]}`
            : 'none',
          transition: 'all 0.2s',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          '&:hover': {
            bgcolor: isRoot ? (isSelected ? '#28234A' : '#F3F4F6') : '#E2E8F0',
          },
        }}
      >
        {isRoot && (
          <ListItemIcon
            sx={{ minWidth: 32, color: isSelected ? '#FFFFFF' : '#4B5563' }}
          >
            <KeyboardCommandKeyIcon fontSize="small" />
          </ListItemIcon>
        )}

        {isSidebarOpen && (
          <ListItemText
            primary={`${item.path}. ${item.title}`}
            primaryTypographyProps={{
              fontSize: '14px',
              fontWeight: isRoot ? 700 : 400,
              noWrap: true,
            }}
          />
        )}

        {/* latest version */}
        {isSidebarOpen && item.scenarioData?.ltst_ver_id && (
          <Tooltip title={ltstVerText} placement="top" arrow>
            <Chip
              key={`active-ltst-${item.scenarioData?.id}`}
              backgroundColor={COLORS.blueGrey[100]}
              label={item.scenarioData?.ltst_ver_id}
              sx={{
                backgroundColor: COLORS.blueGrey[100],
                color: COLORS.text.primary,
              }}
            />
          </Tooltip>
        )}

        {/* deploy version */}
        {isSidebarOpen && item.scenarioData?.depn_ver_id && (
          <Tooltip title={depnVerText} placement="top" arrow>
            <Chip
              key={`active-depn-${item.scenarioData?.id}`}
              backgroundColor={COLORS.blueGrey[100]}
              label={item.scenarioData?.depn_ver_id}
              sx={{
                backgroundColor: '#1ba51fff',
                color: '#FFFFFF',
              }}
            />
          </Tooltip>
        )}

        {isSidebarOpen && hasChildren && (
          <Box
            onClick={(e) => {
              e.stopPropagation();
              handleExpand();
            }}
            sx={{
              p: 0.2,
              ml: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            {open || hasActiveChild ? (
              <ExpandLess
                sx={{
                  fontSize: 20,
                  color:
                    isSelected && isRoot ? COLORS.common : COLORS.blueGrey[400],
                }}
              />
            ) : isRoot ? (
              <ExpandMore
                sx={{
                  fontSize: 20,
                  color:
                    isSelected && isRoot ? COLORS.common : COLORS.blueGrey[400],
                }}
              />
            ) : (
              <ChevronRight
                sx={{
                  fontSize: 20,
                  color: COLORS.blueGrey[100],
                }}
              />
            )}
          </Box>
        )}
      </ListItemButton>

      {hasChildren && (
        <Collapse in={open || hasActiveChild} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            {item.children.map((child) => (
              <SidebarItem
                key={child.id}
                item={child}
                activeId={activeId}
                parentCode={item.code}
                isSidebarOpen={isSidebarOpen}
                onMenuClick={(
                  stream,
                  module,
                  isLeaf,
                  id,
                  pgmId,
                  scenarioData,
                  isScenario,
                ) => {
                  onMenuClick?.(
                    stream,
                    module,
                    isLeaf,
                    id,
                    pgmId,
                    scenarioData,
                    isScenario,
                  );
                }}
              />
            ))}
          </List>
        </Collapse>
      )}
    </>
  );
};

// --- MAIN SIDEBAR ---
type SidebarProps = {
  title?: string;
  selectedScenario?: Scenario;
  scenarios?: any;
  onMenuClick?: (
    stream: string,
    module: string,
    isLeaf: boolean,
    pgmId: string,
    scenarioData?: any,
    isScenario?: boolean,
  ) => void;
  onScenarioEditClick?: (scenarioData?: any) => void;
};

type ScenarioMenuItem = MenuItem & {
  scenarioData?: any;
  isScenario?: boolean;
};

const Sidebar = ({
  title = 'Manual',
  selectedScenario,
  scenarios,
  onMenuClick,
  onScenarioEditClick,
}: SidebarProps) => {
  const [isOpen, setIsOpen] = useState<boolean>(true);
  const {
    menu,
    loading,
    activeId,
    setActiveId,
    pgmId: getPgmId,
    setPgmId,
    setStream,
    setModule,
  } = useSideBarFilesStore();
  const sidebarRef = useRef<HTMLDivElement>(null);
  const { t } = useTranslation(); // i18n
  const router = useRouter(); // router

  // const [selectedScenarioFlag, setSelectedScenarioFlag] = useState(false);
  // const [selectedScenarioData, setSelectedScenarioData] = useState<Scenario | null>(null);

  const selectedScenarioFlag = Boolean(selectedScenario?.id);
  const selectedScenarioData = selectedScenario ?? null;
  useEffect(() => {
    if (selectedScenario?.id) {
      // setSelectedScenarioFlag(true);
    } else {
      // setSelectedScenarioFlag(false);
    }
    // setSelectedScenarioData(selectedScenario);
  }, [selectedScenario]);

  const menuWithScenarios = useMemo(() => {
    const scenarioList = Array.isArray(scenarios) ? scenarios : [];

    const appendScenarios = (items: MenuItem[]): MenuItem[] => {
      return items.map((item) => {
        const children = item.children ?? [];
        const nextChildren = appendScenarios(children);

        const isLastLevelWithPgmId = !!item.pgmId && nextChildren.length === 0;

        if (!isLastLevelWithPgmId) {
          return {
            ...item,
            children: nextChildren,
          };
        }

        const scenarioChildren: ScenarioMenuItem[] =
          item.pgmId == 'SLT_M1001'
            ? scenarioList
                .filter((scenario: any) =>
                  [
                    'DEV_1000_000025_46',
                    'DEV_1000_000025_42',
                    'DEV_1000_000025_48',
                  ].includes(scenario.id),
                )
                .map((scenario: any, index: number) => ({
                  id: `scenario-${scenario.id}`,
                  code: scenario.id,
                  title: scenario.name || scenario.scenario_nm || 'Scenario',
                  level: item.level + 1,
                  stream: item.stream,
                  module: item.module,
                  pgmId: '',
                  path: `${item.path}.${index + 1}`,
                  children: [],
                  scenarioData: scenario,
                  isScenario: true,
                }))
            : [];

        return {
          ...item,
          children: scenarioChildren,
        };
      });
    };

    return appendScenarios(menu);
  }, [menu, scenarios]);

  const handleItemSelect = (
    stream: string,
    module: string,
    isLeaf: boolean,
    itemId: string,
    pgmId: string,
    scenarioData?: any,
    isScenario?: boolean,
  ) => {
    setPgmId(pgmId);
    setStream(stream);
    setModule(module);
    setActiveId(itemId);

    // if (isScenario) {
    //   setSelectedScenarioFlag(true);
    //   setSelectedScenarioData(scenarioData);
    // } else {
    //   setSelectedScenarioFlag(false);
    //   setSelectedScenarioData(null);
    // }

    onMenuClick?.(stream, module, isLeaf, pgmId, scenarioData, isScenario);
  };

  // const handleSaveScenario = async (nextScenario: any) => {
  //   const patchData = { ...nextScenario };
  //   delete patchData.name;
  //   delete patchData.nodes;
  //   delete patchData.edges;
  //   delete patchData.start_node_id;

  //   await patchScenario(patchData);

  //   const nextScenarios = (scenarios ?? []).map((item: any) =>
  //     item.id === nextScenario.id ? { ...item, ...patchData } : item,
  //   );

  //   setScenarios(nextScenarios);
  //   setSelectedScenarioData((prev: any) =>
  //     prev?.id === nextScenario.id ? { ...prev, ...patchData } : prev,
  //   );
  //   setScenarioEditOpen(false);
  // };

  return (
    <SectionArea
      ref={sidebarRef}
      sx={{
        // --- LOGIC ANIMATION WIDTH ---
        width: isOpen ? SIDEBAR_WIDTH : COLLAPSED_WIDTH,
        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        height: '100%',
        bgcolor: COLORS.common,
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '2px 0 5px rgba(0,0,0,0.03)',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        position: 'relative',
        p: 0,
        gap: 0,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: isOpen ? 'space-between' : 'center',
          p: 1,
          height: 35,
          border: `1px solid ${COLORS.blueGrey[100]}`,
          cursor: 'pointer',
          bgcolor: COLORS.common,
          '&:hover': { bgcolor: '#F9FAFB' },
        }}
      >
        {/* Title */}
        <Box
          display={'flex'}
          alignItems={'center'}
          gap={0.5}
          px={0.5}
          py={0.2}
          borderBottom={isOpen ? 0 : 1}
          borderColor={COLORS.blueGrey[100]}
          sx={{
            ml: '-10px',
            flex: 1,
            minWidth: 0,
          }}
        >
          <IconButton
            aria-label={isOpen ? 'Expand Menu Tree' : 'Collapse Menu Tree'}
            onClick={() => setIsOpen((prev) => !prev)}
          >
            {isOpen ? <LeftPanelOpenIcon /> : <LeftPanelCloseIcon />}
          </IconButton>
          <Typography
            variant="subtitle1"
            fontWeight={700}
            color={COLORS.text.primary}
            sx={{
              opacity: isOpen ? 1 : 0,
              transition: 'opacity 0.2s',
              display: isOpen ? 'block' : 'none',
            }}
          >
            {title}
          </Typography>

          <Box
            sx={{
              ml: 'auto',
              opacity: isOpen ? 1 : 0,
              transition: 'opacity 0.2s',
              display: isOpen ? 'block' : 'none',
            }}
          >
            {scenarios && selectedScenarioFlag ? (
              <Button
                size="small"
                variant="contained"
                startIcon={<Edit size={14} />}
                onClick={() => onScenarioEditClick?.(selectedScenarioData)}
                sx={{ height: 28, borderRadius: 1, textTransform: 'none' }}
              >
                {t('Edit')}
              </Button>
            ) : (
              scenarios &&
              getPgmId && (
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<Edit size={14} />}
                  onClick={() => onScenarioEditClick?.(null)}
                  sx={{ height: 28, borderRadius: 1, textTransform: 'none' }}
                >
                  {t('Add')}
                </Button>
              )
            )}
          </Box>
        </Box>
      </Box>

      {/* --- CONTENT LIST --- */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          width: SIDEBAR_WIDTH,
          scrollbarGutter: 'stable',
          '&::-webkit-scrollbar': {
            width: '6px',
          },
          '&::-webkit-scrollbar-track': {
            background: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#CFD8DC',
            borderRadius: '20px',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            backgroundColor: '#90A4AE',
          },
        }}
      >
        {isOpen ? (
          <Box sx={{ py: 0 }}>
            {loading ? (
              <Box display="flex" justifyContent="center" mt={4}>
                <CircularProgress size={24} />
              </Box>
            ) : menuWithScenarios.length === 0 ? (
              <Box p={2} textAlign="center">
                <Typography variant="body2" color="text.secondary">
                  {t('No menu items')}
                </Typography>
              </Box>
            ) : (
              <List
                component="nav"
                disablePadding
                sx={{ borderBottom: '1px solid #E5E7EB' }}
              >
                {menuWithScenarios.map((item) => (
                  <React.Fragment key={item.id}>
                    <SidebarItem
                      item={item}
                      activeId={activeId}
                      isSidebarOpen={isOpen}
                      onMenuClick={handleItemSelect}
                    />
                    <Divider sx={{ opacity: 0.5 }} />
                  </React.Fragment>
                ))}
              </List>
            )}
          </Box>
        ) : (
          <Box
            sx={{
              py: 2,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
            }}
          ></Box>
        )}
      </Box>
    </SectionArea>
  );
};

export default Sidebar;
