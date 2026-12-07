import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import ContactsAdmin from "./ContactsAdmin";
import { useAuth } from "../context/AuthContext";
import {
  getContacts,
  createContact,
  updateContact,
  deleteContact,
  deleteAllContacts,
} from "../services/contactService";

vi.mock("../context/AuthContext", () => ({ useAuth: vi.fn() }));
vi.mock("../services/contactService", () => ({
  getContacts: vi.fn(),
  createContact: vi.fn(),
  updateContact: vi.fn(),
  deleteContact: vi.fn(),
  deleteAllContacts: vi.fn(),
}));

const CONTACTS = [
  { _id: "1", name: "Ann", email: "ann@example.com", message: "First message here", createdAt: "2026-01-01T10:00:00Z" },
  { _id: "2", name: "Bob", email: "bob@example.com", message: "Second message here", createdAt: "2026-01-02T10:00:00Z" },
];

const setup = async ({ admin = false, contacts = CONTACTS } = {}) => {
  useAuth.mockReturnValue({ isAdmin: admin });
  getContacts.mockResolvedValue(contacts);
  const user = userEvent.setup();
  render(<ContactsAdmin />);
  await screen.findByRole("heading", { name: /all contacts/i });
  await vi.waitFor(() => expect(screen.queryByText("Loading…")).not.toBeInTheDocument());
  return user;
};

describe("ContactsAdmin page", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("shows a loading message, then the contact list with a count", async () => {
    useAuth.mockReturnValue({ isAdmin: false });
    getContacts.mockResolvedValue(CONTACTS);
    render(<ContactsAdmin />);
    expect(screen.getByText("Loading…")).toBeInTheDocument();
    expect(await screen.findByText("Ann")).toBeInTheDocument();
    expect(screen.getByText("Bob")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "All contacts (2)" })).toBeInTheDocument();
  });

  it("shows an empty state when there are no contacts", async () => {
    await setup({ contacts: [] });
    expect(screen.getByText("No contacts yet.")).toBeInTheDocument();
  });

  it("shows an error when loading fails", async () => {
    useAuth.mockReturnValue({ isAdmin: false });
    getContacts.mockRejectedValue(new Error("Unauthorized"));
    render(<ContactsAdmin />);
    expect(await screen.findByRole("alert")).toHaveTextContent("Unauthorized");
  });

  it("hides the form and the edit/delete buttons from non-admins", async () => {
    await setup({ admin: false });
    expect(screen.queryByRole("heading", { name: "New contact" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Edit" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete all" })).not.toBeInTheDocument();
  });

  it("shows the form and the action buttons to admins", async () => {
    await setup({ admin: true });
    expect(screen.getByRole("heading", { name: "New contact" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Edit" })).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "Delete" })).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Delete all" })).toBeInTheDocument();
  });

  it("validates the create form", async () => {
    const user = await setup({ admin: true });
    await user.click(screen.getByRole("button", { name: "Create" }));
    expect(await screen.findByText("Enter a name.")).toBeInTheDocument();
    expect(screen.getByText("Enter an email.")).toBeInTheDocument();
    expect(screen.getByText("Write a message.")).toBeInTheDocument();
    expect(createContact).not.toHaveBeenCalled();
  });

  it("creates a contact and adds it to the top of the list", async () => {
    const created = { _id: "3", name: "Cara", email: "cara@example.com", message: "Hello from Cara!!", createdAt: "2026-01-03T10:00:00Z" };
    createContact.mockResolvedValue(created);
    const user = await setup({ admin: true });

    await user.type(screen.getByLabelText(/^name/i), "Cara");
    await user.type(screen.getByLabelText(/^email/i), "cara@example.com");
    await user.type(screen.getByLabelText(/^message/i), "Hello from Cara!!");
    await user.click(screen.getByRole("button", { name: "Create" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Contact created.");
    expect(createContact).toHaveBeenCalledWith({
      name: "Cara",
      email: "cara@example.com",
      message: "Hello from Cara!!",
    });
    expect(screen.getByText("Cara")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "All contacts (3)" })).toBeInTheDocument();
  });

  it("loads a contact into the form for editing, then updates it", async () => {
    const updated = { ...CONTACTS[0], message: "Updated message text" };
    updateContact.mockResolvedValue(updated);
    const user = await setup({ admin: true });

    await user.click(screen.getAllByRole("button", { name: "Edit" })[0]);
    expect(screen.getByRole("heading", { name: "Edit contact" })).toBeInTheDocument();
    expect(screen.getByLabelText(/^name/i)).toHaveValue("Ann");
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();

    const message = screen.getByLabelText(/^message/i);
    await user.clear(message);
    await user.type(message, "Updated message text");
    await user.click(screen.getByRole("button", { name: "Update" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Contact updated.");
    expect(updateContact).toHaveBeenCalledWith("1", {
      name: "Ann",
      email: "ann@example.com",
      message: "Updated message text",
    });
    expect(screen.getByText("Updated message text")).toBeInTheDocument();
  });

  it("cancels editing and returns to create mode", async () => {
    const user = await setup({ admin: true });
    await user.click(screen.getAllByRole("button", { name: "Edit" })[0]);
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("heading", { name: "New contact" })).toBeInTheDocument();
    expect(screen.getByLabelText(/^name/i)).toHaveValue("");
  });

  it("deletes a contact after confirmation", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    deleteContact.mockResolvedValue({});
    const user = await setup({ admin: true });

    const row = screen.getByText("Ann").closest("li");
    await user.click(within(row).getByRole("button", { name: "Delete" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Contact deleted.");
    expect(deleteContact).toHaveBeenCalledWith("1");
    expect(screen.queryByText("Ann")).not.toBeInTheDocument();
  });

  it("does not delete when the confirmation is cancelled", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);
    const user = await setup({ admin: true });
    const row = screen.getByText("Ann").closest("li");
    await user.click(within(row).getByRole("button", { name: "Delete" }));
    expect(deleteContact).not.toHaveBeenCalled();
    expect(screen.getByText("Ann")).toBeInTheDocument();
  });

  it("deletes all contacts after confirmation", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    deleteAllContacts.mockResolvedValue({});
    const user = await setup({ admin: true });

    await user.click(screen.getByRole("button", { name: "Delete all" }));

    expect(await screen.findByRole("status")).toHaveTextContent("All contacts deleted.");
    expect(deleteAllContacts).toHaveBeenCalledTimes(1);
    expect(screen.getByText("No contacts yet.")).toBeInTheDocument();
  });
});
