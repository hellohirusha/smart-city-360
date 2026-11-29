import { client } from "./client";
import type { Policy } from "./types";
export const policiesApi = {
  list: async () => (await client.get<Policy[]>("/policies")).data,
  create: async (input: { name: string; expression: string }) =>
    (await client.post<Policy>("/policies", input)).data,
  evaluate: async (id: number, values: Record<string, number>) =>
    (
      await client.post<{ matched: boolean; expression: string }>(
        `/policies/${id}/evaluate`,
        { values },
      )
    ).data,
};
