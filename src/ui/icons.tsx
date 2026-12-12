import type { SVGProps } from 'react';
import type { SectionId } from '@/types/content';

const base: SVGProps<SVGSVGElement> = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};

export const SectionIcon: Record<SectionId, () => React.JSX.Element> = {
  about: () => (
    <svg {...base}>
      <rect x="3" y="4" width="18" height="12" rx="1.5" />
      <path d="M8 20h8M12 16v4M7 9l2 2-2 2M11 13h3" />
    </svg>
  ),
  projects: () => (
    <svg {...base}>
      <path d="M4 5.5C6.5 4 9.5 4 12 6c2.5-2 5.5-2 8-.5V19c-2.5-1.5-5.5-1.5-8 .5-2.5-2-5.5-2-8-.5z" />
      <path d="M12 6v13.5" />
    </svg>
  ),
  skills: () => (
    <svg {...base}>
      <path d="M6 4h11a2 2 0 0 1 0 4H6M6 4a2 2 0 0 0 0 4M6 8v10a2 2 0 0 0 2 2h11a2 2 0 0 0 0-4H8" />
      <path d="M10 11h5M10 14h3" />
    </svg>
  ),
  contact: () => (
    <svg {...base}>
      <path d="M3 13c3-1 5-4 6-7 1 2 3 3 6 3l4-2-1 4c0 4-3 7-8 7H5z" />
      <circle cx="15.5" cy="9.5" r=".6" fill="currentColor" />
    </svg>
  ),
};

export const CloseIcon = () => (
  <svg {...base} width={18} height={18}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const BackIcon = () => (
  <svg {...base} width={18} height={18}>
    <path d="M15 6l-6 6 6 6" />
  </svg>
);

export const NextIcon = () => (
  <svg {...base} width={18} height={18}>
    <path d="M9 6l6 6-6 6" />
  </svg>
);

export const ExternalIcon = () => (
  <svg {...base} width={14} height={14}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </svg>
);
