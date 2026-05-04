import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import UploadPanel from "@/components/UploadPanel";

jest.mock("react-pdf", () => ({
  pdfjs: { GlobalWorkerOptions: {}, version: "1" },
  Document: ({
    children,
  }: {
    children?: React.ReactNode;
  }) => <div data-testid="mock-pdf-document">{children}</div>,
  Page: () => <span data-testid="mock-pdf-page" />,
}));

describe("UploadPanel", () => {
  it("renders the drop zone with instructions", () => {
    render(<UploadPanel file={null} onFileSelect={jest.fn()} />);
    expect(screen.getByText(/Drag & drop a PDF here/)).toBeInTheDocument();
    expect(screen.getByText(/or click to browse/)).toBeInTheDocument();
  });

  it("displays the file name when a file is selected", () => {
    const file = new File(["content"], "report.pdf", {
      type: "application/pdf",
    });
    render(<UploadPanel file={file} onFileSelect={jest.fn()} />);
    expect(screen.getByText("report.pdf")).toBeInTheDocument();
  });

  it("calls onFileSelect with a PDF file on input change", () => {
    const onFileSelect = jest.fn();
    render(<UploadPanel file={null} onFileSelect={onFileSelect} />);

    const input = screen.getByTestId("file-input");
    const pdfFile = new File(["pdf-data"], "test.pdf", {
      type: "application/pdf",
    });

    fireEvent.change(input, { target: { files: [pdfFile] } });
    expect(onFileSelect).toHaveBeenCalledWith(pdfFile);
  });

  it("rejects non-PDF files", () => {
    const onFileSelect = jest.fn();
    const alertSpy = jest.spyOn(window, "alert").mockImplementation(() => {});

    render(<UploadPanel file={null} onFileSelect={onFileSelect} />);

    const input = screen.getByTestId("file-input");
    const txtFile = new File(["text-data"], "test.txt", {
      type: "text/plain",
    });

    fireEvent.change(input, { target: { files: [txtFile] } });
    expect(onFileSelect).toHaveBeenCalledWith(null);
    expect(alertSpy).toHaveBeenCalledWith("Only PDF files are accepted.");
    alertSpy.mockRestore();
  });
});
