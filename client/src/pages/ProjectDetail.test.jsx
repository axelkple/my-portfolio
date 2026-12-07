import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { describe, it, expect } from "vitest";
import ProjectDetail from "./ProjectDetail";
import { projects } from "../data/portfolio";

const renderAt = (path) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="projects/:slug" element={<ProjectDetail />} />
      </Routes>
    </MemoryRouter>
  );

describe("ProjectDetail page", () => {
  const project = projects[0];

  it("shows the project name, type and details", () => {
    renderAt(`/projects/${project.slug}`);
    expect(screen.getByRole("heading", { level: 2, name: project.name })).toBeInTheDocument();
    expect(screen.getByText(`${project.type} project`)).toBeInTheDocument();
    expect(screen.getByText(project.details)).toBeInTheDocument();
  });

  it("lists the results and the technology stack", () => {
    renderAt(`/projects/${project.slug}`);
    expect(screen.getByRole("heading", { level: 3, name: "Results" })).toBeInTheDocument();
    project.highlights.forEach((h) => expect(screen.getByText(h)).toBeInTheDocument());
    expect(screen.getByRole("heading", { level: 3, name: "Built with" })).toBeInTheDocument();
    project.stack.forEach((t) => expect(screen.getByText(t)).toBeInTheDocument());
  });

  it("has a back link and an open-project link", () => {
    renderAt(`/projects/${project.slug}`);
    expect(screen.getByRole("link", { name: "Back to projects" })).toHaveAttribute("href", "/projects");
    expect(screen.getByRole("link", { name: "Open project" })).toHaveAttribute("href", project.link);
  });

  it("shows the Not Found page for an unknown slug", () => {
    renderAt("/projects/does-not-exist");
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
  });
});
