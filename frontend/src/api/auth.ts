import axios from "axios";
import { client } from "./client";
export type Session = { username: string; roles: string[] };
export type Account = {
  id: number;
  username: string;
  role: "ADMIN" | "OPERATOR";
  enabled: boolean;
};
export const authApi = {
  session: async (): Promise<Session | null> => {
    try {
      return (await axios.get<Session>("/api/auth/me")).data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401)
        return null;
      throw error;
    }
  },
  login: async (username: string, password: string) => {
    await client.post(
      "/auth/login",
      new URLSearchParams({ username, password }),
      { headers: { "Content-Type": "application/x-www-form-urlencoded" } },
    );
  },
  changePassword: async (currentPassword: string, newPassword: string) => {
    await client.post("/auth/password", { currentPassword, newPassword });
  },
  logout: async () => {
    await client.post("/auth/logout");
  },
  users: async () => (await client.get<Account[]>("/users")).data,
  createUser: async (input: {
    username: string;
    password: string;
    role: string;
  }) => (await client.post<Account>("/users", input)).data,
};
