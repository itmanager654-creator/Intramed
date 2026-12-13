// Shows the first 45 words; the rest opens with "Read more". Plain HTML <details>, so it works without JavaScript.
export default function ReadMore({ text = '', words = 45, className = '' }) {
  const all = String(text).trim().split(/\s+/).filter(Boolean);
  if (all.length <= words) return <div className={className}>{String(text).trim()}</div>;
  return (
    <div className={className}>
      <p>{all.slice(0, words).join(' ')}&hellip;</p>
      <details className="group mt-2">
        <summary className="inline-flex cursor-pointer list-none items-center gap-1 text-sm font-semibold text-brand hover:underline">
          <span className="group-open:hidden">Read more</span>
          <span className="hidden group-open:inline">Read less</span>
        </summary>
        <p className="mt-2">{all.slice(words).join(' ')}</p>
      </details>
    </div>
  );
}
