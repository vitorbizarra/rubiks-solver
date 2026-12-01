import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import ColorPalette from "@/components/CubeEditor/ColorPalette";
import { CUBE_COLORS } from "@/lib/cube-types";

describe("ColorPalette", () => {
	it("renders a button for every cube color", () => {
		render(<ColorPalette selectedColor="white" onSelectColor={() => {}} />);

		for (const color of CUBE_COLORS) {
			expect(screen.getByRole("button", { name: color.label })).toBeDefined();
		}
	});

	it("marks only the selected color as pressed", () => {
		render(<ColorPalette selectedColor="red" onSelectColor={() => {}} />);

		const pressed = screen
			.getAllByRole("button")
			.filter((button) => button.getAttribute("aria-pressed") === "true");

		expect(pressed).toHaveLength(1);
		expect(pressed[0].getAttribute("aria-label")).toBe("Red");
	});

	it("calls onSelectColor with the clicked color id", async () => {
		const onSelectColor = vi.fn();
		render(<ColorPalette selectedColor="white" onSelectColor={onSelectColor} />);

		await userEvent.click(screen.getByRole("button", { name: "Blue" }));

		expect(onSelectColor).toHaveBeenCalledExactlyOnceWith("blue");
	});
});
