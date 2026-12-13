type MaleIconProps = {
  className?: string;
};

// heroicons has no gender symbols: drawn to match its 24 px outline style
export default function MaleIcon({ className }: MaleIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <circle cx="10" cy="14" r="6" />
      <path d="M14.5 9.5 20 4M15 4h5v5" />
    </svg>
  );
}
