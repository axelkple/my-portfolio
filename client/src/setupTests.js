import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

const originalWarn = console.warn;
vi.spyOn(console, "warn").mockImplementation((...args) => {
  if (String(args[0]).includes("React Router Future Flag Warning")) return;
  originalWarn(...args);
});