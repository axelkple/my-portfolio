import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect } from "vitest";
import Home from "./Home";
import { profile, projects } from "../data/portfolio";

const renderPage = () =>
  render(
    <MemoryRouter>
      <Home />
    </MemoryRouter>
  );

describe("Home page", () => {
  it("shows the hero heading and intro", () => {
    renderPage();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/Full-stack developer/);
    expect(screen.getByText(profile.intro)).toBeInTheDocument();
  });

  it("has hero links to projects, GitHub and LinkedIn", () => {
    renderPage();
    expect(screen.getByRole("link", { name: "See my work" })).toHaveAttribute("href", "/projects");
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute("href", profile.github);
    expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute("href", profile.linkedin);
  });

  it("shows the recent projects section with a link to all projects", () => {
    renderPage();
    expect(screen.getByRole("heading", { level: 2, name: "Recent projects" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "All projects" })).toHaveAttribute("href", "/projects");
  });

  it("shows at most the first two projects", () => {
    renderPage();
    const shown = projects.slice(0, 2);
    shown.forEach((p) => {
      expect(screen.getByRole("heading", { level: 3, name: p.name })).toBeInTheDocument();
    });
    expect(screen.getAllByRole("link", { name: "View details" })).toHaveLength(shown.length);
  });
});
