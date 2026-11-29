import { client } from "./client";
export type StreamResult = {
  layers: string[];
  inputBytes: number;
  outputBytes: number;
  outputBase64: string;
};
export const streamsApi = {
  transform: async (input: {
    reading: string;
    compress: boolean;
    encrypt: boolean;
    authenticate: boolean;
    credential: string;
  }) => (await client.post<StreamResult>("/streams/transform", input)).data,
};
