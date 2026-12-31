// Trailer settings.
//
// Uses: ../../core/i18n.ts, ../../core/settings.ts, ../../core/words.ts, ../rows.tsx, ./shared.tsx,
//   ../../video/player/youtube.ts, ../../video/upscale.ts
// Used by: ../panes.tsx

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { youtubeLimit } from "../../video/player/youtube";
import { locale, t } from "../../core/i18n";
import type { Row } from "../rows";
import { FILTERS } from "../../core/settings";
import { upscale } from "../../video/upscale";
import { w } from "../../core/words";
import { type Shared, type Pane, useRows, useSample, percent } from "./shared";

const SMALL = [640, 360] as const;

async function sharpenStill(host: HTMLElement, src: string, signal: AbortSignal, fine: boolean) {
  const doc = host.ownerDocument,
    image = new Image();
  image.crossOrigin = "anonymous";
  image.src = src;
  await image.decode();
  const canvas = doc.createElement("canvas");
  [canvas.width, canvas.height] = SMALL;
  const draw = canvas.getContext("2d")!,
    scale = Math.max(SMALL[0] / image.width, SMALL[1] / image.height);
  const put = () =>
    draw.drawImage(
      image,
      (SMALL[0] - image.width * scale) / 2,
      (SMALL[1] - image.height * scale) / 2,
      image.width * scale,
      image.height * scale,
    );
  put();
  const video = doc.createElement("video"),
    stream = canvas.captureStream(4);
  video.muted = true;
  video.srcObject = stream;
  host.append(video);
  const beat = setInterval(put, 250);
  signal.addEventListener("abort", () => {
    clearInterval(beat);
    stream.getTracks().forEach((track) => track.stop());
    video.remove();
  });
  await video.play();
  if (signal.aborted) throw signal.reason;
  upscale(video, signal, !fine, fine);
  const plain = doc.createElement("canvas");
  [plain.width, plain.height] = SMALL;
  plain.getContext("2d")!.drawImage(video, 0, 0);
  return plain.toDataURL("image/jpeg", 0.95);
}

export function Trailers({ inArt, enterArt }: Shared): Pane {
  const { settings, toggle, slider, choice } = useRows(),
    { scene } = useSample();
  const after = useRef<HTMLDivElement>(null),
    run = useRef<AbortController>(undefined);
  const [plain, setPlain] = useState<string | null>(null),
    [split, setSplit] = useState(50),
    [failed, setFailed] = useState(false);
  const hero = settings.trailers && settings.sharpen ? scene?.hero : undefined;
  useEffect(() => {
    setPlain(null);
    setFailed(false);
    if (!hero) return;
    const mine = (run.current = new AbortController());
    sharpenStill(after.current!, hero, mine.signal, settings.filter === "m").then(
      (still) => !mine.signal.aborted && setPlain(still),
      () => {
        if (mine.signal.aborted) return;
        mine.abort();
        setFailed(true);
      },
    );
    return () => mine.abort();
  }, [hero, settings.filter]);
  const drag = (event: PointerEvent<HTMLElement>) => {
    if (!plain || !(event.buttons & 1)) return;
    if (event.type === "pointerdown") {
      event.currentTarget.setPointerCapture(event.pointerId);
      enterArt();
    }
    const { left, width } = event.currentTarget.getBoundingClientRect();
    setSplit(Math.max(0, Math.min(100, Math.round(((event.clientX - left) / width) * 100))));
  };
  const off = !settings.trailers,
    dull = off || !settings.sharpen;
  const rows: Row[] = [
    toggle("trailers", "trailersOn"),
    { ...toggle("youtube", "youtube", undefined, off), ...(youtubeLimit && { note: t(youtubeLimit) }) },
    choice("tallest", "quality", [0, 720, 1080, 2160], ["auto", "auto", "auto", "best"], undefined, off),
    toggle("sharpen", "sharpen", undefined, off),
    choice("filter", "filter", FILTERS, ["auto", "small", "medium"], undefined, dull),
    {
      kind: "slider",
      id: "split",
      label: w("compare"),
      note: w(failed ? "noCompare" : "compareNote"),
      off: !plain,
      min: 0,
      max: 100,
      step: 5,
      value: split,
      show: percent(split),
      set: setSplit,
    },
    slider("wait", "wait", (value) => `${value.toLocaleString(locale)} s`, undefined, off),
    slider("fade", "fade", (value) => `${(value / 1000).toLocaleString(locale)} s`, undefined, off),
    toggle("ahead", "ahead", "aheadNote", off),
  ];
  return {
    art: (
      <div
        className={`film-view${plain ? " is-split" : ""}${inArt ? " is-steered" : ""}`}
        onPointerDown={drag}
        onPointerMove={drag}
        style={{ "--split": `${split}%` } as CSSProperties}
      >
        {scene?.hero && <img src={scene.hero} alt="" />}
        <div className="film-after" ref={after} />
        {plain && <img className="film-before" src={plain} alt="" />}
        {plain && (
          <>
            <i className="film-line">
              <u />
            </i>
            <b className="film-tag">{w("before")}</b>
            <b className="film-tag is-after">{w("after")}</b>
          </>
        )}
        {!plain && scene?.logo && <img className="film-logo" src={scene.logo} alt="" />}
      </div>
    ),
    rows: rows.map((row) =>
      row.id === "tallest" ? ({ ...row, names: [w("auto"), "720p", "1080p", w("best")] } as Row) : row,
    ),
    hint: "compareHint",
    ...(plain && {
      steer: (step: number) => {
        if (step < 0 ? split <= 0 : split >= 100) return false;
        setSplit(Math.max(0, Math.min(100, split + step * 4)));
        return true;
      },
    }),
  };
}
