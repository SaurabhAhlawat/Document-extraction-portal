import React from "react";
import { render, screen } from "@testing-library/react";
import Home from "@/app/page";

jest.mock("next/dynamic", () => ({
  __esModule: true,
  default: jest.fn(() => {
    const MockUploadPanel = (props: {
      file: File | null;
      onFileSelect: (f: File | null) => void;
    }) => <div data-testid="mock-upload-panel">UploadPanel</div>;
    MockUploadPanel.displayName = "MockUploadPanel";
    return MockUploadPanel;
  }),
}));

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: jest.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

describe("Home page 3-column layout", () => {
  it("renders Queue, Viewer, and Results panels", () => {
    render(<Home />);
    expect(screen.getByTestId("queue-panel")).toBeInTheDocument();
    expect(screen.getByTestId("viewer-panel")).toBeInTheDocument();
    expect(screen.getByTestId("results-panel")).toBeInTheDocument();
    expect(screen.getByText(/No documents queued./)).toBeInTheDocument();
    expect(screen.getByRole("separator")).toBeInTheDocument();
  });
});
