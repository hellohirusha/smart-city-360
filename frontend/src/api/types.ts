export type Complaint = {
  id: number;
  title: string;
  location: string;
  severity: string;
  assignedTo: string;
  status: string;
  trace: string;
  createdAt: string;
};
export type Policy = { id: number; name: string; expression: string };
export type Zone = {
  name: string;
  usage: number;
  poweredBuildings: number;
  buildingCount: number;
  type: string;
  children?: Zone[];
};
export type Light = {
  id: number;
  location: string;
  status: string;
  profile: { model: string; watts: number; color: string };
};
export type LightCommand = "ON" | "OFF" | "DIMMED";
export type LightData = { items: Light[]; sharedProfiles: number };
export type Runner = (
  action: () => Promise<unknown>,
  success: string,
  keys?: string[],
) => Promise<void>;
