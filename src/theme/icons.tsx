// SVG icons.
//
// Uses: ./shapes.ts
// Used by: ../components/corner/network.tsx, ../components/corner/places.tsx, ../home/parts/hero.tsx,
//   ../library/AddGame.tsx, ../library/Library.tsx, ../pages/AuroraPage.tsx, ../pages/DownloadPage.tsx,
//   ../pages/GamePage.tsx, ../pages/TrophyRoom.tsx, ../pages/Wifi.tsx

import { GENRES as SIGNS, type Genre, type Sign } from "./shapes";
import type { ReactNode } from "react";

export const icon = (path: ReactNode) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {path}
  </svg>
);
export const TROPHY = icon(
  <path d="M8 4h8v5a4 4 0 0 1-8 0zM8 5H5v1.5A3 3 0 0 0 8 9.5M16 5h3v1.5A3 3 0 0 1 16 9.5M12 13v4M8.5 20h7M10 20l.5-3h3l.5 3" />,
);
export const CLOCK = icon(
  <>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </>,
);
export const CALENDAR = icon(
  <>
    <rect x="4" y="5.5" width="16" height="14.5" rx="2.5" />
    <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
  </>,
);
export const STAR = icon(<path d="M12 4l2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8z" />);
export const THUMB = icon(
  <path d="M7.5 11v8.5H4.5V11zM7.5 11l4-7a2 2 0 0 1 2 2.2L13 10h5.2a1.8 1.8 0 0 1 1.8 2.2l-1.4 5.9a1.8 1.8 0 0 1-1.8 1.4H7.5" />,
);
export const STOP = icon(
  <>
    <path d="M12 4v7.5" />
    <path d="M7.2 7a7.5 7.5 0 1 0 9.6 0" />
  </>,
);
export const DISK = icon(
  <>
    <rect x="3.5" y="13" width="17" height="6.5" rx="2" />
    <path d="M3.8 14l2.7-7.3A2 2 0 0 1 8.4 5.5h7.2a2 2 0 0 1 1.9 1.2L20.2 14M16.5 16.3h.5" />
  </>,
);
export const STEAM = icon(
  <>
    <circle cx="12" cy="12" r="9" />
    <circle cx="15" cy="9.5" r="2.8" />
    <circle cx="8.8" cy="15" r="2" />
    <path d="M3.3 12.6l3.8 1.5M10.5 13.9l2.4-2.3" />
  </>,
);
export const PAD = icon(
  <>
    <path d="M7.5 7h9a4.5 4.5 0 0 1 4.4 3.7l.8 4.3a2.5 2.5 0 0 1-4.4 2L15.5 15h-7l-1.8 2a2.5 2.5 0 0 1-4.4-2l.8-4.3A4.5 4.5 0 0 1 7.5 7z" />
    <path d="M8.5 9.5v3M7 11h3M15.5 10h.01M17 12h.01" />
  </>,
);
export const CLOUD = icon(
  <path d="M7 17.5a4 4 0 0 1-.6-7.95 5.5 5.5 0 0 1 10.7-.9A4.5 4.5 0 0 1 17 17.5M12 11v8.5m0 0l-2.8-2.8M12 19.5l2.8-2.8" />,
);
export const HEART = icon(<path d="M12 19.5l-7-6.8a4.3 4.3 0 0 1 6-6.2l1 1 1-1a4.3 4.3 0 0 1 6 6.2z" />);
const TAG = icon(
  <>
    <path d="M4 4.5h7.5l8 8-7 7-8-8z" />
    <path d="M8 8.5h.01" />
  </>,
);
const GENRES: Record<string, ReactNode> = {
  1: icon(<path d="M19.5 4.5L9 15M19.5 4.5h-4L7 13M19.5 4.5v4L11 17M5.5 11.5l7 7M8 16l-3.5 3.5" />),
  2: icon(<path d="M9 20h7M8 17h9l-1-4.5c1-1.5 1-4-.5-6L13 4l-.8 2.5L7 9.5 8 12l3.5-.5z" />),
  3: icon(
    <>
      <path d="M12 3.5l7 2.5v5c0 4.5-3 7.8-7 9.5-4-1.7-7-5-7-9.5V6z" />
      <path d="M12 8v7M9 11h6" />
    </>,
  ),
  4: icon(
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M8.5 14a4 4 0 0 0 7 0M9 9.5h.01M15 9.5h.01" />
    </>,
  ),
  9: icon(<path d="M5 21V4M5 5h14v9H5M9.7 5v9M14.3 5v9M5 9.5h14" />),
  18: icon(
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 8l3.8 2.8-1.5 4.4H9.7l-1.5-4.4zM12 3.5V8M20 10l-4.2.8M17 19l-2.7-3.8M7 19l2.7-3.8M4 10l4.2.8" />
    </>,
  ),
  23: icon(<path d="M9 18h6M10 21h4M8.5 14.5a6 6 0 1 1 7 0c-.6.5-1 1.2-1 2h-5c0-.8-.4-1.5-1-2z" />),
  25: icon(
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M15.5 8.5l-2 5-5 2 2-5z" />
    </>,
  ),
  28: icon(
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9L18 18M18 6l-2.1 2.1M8.1 15.9L6 18" />
    </>,
  ),
  29: icon(
    <>
      <circle cx="9" cy="9" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0M15.5 6.3a3 3 0 0 1 0 5.4M17 14.3a5.5 5.5 0 0 1 3.5 4.7" />
    </>,
  ),
};
const drawn = ({ dot: [x, y, r], points, lines = "" }: Sign) =>
  icon(
    <g transform="translate(3.6 3.6) scale(.168)" strokeWidth={10.5}>
      <path d={`M${points.map((point) => point.join(" ")).join("L")}Z${lines}`} />
      <circle cx={x} cy={y} r={Math.max(8, r * 0.8)} />
    </g>,
  );
for (const name of Object.keys(SIGNS) as Genre[]) GENRES[name] = drawn(SIGNS[name]);
Object.assign(GENRES, {
  shooter: icon(
    <>
      <circle cx="12" cy="12" r="6.5" />
      <circle cx="12" cy="12" r="1.6" />
      <path d="M12 2.8v5M12 16.200v5M2.800 12h5M16.200 12h5" />
    </>,
  ),
  mystery: icon(
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <circle cx="10.5" cy="10.5" r="2.2" />
      <path d="M15.300 15.300L20.500 20.5" />
    </>,
  ),
  view: icon(
    <>
      <path d="M2.800 12c2.300-4 5.500-6 9.200-6s6.900 2 9.200 6c-2.300 4-5.500 6-9.200 6s-6.900-2-9.200-6z" />
      <circle cx="12" cy="12" r="2.8" />
    </>,
  ),
  again: icon(<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400M19.500 3.500v4.300h-4.3" />),
});
export const genreIcon = (id: string) => GENRES[id] ?? TAG;
export const LENS = icon(<path d="M10.5 4.5a6 6 0 1 0 0 12a6 6 0 0 0 0-12zM15 15l5 5" />);
export const TILES = icon(<path d="M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z" />);
export const FOLDER = icon(<path d="M3.5 6.5h6l2 2.4h9v9.6h-17z" />);
export const HOUSE = icon(<path d="M4 11.2L12 4.5l8 6.7M6 9.8V19h4.2v-5h3.6v5H18V9.8" />);
export const BOOKS = icon(<path d="M4.5 5h3.4v14H4.5zM10 5h3.4v14H10zM15.3 6.3l3-.9 3 12.7-3 .9z" />);
export const PAUSE = icon(<path d="M9 6v12M15 6v12" strokeWidth="3" />);
export const SQUARE = icon(<rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor" />);
export const PLAY = (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M7.5 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8a.8.8 0 0 0-1.2.7z" />
  </svg>
);
export const TRAY = icon(<path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 20h14" />);
export const SPEAKER = icon(
  <path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11" />,
);
export const MUTED = icon(<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5" />);
export const PLUS = icon(<path d="M12 5.5v13M5.500 12h13" />);
export const TICK = icon(<path d="M5 12.500l4.500 4.500L19 7.500" />);
export const RISE = icon(<path d="M12 16V5m0 0L7.5 9.500M12 5l4.500 4.500M5 20h14" />);
export const GEAR = icon(
  <>
    <path d="M18.8 10.4L21.3 10.5L21.3 13.5L18.8 13.6L17.9 15.7L19.6 17.5L17.5 19.6L15.7 17.9L13.6 18.8L13.5 21.3L10.5 21.3L10.4 18.8L8.3 17.9L6.5 19.6L4.4 17.5L6.1 15.7L5.2 13.6L2.7 13.5L2.7 10.5L5.2 10.4L6.1 8.3L4.4 6.5L6.5 4.4L8.3 6.1L10.4 5.2L10.5 2.7L13.5 2.7L13.6 5.2L15.7 6.1L17.5 4.4L19.6 6.5L17.9 8.3Z" />
    <circle cx="12" cy="12" r="2.9" />
  </>,
);
