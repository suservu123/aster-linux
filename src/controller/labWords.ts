// Text of the controller test page.
//
// Uses: ../core/lang.ts
// Used by: ./ControllerLab.tsx, ./tabs/Advanced.tsx, ./tabs/Analog.tsx, ./tabs/Buttons.tsx, ./tabs/Diagnostics.tsx,
//   ./tabs/Motion.tsx, ./tabs/Overview.tsx, ./tabs/Triggers.tsx, ./tabs/Vibration.tsx, ./tabs/shared.tsx

import { text } from "../core/lang.ts";

const words = text("lab");
export type LabWord = keyof typeof words;
export const l = (key: LabWord, put: Record<string, string | number> = {}) =>
  words[key].replace(/\{(\w+)\}/g, (_, name) => String(put[name] ?? ""));
