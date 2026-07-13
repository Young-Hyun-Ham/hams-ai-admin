import apiClient from '../apiClient';

import type { GraphStyleConfig } from '@/lib/types/graphStyle';

const API_PREFIX = '/graph-public';

// ──────────────────────────────────────────────
// Mock data — will be replaced with real API calls
// ──────────────────────────────────────────────

const MOCK_GRAPH_STYLE_CONFIG: GraphStyleConfig = {
  nodeTypeStyles: {
    stream: {
      bg: '#2a2f55',
      color: '#ffffff',
      border: '2px solid rgba(108, 99, 255, 0.4)',
    },
    module: {
      bg: '#3f4585',
      color: '#ffffff',
      border: '2px solid rgba(121, 134, 203, 0.5)',
    },
    process: {
      bg: '#ffffff',
      border: '2px solid #dde1f0',
    },
    rule: {
      bg: '#f8f9ff',
      color: '#4b5bab',
      border: '2px solid rgba(92,107,192,0.3)',
    },
  },

  lineTypeConfigs: {
    CURVED: {
      color: '#263238',
      strokeWidth: 1.5,
      pathType: 'bezier',
    },
    RIGHTANGLED: {
      color: '#1a1d36',
      strokeWidth: 2,
      pathType: 'step',
    },
    DOTTED: {
      color: '#ef6c00',
      strokeWidth: 1,
      pathType: 'bezier',
      strokeDasharray: '4, 4',
    },
    DASHED: {
      color: '#7986cb',
      strokeWidth: 1.5,
      pathType: 'bezier',
      strokeDasharray: '6, 4',
    },
    DEFAULT: {
      color: '#7986cb',
      strokeWidth: 1.5,
      pathType: 'bezier',
    },
  },

  edgeStyles: {
    CONSISTS_OF: {
      label: 'CONSISTS_OF',
      color: '#263238',
      strokeWidth: 1.5,
      pathType: 'bezier',
    },
    PROVIDES_FUNCTION: {
      label: 'PROVIDES_FUNCTION',
      color: '#7986cb',
      strokeWidth: 1.5,
      pathType: 'bezier',
    },
    DESCRIBED_IN: {
      label: 'DESCRIBED_IN',
      color: '#7986cb',
      strokeWidth: 1.5,
      pathType: 'bezier',
    },
    PRECEDES: {
      label: 'PRECEDES',
      color: '#1a1d36',
      strokeWidth: 2,
      pathType: 'step',
    },
    GOVERNS: {
      label: 'GOVERNS',
      color: '#ef6c00',
      strokeWidth: 1,
      pathType: 'bezier',
      strokeDasharray: '4, 4',
    },
    RELATED_TO: {
      label: 'RELATED_TO',
      color: '#7986cb',
      strokeWidth: 1.5,
      pathType: 'bezier',
      strokeDasharray: '6, 4',
    },
    FLOWS_TO: {
      label: 'FLOWS_TO',
      color: '#7986cb',
      strokeWidth: 1.5,
      pathType: 'bezier',
    },
    MANDATORY_FOR: {
      label: 'MANDATORY_FOR',
      color: '#7986cb',
      strokeWidth: 1.5,
      pathType: 'bezier',
    },
    VALIDATES_WITH: {
      label: 'VALIDATES_WITH',
      color: '#7986cb',
      strokeWidth: 1.5,
      pathType: 'bezier',
    },
  },

  nodeCategoryColors: [
    { category: 'Customer', color: '#1c6de7' },
    { category: 'Booking', color: '#10b981' },
    { category: 'Container', color: '#f59e0b' },
    { category: 'Terminal', color: '#ef4444' },
    { category: 'Billing', color: '#0ea5e9' },
    { category: 'Delivery_Order', color: '#06b6d4' },
    { category: 'Commercial', color: '#3b82f6' },
    { category: 'Customer Service', color: '#10b981' },
    { category: 'Logistics', color: '#f59e0b' },
  ],

  edgeColorDefault: '#cbd5e1',
};

// ──────────────────────────────────────────────
// Service methods
// ──────────────────────────────────────────────

/**
 * Fetch graph style configuration.
 *
 * Currently returns mock data.
 * TODO: Replace with real API call when backend is ready:
 *   return apiClient.get<GraphStyleConfig>(`${API_PREFIX}/styles`);
 */
const getGraphStyleConfig = async (): Promise<GraphStyleConfig> => {
  // Simulate network delay for realistic behavior during development
  return Promise.resolve(MOCK_GRAPH_STYLE_CONFIG);
};

export const graphStyleService = {
  getGraphStyleConfig,
};
