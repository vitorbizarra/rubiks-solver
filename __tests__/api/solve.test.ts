// @vitest-environment node
import { describe, expect, it } from "vitest";
import { Cube } from "rubik-solver";

import { POST } from "@/app/api/solve/route";

import { SOLVED_FACELETS, scrambledFacelets } from "../helpers/cube";

function postJson(body: unknown) {
	return POST(
		new Request("http://localhost/api/solve", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: typeof body === "string" ? body : JSON.stringify(body),
		})
	);
}

describe("POST /api/solve", () => {
	it("solves a scrambled cube and returns playback states", async () => {
		const facelets = scrambledFacelets("R U R' U' F2 D L'");

		const response = await postJson({ facelets });
		const data = await response.json();

		expect(response.status).toBe(200);
		expect(data.moves.length).toBeGreaterThan(0);
		expect(data.moveCount).toBe(data.moves.length);
		expect(data.solution.trim().split(/\s+/)).toEqual(data.moves);
		expect(data.states).toHaveLength(data.moves.length + 1);
		expect(data.states[0]).toBe(facelets);
		expect(data.states.at(-1)).toBe(SOLVED_FACELETS);

		// Applying the returned moves must actually solve the cube.
		const cube = Cube.fromString(facelets).move(data.solution);
		expect(cube.isSolved()).toBe(true);
	}, 30_000);

	it("keeps an already solved cube solved", async () => {
		const response = await postJson({ facelets: SOLVED_FACELETS });
		const data = await response.json();

		expect(response.status).toBe(200);
		expect(data.states[0]).toBe(SOLVED_FACELETS);
		expect(data.states.at(-1)).toBe(SOLVED_FACELETS);
	}, 30_000);

	// rubik-solver returns a non-empty identity sequence for a solved cube,
	// so the UI's "Cube already solved" branch is never reached.
	it.todo("returns an empty solution for an already solved cube");

	it.each([
		["missing facelets", {}],
		["non-string facelets", { facelets: 42 }],
		["too short", { facelets: "UUU" }],
		["invalid characters", { facelets: "X".repeat(54) }],
		["lowercase letters", { facelets: SOLVED_FACELETS.toLowerCase() }],
	])("rejects %s with 400", async (_, body) => {
		const response = await postJson(body);

		expect(response.status).toBe(400);
		expect(await response.json()).toEqual({
			error: "Invalid cube representation.",
		});
	});

	it("rejects an unsolvable cube with 422", async () => {
		// Flip the UR edge: swap U5 and R1.
		const chars = SOLVED_FACELETS.split("");
		[chars[5], chars[10]] = [chars[10], chars[5]];

		const response = await postJson({ facelets: chars.join("") });
		const data = await response.json();

		expect(response.status).toBe(422);
		expect(typeof data.error).toBe("string");
		expect(data.error.length).toBeGreaterThan(0);
	});

	it("returns 500 when the body is not valid JSON", async () => {
		const response = await postJson("not json");

		expect(response.status).toBe(500);
		expect(await response.json()).toEqual({
			error: "Failed to solve the cube.",
		});
	});
});
