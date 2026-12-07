import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import SignUp from "./SignUp";
import { useAuth } from "../context/AuthContext";

const navigate = vi.hoisted(() => vi.fn());

vi.mock("react-router-dom", async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => navigate,
}));

vi.mock("../context/AuthContext", () => ({ useAuth: vi.fn() }));

const renderPage = (props = {}) =>
  render(
    <MemoryRouter>
      <SignUp {...props} />
    </MemoryRouter>
  );

const fill = async (user, { name, email, password, confirm }) => {
  if (name) await user.type(screen.getByLabelText(/^full name/i), name);
  if (email) await user.type(screen.getByLabelText(/^email/i), email);
  if (password) await user.type(screen.getByLabelText(/^password/i), password);
  if (confirm) await user.type(screen.getByLabelText(/^confirm password/i), confirm);
};

const submit = (user) => user.click(screen.getByRole("button", { name: /sign up/i }));

describe("SignUp page", () => {
  let register;

  beforeEach(() => {
    vi.clearAllMocks();
    register = vi.fn();
    useAuth.mockReturnValue({ register });
  });

  it("renders all four fields and the submit button", () => {
    renderPage();
    expect(screen.getByRole("heading", { name: "Create an account" })).toBeInTheDocument();
    expect(screen.getByLabelText(/^full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^confirm password/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /sign up/i })).toBeInTheDocument();
  });

  it("shows required errors when submitted empty", async () => {
    const user = userEvent.setup();
    renderPage();
    await submit(user);
    expect(await screen.findByText("Enter your name.")).toBeInTheDocument();
    expect(screen.getByText("Enter your email.")).toBeInTheDocument();
    expect(screen.getByText("Choose a password.")).toBeInTheDocument();
    expect(screen.getByText("Re-enter your password.")).toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });

  it("requires a password of at least 6 characters", async () => {
    const user = userEvent.setup();
    renderPage();
    await fill(user, { name: "Ann", email: "ann@example.com", password: "12345", confirm: "12345" });
    await submit(user);
    expect(await screen.findByText("Use at least 6 characters.")).toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });

  it("rejects mismatched passwords", async () => {
    const user = userEvent.setup();
    renderPage();
    await fill(user, { name: "Ann", email: "ann@example.com", password: "secret1", confirm: "secret2" });
    await submit(user);
    expect(await screen.findByText("Passwords do not match.")).toBeInTheDocument();
    expect(register).not.toHaveBeenCalled();
  });

  it("registers the user (without the confirm field) and goes home", async () => {
    const onSuccess = vi.fn();
    register.mockResolvedValue({ user: { name: "Ann", role: "user" } });
    const user = userEvent.setup();
    renderPage({ onSuccess });
    await fill(user, { name: "Ann", email: "ann@example.com", password: "secret1", confirm: "secret1" });
    await submit(user);

    await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith("/"));
    expect(register).toHaveBeenCalledWith({ name: "Ann", email: "ann@example.com", password: "secret1" });
    expect(onSuccess).toHaveBeenCalledWith({ name: "Ann", role: "user" });
  });

  it("shows the server error when registration fails", async () => {
    register.mockRejectedValue(new Error("Email already in use"));
    const user = userEvent.setup();
    renderPage();
    await fill(user, { name: "Ann", email: "ann@example.com", password: "secret1", confirm: "secret1" });
    await submit(user);
    expect(await screen.findByText("Email already in use")).toBeInTheDocument();
    expect(navigate).not.toHaveBeenCalled();
  });
});
