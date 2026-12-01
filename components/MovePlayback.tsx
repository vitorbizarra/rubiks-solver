import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import type { ReactNode } from "react";

type MovePlaybackProps = {
  title: string;
  /** Optional control rendered next to the progress counter. */
  headerAction?: ReactNode;
  moves: string[];
  currentIndex: number;
  onChange: (index: number) => void;
  emptyTitle: string;
  emptyDescription: string;
  completedTitle: string;
  completedDescription: string;
  restartLabel: string;
};

/**
 * Step-by-step controls for a move sequence. `currentIndex` is the number of
 * completed moves (0 … moves.length).
 */
export default function MovePlayback({
  title,
  headerAction,
  moves,
  currentIndex,
  onChange,
  emptyTitle,
  emptyDescription,
  completedTitle,
  completedDescription,
  restartLabel,
}: MovePlaybackProps) {
  return (
    <div className="mt-4 border-t border-neutral-200 pt-5 dark:border-white/[0.07]">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
          {title}
        </p>

        <div className="flex items-center gap-2">
          <span className="text-xs tabular-nums text-neutral-500">
            {currentIndex} / {moves.length} completed
          </span>

          {headerAction}
        </div>
      </div>

      {moves.length === 0 ? (
        <div className="mt-4 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.06] p-3">
          <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {emptyTitle}
          </p>
          <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
            {emptyDescription}
          </p>
        </div>
      ) : currentIndex >= moves.length ? (
        <div className="mt-4 rounded-lg border border-emerald-500/20 bg-emerald-500/[0.06] p-3">
          <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
            {completedTitle}
          </p>
          <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-400">
            {completedDescription}
          </p>
        </div>
      ) : (
        <>
          <div className="mt-4 rounded-lg bg-neutral-100 p-4 dark:bg-white/[0.05]">
            <p className="text-[10px] tracking-[0.15em] text-neutral-500 uppercase">
              Current move
            </p>

            <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
              {moves[currentIndex]}
            </p>

            <p className="mt-2 text-xs text-neutral-500">
              Move {currentIndex + 1} of {moves.length}
            </p>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => onChange(Math.max(0, currentIndex - 1))}
              disabled={currentIndex === 0}
              className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg border border-neutral-300 text-xs text-neutral-700 transition hover:bg-neutral-100 disabled:cursor-not-allowed disabled:opacity-30 dark:border-white/10 dark:text-neutral-300 dark:hover:bg-white/[0.06]"
            >
              <ChevronLeft size={15} />
              Previous
            </button>

            <button
              type="button"
              onClick={() => onChange(Math.min(moves.length, currentIndex + 1))}
              disabled={currentIndex >= moves.length}
              className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-neutral-900 text-xs font-semibold text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-30 dark:bg-white dark:text-black dark:hover:bg-neutral-200"
            >
              Next
              <ChevronRight size={15} />
            </button>
          </div>
        </>
      )}

      {moves.length > 0 && (
        <>
          <div
            role="group"
            aria-label={`${title} moves`}
            className="mt-4 flex flex-wrap gap-2"
          >
            {moves.map((move, index) => (
              <button
                key={`${move}-${index}`}
                type="button"
                onClick={() => onChange(index)}
                className={`rounded-md border px-3 py-2 text-sm font-medium tabular-nums transition ${index === currentIndex
                  ? "border-neutral-900 bg-neutral-900 text-white dark:border-white/40 dark:bg-white dark:text-black"
                  : index < currentIndex
                    ? "border-neutral-200 bg-neutral-200 text-neutral-500 dark:border-white/10 dark:bg-white/[0.08] dark:text-neutral-500"
                    : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 dark:border-white/10 dark:bg-white/[0.03] dark:text-neutral-300 dark:hover:bg-white/[0.08]"
                  }`}
              >
                {move}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onChange(0)}
            disabled={currentIndex === 0}
            className="mt-4 flex items-center gap-2 text-xs text-neutral-500 transition hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:text-white"
          >
            <RotateCcw size={13} />
            {restartLabel}
          </button>
        </>
      )}
    </div>
  );
}
