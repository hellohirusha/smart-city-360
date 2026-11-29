import { client } from "./client";
import type { Light, LightCommand, LightData } from "./types";
export const streetlightsApi = {
  list: async () => (await client.get<LightData>("/lights")).data,
  setStatus: async (id: number, status: LightCommand) =>
    (await client.patch<Light>(`/lights/${id}`, { status })).data,
};
