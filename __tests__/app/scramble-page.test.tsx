import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("@/components/CubeScrambler/CubeScrambler", () => ({
	default: () => <div data-testid="cube-scrambler" />,
}));

import ScramblePage, { metadata } from "@/app/scramble/page";

describe("Scramble page", () => {
	it("renders the cube scrambler", () => {
		render(<ScramblePage />);

		expect(screen.getByTestId("cube-scrambler")).toBeDefined();
	});

	it("sets a page title", () => {
		expect(metadata.title).toBe("Scramble · Rubik's Solver");
	});
});
