/** A demo clip that waits for a click. No autoplay, so there is nothing to pause. */
export function Clip({
  src,
  poster,
  label,
  className = '',
}: {
  src: string;
  poster?: string;
  label: string;
  className?: string;
}) {
  return (
    <video
      src={src}
      poster={poster}
      controls
      muted
      playsInline
      preload="none"
      aria-label={label}
      className={`block w-full bg-pine object-cover ${className}`}
    />
  );
}
