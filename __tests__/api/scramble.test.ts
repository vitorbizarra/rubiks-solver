// @vitest-environment node
import { describe, expect, it } from "vitest";
import { Cube } from "rubik-solver";

import { POST } from "@/app/api/scramble/route";
import { DEFAULT_SCRAMBLE_LENGTH } from "@/lib/scramble-options";

import { SOLVED_FACELETS } from "../helpers/cube";

function post(body?: unknown) {
	return POST(
		new Request("http://localhost/api/scramble", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body:
				body === undefined
					? undefined
					: typeof body === "string"
						? body
						: JSON.stringify(body),
		})
	);
}

// The first call builds rubik-solver's lookup tables.
describe("POST /api/scramble", { timeout: 30_000 }, () => {
	it("generates a scramble of the default length without a body", async () => {
		const response = await post();
		const data = await response.json();

		expect(response.status).toBe(200);
		expect(data.moves).toHaveLength(DEFAULT_SCRAMBLE_LENGTH);
		expect(data.moveCount).toBe(DEFAULT_SCRAMBLE_LENGTH);
		expect(data.scramble.split(" ")).toEqual(data.moves);
	});

	it("honors the requested length", async () => {
		const data = await (await post({ length: 7 })).json();

		expect(data.moves).toHaveLength(7);
	});

	it("only uses standard face turns", async () => {
		const data = await (await post({ length: 50 })).json();

		for (const move of data.moves) {
			expect(move).toMatch(/^[URFDLB]['2]?$/);
		}
	});

	it("returns playback states from solved to the scrambled cube", async () => {
		const data = await (await post({ length: 12 })).json();

		expect(data.states).toHaveLength(13);
		expect(data.states[0]).toBe(SOLVED_FACELETS);
		expect(data.states.at(-1)).toBe(
			Cube.fromString(SOLVED_FACELETS).move(data.scramble).asString()
		);
	});

	it("returns a different scramble on each call", async () => {
		const first = await (await post()).json();
		const second = await (await post()).json();

		expect(first.scramble).not.toBe(second.scramble);
	});

	it.each([
		["zero", 0],
		["negative", -5],
		["too long", 51],
		["fractional", 2.5],
		["non-numeric", "20"],
	])("rejects a %s length with 400", async (_, length) => {
		const response = await post({ length });

		expect(response.status).toBe(400);
		expect((await response.json()).error).toMatch(/between 1 and 50/);
	});

	it("returns 500 when the body is not valid JSON", async () => {
		const response = await post("not json");

		expect(response.status).toBe(500);
		expect(await response.json()).toEqual({
			error: "Failed to generate a scramble.",
		});
	});
});
