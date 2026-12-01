import { describe, expect, it } from "vitest";

import { cubeToFacelets } from "@/lib/cube-to-facelets";
import { createEmptyCube } from "@/lib/cube-state";

import {
	SOLVED_FACELETS,
	faceletsToCube,
	scrambledFacelets,
	solvedCube,
} from "../helpers/cube";

describe("cubeToFacelets", () => {
	it("converts a solved cube to the URFDLB facelet string", () => {
		expect(cubeToFacelets(solvedCube())).toBe(SOLVED_FACELETS);
	});

	it("round-trips a scrambled cube", () => {
		const facelets = scrambledFacelets("R U R' U' F2 L D' B");

		expect(cubeToFacelets(faceletsToCube(facelets))).toBe(facelets);
	});

	it("maps colors based on center stickers, not fixed colors", () => {
		const cube = solvedCube();
		// Swap white and yellow globally: the cube is still solved.
		cube.U = Array(9).fill("yellow");
		cube.D = Array(9).fill("white");

		expect(cubeToFacelets(cube)).toBe(SOLVED_FACELETS);
	});

	it("throws when a center sticker is unpainted", () => {
		expect(() => cubeToFacelets(createEmptyCube())).toThrow(
			"All center stickers must be painted."
		);
	});

	it("throws when a non-center sticker is unpainted", () => {
		const cube = solvedCube();
		cube.R[0] = null;

		expect(() => cubeToFacelets(cube)).toThrow(
			"The cube contains unpainted stickers."
		);
	});

	it("throws when a sticker color does not match any center", () => {
		const cube = solvedCube();
		// Two centers share red, so white is no longer a center color.
		cube.U[4] = "red";

		expect(() => cubeToFacelets(cube)).toThrow("Unknown cube color.");
	});
});
