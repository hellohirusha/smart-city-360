import { afterEach, expect, test, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./App";
import { authApi } from "./api/auth";
vi.mock("./api/auth", () => ({
  authApi: {
    session: vi.fn().mockResolvedValue({ username: "admin", roles: ["ADMIN"] }),
    logout: vi.fn().mockResolvedValue(undefined),
  },
}));
vi.mock("./api/complaints", () => ({
  complaintsApi: { list: vi.fn().mockResolvedValue([]) },
}));
vi.mock("./api/policies", () => ({
  policiesApi: { list: vi.fn().mockResolvedValue([]) },
}));
vi.mock("./api/zones", () => ({
  zonesApi: {
    get: vi.fn().mockResolvedValue({ name: "City", usage: 0, children: [] }),
  },
}));
vi.mock("./api/streetlights", () => ({
  streetlightsApi: {
    list: vi.fn().mockResolvedValue({ items: [], sharedProfiles: 0 }),
  },
}));
afterEach(() => {
  cleanup();
  localStorage.clear();
  document.documentElement.removeAttribute("data-theme");
  vi.clearAllMocks();
});
test("signing out returns the user to the sign-in screen", async () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  );
  fireEvent.click(await screen.findByRole("button", { name: "Sign out" }));
  expect(await screen.findByRole("heading", { name: "Sign in" })).toBeTruthy();
  expect(authApi.logout).toHaveBeenCalledOnce();
});

test("opens complaints from the overview shortcut", async () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  );
  fireEvent.click(
    await screen.findByRole("button", { name: "Open complaints page" }),
  );
  expect(screen.getByRole("heading", { name: "Complaints" })).toBeTruthy();
});

test("opens account settings from the avatar and dismisses the popover with Escape", async () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  );
  const avatar = await screen.findByRole("button", { name: "Account menu" });
  expect(screen.queryByRole("button", { name: "My account" })).toBeNull();
  fireEvent.click(avatar);
  expect(avatar.getAttribute("aria-expanded")).toBe("true");
  fireEvent.keyDown(document, { key: "Escape" });
  expect(avatar.getAttribute("aria-expanded")).toBe("false");
  expect(document.activeElement).toBe(avatar);
  fireEvent.click(avatar);
  fireEvent.click(screen.getByRole("button", { name: "My account" }));
  expect(screen.getByRole("heading", { name: "My account" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Change password" })).toBeTruthy();
});

test("switches theme and restores the saved selection", async () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const view = render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>,
  );
  fireEvent.click(
    await screen.findByRole("button", { name: "Switch to dark mode" }),
  );
  expect(document.documentElement.dataset.theme).toBe("dark");
  expect(localStorage.getItem("smartcity360-theme")).toBe("dark");
  expect(
    screen.getByRole("button", { name: "Switch to light mode" }),
  ).toBeTruthy();
  view.unmount();
  const nextClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={nextClient}>
      <App />
    </QueryClientProvider>,
  );
  expect(
    await screen.findByRole("button", { name: "Switch to light mode" }),
  ).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Switch to light mode" }));
  expect(document.documentElement.dataset.theme).toBe("light");
  expect(localStorage.getItem("smartcity360-theme")).toBe("light");
});
