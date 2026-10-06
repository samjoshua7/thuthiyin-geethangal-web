import React from 'react';

interface IosAddButtonBadgeProps {
  className?: string;
  size?: number;
}

/**
 * Authentic Safari visual cue representing the top-right "Add" action button
 * found in Apple's "Add to Home Screen" confirmation sheet.
 */
export const IosAddButtonBadge: React.FC<IosAddButtonBadgeProps> = ({
  className,
  size = 22,
}) => {
  return (
    <svg
      width={size * 1.5}
      height={size}
      viewBox="0 0 48 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* iOS-style rounded pill background */}
      <rect
        x="1"
        y="1"
        width="46"
        height="30"
        rx="8"
        fill="currentColor"
        fillOpacity="0.12"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {/* Plus icon and "Add" cue representation */}
      <path
        d="M16 16H22M19 13V19"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <text
        x="26"
        y="19"
        fill="currentColor"
        fontSize="10"
        fontWeight="700"
        fontFamily="-apple-system, BlinkMacSystemFont, 'SF Pro Text', sans-serif"
      >
        Add
      </text>
    </svg>
  );
};
