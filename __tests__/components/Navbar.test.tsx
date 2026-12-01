import { describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";

let pathname = "/";

vi.mock("next/navigation", () => ({
	usePathname: () => pathname,
}));

vi.mock("@/components/ThemeToggle", () => ({
	default: () => <button type="button">theme</button>,
}));

import Navbar from "@/components/Navbar";

function navLinks() {
	return within(screen.getByRole("navigation", { name: "Main" })).getAllByRole(
		"link"
	);
}

describe("Navbar", () => {
	it("links to the solve and scramble pages", () => {
		render(<Navbar />);

		expect(
			navLinks().map((link) => [link.textContent, link.getAttribute("href")])
		).toEqual([
			["Solve", "/"],
			["Scramble", "/scramble"],
		]);
	});

	it.each([
		["/", "Solve"],
		["/scramble", "Scramble"],
	])("marks the active link on %s", (path, label) => {
		pathname = path;
		render(<Navbar />);

		const current = navLinks().filter(
			(link) => link.getAttribute("aria-current") === "page"
		);

		expect(current.map((link) => link.textContent)).toEqual([label]);
	});

	it("includes the theme toggle", () => {
		render(<Navbar />);

		expect(screen.getByRole("button", { name: "theme" })).toBeDefined();
	});
});
