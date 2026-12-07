import { render, screen, within, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import EducationAdmin from "./EducationAdmin";
import { useAuth } from "../context/AuthContext";
import {
  getEducations,
  createEducation,
  updateEducation,
  deleteEducation,
  deleteAllEducations,
} from "../services/educationService";

vi.mock("../context/AuthContext", () => ({ useAuth: vi.fn() }));
vi.mock("../services/educationService", () => ({
  getEducations: vi.fn(),
  createEducation: vi.fn(),
  updateEducation: vi.fn(),
  deleteEducation: vi.fn(),
  deleteAllEducations: vi.fn(),
}));

// Fields the LIST renders (program / school / years) plus the fields the FORM edits
const ITEMS = [
  {
    _id: "1",
    program: "Software Engineering",
    school: "Centennial",
    startYear: 2024,
    endYear: null,
    description: "AI specialization",
    title: "Diploma",
    firstname: "Axel",
    lastname: "Kple",
    email: "axel@example.com",
    completion: "2025-05-01T00:00:00.000Z",
  },
  { _id: "2", program: "DUT Computing", school: "UFHB", startYear: 2018, endYear: 2020 },
];

const setup = async ({ admin = false, items = ITEMS } = {}) => {
  useAuth.mockReturnValue({ isAdmin: admin });
  getEducations.mockResolvedValue(items);
  const user = userEvent.setup();
  render(<EducationAdmin />);
  await screen.findByRole("heading", { name: /all education/i });
  await vi.waitFor(() => expect(screen.queryByText("Loading…")).not.toBeInTheDocument());
  return user;
};

describe("EducationAdmin page", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows loading, then the education list with a count", async () => {
    useAuth.mockReturnValue({ isAdmin: false });
    getEducations.mockResolvedValue(ITEMS);
    render(<EducationAdmin />);
    expect(screen.getByText("Loading…")).toBeInTheDocument();
    expect(await screen.findByText("Software Engineering")).toBeInTheDocument();
    expect(screen.getByText("DUT Computing")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "All education (2)" })).toBeInTheDocument();
  });

  it("shows 'Present' when there is no end year", async () => {
    await setup();
    expect(screen.getByText(/2024.*Present/)).toBeInTheDocument();
    expect(screen.getByText(/2018.*2020/)).toBeInTheDocument();
  });

  it("shows an empty state when the list is empty", async () => {
    await setup({ items: [] });
    expect(screen.getByText("No education yet.")).toBeInTheDocument();
  });

  it("shows an error when the server returns something that is not a list", async () => {
    useAuth.mockReturnValue({ isAdmin: false });
    getEducations.mockResolvedValue({ unexpected: true });
    render(<EducationAdmin />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Unexpected response from the server.");
  });

  it("shows an error when loading fails", async () => {
    useAuth.mockReturnValue({ isAdmin: false });
    getEducations.mockRejectedValue(new Error("Network down"));
    render(<EducationAdmin />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Network down");
  });

  it("hides the form and action buttons from non-admins", async () => {
    await setup({ admin: false });
    expect(screen.queryByRole("heading", { name: "New education" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete all" })).not.toBeInTheDocument();
  });

  it("shows the form and action buttons to admins", async () => {
    await setup({ admin: true });
    expect(screen.getByRole("heading", { name: "New education" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Edit" })).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Delete all" })).toBeInTheDocument();
  });

  it("validates the required fields", async () => {
    const user = await setup({ admin: true });
    await user.click(screen.getByRole("button", { name: "Create" }));
    expect(await screen.findByText("Enter the title.")).toBeInTheDocument();
    expect(screen.getByText("Enter the first name.")).toBeInTheDocument();
    expect(screen.getByText("Enter the last name.")).toBeInTheDocument();
    expect(screen.getByText("Enter the email.")).toBeInTheDocument();
    expect(createEducation).not.toHaveBeenCalled();
  });

  it("creates an education entry and adds it to the list", async () => {
    createEducation.mockResolvedValue({ _id: "3", program: "Bootcamp", school: "Online", startYear: 2022 });
    const user = await setup({ admin: true });

    await user.type(screen.getByLabelText(/^title/i), "Certificate");
    await user.type(screen.getByLabelText(/^first name/i), "Axel");
    await user.type(screen.getByLabelText(/^last name/i), "Kple");
    await user.type(screen.getByLabelText(/^email/i), "axel@example.com");
    await user.click(screen.getByRole("button", { name: "Create" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Education created.");
    const payload = createEducation.mock.calls[0][0];
    expect(payload).toMatchObject({ title: "Certificate", firstname: "Axel", lastname: "Kple" });
    expect(payload.completion).toBeUndefined();
    expect(screen.getByText("Bootcamp")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "All education (3)" })).toBeInTheDocument();
  });

  it("loads an entry into the form for editing and updates it", async () => {
    updateEducation.mockResolvedValue({ ...ITEMS[0], program: "Software Engineering" });
    const user = await setup({ admin: true });

    await user.click(screen.getAllByRole("button", { name: "Edit" })[0]);
    expect(screen.getByRole("heading", { name: "Edit education" })).toBeInTheDocument();
    expect(screen.getByLabelText(/^title/i)).toHaveValue("Diploma");
    expect(screen.getByLabelText(/^completion date/i)).toHaveValue("2025-05-01");

    const title = screen.getByLabelText(/^title/i);
    await user.clear(title);
    await user.type(title, "Advanced Diploma");
    await user.click(screen.getByRole("button", { name: "Update" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Education updated.");
    expect(updateEducation).toHaveBeenCalledWith(
      "1",
      expect.objectContaining({ title: "Advanced Diploma", completion: "2025-05-01" })
    );
  });

  it("deletes an entry after confirmation", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    deleteEducation.mockResolvedValue({});
    const user = await setup({ admin: true });

    const row = screen.getByText("DUT Computing").closest("li");
    await user.click(within(row).getByRole("button", { name: "Delete" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Education deleted.");
    expect(deleteEducation).toHaveBeenCalledWith("2");
    expect(screen.queryByText("DUT Computing")).not.toBeInTheDocument();
  });

  it("does not delete when the confirmation is cancelled", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    const user = await setup({ admin: true });
    const row = screen.getByText("DUT Computing").closest("li");
    await user.click(within(row).getByRole("button", { name: "Delete" }));
    expect(deleteEducation).not.toHaveBeenCalled();
  });

  it("deletes all entries after confirmation", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    deleteAllEducations.mockResolvedValue({});
    const user = await setup({ admin: true });
    await user.click(screen.getByRole("button", { name: "Delete all" }));
    expect(await screen.findByRole("status")).toHaveTextContent("All education entries deleted.");
    expect(deleteAllEducations).toHaveBeenCalledTimes(1);
    expect(screen.getByText("No education yet.")).toBeInTheDocument();
  });
});
