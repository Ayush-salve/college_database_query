'use client';

import React, { useState } from 'react';
import { Check, Code2, Copy, Info, RotateCcw, ShieldCheck } from 'lucide-react';

interface SqlQueryViewerProps {
  sql: string;
  hasActiveFilters: boolean;
  activeFilterCount: number;
  onReset: () => void;
}

const SQL_KEYWORD_REGEX =
  /\b(SELECT|FROM|WHERE|AND|OR|ORDER BY|ASC|DESC|EXISTS|IN|BETWEEN|ILIKE|COALESCE|AS)\b/g;

function highlightSqlLine(line: string): React.ReactNode[] {
  // Split string literals first so keywords inside quotes are not highlighted
  const parts = line.split(/('(?:''|[^'])*')/g);
  const nodes: React.ReactNode[] = [];

  parts.forEach((part, idx) => {
    if (part.startsWith("'") && part.endsWith("'")) {
      nodes.push(
        <span key={`str-${idx}`} className="text-emerald-300">
          {part}
        </span>
      );
      return;
    }

    let lastIndex = 0;
    let match: RegExpExecArray | null;
    SQL_KEYWORD_REGEX.lastIndex = 0;

    while ((match = SQL_KEYWORD_REGEX.exec(part)) !== null) {
      if (match.index > lastIndex) {
        nodes.push(
          <span key={`txt-${idx}-${lastIndex}`}>
            {part.slice(lastIndex, match.index)}
          </span>
        );
      }
      nodes.push(
        <span key={`kw-${idx}-${match.index}`} className="font-semibold text-indigo-300">
          {match[0]}
        </span>
      );
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < part.length) {
      nodes.push(<span key={`tail-${idx}`}>{part.slice(lastIndex)}</span>);
    }
  });

  return nodes;
}

export function SqlQueryViewer({
  sql,
  hasActiveFilters,
  activeFilterCount,
  onReset,
}: SqlQueryViewerProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(sql);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const lines = sql.split('\n');

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-950 text-slate-100 shadow-sm dark:border-slate-800">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/90 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600/20 text-brand-400">
            <Code2 className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Generated SQL Query</h3>
            <p className="text-[11px] text-slate-400">
              {hasActiveFilters
                ? `Reflecting ${activeFilterCount} active filter condition${
                    activeFilterCount === 1 ? '' : 's'
                  }`
                : 'No filters selected — displaying unfiltered cohort query'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1 rounded-md bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium text-emerald-300 sm:inline-flex">
            <ShieldCheck className="h-3.5 w-3.5" />
            Parameterized Backend Execution
          </span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy SQL
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {!hasActiveFilters && (
        <div className="flex items-center gap-2 border-b border-slate-800/80 bg-slate-900/50 px-4 py-2 text-xs text-amber-300">
          <Info className="h-3.5 w-3.5 shrink-0" />
          <span>
            No filters are currently selected. Add conditions above to generate a targeted
            WHERE clause.
          </span>
        </div>
      )}

      <div className="overflow-x-auto p-4 font-mono text-xs leading-6">
        {lines.map((line, i) => (
          <div key={i} className="flex">
            <span className="w-8 shrink-0 select-none text-right pr-3 text-slate-600">
              {i + 1}
            </span>
            <pre className="whitespace-pre text-slate-200">{highlightSqlLine(line)}</pre>
          </div>
        ))}
      </div>
    </section>
  );
}
