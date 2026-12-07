import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import Education from "./Education"; // this page is the "Add education" form
import { createEducation } from "../services/portofolioServices";

vi.mock("../services/portofolioServices", () => ({
  createEducation: vi.fn(),
}));

const fillRequired = async (user) => {
  await user.type(screen.getByLabelText(/^title/i), "Diploma");
  await user.type(screen.getByLabelText(/^first name/i), "Axel");
  await user.type(screen.getByLabelText(/^last name/i), "Kple");
  await user.type(screen.getByLabelText(/^email/i), "axel@example.com");
};

const save = (user) => user.click(screen.getByRole("button", { name: "Save" }));

describe("Education form page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders every field and the Save button", () => {
    render(<Education />);
    expect(screen.getByRole("heading", { name: "Add education" })).toBeInTheDocument();
    ["title", "first name", "last name", "email", "completion date", "description"].forEach((label) => {
      expect(screen.getByLabelText(new RegExp(`^${label}`, "i"))).toBeInTheDocument();
    });
    expect(screen.getByRole("button", { name: "Save" })).toBeInTheDocument();
  });

  it("shows required errors when submitted empty", async () => {
    const user = userEvent.setup();
    render(<Education />);
    await save(user);
    expect(await screen.findByText("Enter the title.")).toBeInTheDocument();
    expect(screen.getByText("Enter the first name.")).toBeInTheDocument();
    expect(screen.getByText("Enter the last name.")).toBeInTheDocument();
    expect(screen.getByText("Enter the email.")).toBeInTheDocument();
    expect(createEducation).not.toHaveBeenCalled();
  });

  it("rejects an invalid email address", async () => {
    const user = userEvent.setup();
    render(<Education />);
    await user.type(screen.getByLabelText(/^title/i), "Diploma");
    await user.type(screen.getByLabelText(/^first name/i), "Axel");
    await user.type(screen.getByLabelText(/^last name/i), "Kple");
    await user.type(screen.getByLabelText(/^email/i), "nope");
    await save(user);
    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
    expect(createEducation).not.toHaveBeenCalled();
  });

  it("rejects a description longer than 500 characters", async () => {
    const user = userEvent.setup();
    render(<Education />);
    await fillRequired(user);
    fireEvent.change(screen.getByLabelText(/^description/i), { target: { value: "a".repeat(501) } });
    await save(user);
    expect(await screen.findByText("Use at most 500 characters.")).toBeInTheDocument();
    expect(createEducation).not.toHaveBeenCalled();
  });

  it("saves, omits an empty completion date, shows the notice and clears the form", async () => {
    const created = { _id: "1", title: "Diploma" };
    createEducation.mockResolvedValue(created);
    const onSuccess = vi.fn();
    const user = userEvent.setup();
    render(<Education onSuccess={onSuccess} />);
    await fillRequired(user);
    await save(user);

    expect(await screen.findByRole("status")).toHaveTextContent("Education saved.");
    const payload = createEducation.mock.calls[0][0];
    expect(payload).toMatchObject({
      title: "Diploma",
      firstname: "Axel",
      lastname: "Kple",
      email: "axel@example.com",
    });
    expect(payload.completion).toBeUndefined();
    expect(onSuccess).toHaveBeenCalledWith(created);
    expect(screen.getByLabelText(/^title/i)).toHaveValue("");
  });

  it("sends the completion date when one is chosen", async () => {
    createEducation.mockResolvedValue({});
    const user = userEvent.setup();
    render(<Education />);
    await fillRequired(user);
    fireEvent.change(screen.getByLabelText(/^completion date/i), { target: { value: "2025-05-01" } });
    await save(user);
    await screen.findByRole("status");
    expect(createEducation.mock.calls[0][0].completion).toBe("2025-05-01");
  });

  it("shows the server error when saving fails", async () => {
    createEducation.mockRejectedValue(new Error("Could not save"));
    const user = userEvent.setup();
    render(<Education />);
    await fillRequired(user);
    await save(user);
    expect(await screen.findByRole("alert")).toHaveTextContent("Could not save");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
