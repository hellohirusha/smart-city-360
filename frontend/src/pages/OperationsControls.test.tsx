import { afterEach, expect, test, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { StreetlightsPage } from "./StreetlightsPage";
import { ZonesPage } from "./ZonesPage";
import { streetlightsApi } from "../api/streetlights";
import { zonesApi } from "../api/zones";
import type { Runner } from "../api/types";

vi.mock("../api/streetlights", () => ({
  streetlightsApi: { setStatus: vi.fn().mockResolvedValue({}) },
}));
vi.mock("../api/zones", () => ({
  zonesApi: {
    restore: vi.fn().mockResolvedValue({}),
    shutdown: vi.fn().mockResolvedValue({}),
  },
}));

const run: Runner = async (action) => {
  await action();
};
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

test("restores power for the selected zone", async () => {
  vi.spyOn(window, "confirm").mockReturnValue(true);
  render(
    <ZonesPage
      zones={{
        name: "Fort",
        type: "group",
        usage: 0,
        poweredBuildings: 0,
        buildingCount: 2,
      }}
      run={run}
      canShutdown
    />,
  );
  expect(
    screen.getByRole("button", { name: "Shut down" }).hasAttribute("disabled"),
  ).toBe(true);
  fireEvent.click(screen.getByRole("button", { name: "Restore" }));
  await waitFor(() => expect(zonesApi.restore).toHaveBeenCalledWith("Fort"));
});

test("explains when the backend has not been updated", () => {
  const oldZone = {
    name: "Fort",
    type: "group",
    usage: 0,
  } as import("../api/types").Zone;
  render(<ZonesPage zones={oldZone} run={run} canShutdown />);
  expect(screen.getByRole("alert").textContent).toContain(
    "Restart the backend",
  );
  expect(
    screen.getByRole("button", { name: "Restore" }).hasAttribute("disabled"),
  ).toBe(true);
  expect(screen.getByText(/Power status unavailable/)).toBeTruthy();
});

test("selects a light and sends a dim command", async () => {
  render(
    <StreetlightsPage
      lights={{
        sharedProfiles: 1,
        items: [
          {
            id: 1,
            location: "Galle Road 1",
            status: "ON",
            profile: { model: "LED", watts: 120, color: "white" },
          },
        ],
      }}
      run={run}
      canControl
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Galle Road 1: ON" }));
  fireEvent.click(screen.getByRole("button", { name: "Dim" }));
  await waitFor(() =>
    expect(streetlightsApi.setStatus).toHaveBeenCalledWith(1, "DIMMED"),
  );
});

test("does not offer commands for a faulty light", () => {
  render(
    <StreetlightsPage
      lights={{
        sharedProfiles: 1,
        items: [
          {
            id: 19,
            location: "Galle Road 19",
            status: "FAULT",
            profile: { model: "LED", watts: 120, color: "white" },
          },
        ],
      }}
      run={run}
      canControl
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: "Galle Road 19: FAULT" }));
  expect(screen.getByText("Faulty lights cannot be controlled.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Turn on" })).toBeNull();
});
