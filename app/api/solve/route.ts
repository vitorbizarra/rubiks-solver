import { NextResponse } from "next/server";
import {
	Cube,
	initSolver,
	solve,
} from "rubik-solver";

import { buildMoveStates, splitMoves } from "@/lib/move-states";

let solverInitialized = false;

export async function POST(request: Request) {
	try {
		const body = await request.json();
		const facelets = body.facelets;

		if (
			typeof facelets !== "string" ||
			!/^[URFDLB]{54}$/.test(facelets)
		) {
			return NextResponse.json(
				{ error: "Invalid cube representation." },
				{ status: 400 }
			);
		}

		const cube = Cube.fromString(facelets);
		const verification = cube.verify();

		if (verification !== true) {
			return NextResponse.json(
				{ error: String(verification) },
				{ status: 422 }
			);
		}

		if (!solverInitialized) {
			initSolver();
			solverInitialized = true;
		}

		const solution = solve(cube);

		if (!solution) {
			return NextResponse.json(
				{ error: "No solution found for this cube." },
				{ status: 422 }
			);
		}

		const moves = splitMoves(solution);

		return NextResponse.json({
			solution,
			moves,
			moveCount: moves.length,
			states: buildMoveStates(facelets, moves),
		});
	} catch {
		return NextResponse.json(
			{ error: "Failed to solve the cube." },
			{ status: 500 }
		);
	}
}