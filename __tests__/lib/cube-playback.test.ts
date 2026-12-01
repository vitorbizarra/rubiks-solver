import { describe, expect, it } from "vitest";

import { getCubeAtMove } from "@/lib/cube-playback";
import { createEmptyCube } from "@/lib/cube-state";

import {
	SOLVED_FACELETS,
	faceletsToCube,
	scrambledFacelets,
	solvedCube,
} from "../helpers/cube";

describe("getCubeAtMove", () => {
	const scrambled = scrambledFacelets("R U F'");
	const initialCube = faceletsToCube(scrambled);
	const states = [scrambled, scrambledFacelets("R U"), SOLVED_FACELETS];

	it("returns the cube for each playback state", () => {
		expect(getCubeAtMove(initialCube, states, 0)).toEqual(initialCube);
		expect(getCubeAtMove(initialCube, states, 1)).toEqual(
			faceletsToCube(states[1])
		);
		expect(getCubeAtMove(initialCube, states, 2)).toEqual(solvedCube());
	});

	it("uses the initial cube's center colors for the mapping", () => {
		const cube = solvedCube();
		cube.U = Array(9).fill("yellow");
		cube.D = Array(9).fill("white");

		const result = getCubeAtMove(cube, [SOLVED_FACELETS], 0);

		expect(result.U.every((color) => color === "yellow")).toBe(true);
		expect(result.D.every((color) => color === "white")).toBe(true);
	});

	it("returns the initial cube when the move index is out of range", () => {
		expect(getCubeAtMove(initialCube, states, 99)).toBe(initialCube);
		expect(getCubeAtMove(initialCube, [], 0)).toBe(initialCube);
	});

	it("returns the initial cube when the state has an invalid length", () => {
		expect(getCubeAtMove(initialCube, ["UUU"], 0)).toBe(initialCube);
	});

	it("throws when the initial cube has an unpainted center", () => {
		expect(() =>
			getCubeAtMove(createEmptyCube(), [SOLVED_FACELETS], 0)
		).toThrow("All center stickers must be painted.");
	});
});
