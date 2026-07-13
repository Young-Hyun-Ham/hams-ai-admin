import { useState, useCallback, useMemo } from 'react';

import {
  ProgramQueryParams,
  Program,
  ProgramsResponse,
} from '../../../../lib/types/program';
import { uiProgramService } from '../../../../lib/api/services/uiProgramService';
import { getPrograms } from '../../../../lib/api/services/adminProgramService';

/**
 * Data type for determining which service to use
 */
export type DataType = 'C' | 'M'; // C = Chunk, M = Menu

/**
 * Options for the usePrograms hook
 */
interface UseProgramsOptions {
  dataType?: DataType;
}

/**
 * Custom hook for managing program data fetching and state
 * @param options - Configuration options
 * @param options.dataType - Type of data: 'P' for programs (default), 'C' for chunks, 'M' for menu (uses program service)
 */
export const usePrograms = (options?: UseProgramsOptions) => {
  const { dataType = 'P' } = options || {};

  const [programs, setPrograms] = useState<Program[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Select the appropriate service based on dataType
  const getProgramData = useMemo(() => {
    // 'C' uses chunk service, 'M' use program service
    return dataType === 'C' ? uiProgramService.getUiPrograms : getPrograms;
  }, [dataType]);

  /**
   * Search programs with the given parameters
   */
  const searchPrograms = useCallback(
    async (params: ProgramQueryParams): Promise<ProgramsResponse> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await getProgramData(params);

        // Convert/transform response items before setting to state
        const convertedItems = response.items.map((item) => ({
          ...item,
          // Add any additional conversion logic here
          // Example: normalize data, add computed fields, etc.
        }));

        setPrograms(convertedItems);
        setTotalCount(response.total);
        return {
          ...response,
          items: convertedItems,
        };
      } catch (err) {
        const error =
          err instanceof Error ? err : new Error('Failed to search programs');
        setError(error);
        setPrograms([]);
        setTotalCount(0);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [getProgramData],
  );

  /**
   * Clear search results
   */
  const clearPrograms = useCallback(() => {
    setPrograms([]);
    setTotalCount(0);
    setError(null);
  }, []);

  return {
    // State
    programs,
    totalCount,
    isLoading,
    error,
    dataType, // Expose current dataType

    // Actions
    searchPrograms,
    clearPrograms,
  };
};

export default usePrograms;
