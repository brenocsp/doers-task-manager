import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DemoBanner } from "./demo-banner";

describe("DemoBanner (ADR-006)", () => {
  it("explains that the demo data may reset", () => {
    render(<DemoBanner visible />);
    expect(screen.getByRole("note")).toHaveTextContent(
      "Demo: data is kept in memory and may reset at any time.",
    );
  });

  it("renders nothing outside the public demo", () => {
    const { container } = render(<DemoBanner visible={false} />);
    expect(container).toBeEmptyDOMElement();
  });
});
