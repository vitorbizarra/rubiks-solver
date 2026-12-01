import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("@/components/CubeEditor/CubeEditor", () => ({
	default: () => <div data-testid="cube-editor" />,
}));

import Home from "@/app/page";

describe("Home page", () => {
	it("renders the cube editor", () => {
		render(<Home />);

		expect(screen.getByTestId("cube-editor")).toBeDefined();
	});
});
