interface BrandMarkProps {
  size?: 'sm' | 'lg';
}

export function BrandMark({ size = 'sm' }: BrandMarkProps) {
  const boxClass = size === 'lg' ? 'w-12 h-12 rounded-md' : 'w-8 h-8 rounded';
  const iconSize = size === 'lg' ? 24 : 18;

  return (
    <div
      className={`${boxClass} bg-primary text-on-primary flex items-center justify-center shrink-0`}
      aria-hidden="true"
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 2.5L4.5 5.8V11.6C4.5 16.4 7.7 20.8 12 22C16.3 20.8 19.5 16.4 19.5 11.6V5.8L12 2.5Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path
          d="M9 12.2L11.1 14.3L15.3 9.9"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
