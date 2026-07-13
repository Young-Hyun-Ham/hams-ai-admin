import apiClient from '../apiClient';

import {
  ChatResponse,
  ChatMessageV2,
  Coversation,
  ChunkURLResponse,
  TrackingData,
  AnalysisLogReq,
} from '@/lib/types/chat_v2';

const API_PREFIX_CHAT = '/chat-retrieval';

const sendChatMessage = async (data: ChatMessageV2): Promise<ChatResponse> => {
  return apiClient.post(API_PREFIX_CHAT + '/prediction2', data);
};

const getThreadHistory = async (): Promise<Coversation[]> => {
  return apiClient.get(API_PREFIX_CHAT + '/thread-history');
};

const getMessageHistory = async (threadId: string): Promise<ChatResponse[]> => {
  const requestParams = new URLSearchParams({
    thread_id: threadId,
  });
  return apiClient.get(API_PREFIX_CHAT + '/message-history', {
    params: requestParams,
  });
};

const renameThreadItem = async (params: {
  conv_id: string;
  name: string;
}): Promise<void> => {
  const requestBody = {
    conv_id: params.conv_id,
    name: params.name,
  };
  return apiClient.put(API_PREFIX_CHAT + '/rename-thread', requestBody);
};

const deleteThreadItem = async (conv_id: string): Promise<void> => {
  return apiClient.delete(API_PREFIX_CHAT + `/delete-thread/${conv_id}`);
};

const getChunkURL = async (chunkID: string): Promise<ChunkURLResponse> => {
  const requestParams = new URLSearchParams({
    chunk_id: chunkID,
  });
  return apiClient.get(API_PREFIX_CHAT + '/chunk-url', {
    params: requestParams,
  });
};

const getDataTracking = async (agtSessId: string): Promise<TrackingData> => {
  const requestParams = new URLSearchParams({
    sess_id: agtSessId,
  });
  return apiClient.get(API_PREFIX_CHAT + '/data-tracking', {
    params: requestParams,
  });
};

const insertAnalysisLog = async (
  analysisLog: AnalysisLogReq,
): Promise<void> => {
  return apiClient.post(API_PREFIX_CHAT + '/analysis-log', analysisLog);
};

const getAnalysisLog = async (
  convId: string,
  chatId: string,
  answerSeq: number,
): Promise<AnalysisLogReq | null> => {
  const requestParams = new URLSearchParams({
    conv_id: convId,
    conv_msg_id: chatId,
    answer_seq: answerSeq?.toString() || '0',
  });
  return apiClient.get(API_PREFIX_CHAT + '/analysis-log', {
    params: requestParams,
  });
};

export const chatService = {
  sendChatMessage,
  getThreadHistory,
  renameThreadItem,
  deleteThreadItem,
  getMessageHistory,
  getChunkURL,
  getDataTracking,
  insertAnalysisLog,
  getAnalysisLog,
};
