// What Steam is downloading on this device, for the eye and the game's page.

export interface Download { id: number; status: "running" | "paused" | "queued"; percent: number; done: number; total: number; speed: number; seconds: number }

/** Steam's place for the download itself among the steps of an update. */
const STEP = 2;
const number = (value: unknown) => (Number(value) > 0 ? Number(value) : 0);

/** The running download first, then what waits, in Steam's order. Shaders, workshop items and uploads are not the game. */
export function downloadsOf(overview: any, items: any[]): Download[] {
  const active = overview?.update_appid && !overview.update_is_shader && !overview.update_is_workshop && !overview.update_is_upload ? overview.update_appid : 0;
  const waiting = items.filter((item) => item.appid !== active && !item.completed && (item.paused || item.queue_index >= 0))
    .sort((a, b) => a.queue_index - b.queue_index)
    .map((item): Download => {
      const steps = (item.update_type_info ?? []).map((part: any) => part.progress?.[STEP]);
      const sum = (key: string) => steps.reduce((all: number, step: any) => all + number(step?.[key]), 0);
      return { id: item.appid, status: item.paused || overview?.paused ? "paused" : "queued", percent: number(item.overall_percent_complete), done: sum("bytes_in_progress"), total: sum("bytes_total"), speed: 0, seconds: 0 };
    });
  if (!active) return waiting;
  const step = overview.progress?.[STEP];
  return [{
    id: active, status: overview.paused ? "paused" : "running", percent: Math.min(100, number(overview.overall_percent_complete)),
    done: number(step?.bytes_in_progress), total: number(step?.bytes_total), speed: number(overview.update_network_bytes_per_second), seconds: number(overview.overall_estimated_time_remaining_sec),
  }, ...waiting];
}

const steam = () => (globalThis as any).SteamClient?.Downloads;
const HERE = "0";

/** Reports every change until the returned function is called. */
export function watchDownloads(report: (downloads: Download[]) => void): () => void {
  let overview: any = null, items: any[] = [], last = "[]";
  const update = () => {
    const next = downloadsOf(overview, items), text = JSON.stringify(next);
    if (text === last) return;
    last = text;
    report(next);
  };
  const registered = [
    steam()?.RegisterForDownloadOverview?.((next: any) => {
      if (String(next?.remote_client_id ?? HERE) !== HERE) return;
      overview = next;
      update();
    }),
    steam()?.RegisterForDownloadItems?.((_all: boolean, clients: any[]) => {
      const here = clients?.find((client) => String(client.remote_client_id) === HERE);
      if (!here) return;
      items = [...(here.item_data ?? [])];
      update();
    }),
  ];
  return () => registered.forEach((one) => one?.unregister?.());
}

export const toggleDownload = ({ id, status }: Download) =>
  (status === "running" ? steam()?.PauseAppUpdate?.(id, HERE) : steam()?.ResumeAppUpdate?.(id, HERE));

/** Steam has no cancel of its own: a new game goes with what it has so far, an update only leaves the list. */
export const stopDownload = ({ id }: Download, installed: boolean) =>
  (installed ? steam()?.RemoveFromDownloadList?.(id, HERE) : (globalThis as any).SteamClient.Installs.OpenUninstallWizard([id], HERE, true));
