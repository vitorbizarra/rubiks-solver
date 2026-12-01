import type { Metadata } from "next";

import CubeScrambler from "@/components/CubeScrambler/CubeScrambler";

export const metadata: Metadata = {
	title: "Scramble · Rubik's Solver",
	description: "Generate a random Rubik's Cube scramble and follow it move by move.",
};

export default function ScramblePage() {
	return <CubeScrambler />;
}
