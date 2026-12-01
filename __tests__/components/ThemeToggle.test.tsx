import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import userEvent from "@testing-library/user-event";

const setTheme = vi.fn();
let resolvedTheme = "light";

vi.mock("next-themes", () => ({
	useTheme: () => ({ resolvedTheme, setTheme }),
}));

import ThemeToggle from "@/components/ThemeToggle";

describe("ThemeToggle", () => {
	beforeEach(() => {
		setTheme.mockClear();
	});

	it("renders a disabled placeholder on the server", () => {
		const html = renderToString(<ThemeToggle />);

		expect(html).toContain('aria-label="Change theme"');
		expect(html).toContain("disabled");
	});

	it("switches from light to dark", async () => {
		resolvedTheme = "light";
		render(<ThemeToggle />);

		await userEvent.click(
			screen.getByRole("button", { name: "Switch to dark theme" })
		);

		expect(setTheme).toHaveBeenCalledExactlyOnceWith("dark");
	});

	it("switches from dark to light", async () => {
		resolvedTheme = "dark";
		render(<ThemeToggle />);

		await userEvent.click(
			screen.getByRole("button", { name: "Switch to light theme" })
		);

		expect(setTheme).toHaveBeenCalledExactlyOnceWith("light");
	});
});
