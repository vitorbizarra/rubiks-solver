import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import type { CubeFace, CubeState } from "@/lib/cube-types";
import { createSolvedCube } from "@/lib/cube-state";

import {
	FACE_COLORS,
	SOLVED_FACELETS,
	faceletsToCube,
	scrambledFacelets,
} from "../helpers/cube";

// WebGL cannot render in jsdom: expose the displayed cube and whether it is clickable.
vi.mock("next/dynamic", () => ({
	default: () =>
		function CubeSceneStub({
			cube,
			onStickerClick,
		}: {
			cube: CubeState;
			onStickerClick?: (face: CubeFace, index: number) => void;
		}) {
			return (
				<div
					data-testid="cube-scene"
					data-cube={JSON.stringify(cube)}
					data-interactive={String(onStickerClick !== undefined)}
				/>
			);
		},
}));

import CubeScrambler from "@/components/CubeScrambler/CubeScrambler";

const SCRAMBLE = {
	scramble: "R U F'",
	moves: ["R", "U", "F'"],
	moveCount: 3,
	states: [
		SOLVED_FACELETS,
		scrambledFacelets("R"),
		scrambledFacelets("R U"),
		scrambledFacelets("R U F'"),
	],
};

function sceneCube(): CubeState {
	return JSON.parse(screen.getByTestId("cube-scene").dataset.cube!);
}

function scrambleMoves(): string[] {
	return within(screen.getByRole("group", { name: "Scramble moves" }))
		.getAllByRole("button")
		.map((button) => button.textContent ?? "");
}

async function findScrambleMoves(): Promise<string[]> {
	await screen.findByRole("group", { name: "Scramble moves" });
	return scrambleMoves();
}

function mockFetchResponse(body: unknown, ok = true) {
	return vi.fn().mockResolvedValue({ ok, json: async () => body });
}

describe("CubeScrambler", () => {
	let user: ReturnType<typeof userEvent.setup>;

	beforeEach(() => {
		user = userEvent.setup();
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("starts with a solved, read-only cube", () => {
		render(<CubeScrambler />);

		expect(screen.getByRole("heading", { name: "Scramble a cube" })).toBeDefined();
		expect(sceneCube()).toEqual(createSolvedCube());
		expect(screen.getByTestId("cube-scene").dataset.interactive).toBe("false");
		expect(screen.queryByRole("group", { name: "Scramble moves" })).toBeNull();
	});

	it("defaults to 20 moves and lets the user pick another length", async () => {
		const fetchMock = mockFetchResponse(SCRAMBLE);
		vi.stubGlobal("fetch", fetchMock);

		render(<CubeScrambler />);

		expect(
			screen.getByRole("radio", { name: "20 moves" }).getAttribute("aria-checked")
		).toBe("true");

		await user.click(screen.getByRole("radio", { name: "30 moves" }));
		expect(
			screen.getByRole("radio", { name: "30 moves" }).getAttribute("aria-checked")
		).toBe("true");

		await user.click(screen.getByRole("button", { name: "Generate scramble" }));

		expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
			"/api/scramble",
			expect.objectContaining({
				method: "POST",
				body: JSON.stringify({ length: 30 }),
			})
		);
	});

	it("shows the scramble and steps through it from the solved cube", async () => {
		vi.stubGlobal("fetch", mockFetchResponse(SCRAMBLE));

		render(<CubeScrambler />);
		await user.click(screen.getByRole("button", { name: "Generate scramble" }));

		expect(await findScrambleMoves()).toEqual(["R", "U", "F'"]);
		expect(screen.queryByText("R U F'")).toBeNull();
		expect(
			screen.getByRole("heading", { name: "Scrambling your cube" })
		).toBeDefined();
		expect(screen.getByText("0 / 3 completed")).toBeDefined();
		expect(sceneCube()).toEqual(createSolvedCube());

		await user.click(screen.getByRole("button", { name: "Next" }));
		expect(screen.getByText("1 / 3 completed")).toBeDefined();
		expect(sceneCube()).toEqual(faceletsToCube(SCRAMBLE.states[1]));

		await user.click(screen.getByRole("button", { name: "Show scrambled cube" }));
		expect(screen.getByText("Scramble completed")).toBeDefined();
		expect(sceneCube()).toEqual(faceletsToCube(SCRAMBLE.states[3]));
		expect(screen.queryByRole("button", { name: "Show scrambled cube" })).toBeNull();

		await user.click(screen.getByRole("button", { name: "Back to solved cube" }));
		expect(sceneCube().F.every((c) => c === FACE_COLORS.F)).toBe(true);
	});

	it("replaces the scramble and resets playback on a new scramble", async () => {
		const fetchMock = vi
			.fn()
			.mockResolvedValueOnce({ ok: true, json: async () => SCRAMBLE })
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({
					scramble: "R U",
					moves: ["R", "U"],
					moveCount: 2,
					states: SCRAMBLE.states.slice(0, 3),
				}),
			});
		vi.stubGlobal("fetch", fetchMock);

		render(<CubeScrambler />);
		await user.click(screen.getByRole("button", { name: "Generate scramble" }));
		await findScrambleMoves();
		await user.click(screen.getByRole("button", { name: "Next" }));

		await user.click(screen.getByRole("button", { name: "New scramble" }));

		expect(await screen.findByText("0 / 2 completed")).toBeDefined();
		expect(scrambleMoves()).toEqual(["R", "U"]);
	});

	it("copies the notation to the clipboard", async () => {
		vi.stubGlobal("fetch", mockFetchResponse(SCRAMBLE));
		const writeText = vi
			.spyOn(navigator.clipboard, "writeText")
			.mockResolvedValue(undefined);

		render(<CubeScrambler />);
		await user.click(screen.getByRole("button", { name: "Generate scramble" }));
		await user.click(await screen.findByRole("button", { name: "Copy" }));

		expect(writeText).toHaveBeenCalledExactlyOnceWith("R U F'");
		expect(screen.getByRole("button", { name: "Copied" })).toBeDefined();
	});

	it("reports clipboard failures", async () => {
		vi.stubGlobal("fetch", mockFetchResponse(SCRAMBLE));
		vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(
			new Error("denied")
		);

		render(<CubeScrambler />);
		await user.click(screen.getByRole("button", { name: "Generate scramble" }));
		await user.click(await screen.findByRole("button", { name: "Copy" }));

		expect(
			screen.getByText("Could not copy the scramble to the clipboard.")
		).toBeDefined();
	});

	it("shows the API error message", async () => {
		vi.stubGlobal(
			"fetch",
			mockFetchResponse({ error: "Failed to generate a scramble." }, false)
		);

		render(<CubeScrambler />);
		await user.click(screen.getByRole("button", { name: "Generate scramble" }));

		expect(
			await screen.findByText("Failed to generate a scramble.")
		).toBeDefined();
		expect(screen.queryByRole("group", { name: "Scramble moves" })).toBeNull();
	});

	it("falls back to generic messages", async () => {
		vi.stubGlobal("fetch", mockFetchResponse({}, false));

		render(<CubeScrambler />);
		await user.click(screen.getByRole("button", { name: "Generate scramble" }));

		expect(
			await screen.findByText("Failed to generate a scramble.")
		).toBeDefined();

		vi.stubGlobal("fetch", vi.fn().mockRejectedValue("offline"));
		await user.click(screen.getByRole("button", { name: "Generate scramble" }));

		expect(
			await screen.findByText("An unexpected error occurred.")
		).toBeDefined();
	});

	it("disables the button while generating", async () => {
		let resolve!: (value: unknown) => void;
		vi.stubGlobal("fetch", vi.fn(() => new Promise((r) => (resolve = r))));

		render(<CubeScrambler />);
		await user.click(screen.getByRole("button", { name: "Generate scramble" }));

		expect(
			(screen.getByRole("button", { name: "Generating..." }) as HTMLButtonElement)
				.disabled
		).toBe(true);

		await act(async () => {
			resolve({ ok: true, json: async () => SCRAMBLE });
		});

		expect(await findScrambleMoves()).toEqual(SCRAMBLE.moves);
	});
});
