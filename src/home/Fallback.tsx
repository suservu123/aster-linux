// If Aster crashes, show Steam's own screen instead.
//
// Uses: ../core/log.ts
// Used by: ./Home.tsx

import { note } from "../core/log";

import { Component, type ReactNode } from "react";

export class Fallback extends Component<{ original: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    note("back to Steam's Home", error);
  }
  render() {
    return this.state.failed ? this.props.original : this.props.children;
  }
}
