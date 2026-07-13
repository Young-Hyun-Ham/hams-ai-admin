import type React from 'react';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined';
import ShowChartIcon from '@mui/icons-material/ShowChart';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import { COLORS } from '@/lib/theme';

/* =====================================================
 * Template Type Definitions
 * ===================================================== */

export type TemplateTypeCode = 'TXT' | 'TBL' | 'CHT' | 'DSH';

export type TemplateSubTypeCode =
  | 'BAR'
  | 'LIN'
  | 'BUBBLE'
  | 'PIE'
  | 'BASIC'
  | 'ADVANCED'
  | 'INF'
  | 'NAVIGATIONAL'
  | 'REPORT'
  | 'RAD';

export type TemplateChipType = TemplateTypeCode | TemplateSubTypeCode;

/* =====================================================
 * Template Configuration
 * ===================================================== */

/**
 * Configuration for Template Chips
 * Left codes include icons, right codes are text-only
 */
export const TEMPLATE_TYPE_CONFIG: Record<
  TemplateChipType,
  {
    background: string;
    iconColor?: string;
    Icon?: React.ElementType;
  }
> = {
  /* Primary Categories */
  TXT: {
    background: COLORS.grey[100],
    iconColor: COLORS.agent.pim.main,
    Icon: DescriptionOutlinedIcon,
  },
  TBL: {
    background: COLORS.grey[100],
    iconColor: COLORS.agent.chat.main,
    Icon: TableChartOutlinedIcon,
  },
  CHT: {
    background: COLORS.grey[100],
    iconColor: COLORS.agent.retrieval.main,
    Icon: ShowChartIcon,
  },
  DSH: {
    background: COLORS.grey[100],
    iconColor: COLORS.agent.tbd.main,
    Icon: DashboardOutlinedIcon,
  },

  /* Detail Categories */
  BAR: {
    background: COLORS.agent.retrieval.background,
  },
  LIN: {
    background: COLORS.agent.retrieval.background,
  },
  BUBBLE: {
    background: COLORS.agent.retrieval.background,
  },
  PIE: {
    background: COLORS.agent.retrieval.background,
  },
  BASIC: {
    background: COLORS.agent.chat.background,
  },
  ADVANCED: {
    background: COLORS.agent.chat.background,
  },
  INF: {
    background: COLORS.agent.pim.background,
  },
  NAVIGATIONAL: {
    background: COLORS.agent.pim.background,
  },
  REPORT: {
    background: COLORS.agent.pim.background,
  },
  RAD: {
    background: COLORS.agent.pim.background,
  },
};

/* =====================================================
 * Data Models & Interfaces
 * ===================================================== */

/**
 * Grid Row data structure for Agent management
 */
export interface AgentGridRow {
  id: string;
  agentName: string;
  description: string;
  temp_id?: string;
  temp_tp_cd?: string;
  temp_tp_nm?: string;
  temp_nm?: string;
  customFormatCount: number;
  _isNew: boolean;
  _isEdit: boolean;
}

export interface EndpointGridRow {
  id: string;
  endPoint: string;
  intentId: string;
  intentTil?: string;
}

export interface CustomFormatGridRow {
  temp_mapp_id: string;
  agt_trgt_tp_cd: string;
  trgt_id: string;
  api_endpt_addrs: string;
  temp_id: string;
  temp_tp_cd?: string;
  temp_tp_nm?: string;
  temp_nm?: string;
  _isNew: boolean;
  _isEdit: boolean;
}
/**
 * Database mapping and Template info structures
 */
export interface NxTempMapp {
  agt_trgt_tp_cd: string;
  temp_id: string;
  df_yn: 'Y' | 'N';
  desc?: string;
}

export interface TemplateInfo {
  tempId: string;
  tempType: TemplateTypeCode;
  tempName: string;
  dfYn: 'Y' | 'N';
}

export interface DefaultTemplateDisplay {
  tempId: string;
  label: string;
}

export interface TemplateItem {
  temp_prvw_cntn?: string;
  temp_tp_cd: TemplateTypeCode;
  temp_tp_nm?: string;
  temp_tp_dtl_cd: TemplateSubTypeCode;
  temp_tp_sub_nm?: string;
  temp_nm: string;
  temp_id?: string;
}

/* =====================================================
 * API Response & Request Interfaces
 * ===================================================== */

interface AgentRes {
  temp_mapp_id: string;
  agt_trgt_tp_cd: string;
  trgt_id: string;
  temp_id: string;
  df_yn?: string;
  use_yn?: string;
}

interface CustomFormatRes {
  temp_mapp_id: string;
  agt_trgt_tp_cd: string;
  trgt_id: string;
  api_endpt_addrs: string;
  temp_id: string;
  df_yn?: string;
  use_yn?: string;
}

interface AgentListResponse {
  total: number;
  gridData: AgentRes[];
  customFormat: CustomFormatRes[];
}

interface AgentMappingItem {
  temp_mapp_id?: string;
  agt_trgt_tp_cd: string;
  trgt_id: string;
  api_endpt_addrs?: string;
  temp_id: string;
  df_yn?: string;
  use_yn?: string;
}

interface AgentMappingRequest {
  create: AgentMappingItem[];
  update: AgentMappingItem[];
  delete_agents: string[];
  delete_cus_fmt_ids: string[];
}

export type {
  AgentRes,
  AgentListResponse,
  AgentMappingItem,
  AgentMappingRequest,
};
