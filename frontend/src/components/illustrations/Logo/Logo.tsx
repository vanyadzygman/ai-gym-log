/** The mark of the app: a weight plate with a check. Takes its size from the container. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 360 360" aria-hidden="true">
      <circle cx="180" cy="180" r="180" fill="var(--accent)" />
      <g fill="none" stroke="var(--ink)" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="180" cy="180" r="140" strokeOpacity={0.25} strokeWidth={8} />
        <path d="m118 186 44 44 84-92" strokeWidth={30} />
      </g>
    </svg>
  );
}
