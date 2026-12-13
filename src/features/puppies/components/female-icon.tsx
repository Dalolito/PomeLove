type FemaleIconProps = {
  className?: string;
};

// heroicons has no gender symbols: drawn to match its 24 px outline style
export default function FemaleIcon({ className }: FemaleIconProps) {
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
      <circle cx="12" cy="9" r="6" />
      <path d="M12 15v7M9 19h6" />
    </svg>
  );
}
