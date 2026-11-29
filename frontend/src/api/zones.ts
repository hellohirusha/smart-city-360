import { client } from "./client";
import type { Zone } from "./types";
export const zonesApi = {
  get: async () => (await client.get<Zone>("/zones")).data,
  shutdown: async (name: string) =>
    (
      await client.post<{ zone: string; affectedBuildings: number }>(
        `/zones/${encodeURIComponent(name)}/shutdown`,
      )
    ).data,
  restore: async (name: string) =>
    (
      await client.post<{ zone: string; affectedBuildings: number }>(
        `/zones/${encodeURIComponent(name)}/restore`,
      )
    ).data,
};
