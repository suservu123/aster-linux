// Joins the CSS parts in ./css. Order matters: later rules win.
//
// Uses: ../core/screens.ts, ../core/unit.ts, ../steam/steam.ts, ./css/base.ts, ./css/companions.ts, ./css/corner.ts,
//   ./css/downloads.ts, ./css/eye.ts, ./css/gamePage.ts, ./css/hero.ts, ./css/home.ts, ./css/library.ts,
//   ./css/libraryFocus.ts, ./css/menus.ts, ./css/motion.ts, ./css/search.ts, ./css/shelf.ts, ./css/tonight.ts,
//   ./css/touch.ts, ./css/transitions.ts, ./css/trophies.ts, ./css/waking.ts
// Used by: ../animation/launch/Launch.tsx, ../controller/Skins.tsx, ../home/Home.tsx, ../pages/AuroraPage.tsx,
//   ../pages/DownloadPage.tsx

import { baseCss } from "./css/base.ts";
import { cornerCss } from "./css/corner.ts";
import { menusCss } from "./css/menus.ts";
import { eyeCss } from "./css/eye.ts";
import { companionsCss } from "./css/companions.ts";
import { heroCss } from "./css/hero.ts";
import { gamePageCss } from "./css/gamePage.ts";
import { transitionsCss } from "./css/transitions.ts";
import { shelfCss } from "./css/shelf.ts";
import { libraryCss } from "./css/library.ts";
import { searchCss } from "./css/search.ts";
import { libraryFocusCss } from "./css/libraryFocus.ts";
import { homeCss } from "./css/home.ts";
import { downloadsCss } from "./css/downloads.ts";
import { motionCss } from "./css/motion.ts";
import { wakingCss } from "./css/waking.ts";
import { trophiesCss } from "./css/trophies.ts";
import { tonightCss } from "./css/tonight.ts";
import { touchCss } from "./css/touch.ts";
import { fullHeightMenu } from "../core/screens.ts";
import { mainDocument } from "../steam/steam.ts";
import { rem, round, txt } from "../core/unit.ts";
export { rem, round, txt };

export const barsCss = () => `
#Footer, #header { display: none !important; }
${menuRule()}
`;
let menuCss = "",
  sheetsRead = 0;
const menuRule = () => {
  const sheets = mainDocument()?.styleSheets;
  if (!menuCss && sheets && sheets.length !== sheetsRead) {
    sheetsRead = sheets.length;
    menuCss = fullHeightMenu(sheets as any);
  }
  return menuCss;
};

export const css = [
  baseCss,
  cornerCss,
  menusCss,
  eyeCss,
  companionsCss,
  heroCss,
  gamePageCss,
  transitionsCss,
  shelfCss,
  libraryCss,
  searchCss,
  libraryFocusCss,
  homeCss,
  downloadsCss,
  motionCss,
  wakingCss,
  trophiesCss,
  tonightCss,
  touchCss,
].join("");
