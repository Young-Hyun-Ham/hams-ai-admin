import apiClient from '../apiClient';

import { GetUsers, UserSearchParams, UsersReq } from '@/lib/types/user';

const API_PREFIX_LANG = '/users';

//유저 조회
const getUsers = async (params: UserSearchParams): Promise<GetUsers[]> => {
  return apiClient.get(API_PREFIX_LANG, {
    params: params,
  });
};

//유저 삭제
const deleteUsers = async (data: string[]): Promise<void> => {
  return apiClient.delete(API_PREFIX_LANG + '/delete', { data: data });
};

//유저 저장
const upsertUsers = async (data: UsersReq): Promise<void> => {
  return apiClient.post(API_PREFIX_LANG + '/save', data);
};

//유저 패스워드 초기화
const resetPwd = async (data: string[]): Promise<void> => {
  const requestParams = new URLSearchParams({
    users: data.join(','), // Convert array to comma-separated string
  });

  return apiClient.get(API_PREFIX_LANG + '/resetPwd', {
    params: requestParams,
  });
};

export const userService = {
  getUsers: getUsers,
  deleteUsers: deleteUsers,
  upsertUsers: upsertUsers,
  resetPwd: resetPwd,
};
