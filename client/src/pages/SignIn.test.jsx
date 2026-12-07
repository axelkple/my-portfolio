import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import SignIn from "./SignIn";
import { useAuth } from "../context/AuthContext";

const navigate = vi.hoisted(() => vi.fn());

vi.mock("react-router-dom", async (importOriginal) => ({
  ...(await importOriginal()),
  useNavigate: () => navigate,
}));

// Mock auth so axios / VITE_API_URL are never loaded
vi.mock("../context/AuthContext", () => ({ useAuth: vi.fn() }));

const renderPage = (props = {}) =>
  render(
    <MemoryRouter>
      <SignIn {...props} />
    </MemoryRouter>
  );

const submitWith = async (user, email, password) => {
  if (email) await user.type(screen.getByLabelText(/^email/i), email);
  if (password) await user.type(screen.getByLabelText(/^password/i), password);
  await user.click(screen.getByRole("button", { name: /sign in/i }));
};

describe("SignIn page", () => {
  let login;

  beforeEach(() => {
    vi.clearAllMocks();
    login = vi.fn();
    useAuth.mockReturnValue({ login });
  });

  it("renders the form and a link to sign up", () => {
    renderPage();
    expect(screen.getByRole("heading", { name: "Sign in" })).toBeInTheDocument();
    expect(screen.getByLabelText(/^email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign up" })).toHaveAttribute("href", "/signup");
  });

  it("shows required errors when submitted empty", async () => {
    const user = userEvent.setup();
    renderPage();
    await submitWith(user);
    expect(await screen.findByText("Enter your email.")).toBeInTheDocument();
    expect(screen.getByText("Enter your password.")).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it("rejects an invalid email address", async () => {
    const user = userEvent.setup();
    renderPage();
    await submitWith(user, "bad-email", "secret1");
    expect(await screen.findByText("Enter a valid email address.")).toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
  });

  it("logs a normal user in and goes to the home page", async () => {
    const onSuccess = vi.fn();
    login.mockResolvedValue({ user: { name: "Ann", role: "user" } });
    const user = userEvent.setup();
    renderPage({ onSuccess });
    await submitWith(user, "ann@example.com", "secret1");

    await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith("/"));
    expect(login).toHaveBeenCalledWith({ email: "ann@example.com", password: "secret1" });
    expect(onSuccess).toHaveBeenCalledWith({ name: "Ann", role: "user" });
  });

  it("sends an admin to the contacts admin page", async () => {
    login.mockResolvedValue({ user: { name: "Boss", role: "admin" } });
    const user = userEvent.setup();
    renderPage();
    await submitWith(user, "boss@example.com", "secret1");
    await vi.waitFor(() => expect(navigate).toHaveBeenCalledWith("/contacts-admin"));
  });

  it("shows the server error when login fails", async () => {
    login.mockRejectedValue(new Error("Invalid credentials"));
    const user = userEvent.setup();
    renderPage();
    await submitWith(user, "ann@example.com", "wrong-pass");
    expect(await screen.findByText("Invalid credentials")).toBeInTheDocument();
    expect(navigate).not.toHaveBeenCalled();
  });
});
