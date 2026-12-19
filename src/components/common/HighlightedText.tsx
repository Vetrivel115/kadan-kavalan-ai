import type { HighlightSpan } from '@/types';

interface HighlightedTextProps {
  originalText: string;
  highlights: HighlightSpan[];
}

export function HighlightedText({ originalText, highlights }: HighlightedTextProps) {
  if (!originalText) return null;
  if (!highlights.length) {
    return (
      <div className="whitespace-pre-wrap break-words rounded-xl border border-white/[0.08] bg-[#0E0B18] p-4 text-sm leading-relaxed text-slate-200">
        {originalText}
      </div>
    );
  }

  const segments: Array<{ text: string; span?: HighlightSpan }> = [];
  let cursor = 0;
  for (const h of highlights) {
    if (h.start > cursor) {
      segments.push({ text: originalText.slice(cursor, h.start) });
    }
    segments.push({ text: originalText.slice(h.start, h.end), span: h });
    cursor = h.end;
  }
  if (cursor < originalText.length) {
    segments.push({ text: originalText.slice(cursor) });
  }

  return (
    <div className="space-y-2">
      <div className="whitespace-pre-wrap break-words rounded-xl border border-white/[0.08] bg-[#0E0B18] p-4 text-sm leading-relaxed text-slate-100">
        {segments.map((seg, i) => {
          if (!seg.span) return <span key={i}>{seg.text}</span>;
          const cls =
            seg.span.severity === 'CRITICAL' || seg.span.severity === 'HIGH'
              ? 'evidence-high'
              : seg.span.severity === 'MEDIUM'
              ? 'evidence-medium'
              : 'evidence-low';
          return (
            <mark key={i} title={seg.span.label} className={`${cls} font-medium`}>
              {seg.text}
            </mark>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-rose-400" /> High / Critical cue
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-amber-400" /> Medium cue
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="inline-block h-2.5 w-2.5 rounded-sm bg-sky-400" /> Low cue
        </span>
      </div>
    </div>
  );
}
