// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
	SOLVED_FACELETS,
	buildMoveStates,
	splitMoves,
} from "@/lib/move-states";

import { scrambledFacelets } from "../helpers/cube";

describe("splitMoves", () => {
	it("splits on any whitespace and drops empty entries", () => {
		expect(splitMoves("  R U'\tF2\n D  ")).toEqual(["R", "U'", "F2", "D"]);
	});

	it("returns an empty list for an empty algorithm", () => {
		expect(splitMoves("   ")).toEqual([]);
	});
});

// buildMoveStates calls initSolver, which builds lookup tables on first use.
describe("buildMoveStates", { timeout: 30_000 }, () => {
	it("returns the initial state followed by one state per move", () => {
		expect(buildMoveStates(SOLVED_FACELETS, ["R", "U", "F'"])).toEqual([
			SOLVED_FACELETS,
			scrambledFacelets("R"),
			scrambledFacelets("R U"),
			scrambledFacelets("R U F'"),
		]);
	});

	it("returns only the initial state when there are no moves", () => {
		const facelets = scrambledFacelets("R U");

		expect(buildMoveStates(facelets, [])).toEqual([facelets]);
	});
});
