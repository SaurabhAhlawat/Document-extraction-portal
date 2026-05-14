import React from "react";
import { render, screen, waitFor, act } from "@testing-library/react";
import Home from "@/app/page";

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

jest.mock("@/components/UploadPanel", () => ({
  __esModule: true,
  default: ({
    file,
    onFileSelect,
  }: {
    file: File | null;
    onFileSelect: (file: File | null) => void;
  }) => (
    <div data-testid="upload-panel">
      <span>{file ? file.name : "No file selected"}</span>
      <button
        onClick={() =>
          onFileSelect(
            new File(["test"], "test.pdf", { type: "application/pdf" }),
          )
        }
      >
        Select File
      </button>
    </div>
  ),
}));

describe("Home page", () => {
  it("renders the page without crashing", async () => {
    render(<Home />);
    await waitFor(() => {
      expect(screen.getByTestId("upload-panel")).toBeInTheDocument();
    });
  });

  it("initializes with empty files state", async () => {
    render(<Home />);
    await waitFor(() => {
      expect(screen.getByText("No file selected")).toBeInTheDocument();
    });
  });

  it("can handle file selection and add to files array", async () => {
    render(<Home />);
    const selectButton = await waitFor(() => {
      const btn = screen.getByRole("button", { name: "Select File" });
      if (!btn) throw new Error("Button not found");
      return btn;
    });
    await act(async () => {
      selectButton.click();
    });
    await waitFor(() => {
      expect(screen.getByText("test.pdf")).toBeInTheDocument();
    });
  });
});
