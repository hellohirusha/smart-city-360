import { afterEach, expect, test, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { StreamForm } from "./StreamForm";
import { streamsApi } from "../api/streams";
import type { Runner } from "../api/types";

vi.mock("../api/streams", () => ({ streamsApi: { transform: vi.fn() } }));
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

test("clears the previous result when the reading or layers change", async () => {
  vi.mocked(streamsApi.transform).mockResolvedValue({
    layers: ["Compression"],
    inputBytes: 18,
    outputBytes: 20,
    outputBase64: "test-output",
  });
  const run: Runner = async (action) => {
    await action();
  };
  render(<StreamForm run={run} />);
  fireEvent.click(screen.getByRole("button", { name: "Transform stream" }));
  expect(await screen.findByText("test-output")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Meter reading"), {
    target: { value: "new reading" },
  });
  expect(screen.queryByText("test-output")).toBeNull();
});

test("ignores a response for a reading that has since changed", async () => {
  let finish: (
    value: Awaited<ReturnType<typeof streamsApi.transform>>,
  ) => void = () => {};
  vi.mocked(streamsApi.transform).mockImplementation(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  const run: Runner = async (action) => {
    await action();
  };
  render(<StreamForm run={run} />);
  fireEvent.click(screen.getByRole("button", { name: "Transform stream" }));
  fireEvent.change(screen.getByLabelText("Meter reading"), {
    target: { value: "new reading" },
  });
  await act(async () =>
    finish({
      layers: [],
      inputBytes: 18,
      outputBytes: 18,
      outputBase64: "outdated",
    }),
  );
  expect(screen.queryByText("outdated")).toBeNull();
});
