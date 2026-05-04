import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import JsonViewer from "@/components/JsonViewer";

describe("JsonViewer", () => {
  it("shows placeholder text when no data is provided", () => {
    render(<JsonViewer data={null} error={null} />);
    expect(
      screen.getByText("Upload and process a document to see results"),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^Copy$/i })).toBeDisabled();
    expect(screen.getByRole("button", { name: /Download/i })).toBeDisabled();
  });

  it("renders formatted JSON when data is provided", () => {
    const data = { id: 1, title: "Hello" };
    render(<JsonViewer data={data} error={null} />);
    expect(screen.getByText(/"id": 1/)).toBeInTheDocument();
    expect(screen.getByText(/"title": "Hello"/)).toBeInTheDocument();
  });

  it("shows feedback after Copy is clicked when data is present", async () => {
    const user = userEvent.setup();
    const data = { id: 1 };
    render(<JsonViewer data={data} error={null} />);
    await user.click(screen.getByRole("button", { name: /^Copy$/i }));
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Copied/i })).toBeInTheDocument();
    });
  });

  it("shows error message when error is provided", () => {
    render(<JsonViewer data={null} error="Something went wrong" />);
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
  });

  it("shows feedback after Copy is clicked when error is present", async () => {
    const user = userEvent.setup();
    render(<JsonViewer data={null} error="Something went wrong" />);
    await user.click(screen.getByRole("button", { name: /^Copy$/i }));
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /Copied/i })).toBeInTheDocument();
    });
  });
});
