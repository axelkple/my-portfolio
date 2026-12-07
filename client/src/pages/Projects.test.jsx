import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect } from "vitest";
import Projects from "./Projects";
import { projects, projectFilters } from "../data/portfolio";

const renderPage = () =>
  render(
    <MemoryRouter>
      <Projects />
    </MemoryRouter>
  );

describe("Projects page", () => {
  it("renders the heading and every project from the data file", () => {
    renderPage();
    expect(screen.getByRole("heading", { level: 2, name: "Projects" })).toBeInTheDocument();
    projects.forEach((p) => {
      expect(screen.getByRole("heading", { level: 3, name: p.name })).toBeInTheDocument();
    });
  });

  it("links each project card to its detail page", () => {
    renderPage();
    const links = screen.getAllByRole("link", { name: /view details/i });
    expect(links).toHaveLength(projects.length);
    expect(links[0]).toHaveAttribute("href", `/projects/${projects[0].slug}`);
  });

  it("renders a filter button per filter, with All selected first", () => {
    renderPage();
    projectFilters.forEach((f) => {
      expect(screen.getByRole("button", { name: f })).toBeInTheDocument();
    });
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "true");
  });

  it("filters projects by type when a filter is clicked", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole("button", { name: "Web" }));

    expect(screen.getByRole("button", { name: "Web" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "false");

    const webProjects = projects.filter((p) => p.type === "Web");
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(webProjects.length);
  });
});
