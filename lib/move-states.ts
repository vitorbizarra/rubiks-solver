// Server-side helper: rubik-solver's move tables are heavy, keep them out of client bundles.
import { Cube, initSolver } from "rubik-solver";

export const SOLVED_FACELETS =
	"UUUUUUUUURRRRRRRRRFFFFFFFFFDDDDDDDDDLLLLLLLLLBBBBBBBBB";

export function splitMoves(algorithm: string): string[] {
	return algorithm.trim().split(/\s+/).filter(Boolean);
}

/**
 * Applies each move in turn and returns the facelet string of every
 * intermediate state, starting with the initial one (moves.length + 1 items).
 */
export function buildMoveStates(facelets: string, moves: string[]): string[] {
	// Cube#move relies on the move tables built by initSolver.
	initSolver();

	const cube = Cube.fromString(facelets);
	const states = [cube.asString()];

	for (const move of moves) {
		cube.move(move);
		states.push(cube.asString());
	}

	return states;
}
