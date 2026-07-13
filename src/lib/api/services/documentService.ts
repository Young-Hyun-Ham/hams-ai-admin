import apiClient from '../apiClient';

import {
  OriginalFileGroup,
  OriginalDocumentFile,
  ApiFileItem,
  ManageGroupParams,
  ManageSaveChunkParams,
} from '@/lib/types/document';

const API_PREFIX_FILES = '/files-upload';
const API_PREFIX_NX_PRGM = '/ui-pgm';

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '';
  return dateStr.split('T')[0];
};

const mapGroup = (item: any): OriginalFileGroup => {
  const status = statusMap[item.fil_prcs_cd];

  return {
    grpId: item.fil_grp_id,
    grpName: item.fil_grp_nm,
    totalFile: item.file_count || (item.files?.length ?? 0),
    creDate: item.cre_dt ? item.cre_dt.split('T')[0] : '',
    owner: item.cre_usr_id,
    status,
    favorite: false,
  };
};

const statusMap: Record<string, string> = {
  N: 'New',
  P: 'Processing',
  S: 'Success',
  F: 'Fail',
  W: 'Waiting',
};

const mapFile = (item: ApiFileItem): OriginalDocumentFile => ({
  fileId: item.fil_id,
  fileName: item.orig_fil_nm,
  description: item.orig_fil_des,
  grpId: item.fil_grp_id,
  grpName: item.fil_grp_nm,
  creDate: formatDate(item.cre_dt),
  owner: item.cre_usr_id,
  tCd: item.t_cd,
  strmCd: item.strm_cd,
  modCd: item.mod_cd,
  pgmNm: item.pgm_nm,
  status: statusMap[item.fil_prcs_cd],
  docTpCd: item.docu_fil_tp_cd,
  docCtgyCd: item.docu_fil_ctgy_cd,
  origFilCntnTp: item.orig_fil_cntn_tp,
  thumbNail: item.access_url,
});

export const DocumentService = {
  async getDocuments(
    filter?: any,
    groupPage = 1,
    groupLimit = 12,
    filePage = 1,
    fileLimit = 12,
  ) {
    const groupSkip = (groupPage - 1) * groupLimit;
    const fileSkip = (filePage - 1) * fileLimit;
    const params = {
      ...filter,
      group_skip: groupSkip,
      group_limit: groupLimit,
      file_skip: fileSkip,
      file_limit: fileLimit,
    };
    const response = await apiClient.get(`${API_PREFIX_FILES}`, {
      params,
    });
    const data = response as unknown as any;
    const rawFiles = data.files.items || [];
    const ungroupedFiles = rawFiles.filter((x: any) => x.fil_grp_id === null);
    const paginatedFiles = ungroupedFiles.slice(fileSkip, fileSkip + fileLimit);
    return {
      groups: {
        items: (data.groups.items || []).map(mapGroup),
        total: data.groups.total || 0,
      },
      files: {
        items: (paginatedFiles || []).map(mapFile),
        total: ungroupedFiles.length || 0,
      },
    };
  },

  async getNxPgmManagement(programId: string) {
    try {
      const response = await apiClient.get(API_PREFIX_NX_PRGM, {
        params: {
          pgm_id: programId,
        },
      });

      const data = response as unknown as any;
      return data.items || [];
    } catch (error) {
      //console.error('Failed to fetch program list', error);
      return [];
    }
  },

  async getGroupById(grpId: string) {
    const response = await apiClient.get(`${API_PREFIX_FILES}/groups/${grpId}`);
    const data = response as unknown as any;
    const files = data.items;
    return {
      files: (files || []).map(mapFile),
      totalFiles: data.total,
    };
  },

  async manageGroup(actions: ManageGroupParams) {
    const payload = {
      create:
        actions.create?.map((item) => ({
          fil_grp_nm: item.name,
        })) || [],

      update:
        actions.update?.map((item) => ({
          fil_grp_id: item.id,
          fil_grp_nm: item.name,
        })) || [],

      delete: actions.delete || [],
    };
    const data = await apiClient.post(
      `${API_PREFIX_FILES}/groups/batch`,
      payload,
    );
    return data;
  },

  async saveChunk(actions: ManageSaveChunkParams) {
    const payload = {
      update:
        actions.update?.map((item) => ({
          fil_id: item.fil_id,
        })) || [],
    };
    const data = await apiClient.post(
      `${API_PREFIX_FILES}/chunk/batch`,
      payload,
    );
    return data;
  },

  async unGroupById(grpId: string) {
    return await apiClient.post(`${API_PREFIX_FILES}/groups/ungroup/${grpId}`);
  },

  async manageFiles(payload: {
    create?: any[];
    update?: {
      fil_id: string;
      orig_fil_nm?: string;
      fil_grp_id?: string | null;
    }[];
    delete?: string[];
  }) {
    return apiClient.post(`${API_PREFIX_FILES}/batch`, payload);
  },

  async uploadFiles(fileItems: OriginalDocumentFile[]) {
    const formData = new FormData();

    fileItems.forEach((item) => {
      if (item.rawFile) {
        formData.append('files', item.rawFile);
        const infoPayload = {
          mod_cd: item.modCd || null,
          strm_cd: item.strmCd || null,
          pgm_nm: item.pgmNm || null,
          docu_fil_ctgy_cd: item.docCtgyCd || null,
          orig_fil_des: item.description || null,
          fil_grp_id: item.grpId || null,
        };

        formData.append('infos', JSON.stringify(infoPayload));
      }
    });
    // console.log('=== CHECK FORM DATA ===');
    // for (const pair of formData.entries()) {
    //   console.log(pair[0] + ', ' + pair[1]);
    // }
    return apiClient.post(`${API_PREFIX_FILES}`, formData, {
      headers: {
        'Content-Type': null,
      },
    });
  },
  async checkGroupNameExists(grpNm: string) {
    try {
      const res = await apiClient.get(
        `${API_PREFIX_FILES}/groups/name_exists/${grpNm}`,
      );
      const data = res as unknown as any;
      if (data && data.total > 0 && data.items && data.items.length > 0) {
        return data.items[0].fil_grp_id;
      }
      return null;
    } catch (error) {
      //console.error('Error checking group existence', error);
      return null;
    }
  },

  async checkFileNameExists(fileName: string): Promise<string | null> {
    const encodedName = encodeURIComponent(fileName);
    try {
      const res = await apiClient.get(
        `${API_PREFIX_FILES}/file_name_exists/${encodedName}`,
      );
      const data = res as unknown as any;
      if (data && data.total > 0 && data.items && data.items.length > 0) {
        return data.items[0].fil_id;
      }
      return null;
    } catch (error) {
      console.error('Error checking file existence', error);
      return null;
    }
  },

  async downloadFile(fileId: string) {
    return apiClient.get(`${API_PREFIX_FILES}/download-single/${fileId}`, {
      responseType: 'blob',
    });
  },

  async downloadGroup(grpId: string) {
    return apiClient.get(`${API_PREFIX_FILES}/download-group/${grpId}`, {
      responseType: 'blob',
    });
  },

  async getStreamMenuTree(rootId: string) {
    return apiClient.get(`${API_PREFIX_FILES}/menu-manual/${rootId}`);
  },
};
