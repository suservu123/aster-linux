import { ConfirmModal, showModal } from "@decky/ui";
import { useSyncExternalStore } from "react";
import { note, reason } from "./log";
import { foundUpdate, installUpdate, watchUpdate } from "./update";
import { w } from "./words";

export const showText = (text: string) => void showModal(
  <ConfirmModal bAlertDialog strTitle="Aster" strOKButtonText="OK"
    strDescription={<div style={{ whiteSpace: "pre-wrap", fontFamily: "monospace", fontSize: 13, lineHeight: 1.4 }}>{text || "-"}</div>} />);

export const useUpdate = () => useSyncExternalStore(watchUpdate, foundUpdate);
export function updateNow(): void {
  const found = foundUpdate();
  if (found.at !== "newer") return;
  installUpdate(found.release).catch((error) => {
    note("update failed", error);
    showText(`${w("updateFailed")}\n${reason(error)}`);
  });
}
