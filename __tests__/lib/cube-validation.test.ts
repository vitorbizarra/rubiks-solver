import { describe, expect, it } from "vitest";

import { validateCube } from "@/lib/cube-validation";
import { createEmptyCube, paintSticker } from "@/lib/cube-state";

import { scrambledCube, solvedCube, swapStickers } from "../helpers/cube";

describe("validateCube", () => {
	it("accepts a solved cube", () => {
		expect(validateCube(solvedCube())).toEqual({ valid: true, errors: [] });
	});

	it("accepts a scrambled legal cube", () => {
		expect(validateCube(scrambledCube("R U2 F' L D B2"))).toEqual({
			valid: true,
			errors: [],
		});
	});

	it("reports every problem with an empty cube", () => {
		const result = validateCube(createEmptyCube());

		expect(result.valid).toBe(false);
		expect(result.errors).toEqual([
			"The cube has 54 unpainted stickers.",
			"White appears 0 times. Expected 9.",
			"Yellow appears 0 times. Expected 9.",
			"Red appears 0 times. Expected 9.",
			"Orange appears 0 times. Expected 9.",
			"Blue appears 0 times. Expected 9.",
			"Green appears 0 times. Expected 9.",
			"All six center stickers must be painted.",
			"Each face must have a different center color.",
		]);
	});

	it("reports wrong color counts", () => {
		const cube = paintSticker(solvedCube(), "R", 0, "white");
		const result = validateCube(cube);

		expect(result.valid).toBe(false);
		expect(result.errors).toEqual([
			"White appears 10 times. Expected 9.",
			"Red appears 8 times. Expected 9.",
		]);
	});

	it("reports duplicated center colors", () => {
		const cube = swapStickers(solvedCube(), ["U", 4], ["R", 0]);

		expect(validateCube(cube)).toEqual({
			valid: false,
			errors: ["Each face must have a different center color."],
		});
	});

	it("runs the legality check once basic checks pass", () => {
		const cube = swapStickers(solvedCube(), ["U", 5], ["R", 1]);

		expect(validateCube(cube)).toEqual({
			valid: false,
			errors: ["The total edge flip is invalid."],
		});
	});

	it("skips the legality check when basic checks fail", () => {
		const cube = swapStickers(solvedCube(), ["U", 5], ["R", 1]);
		cube.D[0] = null;

		const result = validateCube(cube);

		expect(result.errors).toContain("The cube has 1 unpainted stickers.");
		expect(result.errors).not.toContain("The total edge flip is invalid.");
	});
});
