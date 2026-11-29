import axios from "axios";
export const client = axios.create({ baseURL: "/api" });
client.interceptors.request.use(async (config) => {
  if (
    !["get", "head", "options"].includes((config.method ?? "get").toLowerCase())
  ) {
    const { data } = await client.get<{ token: string; headerName: string }>(
      "/auth/csrf",
    );
    config.headers.set(data.headerName, data.token);
  }
  return config;
});
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error)) {
      if (
        error.response?.status === 401 &&
        !error.config?.url?.startsWith("/auth/")
      )
        window.dispatchEvent(new Event("session-expired"));
      const message = error.response?.data?.message;
      if (typeof message === "string") error.message = message;
      else if (error.response?.status === 401)
        error.message = "Invalid username or password, or session expired.";
      else if (error.response?.status === 403)
        error.message = "You do not have permission to perform this action.";
    }
    return Promise.reject(error);
  },
);
