import { afterEach, expect, test, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { ComplaintsPage } from "./ComplaintsPage";
import { complaintsApi } from "../api/complaints";
import type { Runner } from "../api/types";
vi.mock("../api/complaints", () => ({
  complaintsApi: { create: vi.fn(), resolve: vi.fn() },
}));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
const run: Runner = async (action) => {
  await action();
};
test("submits a resident complaint with the chosen severity", async () => {
  vi.mocked(complaintsApi.create).mockResolvedValue({
    id: 1,
    title: "Power outage",
    location: "Fort",
    severity: "HIGH",
    assignedTo: "City manager",
    status: "OPEN",
    trace: "Local staff → Supervisor → City manager",
    createdAt: "2026-01-01T00:00:00Z",
  });
  render(<ComplaintsPage complaints={[]} run={run} />);
  fireEvent.change(screen.getByLabelText("Issue title"), {
    target: { value: "Power outage" },
  });
  fireEvent.change(screen.getByLabelText("Location"), {
    target: { value: "Fort" },
  });
  fireEvent.change(screen.getByLabelText("Severity"), {
    target: { value: "HIGH" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Submit complaint" }));
  await waitFor(() =>
    expect(complaintsApi.create).toHaveBeenCalledWith({
      title: "Power outage",
      location: "Fort",
      severity: "HIGH",
    }),
  );
});
