import React from 'react';

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  color?: string;
}

export const ThreeDotsIcon: React.FC<IconProps> = ({
  size = 24,
  color = 'currentColor',
  ...props
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 1000 1000"
    fill={color}
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    {...props}
  >
    <circle cx="500" cy="183" r="138" />
    <circle cx="500" cy="487" r="138" />
    <circle cx="500" cy="791" r="138" />
  </svg>
);
