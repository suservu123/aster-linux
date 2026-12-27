import type { ReactNode } from "react";

export const icon = (path: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{path}</svg>
);
export const TROPHY = icon(<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 5H5v1.5A3 3 0 0 0 8 9.5M16 5h3v1.5A3 3 0 0 1 16 9.5M12 13v4M8.5 20h7M10 20l.5-3h3l.5 3" />);
export const CLOCK = icon(<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>);
export const CALENDAR = icon(<><rect x="4" y="5.5" width="16" height="14.5" rx="2.5" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></>);
export const STAR = icon(<path d="M12 4l2.5 5.1 5.6.8-4 4 .9 5.6-5-2.7-5 2.7.9-5.6-4-4 5.6-.8z" />);
export const THUMB = icon(<path d="M7.5 11v8.5H4.5V11zM7.5 11l4-7a2 2 0 0 1 2 2.2L13 10h5.2a1.8 1.8 0 0 1 1.8 2.2l-1.4 5.9a1.8 1.8 0 0 1-1.8 1.4H7.5" />);
export const STOP = icon(<><path d="M12 4v7.5" /><path d="M7.2 7a7.5 7.5 0 1 0 9.6 0" /></>);
export const PAGE = icon(<><rect x="4" y="5" width="16" height="14" rx="2.5" /><path d="M4 9.5h16M8 13.5h5" /></>);
export const DISK = icon(<><rect x="3.5" y="13" width="17" height="6.5" rx="2" /><path d="M3.8 14l2.7-7.3A2 2 0 0 1 8.4 5.5h7.2a2 2 0 0 1 1.9 1.2L20.2 14M16.5 16.3h.5" /></>);
