// The Library grid and its search bar.
//
// Uses: ../../animation/motion.tsx, ../../core/i18n.ts, ../memory.ts, ../parts/shelf.tsx, ./props.ts,
//   ../../library/AddGame.tsx, ../../library/Library.tsx
// Used by: ../Home.tsx

import { memory } from "../memory.ts";
import { TextField } from "@decky/ui";

import { t } from "../../core/i18n";
import { Library } from "../../library/Library";

import { Presence } from "../../animation/motion";
import { canAdd } from "../../library/AddGame";

import { coverOf } from "../parts/shelf";

import type { ViewProps } from "./props.ts";

export function LibraryArea({ h, a }: ViewProps) {
  const {
    browsing,
    columns,
    found,
    here,
    places,
    plus,
    search,
    setTip,
    setTyping,
    setZone,
    sort,
    tabAt,
    tabs,
    tip,
    typing,
    zone,
  } = h;
  const { look, openAdd, openCard, resort, toFound, turnTo } = a;
  return (
    <>
      <Presence>
        {browsing && (
          <Library
            columns={columns}
            tabs={tabs}
            tab={tabAt}
            places={places}
            found={found}
            searching={search !== null}
            focus={!here || typing ? null : zone === "tabs" ? "tabs" : "grid"}
            cover={coverOf}
            onTab={(i) => {
              turnTo(i);
              setZone("library");
            }}
            onPick={openCard}
            sort={sort}
            onSort={resort}
            onClear={() => look("")}
            onAdd={canAdd() ? openAdd : undefined}
            onPlus={plus}
            tip={tip}
            onTip={(told) => {
              memory.tipTold ||= told;
              setTip(false);
            }}
          />
        )}
      </Presence>
      {browsing && search !== null && (
        <div className="search-bar" onClick={() => setTyping(true)}>
          {!search && <span className="search-hint">{t("search")}</span>}
          {typing ? (
            <TextField
              focusOnMount
              value={search}
              onChange={(event) => look(event.target.value)}
              onKeyDown={(event: any) => {
                if (event.key === "Enter") toFound();
              }}
              {...{ onEnterKeyPress: toFound, spellCheck: false }}
            />
          ) : (
            <span>{search}</span>
          )}
          {found && <b>{found.length}</b>}
        </div>
      )}
    </>
  );
}
