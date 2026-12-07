describe("Portfolio E2E", () => {
  it("loads the home page with hero and recent projects", () => {
    cy.visit("/");
    cy.get("h1").should("contain", "Full-stack developer");
    cy.contains("h2", "Recent projects").scrollIntoView().should("be.visible");
    cy.screenshot("01-home");
  });

  it("navigates to Projects from the header", () => {
    cy.visit("/");
    cy.get('nav[aria-label="Main"]').contains("a", "Projects").click();
    cy.location("pathname").should("eq", "/projects");
    cy.contains("h2", "Projects").should("be.visible");
    cy.contains("h3", "Gamestore").should("be.visible");
    cy.contains("h3", "ExpenseTracker").should("be.visible");
    cy.screenshot("02-projects");
  });

  it("filters projects and keeps the Web filter active", () => {
    cy.visit("/projects");
    cy.contains("button", "Web").click().should("have.attr", "aria-pressed", "true");
    cy.contains("button", "All").should("have.attr", "aria-pressed", "false");
    cy.get("article.project").should("have.length.greaterThan", 0);
    cy.screenshot("03-projects-filter");
  });

  it("opens a project detail page", () => {
    cy.visit("/projects");
    cy.contains("a", "View details").first().click();
    cy.location("pathname").should("match", /^\/projects\/.+/);
    cy.screenshot("04-project-detail");
  });

  it("shows validation errors on an empty contact form", () => {
    cy.visit("/contact");
    cy.contains("button", "Send message").click();
    cy.contains("Enter your name.").should("be.visible");
    cy.contains("Enter your email.").should("be.visible");
    cy.contains("Write a message.").should("be.visible");
    cy.screenshot("05-contact-validation");
  });

  it("submits the contact form (API stubbed)", () => {
    cy.intercept("POST", "**/contacts", { statusCode: 201, body: {} }).as("createContact");
    cy.visit("/contact");
    cy.contains("label", "Name").find("input").type("Test User");
    cy.contains("label", "Email").find("input").type("test@example.com");
    cy.contains("label", "Message").find("textarea").type("Hello from Cypress, this is a test.");
    cy.contains("button", "Send message").click();

    cy.wait("@createContact")
      .its("request.body")
      .should("deep.include", { name: "Test User", email: "test@example.com" });
    cy.get('[role="status"]').should("contain", "Thanks! Your message has been sent.");
    cy.screenshot("06-contact-submitted");
  });

  it("shows validation errors on an empty sign-in form", () => {
    cy.visit("/signin");
    cy.get("form.signin-form button").click();
    cy.contains("Enter your email.").should("be.visible");
    cy.contains("Enter your password.").should("be.visible");
    cy.screenshot("07-signin-validation");
  });

  it("shows the 404 page for an unknown route", () => {
    cy.visit("/this-page-does-not-exist");
    cy.contains("h2", "Page not found").should("be.visible");
    cy.contains("a", "Go to home").click();
    cy.location("pathname").should("eq", "/");
    cy.screenshot("08-not-found");
  });
});