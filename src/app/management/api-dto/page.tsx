'use client';

import { useEffect, useState, useCallback } from 'react';
import { Box } from '@mui/material';
import { useRouter } from 'next/navigation';

import DtoListTable from './components/DtoListTable';
import DtoListSearchArea from './components/DtoListSearchArea';

import { useApiMainStore } from '@/app/management/api-main/utils/apiMainStore';
import { useSideBarFilesStore } from '@/lib/store/filesStore';
import Sidebar from '@/app/management/files/components/SideBarMenuUploadFile';
import { AppLoadingOverlay } from '@/components/common/AppLoadingOverlay';
import SectionArea from '@/components/common/SectionArea';
import {
  getListApiDtoAgent,
  getListDto,
} from '@/lib/api/services/apiDtoService';
import { SchemaRequestDto, ApiDtoList } from '@/lib/types/apiDto';

type ProgramOption = {
  value: string;
  label: string;
};

export default function Main() {
  const [loading, setLoading] = useState(false);
  const { setMenuType, pgmId } = useSideBarFilesStore();
  const [menuOptionDto, setMenuOptionDto] = useState<ProgramOption[]>([]);

  const [dtoNmSelected, setDtoNmSelected] = useState<string>('');
  const [total, setTotal] = useState(0);
  const [apiList, setApiList] = useState<ApiDtoList[]>([]);
  const router = useRouter();
  const setApiMainParams = useApiMainStore((s) => s.setApiMainParams);

  const handleDoubleClicked = useCallback(
    async (api_defn_id: string) => {
      setApiMainParams({
        routerId: '',
        apiId: api_defn_id,
        userQuestion: '',
        paramSetId: '',
      });
      router.push(`/management/api-main`);
    },
    [router],
  );

  const handleClick = (
    stream: string,
    module: string,
    isLeaf: boolean,
    pgmId: string,
  ) => {
    if (!isLeaf) return;
    fetchAllDto(pgmId);
    fetchAllDtoList(pgmId, 'all', 0, 50);
  };

  useEffect(() => {
    if (pgmId) {
      fetchAllDto(pgmId);
      fetchAllDtoList(pgmId, 'all', 0, 50);
    } else {
      setMenuOptionDto([]);
      setDtoNmSelected('');
      setApiList([]);
      setTotal(0);
    }
  }, [pgmId]);

  const onDtoChange = useCallback((dtoName: string) => {
    setDtoNmSelected(dtoName);
  }, []);

  const fetchAllDtoList = useCallback(
    async (programId: string, dtoNm: string, skip: number, limit: number) => {
      if (!programId) return;
      try {
        setLoading(true);
        const dtoName = dtoNm === 'all' ? '' : dtoNm;

        const requestDto: SchemaRequestDto = {
          skip: skip,
          limit: limit,
          program_id: programId,
          dto_nm: dtoName,
        };
        const raw = await getListApiDtoAgent(requestDto);
        if (raw) {
          setTotal(raw.total);
          const data = raw.dtos.map((item, i: number) => ({
            id: i + 1,
            api_defn_id: item.api_defn_id,
            module_name: item.module_name,
            menuId: item.menuId,
            endpoint: item.endpoint,
            reqDtoName: item.reqDtoName,
            resDtoName: item.resDtoName,
            scenarios: item.scenarios,
            scenariosSelected:
              item.scenarios.length > 0 ? item.scenarios[0].prmtSetId : '',
            lcl_upd_dt: item.lcl_upd_dt,
          }));
          setApiList(data);
        }
      } catch (e) {
        console.error('Fetch all programs failed', e);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  const handleSubmit = useCallback(
    (dtoNm: string, skip: number, limit: number) => {
      fetchAllDtoList(pgmId, dtoNm, skip, limit);
    },
    [pgmId, fetchAllDtoList],
  );

  const fetchAllDto = useCallback(async (program_id: string) => {
    try {
      const raw = await getListDto(program_id);
      const res = (raw ?? []) as Array<{
        api_dto_id: string;
        api_dto_nm: string;
      }>;

      const options: ProgramOption[] = [{ value: 'all', label: 'All' }];
      res?.forEach((p: any) => {
        options.push({
          value: p.api_dto_id,
          label: p.api_dto_nm,
        });
      });

      setMenuOptionDto(options);
    } catch (e) {
      console.error('Fetch all dto failed', e);
    }
  }, []);

  useEffect(() => {
    try {
      setLoading(true);
      setMenuType('DTO');
    } catch (e) {
      console.error('Fetch all menu failed', e);
    } finally {
      setLoading(false);
    }
  }, [setMenuType]);

  return (
    <Box
      display={'flex'}
      flexDirection={'column'}
      height={'100%'}
      sx={{ minHeight: 0, gap: 1.5 }}
    >
      <AppLoadingOverlay loading={loading} />
      <Box
        sx={{
          display: 'flex',
          flex: 1,
          minHeight: 0,
          gap: 1,
        }}
      >
        <Box>
          <Sidebar title="UI" onMenuClick={handleClick} />
        </Box>
        <Box display={'flex'} flexDirection={'column'} flex={1} gap={1}>
          <DtoListSearchArea
            menuOptionDto={menuOptionDto}
            handleSubmit={handleSubmit}
            onDtoChange={onDtoChange}
          />
          <SectionArea
            sx={{
              gap: 1.5,
              p: 1,
              '& .ag-header': {
                borderTop: '1px solid #e0e0e0',
                backgroundColor: 'white',
              },
              '& .ag-root-wrapper': {
                border: 'none',
                borderRadius: 0,
              },
            }}
          >
            <DtoListTable
              rowData={apiList}
              total={total}
              dtoNmSelected={dtoNmSelected}
              handleDoubleClicked={handleDoubleClicked}
              handleSubmit={handleSubmit}
            />
          </SectionArea>
        </Box>
      </Box>
    </Box>
  );
}
