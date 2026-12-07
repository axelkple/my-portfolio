import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi, beforeEach } from "vitest";
import Contact from "./Contact";
import { createContact } from "../services/contactService";

// Mock the service so no real HTTP call (and no VITE_API_URL) is needed
vi.mock("../services/contactService", () => ({
  createContact: vi.fn(),
}));

const fill = async (user, { name, email, message }) => {
  if (name) await user.type(screen.getByLabelText(/^name/i), name);
  if (email) await user.type(screen.getByLabelText(/^email/i), email);
  if (message) await user.type(screen.getByLabelText(/^message/i), message);
};

describe("Contact page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the heading, three fields and the submit button", () => {
    render(<Contact />);
    expect(screen.getByRole("heading", { name: /contact/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/^name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^message/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /send message/i })).toBeInTheDocument();
  });

  it("shows required-field errors when submitted empty", async () => {
    const user = userEvent.setup();
    render(<Contact />);
    await user.click(screen.getByRole("button", { name: /send message/i }));

    expect(await screen.findByText("Enter your name.")).toBeInTheDocument();
    expect(screen.getByText("Enter your email.")).toBeInTheDocument();
    expect(screen.getByText("Write a message.")).toBeInTheDocument();
    expect(createContact).not.toHaveBeenCalled();
  });

  it("rejects an invalid email address", async () => {
    const user = userEvent.setup();
    render(<Contact />);
    await fill(user, { name: "Axel", email: "not-an-email", message: "Long enough message" });
    await user.click(screen.getByRole("button", { name: /send message/i }));

    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
    expect(createContact).not.toHaveBeenCalled();
  });

  it("rejects a message shorter than 10 characters", async () => {
    const user = userEvent.setup();
    render(<Contact />);
    await fill(user, { name: "Axel", email: "axel@example.com", message: "short" });
    await user.click(screen.getByRole("button", { name: /send message/i }));

    expect(await screen.findByText("Use at least 10 characters.")).toBeInTheDocument();
    expect(createContact).not.toHaveBeenCalled();
  });

  it("sends the data, shows the success notice and clears the form", async () => {
    createContact.mockResolvedValue({});
    const user = userEvent.setup();
    render(<Contact />);
    const values = {
      name: "Axel",
      email: "axel@example.com",
      message: "Hello, this is a test message",
    };
    await fill(user, values);
    await user.click(screen.getByRole("button", { name: /send message/i }));

    expect(await screen.findByRole("status")).toHaveTextContent("Thanks! Your message has been sent.");
    expect(createContact).toHaveBeenCalledTimes(1);
    expect(createContact).toHaveBeenCalledWith(values);
    expect(screen.getByLabelText(/^name/i)).toHaveValue("");
    expect(screen.getByLabelText(/^email/i)).toHaveValue("");
    expect(screen.getByLabelText(/^message/i)).toHaveValue("");
  });

  it("shows the server error when the request fails", async () => {
    createContact.mockRejectedValue(new Error("Server unavailable"));
    const user = userEvent.setup();
    render(<Contact />);
    await fill(user, {
      name: "Axel",
      email: "axel@example.com",
      message: "Hello, this is a test message",
    });
    await user.click(screen.getByRole("button", { name: /send message/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Server unavailable");
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
