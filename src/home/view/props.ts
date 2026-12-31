// The three things every drawing file gets: state, actions, controls.
//
// Uses: ../controls/actions.ts, ../controls/buttons.ts, ../controls/dpad.ts, ../controls/paging.ts, ./types.ts
// Used by: ./Backdrop.tsx, ./LibraryArea.tsx, ./Overlays.tsx, ./Shelf.tsx, ./TopBar.tsx

import type { HomeView } from "./types.ts";
import type { HomeActions } from "../controls/actions.ts";
import type { makeButtons } from "../controls/buttons.ts";
import type { makeDpad } from "../controls/dpad.ts";
import type { makePaging } from "../controls/paging.ts";

export interface ViewProps {
  h: HomeView;
  a: HomeActions;
  c: ReturnType<typeof makeButtons> & ReturnType<typeof makeDpad> & ReturnType<typeof makePaging>;
}
