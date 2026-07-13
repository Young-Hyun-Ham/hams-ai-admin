import apiClient from '../apiClient';

import {
  BizkeyProgram,
  DataListRes,
  DataListRow,
  ExpandQuestionRes,
  ExpandRow,
  FilterState,
  IntentCombobox,
  SuggestWordRes,
  WordDataRes,
  WordRow,
  IntentActionInfoRes,
  IntentActionInfoSave,
} from '@/lib/types/intent';

const API_PREFIX_APIS = '/intents';

const cleanParam = (val: string | undefined | null) => {
  if (val === 'all' || val === '' || val === null || val === undefined) {
    return undefined;
  }
  return val;
};

const getListExpandQuestion = async (params: {
  id: string;
}): Promise<ExpandRow[]> => {
  const res = await apiClient.get<ExpandQuestionRes[]>(
    API_PREFIX_APIS + `/expand-question/${params.id}`,
  );
  const data = Array.isArray(res) ? res : (res?.data ?? []);

  return data.map((item) => ({
    id: item.intt_seq,
    intentId: item.intt_id,
    expandQuestion: item.intt_txt_val,
    flag: 'I',
  }));
};

const getListWordData = async (params: { id: string }): Promise<WordRow[]> => {
  const res = await apiClient.get<WordDataRes[]>(
    API_PREFIX_APIS + `/word-data/${params.id}`,
  );
  const data = Array.isArray(res) ? res : (res?.data ?? []);

  return data.map((item) => ({
    id: item.intt_seq,
    intentId: item.intt_id,
    showWordData: item.dmn_tag_nm,
    wordData: item.dmn_tag_nm,
    wordId: item.dmn_tag_id,
    flag: 'I',
  }));
};

const getIntentCombobox = async (params: {
  par_menu_id?: string;
  lvl?: number;
  menu_type_cd: string;
}): Promise<IntentCombobox[]> => {
  const requestParams = new URLSearchParams({
    menu_type_cd: params.menu_type_cd,
  });
  if (params.par_menu_id) requestParams.set('par_menu_id', params.par_menu_id);
  if (params.lvl) requestParams.set('lvl', params.lvl.toString());

  return apiClient.get(API_PREFIX_APIS + '/intent-combobox', {
    params: requestParams,
  });
};

const getIntentDataList = async (
  params: FilterState,
): Promise<DataListRow[]> => {
  const requestParams = new URLSearchParams();
  if (params.stream && params.stream !== 'all')
    requestParams.set('strm_cd', params.stream);
  if (params.module && params.module !== 'all')
    requestParams.set('mod_cd', params.module);
  if (params.pageTitle && params.pageTitle !== 'all')
    requestParams.set('pgm_nr', params.pageTitle);
  if (params.search) requestParams.set('search_term', params.search);

  const res = await apiClient.get<DataListRes[]>(API_PREFIX_APIS, {
    params: requestParams,
  });

  const data = Array.isArray(res) ? res : (res?.data ?? []);

  return data.map((item: DataListRes, index) => ({
    id: index.toString(),
    type: item.agt_tp,
    typeCd: item.agt_tp_cd,
    intentId: item.intt_id,
    mainQuestion: item.intt_txt_val,
    processId: item.process_id,
    flag: 'I',
  }));
};

const batchDataForIntent = async (data: any): Promise<void> => {
  return apiClient.post(API_PREFIX_APIS + '/batch', data);
};

const getWordDataByName = async (
  wordData: string,
): Promise<SuggestWordRes[]> => {
  return apiClient.get(API_PREFIX_APIS + `/suggest-word-data/${wordData}`);
};

const getBizKeyProgram = async (
  strmCd?: string,
  modCd?: string,
): Promise<BizkeyProgram[]> => {
  const requestParams = new URLSearchParams();
  if (strmCd && strmCd !== 'all') requestParams.set('strm_cd', strmCd);
  if (modCd && modCd !== 'all') requestParams.set('mod_cd', modCd);
  return apiClient.get(API_PREFIX_APIS + '/bizkey-program', {
    params: requestParams,
  });
};

const getIntentActionInfo = async (
  hiera_id: string,
  trgt_cd: string,
): Promise<IntentActionInfoRes> => {
  const requestParams = {
    hiera_id: cleanParam(hiera_id),
    trgt_cd: cleanParam(trgt_cd),
  };

  return apiClient.get(`${API_PREFIX_APIS}/intent_action_info`, {
    params: requestParams,
  });
};

const upsertIntentAction = async (
  data: IntentActionInfoSave,
): Promise<void> => {
  return apiClient.post(`${API_PREFIX_APIS}/action-upsert`, data);
};

export const intentService = {
  getListExpandQuestion,
  getListWordData,
  getIntentCombobox,
  getIntentDataList,
  batchDataForIntent,
  getWordDataByName,
  getBizKeyProgram,
  getIntentActionInfo,
  upsertIntentAction,
};
