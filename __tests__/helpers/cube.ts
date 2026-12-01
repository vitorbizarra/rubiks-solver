import type { CubeColor, CubeFace, CubeState } from "@/lib/cube-types";

export const FACE_ORDER: CubeFace[] = ["U", "R", "F", "D", "L", "B"];

export const FACE_COLORS: Record<CubeFace, CubeColor> = {
	U: "white",
	R: "red",
	F: "green",
	D: "yellow",
	L: "orange",
	B: "blue",
};

export const SOLVED_FACELETS = FACE_ORDER.map((face) => face.repeat(9)).join("");

export function faceletsToCube(facelets: string): CubeState {
	const cube = {} as CubeState;

	FACE_ORDER.forEach((face, faceIndex) => {
		cube[face] = facelets
			.slice(faceIndex * 9, faceIndex * 9 + 9)
			.split("")
			.map((letter) => FACE_COLORS[letter as CubeFace]);
	});

	return cube;
}

// Precomputed with `Cube.fromString(SOLVED_FACELETS).move(alg).asString()`.
// Cube#move needs rubik-solver's initSolver(), which takes seconds, so the
// results are pinned here to keep unit tests fast.
const SCRAMBLES: Record<string, string> = {
	"R": "UUFUUFUUFRRRRRRRRRFFDFFDFFDDDBDDBDDBLLLLLLLLLUBBUBBUBB",
	"R U": "UUUUUUFFFUBBRRRRRRRRRFFDFFDDDBDDBDDBFFDLLLLLLLLLUBBUBB",
	"R U F'": "UUUUUUURRBBBDRRDRRRDDRFFRFFDLLDDBDDBFFFLLFLLFLLLUBBUBB",
	"U F' D2": "UUUUUUBRRDBBDRRLLURFFRFFBBBDDDDDDLLFFFULLUDRRLLLBBBRFF",
	"R U R' U' R' F R2 U' R' U' R U R' F'": "UUUUUUUUUBLFRRRRRRFFRFFFFFFDDDDDDDDDLRLLLLLLLRBBBBBBBB",
	"F B L R U D F' B' L' R' U' D'": "UUULURUUURDRBRFRURFFFLFRFFFDDDLDRDDDLDLFLBLULBBBRBLBBB",
	"R U R' U' F2 L D' B": "URFBUFRDDLRDLRUBBFUFFUFFLRRUDDUDDLLRLLBULLBFFRBBBBRUDD",
	"R U2 F' L D B2": "LBBBUUDRRBLUDRLLFLFDDFFFFUUUBBDDLUUBFLRRLRLBRRRDDBUDFF",
	"R U R' U' F2 D L'": "FULUUFLDDLRULRRDFFDFFDFFDLRRDFBDURDUUBBLLBBLBBRRBBULRU",
};

export function scrambledFacelets(alg: string): string {
	const facelets = SCRAMBLES[alg];

	if (!facelets) {
		throw new Error(`No precomputed scramble for "${alg}".`);
	}

	return facelets;
}

export function scrambledCube(alg: string): CubeState {
	return faceletsToCube(scrambledFacelets(alg));
}

export function solvedCube(): CubeState {
	return faceletsToCube(SOLVED_FACELETS);
}

export function swapStickers(
	cube: CubeState,
	a: [CubeFace, number],
	b: [CubeFace, number]
): CubeState {
	const next: CubeState = {
		U: [...cube.U],
		R: [...cube.R],
		F: [...cube.F],
		D: [...cube.D],
		L: [...cube.L],
		B: [...cube.B],
	};

	const tmp = next[a[0]][a[1]];
	next[a[0]][a[1]] = next[b[0]][b[1]];
	next[b[0]][b[1]] = tmp;

	return next;
}
