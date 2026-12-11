import api from "./axios";
import type { RecognitionDocument } from "@/types/recognition";
import type { ApiResponse } from "@/types";
export const recognitionApi = {
  get: () => api.get<ApiResponse<RecognitionDocument>>("/api/recognition/admin"),
  save: (data: RecognitionDocument) => api.put<ApiResponse<RecognitionDocument>>("/api/recognition/admin", data),
};
