import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect } from "vitest";
import About from "./About";
import { profile, experience } from "../data/portfolio";

const renderPage = () =>
  render(
    <MemoryRouter>
      <About />
    </MemoryRouter>
  );

describe("About page", () => {
  it("renders the About heading and a link to the contact page", () => {
    renderPage();
    expect(screen.getByRole("heading", { level: 2, name: "About me" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Get in touch" })).toHaveAttribute("href", "/contact");
  });

  it("shows the profile photo with the owner's name as alt text", () => {
    renderPage();
    const img = screen.getByRole("img", { name: profile.name });
    expect(img).toHaveAttribute("src", "/profile.jpeg");
  });

  it("adds the 'broken' class when the photo fails to load", () => {
    renderPage();
    const img = screen.getByRole("img", { name: profile.name });
    fireEvent.error(img);
    expect(img).toHaveClass("broken");
  });

  it("lists every job in the Experience timeline", () => {
    renderPage();
    expect(screen.getByRole("heading", { level: 2, name: "Experience" })).toBeInTheDocument();
    experience.forEach((job) => {
      expect(
        screen.getByRole("heading", { level: 3, name: `${job.role}, ${job.company}` })
      ).toBeInTheDocument();
    });
  });
});
