import { client } from "./client";
import type { Complaint } from "./types";
export const complaintsApi = {
  list: async () => (await client.get<Complaint[]>("/complaints")).data,
  create: async (input: {
    title: string;
    location: string;
    severity: string;
  }) => (await client.post<Complaint>("/complaints", input)).data,
  resolve: async (id: number) =>
    (await client.patch<Complaint>(`/complaints/${id}/resolve`)).data,
};
