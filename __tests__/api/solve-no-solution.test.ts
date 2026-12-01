// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

vi.mock("rubik-solver", async (importOriginal) => ({
	...(await importOriginal<typeof import("rubik-solver")>()),
	initSolver: vi.fn(),
	solve: vi.fn(() => null),
}));

import { POST } from "@/app/api/solve/route";

import { scrambledFacelets } from "../helpers/cube";

describe("POST /api/solve when the solver finds nothing", () => {
	it("returns 422 with a helpful message", async () => {
		const response = await POST(
			new Request("http://localhost/api/solve", {
				method: "POST",
				body: JSON.stringify({ facelets: scrambledFacelets("R U") }),
			})
		);

		expect(response.status).toBe(422);
		expect(await response.json()).toEqual({
			error: "No solution found for this cube.",
		});
	});
});
