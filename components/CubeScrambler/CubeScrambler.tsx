"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Shuffle, SkipForward } from "lucide-react";

import CubeScene from "@/components/CubeEditor/DynamicCubeScene";
import MovePlayback from "@/components/MovePlayback";

import { createSolvedCube } from "@/lib/cube-state";
import { getCubeAtMove } from "@/lib/cube-playback";
import {
  DEFAULT_SCRAMBLE_LENGTH,
  SCRAMBLE_LENGTH_OPTIONS,
} from "@/lib/scramble-options";

type ScrambleResult = {
  scramble: string;
  moves: string[];
  states: string[];
};

const SOLVED_CUBE = createSolvedCube();

export default function CubeScrambler() {
  const [length, setLength] = useState(DEFAULT_SCRAMBLE_LENGTH);
  const [result, setResult] = useState<ScrambleResult | null>(null);
  const [currentMoveIndex, setCurrentMoveIndex] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const playbackCube = useMemo(() => {
    if (!result) {
      return SOLVED_CUBE;
    }

    return getCubeAtMove(SOLVED_CUBE, result.states, currentMoveIndex);
  }, [result, currentMoveIndex]);

  async function handleGenerate() {
    setIsGenerating(true);
    setError(null);
    setCopied(false);

    try {
      const response = await fetch("/api/scramble", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ length }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? "Failed to generate a scramble.");
      }

      setResult({
        scramble: data.scramble,
        moves: data.moves,
        states: data.states,
      });
      setCurrentMoveIndex(0);
    } catch (generateError) {
      setError(
        generateError instanceof Error
          ? generateError.message
          : "An unexpected error occurred."
      );
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleCopy() {
    if (!result) {
      return;
    }

    try {
      await navigator.clipboard.writeText(result.scramble);
      setCopied(true);
    } catch {
      setError("Could not copy the scramble to the clipboard.");
    }
  }

  return (
    <main className="flex flex-1 flex-col bg-neutral-50 text-neutral-950 selection:bg-neutral-900/10 dark:bg-[#101010] dark:text-white dark:selection:bg-white/20">
      <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="relative flex min-h-[440px] flex-col border-b border-neutral-200 dark:border-white/[0.07] lg:min-h-0 lg:border-r lg:border-b-0">
          <div className="absolute left-6 top-6 z-10">
            <p className="text-[10px] font-semibold tracking-[0.18em] text-neutral-500 uppercase">
              01 / Workspace
            </p>
            <h1 className="mt-2 text-lg font-medium tracking-tight text-neutral-900 dark:text-neutral-100">
              {result ? "Scrambling your cube" : "Scramble a cube"}
            </h1>
          </div>

          <div className="absolute right-6 top-6 z-10 hidden text-right sm:block">
            <p className="text-[10px] tracking-[0.15em] text-neutral-500 uppercase">
              View controls
            </p>
            <p className="mt-2 text-xs text-neutral-500">
              Drag to rotate · Scroll to zoom
            </p>
          </div>

          <div className="relative min-h-[440px] flex-1 overflow-hidden bg-[radial-gradient(ellipse_at_center,#e5e5e5_0%,#f0f0f0_48%,#f5f5f5_100%)] dark:bg-[radial-gradient(ellipse_at_center,#252525_0%,#171717_48%,#101010_100%)] lg:min-h-[600px]">
            <CubeScene cube={playbackCube} />

            <div className="pointer-events-none absolute bottom-5 left-0 right-0 text-center">
              <span className="rounded-full border border-neutral-300 bg-white/40 px-3 py-1.5 text-[10px] tracking-wide text-neutral-500 backdrop-blur-sm dark:border-white/[0.07] dark:bg-black/20 dark:text-neutral-500">
                DRAG TO ROTATE
              </span>
            </div>
          </div>
        </section>

        <aside className="flex flex-col px-6 py-7 sm:px-8 lg:px-7">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.18em] text-neutral-500 uppercase">
              02 / Scramble
            </p>

            <h2 className="mt-3 text-xl font-medium tracking-tight">
              Random scramble
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-500">
              Hold your cube with white on top and green in front, then follow the moves.
            </p>
          </div>

          <div className="mt-8">
            <p className="mb-3 text-xs font-medium text-neutral-700 dark:text-neutral-300">
              Scramble length
            </p>

            <div
              role="radiogroup"
              aria-label="Scramble length"
              className="grid grid-cols-4 gap-2"
            >
              {SCRAMBLE_LENGTH_OPTIONS.map((option) => {
                const selected = option === length;

                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    aria-label={`${option} moves`}
                    onClick={() => setLength(option)}
                    className={`h-10 rounded-lg border text-xs font-medium tabular-nums transition ${selected
                      ? "border-neutral-400 bg-neutral-200 text-neutral-950 dark:border-white/30 dark:bg-white/[0.08] dark:text-white"
                      : "border-neutral-200 bg-white text-neutral-600 hover:border-neutral-300 hover:bg-neutral-100 dark:border-white/[0.07] dark:bg-white/[0.02] dark:text-neutral-400 dark:hover:border-white/20 dark:hover:bg-white/[0.05]"
                      }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleGenerate}
              disabled={isGenerating}
              className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-neutral-900 text-xs font-semibold text-white transition hover:bg-neutral-700 disabled:cursor-wait disabled:opacity-50 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
            >
              <Shuffle size={14} />
              {isGenerating
                ? "Generating..."
                : result
                  ? "New scramble"
                  : "Generate scramble"}
            </button>

            {error && (
              <p className="mt-3 text-xs leading-relaxed text-red-600 dark:text-red-400">
                {error}
              </p>
            )}
          </div>

          {result && (
            <>
              <div className="mt-6 rounded-lg border border-neutral-200 p-3 dark:border-white/[0.07]">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] tracking-[0.15em] text-neutral-500 uppercase">
                    Notation
                  </p>

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 rounded-md px-2 py-1 text-[11px] font-medium text-neutral-600 transition hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-white/[0.06] dark:hover:text-white"
                  >
                    {copied ? <Check size={12} /> : <Copy size={12} />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>

                <p
                  data-testid="scramble-notation"
                  className="mt-2 font-mono text-sm leading-relaxed break-words"
                >
                  {result.scramble}
                </p>
              </div>

              <MovePlayback
                title="Scramble"
                moves={result.moves}
                currentIndex={currentMoveIndex}
                onChange={setCurrentMoveIndex}
                emptyTitle="Nothing to scramble"
                emptyDescription="This scramble has no moves."
                completedTitle="Scramble completed"
                completedDescription="Your cube should now match the one on screen."
                restartLabel="Back to solved cube"
              />

              {currentMoveIndex < result.moves.length && (
                <button
                  type="button"
                  onClick={() => setCurrentMoveIndex(result.moves.length)}
                  className="mt-2 flex items-center gap-2 text-xs text-neutral-500 transition hover:text-neutral-950 dark:hover:text-white"
                >
                  <SkipForward size={13} />
                  Show scrambled cube
                </button>
              )}
            </>
          )}
        </aside>
      </div>
    </main>
  );
}
