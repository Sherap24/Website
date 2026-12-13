export function LawyerStamp({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={`stamp stamp-in ${className}`} role="note" aria-label={`Disclaimer: ${text}`}>
      {text}
    </span>
  );
}
