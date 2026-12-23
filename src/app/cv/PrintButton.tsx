'use client';

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="text-button ui mt-5 min-h-[2.75rem]">
      Print this page
    </button>
  );
}
