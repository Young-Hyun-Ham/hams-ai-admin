import { useState, useEffect, useMemo } from 'react';
import { MarkerType } from '@xyflow/react';

import { graphStyleService } from '@/lib/api/services';
import type {
  GraphStyleConfig,
  NodeTypeStyle,
  EdgeStyleConfig,
} from '@/lib/types/graphStyle';

/**
 * Hook to fetch and provide graph style configuration.
 *
 * Returns the styling config (node types, edge styles, etc.) along with
 * a helper `getEdgeStyle()` function that formats edge styles for ReactFlow.
 *
 * Currently backed by mock data; will seamlessly switch to real API
 * once the backend endpoint is available — no consumer changes needed.
 */
export function useGraphStyles() {
  const [config, setConfig] = useState<GraphStyleConfig | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const fetchStyles = async () => {
      try {
        const data = await graphStyleService.getGraphStyleConfig();
        if (!cancelled) {
          setConfig(data);
        }
      } catch (error) {
        console.error('Failed to fetch graph style config:', error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    fetchStyles();
    return () => {
      cancelled = true;
    };
  }, []);

  // Derived values — only recalculated when config changes
  const nodeTypeStyles: Record<string, NodeTypeStyle> = useMemo(
    () => config?.nodeTypeStyles ?? {},
    [config],
  );

  const edgeStyles: Record<string, EdgeStyleConfig> = useMemo(
    () => config?.edgeStyles ?? {},
    [config],
  );

  const edgeColorDefault = config?.edgeColorDefault ?? '#cbd5e1';

  const nodeCategoryColors: Record<string, string> = useMemo(() => {
    if (!config) return {};
    return Object.fromEntries(
      config.nodeCategoryColors.map((c) => [c.category, c.color]),
    );
  }, [config]);

  /**
   * Format an edge style key into ReactFlow-compatible edge props.
   */
  const getEdgeStyle = useMemo(() => {
    return (type: string) => {
      const cfg = edgeStyles[type];
      if (!cfg) {
        return {
          style: { stroke: edgeColorDefault, strokeWidth: 2 },
          markerEnd: { type: MarkerType.ArrowClosed, color: edgeColorDefault },
          label: type,
          data: { pathType: 'bezier' },
        };
      }
      return {
        style: {
          stroke: cfg.color,
          strokeWidth: cfg.strokeWidth,
          strokeDasharray: cfg.strokeDasharray,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: cfg.color,
        },
        label: cfg.label,
        data: {
          pathType: cfg.pathType,
        },
      };
    };
  }, [edgeStyles, edgeColorDefault]);

  return {
    loading,
    nodeTypeStyles,
    edgeStyles,
    edgeColorDefault,
    nodeCategoryColors,
    getEdgeStyle,
  };
}
