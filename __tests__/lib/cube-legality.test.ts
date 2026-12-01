import { describe, expect, it } from "vitest";
import { Cube } from "rubik-solver";

import { validateCubeLegality } from "@/lib/cube-legality";
import { createEmptyCube } from "@/lib/cube-state";

import {
	faceletsToCube,
	scrambledCube,
	solvedCube,
	swapStickers,
} from "../helpers/cube";

describe("validateCubeLegality", () => {
	it("accepts a solved cube", () => {
		expect(validateCubeLegality(solvedCube())).toEqual([]);
	});

	it.each([
		"R",
		"U F' D2",
		"R U R' U' R' F R2 U' R' U' R U R' F'",
		"F B L R U D F' B' L' R' U' D'",
	])("accepts a cube scrambled with %s", (alg) => {
		expect(validateCubeLegality(scrambledCube(alg))).toEqual([]);
	});

	it("accepts random legal cubes", () => {
		for (let i = 0; i < 20; i++) {
			const cube = faceletsToCube(Cube.random().asString());

			expect(validateCubeLegality(cube)).toEqual([]);
		}
	});

	it("requires all centers to be painted", () => {
		expect(validateCubeLegality(createEmptyCube())).toEqual([
			"All center stickers must be painted.",
		]);
	});

	it("detects a single twisted corner", () => {
		const cube = solvedCube();
		// Rotate the URF corner stickers (U8, R0, F2) in place.
		[cube.U[8], cube.R[0], cube.F[2]] = [cube.F[2], cube.U[8], cube.R[0]];

		expect(validateCubeLegality(cube)).toEqual([
			"The total corner twist is invalid.",
		]);
	});

	it("detects a single flipped edge", () => {
		const cube = swapStickers(solvedCube(), ["U", 5], ["R", 1]);

		expect(validateCubeLegality(cube)).toEqual([
			"The total edge flip is invalid.",
		]);
	});

	it("detects mismatched permutation parity (two swapped edges)", () => {
		let cube = swapStickers(solvedCube(), ["U", 5], ["U", 7]);
		cube = swapStickers(cube, ["R", 1], ["F", 1]);

		expect(validateCubeLegality(cube)).toEqual([
			"Corner and edge permutation parity do not match.",
		]);
	});

	it("detects mismatched permutation parity (two swapped corners)", () => {
		// Swap the URF and UFL corners keeping their orientation.
		let cube = swapStickers(solvedCube(), ["U", 8], ["U", 6]);
		cube = swapStickers(cube, ["R", 0], ["F", 0]);
		cube = swapStickers(cube, ["F", 2], ["L", 2]);

		expect(validateCubeLegality(cube)).toEqual([
			"Corner and edge permutation parity do not match.",
		]);
	});

	it("detects a duplicated corner piece", () => {
		const cube = solvedCube();
		// Make the UFL corner a copy of URF (U, R, F).
		cube.U[6] = "white";
		cube.F[0] = "red";
		cube.L[2] = "green";

		expect(validateCubeLegality(cube)).toContain(
			"A corner piece is duplicated or missing."
		);
	});

	it("detects a duplicated edge piece", () => {
		const cube = solvedCube();
		// Make the UF edge a copy of UR.
		cube.F[1] = "red";

		expect(validateCubeLegality(cube)).toContain(
			"An edge piece is duplicated or missing."
		);
	});

	it("detects a corner without a U or D color", () => {
		const cube = solvedCube();
		cube.U[8] = "orange";

		expect(validateCubeLegality(cube)).toContain(
			"A corner piece has no U or D color."
		);
	});

	it("detects a corner with an impossible color combination", () => {
		const cube = solvedCube();
		// URF corner becomes U, R, L: R and L are opposite faces.
		cube.F[2] = "orange";

		expect(validateCubeLegality(cube)).toContain(
			"A corner contains an invalid color combination."
		);
	});

	it("detects an edge with an impossible color combination", () => {
		const cube = solvedCube();
		// UR edge becomes R, R.
		cube.U[5] = "red";

		expect(validateCubeLegality(cube)).toContain(
			"An edge contains an invalid color combination."
		);
	});

	it("reports unpainted corner and edge stickers", () => {
		const cube = solvedCube();
		cube.U[8] = null;
		cube.U[5] = null;

		expect(validateCubeLegality(cube)).toEqual([
			"Some corner stickers do not match any center color.",
			"Some edge stickers do not match any center color.",
		]);
	});

	it("deduplicates repeated error messages", () => {
		const cube = solvedCube();
		cube.U[8] = null;
		cube.U[6] = null;
		cube.U[5] = null;
		cube.U[7] = null;

		expect(validateCubeLegality(cube)).toEqual([
			"Some corner stickers do not match any center color.",
			"Some edge stickers do not match any center color.",
		]);
	});
});
