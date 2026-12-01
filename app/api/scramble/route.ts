import { NextResponse } from "next/server";
import { scramble } from "rubik-solver";

import {
	SOLVED_FACELETS,
	buildMoveStates,
	splitMoves,
} from "@/lib/move-states";
import {
	DEFAULT_SCRAMBLE_LENGTH,
	MAX_SCRAMBLE_LENGTH,
	MIN_SCRAMBLE_LENGTH,
} from "@/lib/scramble-options";

// POST rather than GET: with Cache Components a GET handler could be
// prerendered, and every scramble must be freshly random.
export async function POST(request: Request) {
	try {
		const text = await request.text();
		const body = text ? JSON.parse(text) : {};
		const length = body.length ?? DEFAULT_SCRAMBLE_LENGTH;

		if (
			!Number.isInteger(length) ||
			length < MIN_SCRAMBLE_LENGTH ||
			length > MAX_SCRAMBLE_LENGTH
		) {
			return NextResponse.json(
				{
					error: `Scramble length must be an integer between ${MIN_SCRAMBLE_LENGTH} and ${MAX_SCRAMBLE_LENGTH}.`,
				},
				{ status: 400 }
			);
		}

		const algorithm = scramble(length);
		const moves = splitMoves(algorithm);

		return NextResponse.json({
			scramble: algorithm,
			moves,
			moveCount: moves.length,
			states: buildMoveStates(SOLVED_FACELETS, moves),
		});
	} catch {
		return NextResponse.json(
			{ error: "Failed to generate a scramble." },
			{ status: 500 }
		);
	}
}
