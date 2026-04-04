"use client";

import type { ChapterDefinition } from "@/lib/types";

interface Props {
  chapter: ChapterDefinition;
  onNextChapter: () => void;
  isLastChapter: boolean;
}

export default function ChapterCompleteModal({
  chapter,
  onNextChapter,
  isLastChapter,
}: Props) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-[var(--surface)] border border-[var(--accent)] rounded-xl max-w-lg w-full p-6 shadow-2xl shadow-[var(--accent)]/10">
        {/* Header */}
        <div className="text-center mb-4">
          <div className="text-4xl mb-2">&#9962;</div>
          <h2 className="text-xl font-bold text-[var(--accent)]">
            {isLastChapter ? "Quest Complete!" : "Chapter Complete!"}
          </h2>
          <p className="text-sm text-[var(--text-muted)] mt-1">
            {chapter.title}
          </p>
        </div>

        {/* Explanation */}
        <div className="bg-[var(--term-bg)] rounded-lg p-4 mb-4 border border-[var(--border)]">
          <h3 className="text-xs font-bold text-[var(--term-yellow)] mb-2 uppercase tracking-wider">
            What You Learned
          </h3>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-line">
            {chapter.explanation}
          </p>
        </div>

        {/* Commands learned */}
        <div className="mb-4">
          <h3 className="text-xs font-bold text-[var(--text-muted)] mb-2 uppercase tracking-wider">
            Commands Mastered
          </h3>
          <div className="flex flex-wrap gap-2">
            {chapter.commandsIntroduced.map((cmd) => (
              <code
                key={cmd}
                className="text-sm bg-[var(--surface-2)] text-[var(--term-green)] px-3 py-1 rounded-lg border border-[var(--term-green)]/30"
              >
                {cmd}
              </code>
            ))}
          </div>
        </div>

        {/* Next button */}
        <button
          onClick={onNextChapter}
          className="w-full bg-[var(--accent)] hover:bg-[var(--accent-bright)] text-[var(--bg)] font-bold py-3 rounded-lg transition-colors cursor-pointer text-sm"
        >
          {isLastChapter
            ? "Back to Home"
            : `Continue to Chapter ${chapter.id + 1} →`}
        </button>
      </div>
    </div>
  );
}
