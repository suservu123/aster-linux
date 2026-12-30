// How Home, a game's page, the Library and the downloads give way in small windows: first what only decorates, then what is said twice.
import { LOW, low, narrow, rem, smaller, THIN, TINY, txt, upright } from "./unit";

const H = ".aster-home";
export const fitCss = `
${H} .hero { width: min(${rem(74)}, 100cqw - ${rem(9)}); }
${H} .page-info { max-width: min(62vw, 100cqw - ${rem(9)}); }
${H} .options { max-width: calc(100cqw - ${rem(5)}); }
${H} .options:not(.wifi) { max-height: calc(100cqh - ${rem(8)}); overflow: hidden auto; scrollbar-width: none; }
${H} .btn-load { max-width: calc(100cqw - ${rem(9)}); }
${H} .lib-name > span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
${H} .lib-sort { flex: none; }
${H} .dl-main { right: ${rem(3)}; } ${H} .dl-column { flex: 0 1 ${rem(52)}; width: auto; min-width: 0; } ${H} .dl-logo { max-width: min(${rem(37.5)}, 100%); }

${narrow(100)} {
  ${H} .corner-date { display: none; }
  ${H} .hero-stats { text-shadow: 0 1px 6px rgb(0 0 0 / .6); }
  ${H} .stat { padding-right: ${rem(1.9)}; } ${H} .stat + .stat { padding-left: ${rem(1.9)}; }
  ${H} .hero-stats { flex-wrap: wrap; row-gap: ${rem(1.4)}; }
  ${H} .hero-logo { max-width: min(${rem(56)}, 62vw); }
  ${H} .dl-main { gap: ${rem(2.4)}; } ${H} .dl-cover { width: ${rem(17)}; }
}
${narrow(THIN)} {
  /* The words reach across the picture here, past the shade on its left. */
  ${H} .bg-shade::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgb(var(--aster-base) / .46) 50%, transparent 72%); }
  ${H} :is(.corner-percent, .corner-bar, .corner-count) { display: none; }
  ${H} .corner { right: ${rem(2.5)}; gap: ${rem(1.1)}; } ${H} .corner-places { gap: ${rem(1.3)}; }
  ${H} .eye-button { left: ${rem(2.5)}; }
  ${H} .hero { left: ${rem(2.5)}; top: ${rem(10)}; --shelf: 20.6; width: calc(100cqw - ${rem(5)}); }
  ${H} .hero-eyebrow, ${H}.is-page .hero-eyebrow { position: relative; left: 0; top: 0; margin-bottom: ${rem(1.6)}; font-size: ${txt(1.2)}; }
  ${H} .hero-logo, ${H} .hero.is-sparse .hero-logo { max-width: min(${rem(40)}, 80vw); }
  ${H} .hero-name, ${H} .hero.is-sparse .hero-name { max-width: none; font-size: ${txt(3.8)}; }
  ${H} .stat-value { font-size: ${txt(2.1)}; }
  ${H} .shelf { left: ${rem(2.5)}; }
  ${H} .page-actions { left: ${rem(2.5)}; right: ${rem(2.5)}; gap: ${rem(0.5)}; }
  ${H} .btn-play { min-width: ${rem(12)}; padding: 0 ${rem(1.6)}; }
  ${H} .btn:is(.btn-play, .btn-load) { margin-right: ${rem(0.8)}; }
  ${H} .page-info { left: ${rem(2.5)}; width: calc(100cqw - ${rem(5)}); max-width: none; }
  ${H} :is(.page-facts, .page-features) { flex-wrap: wrap; row-gap: ${rem(0.5)}; }
  ${H} .page-features { max-height: ${rem(4.8)}; overflow: hidden; }
  ${H}.is-page .hero .hero-logo { max-height: ${rem(9)}; }
  ${H} .shots { padding-inline: ${rem(2.5)}; } ${H} .on-shots .shots { right: 0; transform: none; }
  ${H} :is(.options, .options.wifi) { left: ${rem(2.5)}; right: ${rem(2.5)}; width: auto; max-width: none; }
  ${H} .lib-head { height: ${rem(13)}; padding: ${rem(7)} 0 0 ${rem(2)}; background: linear-gradient(180deg, rgb(var(--aster-base) / .94) 88%, transparent); }
  ${H} .lib-grid { inset: ${rem(13)} 0 0 ${rem(2.5)}; } ${H} .library { --aster-side: ${rem(5)}; }
  ${H} .lib-none { left: ${rem(2.5)}; top: ${rem(14)}; } ${H} .lib-name { padding-inline: ${rem(2.5)}; }
  /* A search needs the whole line. */
  ${H}:has(.search-bar) .corner { opacity: 0; pointer-events: none; }
  ${H} .trophies { padding-inline: ${rem(2.5)}; padding-top: ${rem(8.4)}; } ${H} .trophies-window { height: min(var(--aster-trophy) * 7.6, 100cqh - ${rem(19)}); }
  ${H} .trophies-sides { grid-template-columns: minmax(0, 1fr); } ${H} .trophies-sides:has(.is-focused) > :not(:has(.is-focused)), ${H} .trophies-sides:not(:has(.is-focused)) > :nth-child(2) { display: none; }
  ${H} .dl-head { left: ${rem(9.4)}; gap: ${rem(1.4)}; } ${H} .dl-head h1 { font-size: ${txt(2.1)}; } ${H}.is-downloads .eye-button { transform: none; }
  ${H} .dl-main { left: ${rem(2.5)}; right: ${rem(2.5)}; flex-direction: column; align-items: stretch; justify-content: center; gap: ${rem(1.6)}; } ${H} .dl-cover { width: ${rem(12)}; } ${H} .dl-column { flex: none; }
  ${H} .dl-name { font-size: ${txt(3)}; } ${H} .dl-actions { flex-wrap: wrap; }
  ${H} .dl-title { margin-inline: ${rem(2.5)}; } ${H} .dl-row { padding-inline: ${rem(2.5)}; } ${H} .dl-card { width: ${rem(25)}; }
  ${H} .trophies-count em { display: none; }
  ${H} .tonight-buttons .btn { min-width: ${rem(11)}; padding: 0 ${rem(1.4)}; }
}
${upright(THIN)} { ${H} .lib-head { height: ${rem(16)}; padding-top: ${rem(10.2)}; } ${H} .lib-grid { top: ${rem(16)}; } ${H} .lib-none { top: ${rem(17)}; } ${H} .trophies { padding-top: ${rem(11)}; } ${H} .trophies-window { height: min(var(--aster-trophy) * 7.6, 100cqh - ${rem(22)}); } }
@container aster (min-width: ${THIN}em) and (max-width: 84em) { ${H} .lib-head .lib-key { display: none; } ${H} .lib-tabs { --aster-between: ${rem(0.5)}; } ${H} .lib-head { padding-left: ${rem(15)}; } }
${narrow(50)} {
  ${H} :is(.dl-head, .set-title) .here { display: none; }
  ${H} .lib-head .lib-key { display: none; } ${H} .lib-tabs { --aster-between: ${rem(0.6)}; } ${H} .corner-places { gap: ${rem(0.9)}; }
  ${H}:has(.search-bar) :is(.eye-button, .search-bar) { ${smaller(0.84)} }
  ${H} .btn-play { min-width: ${rem(10)}; } ${H} .btn-round { width: ${rem(4)}; }
}
${low(57)} {
  ${H}.is-page .hero { top: ${rem(6)}; bottom: ${rem(33.5)}; } ${H}.is-page .hero :is(.hero-logo, .hero-logo.hero-logo) { max-height: ${rem(8)}; }
  ${H} .hero.is-sparse .hero-logo { max-height: min(${rem(17)}, 30vh); }
  ${H} .options:not(.wifi) { bottom: ${rem(3)}; }
  ${H} .stat { padding-right: ${rem(1.1)}; } ${H} .stat + .stat { padding-left: ${rem(1.1)}; } ${H} .stat-value { font-size: ${txt(1.9)}; } ${H} .stat-label { letter-spacing: .02em; }
  ${H} .tonight { ${smaller(0.94)} }
  ${H} .trophies { --aster-trophy: ${rem(6.2)}; } ${H} .trophies-window { height: calc(var(--aster-trophy) * 5.6); }
  ${H} .dl-main { ${smaller(0.86)} } ${H} .dl-logo { max-height: ${rem(7)}; }
}
/* No room for the words about a game: its name, numbers, buttons and pictures stay. */
${low(LOW)} {
  ${H} .shelf { ${smaller(0.8)} left: calc(var(--aster-u) * 4.5); }
  ${H} .hero { top: ${rem(7)}; } ${H} .hero-title, ${H}.is-page .hero-title { margin-bottom: ${rem(1.4)}; }
  ${H} .hero-logo, ${H} .hero.is-sparse .hero-logo { max-height: ${rem(9)}; }
  ${H} .hero-name, ${H} .hero.is-sparse .hero-name { font-size: ${txt(3.6)}; }
  ${H}.is-page .hero { bottom: ${rem(23)}; }
  ${H} :is(.page-about, .page-features) { display: none; }
  ${H} .page-info { bottom: ${rem(12.6)}; } ${H} .page-actions { bottom: ${rem(16.6)}; }
  ${H} .shot { height: ${rem(8)}; } ${H} .on-shots .shots { transform: scale(1.2); right: 16%; }
  ${H} .trophies { --aster-trophy: ${rem(4.7)}; padding-top: ${rem(7.6)}; } ${H} .trophy-picture { width: ${rem(3.2)}; height: ${rem(3.2)}; } ${H} .trophies-bar { margin: ${rem(0.7)} 0; }
  ${H} .tonight { ${smaller(0.78)} }
  ${H} .dl-main { ${smaller(0.74)} bottom: calc(var(--aster-u) * 11.6); padding-top: calc(var(--aster-u) * 7.6); } ${H} .dl-next { ${smaller(0.74)} bottom: calc(var(--aster-u) * 1); }
  ${H}.is-downloads .options { bottom: ${rem(3)}; }
}
/* Narrow and low at once. */
@container aster (max-width: ${THIN}em) and (max-height: 74em) { ${H} .dl-logo { max-height: ${rem(4.6)}; } ${H} .dl-cover { width: ${rem(7)}; } ${H} .dl-main { gap: ${rem(1)}; } }
@container aster (max-width: ${THIN}em) and (max-height: ${LOW}em) {
  ${H} .stat-label, ${H} .dl-cover { display: none; } ${H} .hero-stats { row-gap: ${rem(0.4)}; }
}
/* Between the header and the covers the hero has what is left, and its logo is what gives way. */
${H}:not(.is-page) .hero { bottom: calc(var(--aster-u) * var(--shelf, 22.5)); justify-content: flex-start; }
${H} .hero-title { flex: 0 1 auto; min-height: ${rem(3)}; display: flex; flex-direction: column; align-items: flex-start; } ${H} .hero-logo { flex: 0 1 auto; min-height: 0; object-position: 0 50%; } ${H} :is(.hero-stats, .hero-eyebrow) { flex: none; }
${low(LOW)} { ${H} .hero { --shelf: 17.2; } }
/* In a thin window the download, its buttons and the queue share the height; what is too much scrolls. */
${narrow(THIN)} {
  ${H} .dl-main { top: ${rem(8.6)}; left: ${rem(1.7)}; right: ${rem(1.7)}; padding: ${rem(1)} ${rem(0.8)}; justify-content: safe center; overflow: hidden auto; scrollbar-width: thin; } ${H} .dl-main > * { flex: none; }
}
@container aster (max-width: ${THIN}em) and (max-height: 57em) { ${H} .stat-label { display: none; } ${H} .hero-stats { row-gap: ${rem(0.4)}; } }
@container aster (max-width: ${THIN}em) and (height > ${TINY}em) { ${H}.is-page .hero { top: ${rem(9.4)}; } }
@container aster (max-width: ${THIN}em) and (max-height: 66em) { ${H} .dl-cover { display: none; } }
/* Ultra compact: the header is one line wherever something stands under it. */
${low(TINY)} {
  ${H} .tonight { ${smaller(0.62)} }
  ${H} .dl-name.is-long { -webkit-line-clamp: 2; }
  ${H}:is(.is-settings, .is-downloads, :has(.trophies)) .corner { top: ${rem(0.4)}; height: ${rem(4.6)}; right: ${rem(2)}; transform: none; } ${H}:is(.is-settings, .is-downloads, :has(.trophies)) .corner-places { position: static; gap: ${rem(1)}; } ${H}:is(.is-settings, .is-downloads, :has(.trophies)) :is(.corner-percent, .corner-bar) { display: none; }
  ${H} .shelf { ${smaller(0.72)} } ${H} .hero { --shelf: 17.6; }
  ${H}.is-page .hero { top: ${rem(7)}; bottom: ${rem(18.4)}; } ${H}.is-page .hero-title { margin-bottom: ${rem(0.8)}; } ${H}.is-page .hero-stats { height: ${rem(4.2)}; overflow: hidden; } ${H} .page-actions { bottom: ${rem(12.8)}; } ${H} .page-info { bottom: ${rem(9.8)}; } ${H} .shot { height: ${rem(6.4)}; }
  ${H}.is-downloads .eye-button { top: ${rem(0.6)}; transform: scale(.8); } ${H} .dl-head { top: ${rem(0.4)}; height: ${rem(4.6)}; } ${H} .trophies-head small { display: none; } ${H} .trophy-words { line-height: 1.1; }
  ${H} .dl-cover { width: ${rem(19)}; } ${H} .dl-logo { max-height: ${rem(5)}; } ${H} .dl-actions { margin-top: ${rem(1.2)}; }
  /* As many rows as anywhere, each as high as the window gives. */
  ${H} .trophies { padding-top: ${rem(5.6)}; --aster-trophy: clamp(${rem(2.8)}, (100cqh - ${rem(14.9)}) / 6, ${rem(4.7)}); } ${H} .trophies .trophies-window { height: calc(var(--aster-trophy) * 6); mask-image: none; -webkit-mask-image: none; } ${H} .trophy-picture { width: ${rem(2.6)}; height: ${rem(2.6)}; }
}
/* 640 x 320, a phone's window for a stream, is a little wider than thin and has no more room for a title beside the clock. */
@container aster (max-width: 84em) and (max-height: ${TINY}em) { ${H}:is(.is-settings, .is-downloads) :is(.here, .corner-net, .corner-battery, .corner-time) { display: none; } }
@container aster (max-width: ${THIN}em) and (max-height: ${TINY}em) {
  ${H}:is(.is-settings, .is-downloads) .corner-places { gap: ${rem(0.9)}; }
  ${H}.is-page .hero-stats { height: ${rem(2.7)}; } ${H} .dl-head { max-width: ${rem(12)}; overflow: hidden; }
  ${H}:not(.is-library) .here-bar { display: none; } ${H}:not(.is-library) .corner-time { display: none; }
  ${H} .lib-head .lib-key { display: none; } ${H} .lib-tabs { --aster-between: ${rem(0.1)}; } ${H}.is-library .corner-places { gap: ${rem(0.9)}; }
  ${H}:not(.is-library) .corner { top: ${rem(0.4)}; height: ${rem(4.6)}; right: ${rem(2)}; transform: none; } ${H}:not(.is-library) .corner-places { position: static; gap: ${rem(1)}; }
  ${H} .hero, ${H}.is-page .hero { top: ${rem(6)}; } ${H} .hero-eyebrow { margin: 0 0 ${rem(0.8)} calc(${rem(5.4)} * var(--aster-eye, 1) + ${rem(2.4)}); } ${H}.is-page .hero-eyebrow { display: none; } ${H} .hero-title, ${H}.is-page .hero-title { margin-bottom: ${rem(0.8)}; }
  ${H} .dl-main { top: calc(var(--aster-u) * 5.4); }
}
`;
