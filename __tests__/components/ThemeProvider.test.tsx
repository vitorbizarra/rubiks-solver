import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";

const providerProps = vi.fn();

vi.mock("next-themes", () => ({
	ThemeProvider: ({ children, ...props }: { children: ReactNode }) => {
		providerProps(props);
		return <>{children}</>;
	},
}));

import ThemeProvider from "@/components/ThemeProvider";

describe("ThemeProvider", () => {
	it("renders children with class-based system theming by default", () => {
		render(
			<ThemeProvider>
				<p>content</p>
			</ThemeProvider>
		);

		expect(screen.getByText("content")).toBeDefined();
		expect(providerProps).toHaveBeenLastCalledWith({
			attribute: "class",
			defaultTheme: "system",
			enableSystem: true,
			disableTransitionOnChange: true,
		});
	});

	it("lets callers override the defaults", () => {
		render(
			<ThemeProvider defaultTheme="dark">
				<p>content</p>
			</ThemeProvider>
		);

		expect(providerProps).toHaveBeenLastCalledWith(
			expect.objectContaining({ defaultTheme: "dark" })
		);
	});
});
