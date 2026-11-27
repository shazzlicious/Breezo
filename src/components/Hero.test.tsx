import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Hero } from "./Hero";

describe("Hero", () => {
  it("renders the headline, the logo and the planner link", () => {
    render(<Hero />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toContain("family's day");
    expect(screen.getByAltText(/Breezo logo/).getAttribute("src")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Start planning" }).getAttribute("href")).toBe(
      "#planner",
    );
  });
});
