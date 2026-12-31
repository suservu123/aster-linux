// Reads Steam's download list.
//
// Used by: ../animation/Eye.tsx, ../home/Now.tsx, ../home/hooks/useBackdrop.ts, ../home/hooks/useLibraryView.ts,
//   ../pages/DownloadPage.tsx, ../pages/GamePage.tsx, ./transfers.ts

export interface Download {
  id: number;
  status: "running" | "paused" | "queued";
  percent: number;
  done: number;
  total: number;
  speed: number;
  seconds: number;
}

const STEP = 2;
const number = (value: unknown) => (Number(value) > 0 ? Number(value) : 0);

export function downloadsOf(overview: any, items: any[]): Download[] {
  const active =
    overview?.update_appid && !overview.update_is_shader && !overview.update_is_workshop && !overview.update_is_upload
      ? overview.update_appid
      : 0;
  const waiting = items
    .filter((item) => item.appid !== active && !item.completed && (item.paused || item.queue_index >= 0))
    .sort((a, b) => a.queue_index - b.queue_index)
    .map((item): Download => {
      const steps = (item.update_type_info ?? []).map((part: any) => part.progress?.[STEP]);
      const sum = (key: string) => steps.reduce((all: number, step: any) => all + number(step?.[key]), 0);
      return {
        id: item.appid,
        status: item.paused || overview?.paused ? "paused" : "queued",
        percent: number(item.overall_percent_complete),
        done: sum("bytes_in_progress"),
        total: sum("bytes_total"),
        speed: 0,
        seconds: 0,
      };
    });
  if (!active) return waiting;
  const step = overview.progress?.[STEP];
  return [
    {
      id: active,
      status: overview.paused ? "paused" : "running",
      percent: Math.min(100, number(overview.overall_percent_complete)),
      done: number(step?.bytes_in_progress),
      total: number(step?.bytes_total),
      speed: number(overview.update_network_bytes_per_second),
      seconds: number(overview.overall_estimated_time_remaining_sec),
    },
    ...waiting,
  ];
}

const steam = () => (globalThis as any).SteamClient?.Downloads;
const HERE = "0";

export const watchDownloads = (report: (downloads: Download[]) => void) => watchSteam(downloadsOf, report, "[]");

export const canWatch = () => !!steam()?.RegisterForDownloadOverview && !!steam()?.RegisterForDownloadItems;

export function watchSteam<T>(
  read: (overview: any, items: any[]) => T,
  report: (now: T) => void,
  last = "",
): () => void {
  let overview: any = null,
    items: any[] = [];
  const update = () => {
    const next = read(overview, items),
      text = JSON.stringify(next);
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
  status === "running" ? steam()?.PauseAppUpdate?.(id, HERE) : steam()?.ResumeAppUpdate?.(id, HERE);

export const stopDownload = ({ id }: Download, installed: boolean) =>
  installed
    ? steam()?.RemoveFromDownloadList?.(id, HERE)
    : (globalThis as any).SteamClient.Installs.OpenUninstallWizard([id], HERE, true);

export function downloadNow({ id }: Download, scheduled: boolean) {
  if (scheduled) steam()?.QueueAppUpdate?.(id, HERE);
  else steam()?.SetQueueIndex?.(id, 0, HERE);
  steam()?.ResumeAppUpdate?.(id, HERE);
}
export const launchWhenDone = ({ id }: Download, on: boolean) => steam()?.SetLaunchOnUpdateComplete?.(on ? id : 0);
