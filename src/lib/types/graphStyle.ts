/**
 * Types for graph visual styling configuration.
 * These types define the shape of data returned by the graphStyleService.
 * When the API is ready, the mock data will be replaced with real API calls
 * but the types will remain the same.
 */

export interface NodeTypeStyle {
  bg: string;
  color?: string;
  border?: string;
}

export interface LineTypeConfig {
  color: string;
  strokeWidth: number;
  pathType: 'bezier' | 'step';
  strokeDasharray?: string;
}

export interface EdgeStyleConfig {
  label: string;
  color: string;
  strokeWidth: number;
  pathType: 'bezier' | 'step';
  strokeDasharray?: string;
}

export interface NodeCategoryColor {
  category: string;
  color: string;
}

export interface GraphStyleConfig {
  nodeTypeStyles: Record<string, NodeTypeStyle>;
  lineTypeConfigs: Record<string, LineTypeConfig>;
  edgeStyles: Record<string, EdgeStyleConfig>;
  nodeCategoryColors: NodeCategoryColor[];
  edgeColorDefault: string;
}
