import { useState, useCallback, useMemo } from 'react';

import { CommonUdcInput, CommonUdcOutput } from '@/lib/types/commonCode';
import { commonCodeService } from '@/lib/api/services/commonCodeService';

/**
 * Custom hook for managing program data fetching and state
 * @param options - Configuration options
 */
export const useCommonUdcs = (props: CommonUdcInput) => {
  const [bizDatas, setBizDatas] = useState<CommonUdcOutput[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const getData = useMemo(() => {
    return commonCodeService.getDataCommonUdc;
  }, []);

  /**
   * Search programs with the given parameters
   */
  const searchDatas = useCallback(
    async (params: CommonUdcInput): Promise<CommonUdcOutput[]> => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await getData(params);

        setBizDatas(response);
        setTotalCount(response.length);
        return response;
      } catch (err) {
        const error =
          err instanceof Error
            ? err
            : new Error('Failed to search common udc ');
        setError(error);
        setBizDatas([]);
        setTotalCount(0);
        throw error;
      } finally {
        setIsLoading(false);
      }
    },
    [getData],
  );

  /**
   * Clear search results
   */
  const clearDatas = useCallback(() => {
    setBizDatas([]);
    setTotalCount(0);
    setError(null);
  }, []);

  return {
    // State
    bizDatas,
    totalCount,
    isLoading,
    error,

    // Actions
    searchDatas,
    clearDatas,
  };
};

export default useCommonUdcs;
