import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RoutineForm } from "./RoutineForm";

afterEach(cleanup);

function submitForm() {
  fireEvent.click(screen.getByRole("button", { name: /get my breezo plan/i }));
}

describe("RoutineForm", () => {
  it("submits the default family profile", () => {
    const onSubmit = vi.fn();
    render(<RoutineForm onSubmit={onSubmit} />);
    submitForm();
    expect(onSubmit).toHaveBeenCalledWith({
      familySize: 4,
      distanceKm: 10,
      description: "",
      commute: "car",
      fuel: "lpg",
      hasChildren: false,
      hasElderly: false,
      hasAsthma: false,
      purifier: false,
      windows: true,
      plants: false,
      exhaustFan: false,
    });
  });

  it("includes the options the user selects", () => {
    const onSubmit = vi.fn();
    render(<RoutineForm onSubmit={onSubmit} />);
    fireEvent.click(screen.getByLabelText("Children"));
    fireEvent.change(screen.getByLabelText("Commute mode"), { target: { value: "cycle" } });
    submitForm();
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ hasChildren: true, commute: "cycle" }),
    );
  });

  it("blocks submission and flags an invalid family size", () => {
    const onSubmit = vi.fn();
    render(<RoutineForm onSubmit={onSubmit} />);
    fireEvent.change(screen.getByLabelText("Family size"), { target: { value: "0" } });
    submitForm();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByLabelText("Family size").getAttribute("aria-invalid")).toBe("true");
  });
});
