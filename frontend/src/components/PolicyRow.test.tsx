import { afterEach, expect, test, vi } from "vitest";
import {
  cleanup,
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { PolicyRow } from "./PolicyRow";
import { policiesApi } from "../api/policies";
import type { Runner } from "../api/types";
vi.mock("../api/policies", () => ({ policiesApi: { evaluate: vi.fn() } }));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});
const run: Runner = async (action) => {
  await action();
};
test("evaluates numeric input and displays a matching policy", async () => {
  vi.mocked(policiesApi.evaluate).mockResolvedValue({
    matched: true,
    expression: "noise > 45 AND hour >= 22",
  });
  render(
    <PolicyRow
      policy={{
        id: 3,
        name: "Night noise",
        expression: "noise > 45 AND hour >= 22",
      }}
      run={run}
    />,
  );
  fireEvent.change(screen.getByLabelText("Values for Night noise"), {
    target: { value: "noise=52, hour=23" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Evaluate" }));
  await waitFor(() =>
    expect(policiesApi.evaluate).toHaveBeenCalledWith(3, {
      noise: 52,
      hour: 23,
    }),
  );
  expect(await screen.findByText("Condition matched")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Values for Night noise"), {
    target: { value: "noise=invalid" },
  });
  expect(screen.queryByText("Condition matched")).toBeNull();
});

test("does not display a response for values that have since changed", async () => {
  let finish: (
    value: Awaited<ReturnType<typeof policiesApi.evaluate>>,
  ) => void = () => {};
  vi.mocked(policiesApi.evaluate).mockImplementation(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  render(
    <PolicyRow
      policy={{ id: 3, name: "Night noise", expression: "noise > 45" }}
      run={run}
    />,
  );
  fireEvent.change(screen.getByLabelText("Values for Night noise"), {
    target: { value: "noise=52" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Evaluate" }));
  fireEvent.change(screen.getByLabelText("Values for Night noise"), {
    target: { value: "noise=20" },
  });
  await act(async () => finish({ matched: true, expression: "noise > 45" }));
  expect(screen.queryByText("Condition matched")).toBeNull();
});
