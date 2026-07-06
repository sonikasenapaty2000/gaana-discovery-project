import React from "react";

type P = { size?: number; className?: string };

const svgProps = (size: number, className?: string) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className,
});

export const IconPlay = ({ size = 22, className }: P) => (
  <svg {...svgProps(size, className)} fill="currentColor" stroke="none">
    <path d="M6 4l14 8-14 8V4z" />
  </svg>
);

export const IconPause = ({ size = 22, className }: P) => (
  <svg {...svgProps(size, className)} fill="currentColor" stroke="none">
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </svg>
);

export const IconPrev = ({ size = 20, className }: P) => (
  <svg {...svgProps(size, className)} fill="currentColor" stroke="none">
    <rect x="4" y="5" width="2" height="14" rx="1" />
    <path d="M20 5v14L8 12l12-7z" />
  </svg>
);

export const IconNext = ({ size = 20, className }: P) => (
  <svg {...svgProps(size, className)} fill="currentColor" stroke="none">
    <rect x="18" y="5" width="2" height="14" rx="1" />
    <path d="M4 5v14l12-7L4 5z" />
  </svg>
);

export const IconShuffle = ({ size = 18, className }: P) => (
  <svg {...svgProps(size, className)}>
    <polyline points="16 3 21 3 21 8" />
    <line x1="4" y1="20" x2="21" y2="3" />
    <polyline points="21 16 21 21 16 21" />
    <line x1="15" y1="15" x2="21" y2="21" />
    <line x1="4" y1="4" x2="9" y2="9" />
  </svg>
);

export const IconRepeat = ({ size = 18, className }: P) => (
  <svg {...svgProps(size, className)}>
    <polyline points="17 1 21 5 17 9" />
    <path d="M3 11V9a4 4 0 014-4h14" />
    <polyline points="7 23 3 19 7 15" />
    <path d="M21 13v2a4 4 0 01-4 4H3" />
  </svg>
);

export const IconRepeatOne = ({ size = 18, className }: P) => (
  <svg {...svgProps(size, className)}>
    <polyline points="17 1 21 5 17 9" />
    <path d="M3 11V9a4 4 0 014-4h14" />
    <polyline points="7 23 3 19 7 15" />
    <path d="M21 13v2a4 4 0 01-4 4H3" />
    <text x="9" y="15" fontSize="8" fontWeight="700" fill="currentColor" stroke="none">1</text>
  </svg>
);

export const IconHeart = ({ size = 18, className, filled }: P & { filled?: boolean }) => (
  <svg {...svgProps(size, className)} fill={filled ? "currentColor" : "none"}>
    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 000-7.78z" />
  </svg>
);

export const IconVolume = ({ size = 18, className }: P) => (
  <svg {...svgProps(size, className)}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none" />
    <path d="M15.54 8.46a5 5 0 010 7.07" />
    <path d="M19.07 4.93a10 10 0 010 14.14" />
  </svg>
);

export const IconMute = ({ size = 18, className }: P) => (
  <svg {...svgProps(size, className)}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none" />
    <line x1="23" y1="9" x2="17" y2="15" />
    <line x1="17" y1="9" x2="23" y2="15" />
  </svg>
);

export const IconPlus = ({ size = 16, className }: P) => (
  <svg {...svgProps(size, className)}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

export const IconGear = ({ size = 16, className }: P) => (
  <svg {...svgProps(size, className)}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
  </svg>
);

export const IconMoon = ({ size = 16, className }: P) => (
  <svg {...svgProps(size, className)}>
    <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
  </svg>
);

export const IconQueue = ({ size = 18, className }: P) => (
  <svg {...svgProps(size, className)}>
    <line x1="3" y1="6" x2="15" y2="6" />
    <line x1="3" y1="12" x2="15" y2="12" />
    <line x1="3" y1="18" x2="15" y2="18" />
    <polyline points="19 9 21 12 19 15" />
  </svg>
);

export const IconClose = ({ size = 16, className }: P) => (
  <svg {...svgProps(size, className)}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

export const IconDrag = ({ size = 16, className }: P) => (
  <svg {...svgProps(size, className)} fill="currentColor" stroke="none">
    <circle cx="9" cy="6" r="1.5" />
    <circle cx="15" cy="6" r="1.5" />
    <circle cx="9" cy="12" r="1.5" />
    <circle cx="15" cy="12" r="1.5" />
    <circle cx="9" cy="18" r="1.5" />
    <circle cx="15" cy="18" r="1.5" />
  </svg>
);

export const IconChevronUp = ({ size = 16, className }: P) => (
  <svg {...svgProps(size, className)}>
    <polyline points="18 15 12 9 6 15" />
  </svg>
);

export const IconChevronDown = ({ size = 16, className }: P) => (
  <svg {...svgProps(size, className)}>
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

export const IconTrash = ({ size = 14, className }: P) => (
  <svg {...svgProps(size, className)}>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" />
  </svg>
);
