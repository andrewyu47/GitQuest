"use client";

import { useState } from "react";
import type { ChapterDefinition } from "@/lib/types";

interface Props {
  chapter: ChapterDefinition;
  isComplete: boolean;
  commandHistory: string[];
  onReset: () => void;
  totalChapters: number;
}

export default function MissionPanel({
  chapter,
  isComplete,
  commandHistory,
  onReset,
  totalChapters,
}: Props) {
  const [hintsRevealed, setHintsRevealed] = useState(0);

  return (
    <div className="h-full overflow-y-auto p-4 space-y-4">
      {/* Chapter header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-xs text-[var(--text-muted)]">
            Chapter {chapter.id}/{totalChapters - 1}
          </span>
          {isComplete && (
            <span className="text-xs bg-[var(--term-green)] text-[var(--bg)] px-2 py-0.5 rounded-full font-bold">
              Complete
            </span>
          )}
        </div>
        <h2 className="text-lg font-bold text-[var(--accent)]">
          {chapter.title}
        </h2>
        <p className="text-xs text-[var(--text-muted)]">{chapter.subtitle}</p>
      </div>

      {/* Narrative */}
      <div className="text-sm text-[var(--text-secondary)] leading-relaxed">
        {chapter.narrative}
      </div>

      {/* Objective */}
      <div className="rounded-lg border border-[var(--accent)] bg-[color-mix(in_srgb,var(--accent)_8%,var(--surface))] p-3">
        <h3 className="text-xs font-bold text-[var(--accent)] mb-1 uppercase tracking-wider">
          Mission
        </h3>
        <p className="text-sm text-[var(--text)]">{chapter.objective}</p>
      </div>

      {/* Commands introduced */}
      <div>
        <h3 className="text-xs font-bold text-[var(--text-muted)] mb-1 uppercase tracking-wider">
          New Commands
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {chapter.commandsIntroduced.map((cmd) => (
            <code
              key={cmd}
              className="text-xs bg-[var(--surface-2)] text-[var(--term-green)] px-2 py-0.5 rounded border border-[var(--border)]"
            >
              {cmd}
            </code>
          ))}
        </div>
      </div>

      {/* Hints */}
      <div>
        <h3 className="text-xs font-bold text-[var(--text-muted)] mb-2 uppercase tracking-wider">
          Hints
        </h3>
        <div className="space-y-1.5">
          {chapter.hints.map((hint, i) => (
            <div key={i}>
              {i < hintsRevealed ? (
                <p className="text-xs text-[var(--term-yellow)] bg-[var(--surface-2)] p-2 rounded border border-[var(--border)]">
                  {hint}
                </p>
              ) : i === hintsRevealed ? (
                <button
                  onClick={() => setHintsRevealed((prev) => prev + 1)}
                  className="text-xs text-[var(--text-muted)] hover:text-[var(--term-yellow)] transition-colors cursor-pointer"
                >
                  Reveal hint {i + 1}...
                </button>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      {/* Shell Skill */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3">
        <h3 className="text-xs font-bold text-[var(--term-cyan)] mb-1">
          Shell Skill: <code>{chapter.shellSkill.command}</code>
        </h3>
        <p className="text-xs text-[var(--text-secondary)] mb-2">
          {chapter.shellSkill.explanation}
        </p>
        <code className="text-xs text-[var(--term-green)] bg-[var(--term-bg)] p-1.5 rounded block">
          $ {chapter.shellSkill.example}
        </code>
      </div>

      {/* Pinecone Tip */}
      {chapter.pineconeTip && (
        <div className="rounded-lg border border-[#1a8c63] bg-[color-mix(in_srgb,#1a8c63_8%,var(--surface))] p-3">
          <h3 className="text-xs font-bold text-[#1a8c63] mb-1">
            &#129704; Pinecone Connection
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            {chapter.pineconeTip.content}
          </p>
        </div>
      )}

      {/* Commands used */}
      {commandHistory.length > 0 && (
        <div>
          <h3 className="text-xs font-bold text-[var(--text-muted)] mb-1 uppercase tracking-wider">
            Commands Used ({commandHistory.length})
          </h3>
          <div className="max-h-24 overflow-y-auto bg-[var(--term-bg)] rounded p-2 space-y-0.5">
            {commandHistory.slice(-10).map((cmd, i) => (
              <p key={i} className="text-xs text-[var(--text-muted)] font-mono">
                $ {cmd}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Reset button */}
      <button
        onClick={onReset}
        className="w-full text-xs text-[var(--text-muted)] hover:text-[var(--term-red)] border border-[var(--border)] hover:border-[var(--term-red)] rounded-lg py-2 transition-colors cursor-pointer"
      >
        Start Over
      </button>
    </div>
  );
}
