import { describe, expect, it } from "vitest";

import {
	SOLVED_FACE_COLORS,
	createEmptyCube,
	createSolvedCube,
	paintSticker,
} from "@/lib/cube-state";
import { validateCube } from "@/lib/cube-validation";

describe("createSolvedCube", () => {
	it("fills every face with its standard color", () => {
		const cube = createSolvedCube();

		for (const [face, color] of Object.entries(SOLVED_FACE_COLORS)) {
			expect(cube[face as keyof typeof cube]).toEqual(Array(9).fill(color));
		}
	});

	it("produces a valid cube", () => {
		expect(validateCube(createSolvedCube()).valid).toBe(true);
	});
});

describe("createEmptyCube", () => {
	it("creates six faces with nine unpainted stickers each", () => {
		const cube = createEmptyCube();

		expect(Object.keys(cube)).toEqual(["U", "R", "F", "D", "L", "B"]);

		for (const stickers of Object.values(cube)) {
			expect(stickers).toHaveLength(9);
			expect(stickers.every((color) => color === null)).toBe(true);
		}
	});

	it("returns a fresh object on every call", () => {
		const a = createEmptyCube();
		const b = createEmptyCube();

		expect(a).not.toBe(b);
		expect(a.U).not.toBe(b.U);
	});
});

describe("paintSticker", () => {
	it("paints only the targeted sticker", () => {
		const cube = createEmptyCube();
		const painted = paintSticker(cube, "F", 4, "green");

		expect(painted.F[4]).toBe("green");
		expect(painted.F.filter((color) => color !== null)).toHaveLength(1);
		expect(painted.U).toEqual(cube.U);
	});

	it("does not mutate the original cube", () => {
		const cube = createEmptyCube();
		const painted = paintSticker(cube, "U", 0, "white");

		expect(cube.U[0]).toBeNull();
		expect(painted).not.toBe(cube);
		expect(painted.U).not.toBe(cube.U);
		expect(painted.R).toBe(cube.R);
	});

	it("overwrites an already painted sticker", () => {
		const cube = paintSticker(createEmptyCube(), "B", 8, "blue");

		expect(paintSticker(cube, "B", 8, "red").B[8]).toBe("red");
	});
});
