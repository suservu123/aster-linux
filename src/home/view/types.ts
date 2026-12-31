// What the drawing and control files receive: the state plus the buttons of the open game.
//
// Uses: ../hooks/useHomeState.ts, ../../pages/GamePage.tsx
// Used by: ../controls/buttons.ts, ../controls/dpad.ts, ../controls/paging.ts, ../hooks/useControlEffects.ts,
//   ./props.ts

import { actionsFor } from "../../pages/GamePage";

import type { HomeState } from "../hooks/useHomeState.ts";

export type HomeView = HomeState & { actions: ReturnType<typeof actionsFor> };
