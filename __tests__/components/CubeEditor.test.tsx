import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import type { CubeFace, CubeState } from "@/lib/cube-types";

import {
	FACE_COLORS,
	FACE_ORDER,
	SOLVED_FACELETS,
	scrambledFacelets,
} from "../helpers/cube";

// The real scene is WebGL (react-three-fiber), which jsdom cannot render.
// This stub exposes the cube state and a way to "click" stickers.
vi.mock("next/dynamic", () => ({
	default: () =>
		function CubeSceneStub({
			cube,
			onStickerClick,
		}: {
			cube: CubeState;
			onStickerClick: (face: CubeFace, index: number) => void;
		}) {
			return (
				<div data-testid="cube-scene" data-cube={JSON.stringify(cube)}>
					{FACE_ORDER.flatMap((face) =>
						cube[face].map((_, index) => (
							<button
								key={`${face}${index}`}
								type="button"
								data-testid={`sticker-${face}${index}`}
								onClick={() => onStickerClick(face, index)}
							/>
						))
					)}
				</div>
			);
		},
}));

vi.mock("next-themes", () => ({
	useTheme: () => ({ resolvedTheme: "dark", setTheme: vi.fn() }),
}));

import CubeEditor from "@/components/CubeEditor/CubeEditor";

const COLOR_LABEL: Record<string, string> = {
	white: "White",
	yellow: "Yellow",
	red: "Red",
	orange: "Orange",
	blue: "Blue",
	green: "Green",
};

function sceneCube(): CubeState {
	return JSON.parse(screen.getByTestId("cube-scene").dataset.cube!);
}

// fireEvent keeps the 108 clicks needed to paint a full cube fast.
async function paint(
	_user: ReturnType<typeof userEvent.setup>,
	facelets: string
) {
	for (let i = 0; i < 54; i++) {
		const face = FACE_ORDER[Math.floor(i / 9)];
		const color = FACE_COLORS[facelets[i] as CubeFace];

		fireEvent.click(screen.getByLabelText(COLOR_LABEL[color]));
		fireEvent.click(screen.getByTestId(`sticker-${face}${i % 9}`));
	}
}

function mockFetchResponse(body: unknown, ok = true) {
	return vi.fn().mockResolvedValue({
		ok,
		json: async () => body,
	});
}

// Painting all 54 stickers makes these tests heavier than the default 5s allows on slow machines.
describe("CubeEditor", { timeout: 15_000 }, () => {
	let user: ReturnType<typeof userEvent.setup>;

	beforeEach(() => {
		user = userEvent.setup();
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("starts with an empty cube and a disabled validate button", () => {
		render(<CubeEditor />);

		expect(screen.getByRole("heading", { name: "Paint your cube" })).toBeDefined();
		expect(screen.getByText("0")).toBeDefined();
		expect(
			(screen.getByRole("button", { name: "Validate cube" }) as HTMLButtonElement)
				.disabled
		).toBe(true);
		expect(Object.values(sceneCube()).flat().every((c) => c === null)).toBe(true);
	});

	it("paints stickers with the selected color", async () => {
		render(<CubeEditor />);

		await user.click(screen.getByTestId("sticker-U0"));
		await user.click(screen.getByRole("button", { name: "Red" }));
		await user.click(screen.getByTestId("sticker-F4"));

		expect(sceneCube().U[0]).toBe("white");
		expect(sceneCube().F[4]).toBe("red");
		expect(screen.getByText("2")).toBeDefined();
	});

	it("resets the cube", async () => {
		render(<CubeEditor />);

		await user.click(screen.getByTestId("sticker-U0"));
		await user.click(screen.getByRole("button", { name: /reset/i }));

		expect(sceneCube().U[0]).toBeNull();
		expect(screen.getByText("0")).toBeDefined();
	});

	it("shows validation errors for an illegal cube", async () => {
		// Flip the UR edge.
		const chars = SOLVED_FACELETS.split("");
		[chars[5], chars[10]] = [chars[10], chars[5]];

		render(<CubeEditor />);
		await paint(user, chars.join(""));
		await user.click(screen.getByRole("button", { name: "Validate cube" }));

		expect(screen.getByText("Validation failed")).toBeDefined();
		expect(screen.getByText("The total edge flip is invalid.")).toBeDefined();
		expect(screen.queryByRole("button", { name: "Solve cube" })).toBeNull();
	});

	it("clears validation when a sticker is repainted", async () => {
		render(<CubeEditor />);
		await paint(user, SOLVED_FACELETS);
		await user.click(screen.getByRole("button", { name: "Validate cube" }));

		expect(screen.getByText("Basic validation passed")).toBeDefined();

		await user.click(screen.getByTestId("sticker-U0"));

		expect(screen.queryByText("Basic validation passed")).toBeNull();
	});

	it("solves a valid cube and steps through the solution", async () => {
		const facelets = scrambledFacelets("R U");
		const states = [facelets, scrambledFacelets("R"), SOLVED_FACELETS];
		const fetchMock = mockFetchResponse({
			solution: "U' R'",
			moves: ["U'", "R'"],
			moveCount: 2,
			states,
		});
		vi.stubGlobal("fetch", fetchMock);

		render(<CubeEditor />);
		await paint(user, facelets);
		await user.click(screen.getByRole("button", { name: "Validate cube" }));
		await user.click(screen.getByRole("button", { name: "Solve cube" }));

		expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
			"/api/solve",
			expect.objectContaining({
				method: "POST",
				body: JSON.stringify({ facelets }),
			})
		);

		expect(
			await screen.findByRole("heading", { name: "Solving your cube" })
		).toBeDefined();
		expect(screen.getByText("0 / 2 completed")).toBeDefined();
		expect(screen.getByText("Move 1 of 2")).toBeDefined();

		const previous = screen.getByRole("button", { name: "Previous" });
		const next = screen.getByRole("button", { name: "Next" });
		expect((previous as HTMLButtonElement).disabled).toBe(true);

		await user.click(next);
		expect(screen.getByText("1 / 2 completed")).toBeDefined();
		expect(sceneCube().U).toEqual(
			states[1].slice(0, 9).split("").map((l) => FACE_COLORS[l as CubeFace])
		);

		await user.click(previous);
		expect(screen.getByText("0 / 2 completed")).toBeDefined();

		await user.click(next);
		await user.click(next);
		expect(screen.getByText("Solution completed")).toBeDefined();
		expect(sceneCube().F.every((c) => c === FACE_COLORS.F)).toBe(true);

		await user.click(screen.getByRole("button", { name: "Restart solution" }));
		expect(screen.getByText("0 / 2 completed")).toBeDefined();

		// Jump directly to a move from the move list.
		const moveList = screen.getByRole("button", { name: "R'" }).parentElement!;
		await user.click(within(moveList).getByRole("button", { name: "R'" }));
		expect(screen.getByText("Move 2 of 2")).toBeDefined();

		await user.click(screen.getByRole("button", { name: "Back to editor" }));
		expect(screen.getByRole("heading", { name: "Paint your cube" })).toBeDefined();
		expect(sceneCube().U).toEqual(
			facelets.slice(0, 9).split("").map((l) => FACE_COLORS[l as CubeFace])
		);
	});

	it("shows the already-solved message for an empty solution", async () => {
		vi.stubGlobal(
			"fetch",
			mockFetchResponse({
				solution: "",
				moves: [],
				moveCount: 0,
				states: [SOLVED_FACELETS],
			})
		);

		render(<CubeEditor />);
		await paint(user, SOLVED_FACELETS);
		await user.click(screen.getByRole("button", { name: "Validate cube" }));
		await user.click(screen.getByRole("button", { name: "Solve cube" }));

		expect(await screen.findByText("Cube already solved")).toBeDefined();
		expect(screen.queryByRole("button", { name: "Restart solution" })).toBeNull();
	});

	it("shows the API error message when solving fails", async () => {
		vi.stubGlobal(
			"fetch",
			mockFetchResponse({ error: "No solution found for this cube." }, false)
		);

		render(<CubeEditor />);
		await paint(user, SOLVED_FACELETS);
		await user.click(screen.getByRole("button", { name: "Validate cube" }));
		await user.click(screen.getByRole("button", { name: "Solve cube" }));

		expect(
			await screen.findByText("No solution found for this cube.")
		).toBeDefined();
		expect(screen.getByRole("heading", { name: "Paint your cube" })).toBeDefined();
	});

	it("falls back to a generic message when the API gives none", async () => {
		vi.stubGlobal("fetch", mockFetchResponse({}, false));

		render(<CubeEditor />);
		await paint(user, SOLVED_FACELETS);
		await user.click(screen.getByRole("button", { name: "Validate cube" }));
		await user.click(screen.getByRole("button", { name: "Solve cube" }));

		expect(await screen.findByText("Failed to solve the cube.")).toBeDefined();
	});

	it("handles non-Error rejections", async () => {
		vi.stubGlobal("fetch", vi.fn().mockRejectedValue("network down"));

		render(<CubeEditor />);
		await paint(user, SOLVED_FACELETS);
		await user.click(screen.getByRole("button", { name: "Validate cube" }));
		await user.click(screen.getByRole("button", { name: "Solve cube" }));

		expect(
			await screen.findByText("An unexpected error occurred.")
		).toBeDefined();
	});

	it("shows a loading state while solving", async () => {
		let resolve!: (value: unknown) => void;
		vi.stubGlobal(
			"fetch",
			vi.fn(() => new Promise((r) => (resolve = r)))
		);

		render(<CubeEditor />);
		await paint(user, SOLVED_FACELETS);
		await user.click(screen.getByRole("button", { name: "Validate cube" }));
		await user.click(screen.getByRole("button", { name: "Solve cube" }));

		const button = screen.getByRole("button", { name: "Solving cube..." });
		expect((button as HTMLButtonElement).disabled).toBe(true);

		await act(async () => {
			resolve({ ok: false, json: async () => ({ error: "boom" }) });
		});

		expect(await screen.findByText("boom")).toBeDefined();
	});
});
