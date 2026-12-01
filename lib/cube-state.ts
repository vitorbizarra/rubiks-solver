
import type {
	CubeColor,
	CubeFace,
	CubeState,
} from "@/lib/cube-types";

export function createEmptyCube(): CubeState {
	return {
		U: Array(9).fill(null),
		R: Array(9).fill(null),
		F: Array(9).fill(null),
		D: Array(9).fill(null),
		L: Array(9).fill(null),
		B: Array(9).fill(null),
	};
}

export const SOLVED_FACE_COLORS: Record<CubeFace, CubeColor> = {
	U: "white",
	R: "red",
	F: "green",
	D: "yellow",
	L: "orange",
	B: "blue",
};

export function createSolvedCube(): CubeState {
	return {
		U: Array(9).fill(SOLVED_FACE_COLORS.U),
		R: Array(9).fill(SOLVED_FACE_COLORS.R),
		F: Array(9).fill(SOLVED_FACE_COLORS.F),
		D: Array(9).fill(SOLVED_FACE_COLORS.D),
		L: Array(9).fill(SOLVED_FACE_COLORS.L),
		B: Array(9).fill(SOLVED_FACE_COLORS.B),
	};
}

export function paintSticker(
	cube: CubeState,
	face: CubeFace,
	index: number,
	color: CubeColor
): CubeState {
	return {
		...cube,
		[face]: cube[face].map((currentColor, currentIndex) =>
			currentIndex === index ? color : currentColor
		),
	};
}
