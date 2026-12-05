export const CORE_CSS = `
.bl-stage{position:absolute;inset:0;overflow:hidden;background:#000;color:var(--bl-lyric);font-family:var(--bl-font);--bl-size:calc(clamp(40px,12.5cqmin,168px)*var(--bl-scale,1));container-type:size}
.bl-stage.bl-transparent{background:transparent}
.bl-bg{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.bl-bg>*{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity .9s ease}
.bl-sky{opacity:1;display:block}
/* Album art as frosted glass: the cover blurred into soft colour, a fine grain and a sheen. */
.bl-backdrop{object-fit:cover;filter:blur(42px) saturate(1.5) brightness(.62);transform:scale(1.25)}
.bl-stage[data-bg="art"] .bl-backdrop[data-ready="1"]{opacity:1}
.bl-bg-glass{background:linear-gradient(160deg,rgba(255,255,255,.08),rgba(255,255,255,0) 38%,rgba(0,0,0,.18)),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .5 0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E");mix-blend-mode:soft-light}
.bl-stage[data-bg="art"] .bl-bg-glass{opacity:.55}
/* Album cover: the art itself, sharp and full-bleed, with just enough shade at the edges to read text over. */
.bl-stage[data-bg="raw"] .bl-backdrop[data-ready="1"]{opacity:1;filter:none;transform:none}
.bl-stage[data-bg="raw"] .bl-bg-shade{background:radial-gradient(130% 100% at 50% 50%,rgba(0,0,0,0) 45%,rgba(0,0,0,.45))}
/* Cinematic blur: the cover blown up, heavily blurred and pushed back with a deep vignette. */
.bl-stage[data-bg="cinematic"] .bl-backdrop[data-ready="1"]{opacity:1;filter:blur(64px) saturate(1.3) brightness(.46);transform:scale(1.35)}
.bl-stage[data-bg="cinematic"] .bl-bg-shade{background:radial-gradient(110% 85% at 50% 48%,rgba(0,0,0,.05) 25%,rgba(0,0,0,.72) 100%)}
/* Atmospheric gradient: deep album colours drifting slowly into near-black. */
.bl-bg-gradient{inset:auto;left:50%;top:50%;width:150cqmax;height:150cqmax;margin:-75cqmax 0 0 -75cqmax;background:radial-gradient(38% 34% at 30% 36%,var(--bl-grad-a),transparent 70%),radial-gradient(40% 36% at 72% 64%,var(--bl-grad-b),transparent 72%),radial-gradient(30% 30% at 62% 26%,var(--bl-grad-c),transparent 70%),#030305}
.bl-stage[data-bg="gradient"] .bl-bg-gradient{opacity:1;animation:bl-drift 70s linear infinite}
.bl-stage[data-bg="gradient"] .bl-bg-shade{background:radial-gradient(120% 90% at 50% 45%,transparent 30%,rgba(0,0,0,.6))}
/* Film grain: a muted tone from the album with moving analog grain and a soft vignette. */
.bl-bg-grain{inset:-10%;width:120%;height:120%;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)'/%3E%3C/svg%3E")}
.bl-stage[data-bg="grain"]{background:var(--bl-grain-base)}
.bl-stage[data-bg="grain"] .bl-bg-grain{opacity:.22;animation:bl-grain .9s steps(6) infinite}
.bl-stage[data-bg="grain"] .bl-bg-shade{background:radial-gradient(120% 90% at 50% 45%,transparent 35%,rgba(0,0,0,.55))}
@keyframes bl-grain{0%{transform:translate(0,0)}20%{transform:translate(-3%,2%)}40%{transform:translate(2%,-3%)}60%{transform:translate(-2%,-1%)}80%{transform:translate(3%,3%)}100%{transform:translate(0,0)}}
.bl-bg-pulse{opacity:0;background:radial-gradient(90% 70% at 50% 55%,color-mix(in srgb,var(--bl-pulse) 30%,transparent),transparent 70%);mix-blend-mode:screen}
.bl-ambient{inset:auto;left:50%;top:50%;width:125cqmax;height:125cqmax;margin:-62.5cqmax 0 0 -62.5cqmax}
.bl-stage[data-bg="ambient"] .bl-bg[data-ambient="1"] .bl-ambient{opacity:.9;animation:bl-drift 46s linear infinite}
.bl-stage[data-bg="ambient"] .bl-bg[data-ambient="1"] .bl-ambient-b{opacity:.35;mix-blend-mode:screen;animation:bl-drift-b 61s linear infinite}
.bl-bg-shade{opacity:1;background:radial-gradient(120% 90% at 50% 45%,rgba(0,0,0,.18) 0,rgba(0,0,0,.4) 55%,rgba(0,0,0,.8) 100%)}
.bl-stage[data-bg="art"] .bl-bg-shade{background:radial-gradient(120% 90% at 50% 45%,rgba(0,0,0,.12) 20%,rgba(0,0,0,.55))}
.bl-stage[data-bg="sky"] .bl-bg-shade,.bl-stage[data-bg="black"] .bl-bg-shade,.bl-stage[data-bg="none"] .bl-bg-shade{opacity:0}
.bl-stage[data-bg="none"] .bl-bg-pulse{display:none}
@keyframes bl-drift{from{transform:rotate(0) scale(1.1)}50%{transform:rotate(180deg) scale(1.3)}to{transform:rotate(360deg) scale(1.1)}}
@keyframes bl-drift-b{from{transform:rotate(360deg) scale(1.25) translate(4%,2%)}50%{transform:rotate(180deg) scale(1.05) translate(-3%,-2%)}to{transform:rotate(0) scale(1.25) translate(4%,2%)}}
.bl-lyrics{position:absolute;inset:0}
.bl-stage[data-bg="art"] .bl-lyrics,.bl-stage[data-bg="raw"] .bl-lyrics,.bl-stage[data-bg="ambient"] .bl-lyrics,.bl-stage[data-bg="cinematic"] .bl-lyrics{text-shadow:0 2px 24px rgba(0,0,0,.45)}

/* Codestyle */
.bl-code{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.42em;font-family:"BL Mono",Consolas,monospace;font-size:calc(var(--bl-size)*.4);font-weight:700;padding:0 6vw;text-align:center;letter-spacing:-.01em}
.bl-code-row{transform:translateX(calc(var(--tx,0)*var(--bl-tilt,0)*1%)) rotate(calc(var(--rz,0)*var(--bl-tilt,0)*1deg));min-height:1.25em;max-width:min(88cqw,1500px);white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.3;color:var(--bl-secondary);transition:opacity .3s ease,font-size .3s ease;text-shadow:0 0 18px color-mix(in srgb,var(--bl-highlight) 30%,transparent)}
.bl-code-row[data-age="3"]{opacity:.22;font-size:.62em}
.bl-code-row[data-age="2"]{opacity:.42;font-size:.7em}
.bl-code-row[data-age="1"]{opacity:.72;font-size:.8em}
.bl-code-punc{color:color-mix(in srgb,var(--bl-highlight) 55%,#6b7090);opacity:.85}
.bl-code-current{color:var(--bl-highlight);font-size:1.12em;text-shadow:0 0 24px color-mix(in srgb,var(--bl-highlight) 55%,transparent),0 0 2px color-mix(in srgb,var(--bl-highlight) 80%,transparent)}
.bl-code-current .bl-code-punc{color:color-mix(in srgb,var(--bl-highlight) 70%,#fff);opacity:.7}
.bl-cursor{display:inline-block;width:.56em;height:1.08em;margin-left:.08em;vertical-align:-.17em;background:#ff3b4e;box-shadow:0 0 14px #ff3b4e,0 0 2px #ff8a96}
.bl-cursor-idle{animation:bl-blink 1.05s steps(1) infinite}
@keyframes bl-blink{50%{opacity:0}}

/* Chat */
.bl-chat{position:absolute;inset:0;overflow:hidden;font-size:calc(var(--bl-size)*.25);-webkit-mask-image:linear-gradient(to bottom,transparent 4%,#000 42%);mask-image:linear-gradient(to bottom,transparent 4%,#000 42%)}
.bl-chat-drift{position:absolute;inset:0;animation:bl-chat-float 9s ease-in-out infinite alternate}
@keyframes bl-chat-float{from{transform:translateY(.12em)}to{transform:translateY(-.12em)}}
.bl-chat-thread{position:absolute;left:0;right:0;bottom:30%;margin:0 auto;width:min(92cqw,24em);display:flex;flex-direction:column;gap:.16em;will-change:transform}
.bl-chat-msg{display:flex;flex-direction:column;align-items:flex-start;transform-origin:0 100%;--c:var(--bl-chat-them);--ink:var(--bl-chat-them-ink)}
.bl-chat-msg[data-side="me"]{align-items:flex-end;transform-origin:100% 100%;--c:var(--bl-chat-me);--ink:var(--bl-chat-me-ink)}
.bl-chat-msg[data-pos="single"],.bl-chat-msg[data-pos="first"]{margin-top:.42em}
.bl-chat-bubble{position:relative;box-sizing:border-box;max-width:80%;padding:.36em .72em .4em;border-radius:.95em;background:color-mix(in srgb,var(--c) 92%,transparent);color:var(--ink);font-weight:520;line-height:1.28;letter-spacing:-.005em;overflow-wrap:anywhere;-webkit-backdrop-filter:blur(18px) saturate(1.4);backdrop-filter:blur(18px) saturate(1.4);box-shadow:0 .3em 1.2em rgba(0,0,0,.28);text-shadow:none}
.bl-chat-msg[data-side="them"][data-pos="first"] .bl-chat-bubble,.bl-chat-msg[data-side="them"][data-pos="mid"] .bl-chat-bubble{border-bottom-left-radius:.3em}
.bl-chat-msg[data-side="them"][data-pos="mid"] .bl-chat-bubble,.bl-chat-msg[data-side="them"][data-pos="last"] .bl-chat-bubble{border-top-left-radius:.3em}
.bl-chat-msg[data-side="me"][data-pos="first"] .bl-chat-bubble,.bl-chat-msg[data-side="me"][data-pos="mid"] .bl-chat-bubble{border-bottom-right-radius:.3em}
.bl-chat-msg[data-side="me"][data-pos="mid"] .bl-chat-bubble,.bl-chat-msg[data-side="me"][data-pos="last"] .bl-chat-bubble{border-top-right-radius:.3em}
.bl-chat-msg[data-pos="single"] .bl-chat-bubble:not(.bl-chat-card)::after,.bl-chat-msg[data-pos="last"] .bl-chat-bubble:not(.bl-chat-card)::after{content:"";position:absolute;bottom:0;left:-.3em;width:.8em;height:.8em;background:inherit;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M8 0C8 9 5 16 0 20c7 0 13-2 18-6V0z'/%3E%3C/svg%3E") no-repeat 0 0/100% 100%;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3E%3Cpath d='M8 0C8 9 5 16 0 20c7 0 13-2 18-6V0z'/%3E%3C/svg%3E") no-repeat 0 0/100% 100%;-webkit-backdrop-filter:none;backdrop-filter:none}
.bl-chat-msg[data-side="me"] .bl-chat-bubble:not(.bl-chat-card)::after{left:auto;right:-.3em;transform:scaleX(-1)}
.bl-chat-name{margin:0 .95em .14em;font-size:.5em;font-weight:680;letter-spacing:.01em;color:rgba(255,255,255,.72);text-shadow:0 1px 6px rgba(0,0,0,.45)}
.bl-chat-w{display:inline-block;white-space:pre-wrap}
.bl-chat-loud .bl-chat-bubble{font-size:1.16em;font-weight:840;text-transform:uppercase;letter-spacing:.012em}
.bl-chat-loud .bl-chat-card-place,.bl-chat-loud .bl-chat-map-label{text-transform:none}
.bl-chat-w[hidden]{display:none}
.bl-chat-emote{font-weight:760;white-space:nowrap}
.bl-chat-card{padding:0;overflow:hidden;min-width:9em;width:max-content;max-width:min(80%,15em)}
.bl-chat-map{position:relative;height:3.1em;overflow:hidden}
.bl-chat-map svg{display:block;width:100%;height:100%}
.bl-chat-map-label{position:absolute;left:.55em;bottom:.3em;display:flex;align-items:center;gap:.15em;font-size:.48em;font-weight:700;color:rgba(255,255,255,.85)}
.bl-chat-map-label svg{width:1em;height:1em;fill:currentColor}
.bl-chat-card-body{padding:.38em .72em .46em}
.bl-chat-card-title{font-weight:780;color:var(--bl-chat-card-title);line-height:1.22}
.bl-chat-card-place{display:flex;align-items:center;gap:.3em;margin-top:.18em;font-size:.6em;font-weight:560;color:color-mix(in srgb,var(--ink) 62%,transparent)}
.bl-chat-card-place svg{width:.95em;height:.95em;fill:currentColor;flex:none}
/* Location cards off: card lines become plain bubbles. */
.bl-stage:not([data-chat-reactions="0"]) .bl-chat-msg.bl-chat-has-tap{margin-top:.62em}
.bl-stage:not([data-chat-stickers="0"]) .bl-chat-msg.bl-chat-has-peel{margin-top:1.15em}
.bl-chat-sticker{pointer-events:none;z-index:2}
.bl-chat-sticker[hidden],.bl-chat-tapback[hidden]{display:none}
.bl-chat-sticker img{display:block;width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 .07em 0 #fff) drop-shadow(0 -.07em 0 #fff) drop-shadow(.07em 0 0 #fff) drop-shadow(-.07em 0 0 #fff) drop-shadow(0 .3em .45em rgba(0,0,0,.4))}
.bl-chat-sticker[data-mode="peel"]{position:absolute;top:-1.45em;right:-2.6em;width:3em;height:3em;rotate:12deg}
.bl-chat-msg[data-side="me"] .bl-chat-sticker[data-mode="peel"]{right:auto;left:-2.6em;rotate:-12deg}
.bl-chat-sticker[data-mode="solo"]{width:4.4em;height:4.4em;margin:.3em .15em .05em;rotate:-6deg}
.bl-chat-msg[data-side="me"] .bl-chat-sticker[data-mode="solo"]{rotate:6deg}
.bl-chat-sticker img{animation:.9s ease-in-out .45s 1 both}
.bl-chat-sticker[data-motion="beat"] img{animation-name:bl-st-beat;animation-duration:1.1s}
.bl-chat-sticker[data-motion="flicker"] img{animation-name:bl-st-flicker;animation-duration:.7s;transform-origin:50% 100%}
.bl-chat-sticker[data-motion="float"] img{animation-name:bl-st-float;animation-duration:1.6s}
.bl-chat-sticker[data-motion="spin"] img{animation-name:bl-st-spin;animation-duration:1.1s;animation-timing-function:cubic-bezier(.3,.7,.3,1)}
.bl-chat-sticker[data-motion="wiggle"] img{animation-name:bl-st-wiggle;animation-duration:1.8s}
.bl-chat-sticker[data-motion="drive"] img{animation-name:bl-st-drive;animation-duration:1.6s}
.bl-chat-sticker[data-motion="sway"] img{animation-name:bl-st-sway;animation-duration:1.5s;transform-origin:50% 95%}
.bl-chat-sticker[data-motion="pulse"] img{animation-name:bl-st-pulse;animation-duration:1.6s}
@keyframes bl-st-beat{0%,40%,100%{transform:scale(1)}15%{transform:scale(1.14)}28%{transform:scale(.98)}}
@keyframes bl-st-flicker{0%,100%{transform:scale(1,1) skewX(0)}25%{transform:scale(.96,1.07) skewX(-3deg)}50%{transform:scale(1.03,.95) skewX(2deg)}75%{transform:scale(.98,1.04) skewX(-1deg)}}
@keyframes bl-st-float{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-.14em) rotate(3deg)}}
@keyframes bl-st-spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
@keyframes bl-st-wiggle{0%,60%,100%{transform:rotate(0)}10%{transform:rotate(-9deg)}20%{transform:rotate(8deg)}30%{transform:rotate(-5deg)}40%{transform:rotate(3deg)}}
@keyframes bl-st-drive{0%,100%{transform:translateX(0) rotate(0)}25%{transform:translateX(.08em) rotate(-2deg)}50%{transform:translateX(.16em) translateY(-.04em)}75%{transform:translateX(.06em) rotate(1.5deg)}}
@keyframes bl-st-sway{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}
@keyframes bl-st-pulse{0%,100%{transform:scale(1);filter:brightness(1)}50%{transform:scale(1.08);filter:brightness(1.18)}}
.bl-chat-tapback{position:absolute;top:-1em;right:-.8em;z-index:2;display:grid;place-items:center;width:1.75em;height:1.75em;border-radius:50%;background:var(--bl-chat-me);color:var(--bl-chat-me-ink);box-shadow:0 0 0 .1em rgba(0,0,0,.55),0 .2em .5em rgba(0,0,0,.3)}
.bl-chat-tapback::after{content:"";position:absolute;right:.02em;bottom:-.08em;width:.42em;height:.42em;border-radius:50%;background:inherit;box-shadow:.22em .26em 0 -.1em var(--bl-chat-me)}
.bl-chat-tapback svg{width:.95em;height:.95em}
.bl-chat-tapback[data-kind="heart"]{color:#ff4f79}
.bl-chat-msg[data-side="me"] .bl-chat-tapback{right:auto;left:-.8em;background:var(--bl-chat-them);color:var(--bl-chat-them-ink)}
.bl-chat-msg[data-side="me"] .bl-chat-tapback::after{right:auto;left:.02em;box-shadow:-.22em .26em 0 -.1em var(--bl-chat-them)}
.bl-chat-msg[data-side="me"] .bl-chat-tapback[data-kind="heart"]{color:#ff4f79}
.bl-stage[data-chat-stickers="0"] .bl-chat-sticker,.bl-stage[data-chat-reactions="0"] .bl-chat-tapback,.bl-stage[data-chat-emotes="0"] .bl-chat-emote{display:none}
@media (prefers-reduced-motion:reduce){.bl-chat-sticker img{animation:none}}
.bl-stage[data-chat-cards="0"] .bl-chat-map,.bl-stage[data-chat-cards="0"] .bl-chat-card-place{display:none}
.bl-stage[data-chat-cards="0"] .bl-chat-card{padding:.36em .72em .4em;min-width:0;width:auto;max-width:80%}
.bl-stage[data-chat-cards="0"] .bl-chat-card-body{padding:0}
.bl-stage[data-chat-cards="0"] .bl-chat-card-title{font-weight:inherit;color:inherit;line-height:inherit}
.bl-chat-stamp{align-self:center;margin:.2em 0 .5em;font-size:.5em;font-weight:500;color:var(--bl-secondary)}
.bl-chat-stamp b{font-weight:700}
.bl-chat-status{margin:.22em .3em 0;font-size:.48em;font-weight:600;color:var(--bl-secondary)}
.bl-chat-typing .bl-chat-bubble{display:flex;gap:.2em;padding:.52em .7em;transform-origin:0 100%}
.bl-chat-typing[data-side="me"] .bl-chat-bubble{transform-origin:100% 100%}
.bl-chat-typing{margin-top:.42em}
.bl-chat-typing i{width:.34em;height:.34em;border-radius:50%;background:color-mix(in srgb,var(--ink) 60%,transparent);animation:bl-chat-dot 1.2s ease-in-out infinite}
.bl-chat-typing i:nth-child(2){animation-delay:.18s}
.bl-chat-typing i:nth-child(3){animation-delay:.36s}
@media (prefers-reduced-motion:reduce){.bl-chat-drift{animation:none}}
@keyframes bl-chat-dot{0%,60%,100%{opacity:.4;transform:translateY(0)}30%{opacity:1;transform:translateY(-.14em)}}

/* Constellation */
.bl-stars{position:absolute;inset:0}
.bl-cgroup{position:absolute;inset:0;transition:opacity 1.1s ease,transform 1.1s cubic-bezier(.16,1,.3,1);--bl-star:var(--bl-highlight);--bl-star-hi:color-mix(in srgb,var(--bl-highlight) 55%,#fff)}
.bl-cgroup-dim{opacity:.6}
.bl-cgroup-out{opacity:0;transform:scale(.97)}
.bl-clinks{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.bl-clinks line{stroke:color-mix(in srgb,var(--bl-star) 75%,#fff);stroke-width:calc(1.8px*var(--bl-star-scale,1));stroke-linecap:round;opacity:.72;stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .6s cubic-bezier(.16,1,.3,1),opacity .6s ease}
.bl-clinks line.bl-link-halo{stroke:var(--bl-star);stroke-width:calc(9px*var(--bl-star-scale,1));opacity:.13}
.bl-clinks line.bl-fresh{opacity:1;stroke-width:calc(2.4px*var(--bl-star-scale,1))}
.bl-clinks line.bl-drawn{stroke-dashoffset:0}
.bl-star{position:absolute;width:0;height:0;--s:calc(var(--bl-size)*.1*var(--m,1)*var(--bl-star-scale,1));opacity:0;transition:opacity .45s ease}
.bl-star>i,.bl-star-glyph{position:absolute;left:0;top:0;pointer-events:none}
.bl-star-glyph{--g:calc(var(--bl-size)*.17*var(--m,1)*var(--bl-star-scale,1));width:var(--g);height:var(--g);margin:calc(var(--g)*-.5);overflow:visible;fill:var(--bl-star);filter:drop-shadow(0 0 calc(var(--g)*.2) color-mix(in srgb,var(--bl-star) 80%,transparent));transform:scale(.59);transition:transform .45s cubic-bezier(.16,1,.3,1),fill .3s ease}
.bl-star-halo{width:calc(var(--s)*3.2);height:calc(var(--s)*3.2);margin:calc(var(--s)*-1.6);border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--bl-star) 38%,transparent) 0,transparent 66%);opacity:.5}
.bl-star-ring{width:calc(var(--s)*1.9);height:calc(var(--s)*1.9);margin:calc(var(--s)*-.95);border-radius:50%;border:1.3px solid var(--bl-star);box-sizing:border-box;opacity:0;transform:scale(.5);transition:opacity .35s ease,transform .55s cubic-bezier(.16,1,.3,1)}
.bl-star-word{position:absolute;left:0;top:0;font-size:calc(var(--bl-size)*.165*var(--bl-star-text,1));font-weight:650;color:var(--bl-star);white-space:nowrap;opacity:.7;letter-spacing:.005em;transition:font-size .4s cubic-bezier(.16,1,.3,1),color .3s ease,opacity .3s ease;--tx:-50%;--ty:calc(-100% - var(--s)*.7)}
.bl-star[data-side="below"] .bl-star-word{--ty:calc(var(--s)*.7)}
.bl-star[data-align="start"] .bl-star-word{--tx:calc(var(--s)*-.4)}
.bl-star[data-align="end"] .bl-star-word{--tx:calc(-100% + var(--s)*.4)}
.bl-star-word{transform:translate(var(--tx),var(--ty))}
.bl-star.bl-pre{opacity:.55}
.bl-star.bl-pre .bl-star-word,.bl-star.bl-pre .bl-star-halo{opacity:0}
.bl-star.bl-pre .bl-star-glyph{transform:scale(.2)}
.bl-star.bl-on{opacity:.9}
.bl-star.bl-on .bl-star-halo{animation:bl-twinkle var(--tw,3s) ease-in-out var(--d,0s) infinite alternate}
.bl-star.bl-repeat .bl-star-word{font-size:calc(var(--bl-size)*.2*var(--bl-star-text,1));opacity:.8}
.bl-star.bl-now{opacity:1;--s:calc(var(--bl-size)*.17*var(--m,1)*var(--bl-star-scale,1))}
.bl-star.bl-now .bl-star-glyph{fill:var(--bl-star-hi);transform:scale(1)}
.bl-star.bl-now .bl-star-ring{opacity:.85;transform:scale(1)}
.bl-star.bl-now .bl-star-word{font-size:calc(var(--bl-size)*.4*var(--bl-star-text,1));font-weight:800;color:var(--bl-star-hi);opacity:1;text-shadow:0 0 .5em color-mix(in srgb,var(--bl-star) 45%,transparent)}
.bl-star.bl-arrive .bl-star-glyph{animation:bl-pop .7s cubic-bezier(.16,1,.3,1)}
.bl-star.bl-arrive .bl-star-halo{animation:bl-flash .9s ease-out}
@keyframes bl-twinkle{from{opacity:.25;transform:scale(.85)}to{opacity:.6;transform:scale(1.1)}}
@keyframes bl-pop{0%{transform:scale(.2) rotate(-60deg)}60%{transform:scale(1.25) rotate(4deg)}100%{transform:scale(1) rotate(0)}}
@keyframes bl-flash{0%{transform:scale(.3);opacity:1}40%{transform:scale(1.6);opacity:.9}100%{transform:scale(1);opacity:.5}}

/* Fisheye */
.bl-fish{position:absolute;inset:0;perspective:calc(var(--bl-size)*9);perspective-origin:50% 50%;font-weight:800;overflow:hidden}
.bl-fish-defs{position:absolute;width:0;height:0}
.bl-drum{position:absolute;inset:0;transform-style:preserve-3d;--bl-drum:calc(var(--bl-size)*1.55);font-size:var(--bl-drum)}
.bl-fish-word{position:absolute;left:50%;top:50%;display:flex;align-items:center;gap:.16em;white-space:nowrap;font-size:min(calc(1em*var(--bl-fit,1)),calc(150cqw/var(--bl-chars,6)));line-height:1;letter-spacing:-.035em;color:var(--bl-secondary);backface-visibility:hidden;will-change:transform,opacity;transform-origin:50% 50%}
.bl-fish-word[hidden]{display:none}
.bl-fish-tilt{display:inline-flex;align-items:center;gap:.16em;transform:translateX(calc(var(--tx,0)*var(--bl-tilt,0)*1%)) rotateZ(calc(var(--rz,0)*var(--bl-tilt,0)*1deg)) rotateY(calc(var(--ry,0)*var(--bl-tilt,0)*1deg));transform-style:preserve-3d}
.bl-fish-text{padding:.02em .1em .06em;border-radius:.08em;transition:color .25s ease,background-color .25s ease}
.bl-fish-focus{color:var(--bl-lyric)}
.bl-fish-focus .bl-fish-text{text-shadow:0 0 .5em color-mix(in srgb,var(--bl-highlight) 28%,transparent)}
.bl-fish-italic .bl-fish-text{font-style:italic}
.bl-fish-chip.bl-fish-next .bl-fish-text{background:var(--bl-highlight);color:var(--bl-ink);box-shadow:0 0 .6em color-mix(in srgb,var(--bl-highlight) 45%,transparent)}
.bl-fish-icon{display:inline-flex;width:.62em;height:.62em;flex:none}
.bl-fish-icon svg{width:100%;height:100%;fill:var(--bl-highlight);filter:drop-shadow(0 0 .18em color-mix(in srgb,var(--bl-highlight) 60%,transparent))}

/* Garden */
.bl-garden{position:absolute;inset:0;overflow:hidden}
.bl-garden-line{position:absolute;inset:0;display:grid;place-items:center;animation:bl-garden-in .45s cubic-bezier(.16,1,.3,1) both;transition:opacity .38s ease,transform .42s cubic-bezier(.4,0,1,1)}
.bl-garden-out{opacity:0;transform:translateY(-7%) scale(.96)}
@keyframes bl-garden-in{from{opacity:0;transform:translateY(4%)}}
.bl-garden-text{max-width:88cqw;text-align:center;text-wrap:wrap;font-family:var(--bl-garden-font,"BL Serif",Georgia,serif);font-weight:420;color:#fff;line-height:1.6;letter-spacing:-.01em;font-size:min(calc(var(--bl-size)*1.05),calc(215cqw/var(--bl-chars,10)))}
.bl-garden-word{position:relative;display:inline-block;white-space:nowrap}
.bl-garden-word[hidden],.bl-garden-letter[hidden]{display:none}
.bl-garden-word+.bl-garden-word{margin-left:.55em}
.bl-garden-letter{animation:bl-type .18s ease-out}
@keyframes bl-type{from{opacity:0}}
.bl-garden-caret{display:inline-block;width:.05em;height:.92em;margin-left:.04em;vertical-align:-.1em;background:currentColor;animation:bl-blink 1s steps(1) infinite}
.bl-garden-canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.bl-garden-fly{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.bl-butterfly path{fill:#fff}
.bl-butterfly-l,.bl-butterfly-r{animation:bl-flap .18s ease-in-out infinite alternate}
@keyframes bl-flap{from{transform:scaleX(1)}to{transform:scaleX(.2)}}

/* Edge glow */
.bl-glow{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.bl-glow[hidden]{display:none}
.bl-glow-layer{position:absolute;inset:0;will-change:opacity}
.bl-glow-ring,.bl-glow-bloom::before,.bl-glow-haze::before{position:absolute;inset:0;box-sizing:border-box;border:var(--bl-glow-w) solid transparent;background:conic-gradient(from 135deg,var(--bl-g1),var(--bl-g2),var(--bl-g1),var(--bl-g2),var(--bl-g1)) border-box;-webkit-mask:linear-gradient(#000 0 0) padding-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.bl-glow-ring{filter:brightness(1.35) saturate(1.1)}
.bl-glow-bloom,.bl-glow-haze{position:absolute;inset:0}
.bl-glow-bloom{filter:blur(calc(var(--bl-glow-blur)*.35))}
.bl-glow-bloom::before{content:"";border-width:calc(var(--bl-glow-w)*2.5 + 4px)}
.bl-glow-haze{filter:blur(var(--bl-glow-blur));opacity:.75}
.bl-glow-haze::before{content:"";border-width:calc(var(--bl-glow-w) + 30px)}
/* Music Sync: a dim frame with light that walks the edges on the beat. */
.bl-edge{position:absolute;overflow:visible;pointer-events:none;display:none}
.bl-glow[data-mode="music"] .bl-edge{display:block}
.bl-glow[data-mode="music"] .bl-glow-layer{opacity:.28}
.bl-glow[data-mode="music"] .bl-glow-spot{display:none}
.bl-edge-top,.bl-edge-bottom{left:0;right:0;height:var(--bl-glow-w)}
.bl-edge-left,.bl-edge-right{top:0;bottom:0;width:var(--bl-glow-w)}
.bl-edge-top{top:0}.bl-edge-bottom{bottom:0}.bl-edge-left{left:0}.bl-edge-right{right:0}
.bl-edge-line,.bl-edge-comet{position:absolute;inset:0;opacity:.22;will-change:opacity,transform}
.bl-edge-top .bl-edge-line,.bl-edge-bottom .bl-edge-line{background:linear-gradient(90deg,var(--bl-glow-a),var(--bl-glow-b) 50%,var(--bl-glow-a));box-shadow:0 0 calc(var(--bl-glow-blur)*.4) calc(var(--bl-glow-w)*.6) var(--bl-glow-a),0 0 calc(var(--bl-glow-blur)*1.3) calc(var(--bl-glow-w)*2) color-mix(in srgb,var(--bl-glow-b) 60%,transparent)}
.bl-edge-left .bl-edge-line,.bl-edge-right .bl-edge-line{background:linear-gradient(180deg,var(--bl-glow-b),var(--bl-glow-a) 50%,var(--bl-glow-b));box-shadow:0 0 calc(var(--bl-glow-blur)*.4) calc(var(--bl-glow-w)*.6) var(--bl-glow-a),0 0 calc(var(--bl-glow-blur)*1.3) calc(var(--bl-glow-w)*2) color-mix(in srgb,var(--bl-glow-b) 60%,transparent)}
.bl-edge-comet{opacity:0;background:var(--bl-glow-light,#fff);border-radius:99px;box-shadow:0 0 calc(var(--bl-glow-blur)*.35) calc(var(--bl-glow-w)*1.2) var(--bl-glow-a),0 0 calc(var(--bl-glow-blur)*1.4) calc(var(--bl-glow-w)*4) color-mix(in srgb,var(--bl-glow-a) 70%,transparent)}
.bl-edge-top .bl-edge-comet,.bl-edge-bottom .bl-edge-comet{right:auto;width:45%}
.bl-edge-left .bl-edge-comet,.bl-edge-right .bl-edge-comet{bottom:auto;height:45%}
/* Orbit: a lit arc drifting around the frame, surging on the beat, with a counter-turning echo,
   a soft spill of light inward and a lantern at its head. Rotation and levels are set per frame. */
.bl-orbit{position:absolute;inset:0;display:none;overflow:hidden;box-sizing:border-box;border:calc(var(--bl-glow-w)*1.6 + 1px) solid transparent;-webkit-mask:linear-gradient(#000 0 0) padding-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:.85}
/* Bloom: a softer falloff instead of a hard band, so no inner edge shows. */
.bl-orbit-bloom{border:0;-webkit-mask:linear-gradient(90deg,#000 calc(var(--bl-glow-w)*1.5),rgba(0,0,0,.3) calc(var(--bl-glow-w)*3 + 8px),transparent calc(var(--bl-glow-w)*6 + 26px),transparent calc(100% - var(--bl-glow-w)*6 - 26px),rgba(0,0,0,.3) calc(100% - var(--bl-glow-w)*3 - 8px),#000 calc(100% - var(--bl-glow-w)*1.5)),linear-gradient(180deg,#000 calc(var(--bl-glow-w)*1.5),rgba(0,0,0,.3) calc(var(--bl-glow-w)*3 + 8px),transparent calc(var(--bl-glow-w)*6 + 26px),transparent calc(100% - var(--bl-glow-w)*6 - 26px),rgba(0,0,0,.3) calc(100% - var(--bl-glow-w)*3 - 8px),#000 calc(100% - var(--bl-glow-w)*1.5));-webkit-mask-composite:source-over;mask:linear-gradient(90deg,#000 calc(var(--bl-glow-w)*1.5),rgba(0,0,0,.3) calc(var(--bl-glow-w)*3 + 8px),transparent calc(var(--bl-glow-w)*6 + 26px),transparent calc(100% - var(--bl-glow-w)*6 - 26px),rgba(0,0,0,.3) calc(100% - var(--bl-glow-w)*3 - 8px),#000 calc(100% - var(--bl-glow-w)*1.5)),linear-gradient(180deg,#000 calc(var(--bl-glow-w)*1.5),rgba(0,0,0,.3) calc(var(--bl-glow-w)*3 + 8px),transparent calc(var(--bl-glow-w)*6 + 26px),transparent calc(100% - var(--bl-glow-w)*6 - 26px),rgba(0,0,0,.3) calc(100% - var(--bl-glow-w)*3 - 8px),#000 calc(100% - var(--bl-glow-w)*1.5));mask-composite:add}
/* The haze needs no blur: a soft inward falloff mask turns the arc into light washing off the edge. */
.bl-orbit-haze{border:0;-webkit-mask:linear-gradient(90deg,#000,rgba(0,0,0,.35) 6cqmin,transparent 24cqmin,transparent calc(100% - 24cqmin),rgba(0,0,0,.35) calc(100% - 6cqmin),#000),linear-gradient(180deg,#000,rgba(0,0,0,.35) 6cqmin,transparent 24cqmin,transparent calc(100% - 24cqmin),rgba(0,0,0,.35) calc(100% - 6cqmin),#000);-webkit-mask-composite:source-over;mask:linear-gradient(90deg,#000,rgba(0,0,0,.35) 6cqmin,transparent 24cqmin,transparent calc(100% - 24cqmin),rgba(0,0,0,.35) calc(100% - 6cqmin),#000),linear-gradient(180deg,#000,rgba(0,0,0,.35) 6cqmin,transparent 24cqmin,transparent calc(100% - 24cqmin),rgba(0,0,0,.35) calc(100% - 6cqmin),#000);mask-composite:add;mix-blend-mode:screen;opacity:.4}
.bl-glow[data-mode="orbit"] .bl-orbit,.bl-glow[data-mode="orbit"] .bl-orbit-head,.bl-glow[data-mode="orbit"] .bl-orbit-spill{display:block}
.bl-glow[data-mode="orbit"] .bl-glow-spot{display:none}
.bl-orbit-rot{position:absolute;left:50%;top:50%;width:0;height:0;will-change:transform}
.bl-orbit-spin{position:absolute;left:0;top:0;width:150cqmax;height:150cqmax;margin:-75cqmax 0 0 -75cqmax;background:conic-gradient(from 0deg,transparent 0deg,color-mix(in srgb,var(--bl-glow-b) 70%,transparent) 30deg,var(--bl-glow-a) 95deg,color-mix(in srgb,var(--bl-glow-a) 55%,var(--bl-glow-light,#fff)) 140deg,var(--bl-glow-light,#fff) 168deg,var(--bl-glow-light,#fff) 172deg,transparent 184deg,transparent 360deg)}
/* The echo turns the other way, so its bright edge leads at the start of its gradient. */
.bl-orbit-echo{opacity:.55;background:conic-gradient(from 0deg,transparent 0deg,color-mix(in srgb,var(--bl-glow-light,#fff) 70%,var(--bl-glow-b)) 6deg,var(--bl-glow-b) 34deg,color-mix(in srgb,var(--bl-glow-a) 40%,transparent) 80deg,transparent 120deg,transparent 360deg)}
.bl-orbit-wide{opacity:0;background:conic-gradient(from -40deg,transparent 0deg,color-mix(in srgb,var(--bl-glow-b) 60%,transparent) 50deg,var(--bl-glow-a) 140deg,var(--bl-glow-light,#fff) 205deg,var(--bl-glow-light,#fff) 214deg,transparent 224deg,transparent 360deg)}
.bl-orbit-head,.bl-orbit-spill{position:absolute;left:0;top:0;display:none;border-radius:50%;pointer-events:none;mix-blend-mode:screen;will-change:transform,opacity}
.bl-orbit-head{background:radial-gradient(circle,color-mix(in srgb,var(--bl-glow-light,#fff) 75%,var(--bl-glow-a)) 0,color-mix(in srgb,var(--bl-glow-a) 70%,transparent) 9%,color-mix(in srgb,var(--bl-glow-a) 22%,transparent) 30%,transparent 62%)}
.bl-orbit-spill{background:radial-gradient(circle,color-mix(in srgb,var(--bl-glow-a) 45%,transparent) 0,color-mix(in srgb,var(--bl-glow-b) 18%,transparent) 35%,transparent 65%)}
.bl-glow-spot{position:absolute;left:0;top:0;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--bl-glow-a) 80%,#fff) 0,var(--bl-glow-a) 12%,color-mix(in srgb,var(--bl-glow-a) 25%,transparent) 34%,transparent 62%);opacity:.26;mix-blend-mode:screen;will-change:transform}
.bl-glow-spot-b{background:radial-gradient(circle,color-mix(in srgb,var(--bl-glow-b) 80%,#fff) 0,var(--bl-glow-b) 12%,color-mix(in srgb,var(--bl-glow-b) 25%,transparent) 34%,transparent 62%)}
/* Typewriter: lines typed key by key onto a sheet; the carriage drifts and returns, the paper feeds up. */
.bl-tw{position:absolute;inset:0;overflow:hidden;background:radial-gradient(130% 100% at 50% 35%,#3b2f27,#140f0c 72%);--tw-paper:#f3ebd9;--tw-ink:#1e1b18;--tw-red:#b8261f;font-size:calc(var(--bl-size)*.34)}
.bl-tw-carriage{position:absolute;inset:0;transition:transform .18s cubic-bezier(.3,.7,.4,1);-webkit-mask-image:linear-gradient(to bottom,transparent 2%,#000 40%);mask-image:linear-gradient(to bottom,transparent 2%,#000 40%)}
.bl-tw-carriage.bl-tw-return{transition:transform .6s cubic-bezier(.55,0,.2,1)}
.bl-tw-paper{position:absolute;top:0;left:50%;width:min(84%,30em);margin-left:calc(min(84%,30em)/-2);box-sizing:border-box;padding:1.6em 2.2em 100cqh;background:radial-gradient(140% 60% at 50% 0,transparent 60%,rgba(120,90,40,.12)),var(--tw-paper);box-shadow:0 1.2em 3em rgba(0,0,0,.55),0 0 0 1px rgba(0,0,0,.08);transition:transform .6s cubic-bezier(.45,0,.2,1)}
.bl-tw-paper::before{content:"";position:absolute;inset:0;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .2 0 0 0 0 .15 0 0 0 0 .1 9 0 0 0 -6.2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)'/%3E%3C/svg%3E") 0 0/220px 220px;opacity:.32;mix-blend-mode:multiply;pointer-events:none}
.bl-tw-paper.bl-tw-still,.bl-tw-carriage.bl-tw-still{transition:none}
.bl-tw-sheet{position:relative;font-family:var(--bl-tw-font,"BL Special Elite"),"Courier New","Raavi","Nirmala UI",monospace;color:var(--tw-ink);line-height:1.5;overflow-wrap:break-word}
.bl-tw-line{min-height:1.5em}
.bl-tw-word{display:inline-block;white-space:nowrap}
.bl-tw-key{display:inline-block;opacity:0;white-space:pre}
.bl-tw-space{display:inline}
.bl-tw-key.bl-tw-on{opacity:var(--ink,1);transform:translateY(var(--dy,0)) rotate(var(--rot,0deg));text-shadow:0 0 .03em currentColor;animation:bl-tw-strike .14s ease-out}
@keyframes bl-tw-strike{0%{opacity:1;transform:translateY(calc(var(--dy,0em) - .08em)) scale(1.14);filter:blur(.5px)}}
.bl-tw-red{color:var(--tw-red)}
.bl-tw-loud{letter-spacing:.03em}
.bl-tw-caret{display:inline-block;width:.6em;height:.09em;margin-left:.03em;vertical-align:-.14em;background:var(--tw-ink);opacity:.75;animation:bl-tw-blink 1.05s steps(1) infinite}
@keyframes bl-tw-blink{50%{opacity:0}}
/* Below the typing line the sheet goes into the machine's shadow. */
.bl-tw-platen{position:absolute;left:0;right:0;top:calc(56% + .45em);bottom:0;background:linear-gradient(to bottom,rgba(10,7,5,.35),rgba(10,7,5,.7) 1.2em,rgba(10,7,5,.88));pointer-events:none}
.bl-tw-grain{position:absolute;inset:0;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .2 0 0 0 0 .15 0 0 0 0 .1 9 0 0 0 -6.2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)'/%3E%3C/svg%3E") 0 0/220px 220px;opacity:.18;mix-blend-mode:overlay;pointer-events:none}
.bl-tw .bl-tw-still{animation:none}
@media (prefers-reduced-motion:reduce){.bl-tw *{animation:none!important;transition:none!important}}
/* Karaoke: two lines in two slots; the colour wipes across each word as it is sung. */
.bl-kara{position:absolute;inset:0;overflow:hidden;font-family:var(--bl-kara-font,"BL Fredoka"),"Raavi","Nirmala UI",sans-serif;font-weight:700;font-size:calc(var(--bl-size)*.46);--k-fill:color-mix(in oklab,var(--bl-highlight,#3fb8ff) 72%,#fff);--k-base:#fff;--k-edge:#0b0b16}
.bl-kara-shade{position:absolute;left:0;right:0;bottom:0;height:62%;background:linear-gradient(to top,rgba(0,0,0,.72),rgba(0,0,0,.3) 55%,transparent);pointer-events:none}
.bl-kara-stack{position:absolute;left:6%;right:6%;bottom:11%;display:flex;flex-direction:column;gap:.45em}
.bl-kara-slot{position:relative;display:flex;min-height:1.3em}
.bl-kara-top{justify-content:flex-start}
.bl-kara-bottom{justify-content:flex-end;text-align:right}
.bl-kara-line{display:flex;align-items:center;gap:.35em;max-width:100%;opacity:.88;transition:opacity .3s ease;animation:bl-kara-in .45s cubic-bezier(.2,.8,.2,1) both}
.bl-kara-line.bl-kara-now{opacity:1}
.bl-kara-a{--k-fill:#3fb8ff}
.bl-kara-b{--k-fill:#ff5fae}
.bl-kara-loud{font-size:1.2em}
@keyframes bl-kara-in{from{opacity:0;transform:translateY(.3em)}}
.bl-kara-line.bl-kara-out{position:absolute;top:0;animation:bl-kara-out .4s ease both}
.bl-kara-top .bl-kara-out{left:0}
.bl-kara-bottom .bl-kara-out{right:0}
@keyframes bl-kara-out{from{opacity:1}to{opacity:0;transform:translateY(-.25em)}}
.bl-kara-text{line-height:1.3;text-wrap:balance}
.bl-kara-w{position:relative;display:inline-block;color:var(--k-base);text-shadow:0.06em 0 0 var(--k-edge),-0.06em 0 0 var(--k-edge),0 0.06em 0 var(--k-edge),0 -0.06em 0 var(--k-edge),0.042em 0.042em 0 var(--k-edge),-0.042em 0.042em 0 var(--k-edge),0.042em -0.042em 0 var(--k-edge),-0.042em -0.042em 0 var(--k-edge),0 .09em .14em rgba(0,0,0,.55)}
.bl-kara-w::after{content:attr(data-t);position:absolute;left:0;top:0;color:var(--k-fill);text-shadow:0.06em 0 0 #fff,-0.06em 0 0 #fff,0 0.06em 0 #fff,0 -0.06em 0 #fff,0.042em 0.042em 0 #fff,-0.042em 0.042em 0 #fff,0.042em -0.042em 0 #fff,-0.042em -0.042em 0 #fff,0 0 .3em color-mix(in srgb,var(--k-fill) 55%,transparent);clip-path:inset(-30% calc(100% - var(--p,0%)) -30% -10%);pointer-events:none}
.bl-kara-dots{display:inline-flex;gap:.2em;flex:none}
.bl-kara-dots i{width:.3em;height:.3em;border-radius:50%;background:var(--k-fill);box-shadow:0 0 0 .07em var(--k-edge);opacity:0;transform:scale(.3);transition:opacity .25s ease,transform .25s ease}
.bl-kara-dots[data-n="4"] i,.bl-kara-dots[data-n="3"] i:nth-child(-n+3),.bl-kara-dots[data-n="2"] i:nth-child(-n+2),.bl-kara-dots[data-n="1"] i:nth-child(1){opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.bl-kara *{animation:none!important;transition:none!important}}
/* Brat: flat colour, lowercase squeezed Arial in a justified block, a little lo-fi blur. */
.bl-brat{position:absolute;inset:0;overflow:hidden;--bg:#8ace00;--ink:#000;--sx:.82}
.bl-stage[data-brat-theme="white"] .bl-brat{--bg:#fff}
.bl-stage[data-brat-theme="sweat"] .bl-brat{--bg:#0a00a8;--ink:#e00000}
.bl-brat.bl-brat-alt{--bg:#fff;--ink:#000}
.bl-stage[data-brat-theme="white"] .bl-brat.bl-brat-alt{--bg:#8ace00}
.bl-brat.bl-brat-loud{--bg:#0a00a8;--ink:#e00000}
.bl-stage[data-brat-theme="sweat"] .bl-brat.bl-brat-loud{--bg:#e00000;--ink:#0a00a8}
.bl-stage[data-brat-mirror="1"] .bl-brat{--sx:-.82}
.bl-brat.bl-brat-loud{--sx:1}
.bl-stage[data-brat-mirror="1"] .bl-brat.bl-brat-loud{--sx:-1}
/* Brat paints its own flat card: no edge glow. */
.bl-stage[data-style="brat"] .bl-glow{display:none}
.bl-brat-bg{position:absolute;inset:0;display:none;background:var(--bg);transition:background-color .45s ease}
.bl-stage[data-bg="black"] .bl-brat-bg{display:block}
.bl-brat-host{position:absolute;inset:0;pointer-events:none}
.bl-brat-block{position:absolute;left:50%;top:50%;box-sizing:border-box;font-family:Arial,Arimo,"Liberation Sans",Helvetica,sans-serif;font-weight:400;line-height:1.02;letter-spacing:-.012em;word-spacing:.02em;text-transform:lowercase;text-align:left;color:var(--ink);overflow-wrap:normal;hyphens:none;transform:translate(-50%,-50%) scaleX(var(--sx));filter:blur(calc(var(--bl-brat-fuzz,.5)*.03em));transition:color .45s ease,opacity .32s ease,filter .32s ease}
.bl-brat-block.bl-brat-justify{text-align:justify;text-align-last:justify}
.bl-brat-loud .bl-brat-block{font-family:"Arial Black","Arial Bold",Arial,sans-serif;font-weight:900;text-transform:uppercase;letter-spacing:-.02em;filter:none}
.bl-brat-w{opacity:0;filter:blur(.12em);transition:opacity .28s ease-out,filter .34s ease-out}
.bl-brat-w.bl-brat-on{opacity:1;filter:none}
.bl-brat-block.bl-brat-out{opacity:0;filter:blur(.12em)}
@media (prefers-reduced-motion:reduce){.bl-brat *{transition:none!important}}
/* Zine: a photocopied lyric wall on cream paper, the sung line stamped over it in red. */
.bl-zine{position:absolute;inset:0;overflow:hidden;--z-paper:#ece3cb;--z-ink:#2b2621;--z-red:#e3202c;--z-pop:#f3c9bd;--z-alt:#2340d6;color:var(--z-ink)}
.bl-zine-paper{position:absolute;inset:0;background:radial-gradient(130% 100% at 50% 45%,transparent 55%,rgba(110,80,30,.2)),var(--z-paper)}
.bl-zine-print{position:absolute;inset:0;display:none;overflow:hidden;background:var(--z-pop);opacity:.55;mix-blend-mode:multiply;-webkit-mask:radial-gradient(circle,#000 0 46%,transparent 58%) 0 0/5px 5px;mask:radial-gradient(circle,#000 0 46%,transparent 58%) 0 0/5px 5px}
.bl-zine-art{position:absolute;inset:-5%;background:var(--z-art,none) center/cover no-repeat;filter:grayscale(1) contrast(1.3) brightness(1.05);mix-blend-mode:screen;transform:rotate(-1.2deg) scale(1.04)}
.bl-zine[data-dark="1"] .bl-zine-print{mix-blend-mode:screen;opacity:.5}
.bl-zine[data-dark="1"] .bl-zine-art{mix-blend-mode:multiply}
.bl-zine[data-dark="1"] .bl-zine-paper{background:radial-gradient(130% 100% at 50% 45%,transparent 50%,rgba(0,0,0,.45)),var(--z-paper)}
.bl-stage:not([data-bg="black"]) .bl-zine[data-art="1"] .bl-zine-print{display:block}


.bl-stage[data-style="zine"] .bl-glow{display:none}
.bl-zine-defs{position:absolute;width:0;height:0;overflow:hidden}
.bl-zine-view{position:absolute;inset:0;overflow:hidden}
.bl-zine-wall{position:absolute;left:50%;top:0;color:color-mix(in srgb,var(--z-ink) 58%,var(--z-paper));font-family:var(--bl-zine-wall,"BL Jost"),"BL Jakarta","Raavi","Nirmala UI",sans-serif;text-align:justify;font-weight:600;line-height:1.12;letter-spacing:-.005em;transform:translate(-50%,0);transition:transform .9s cubic-bezier(.22,1,.36,1);will-change:transform}
.bl-zine-wall.bl-zine-still{transition:none}
.bl-zine-row{transition:opacity .6s ease,color .6s ease}
.bl-zine-row:not(.bl-zine-gap)::after{content:" /";opacity:.32}
.bl-zine-row.bl-zine-gap::before{content:"¶";opacity:.3}

.bl-zine-row.bl-zine-now{color:var(--z-ink)}

.bl-zine-ahead{opacity:.45}
/* A sung word gets inked over, the toner spreading left to right. */
.bl-zine-blots{position:absolute;left:0;top:0;fill:var(--z-ink);opacity:.13;pointer-events:none;overflow:visible}
.bl-zine-ink{position:absolute;background:var(--z-ink);opacity:.82;border-radius:.25em;animation:bl-zine-ink .55s .2s cubic-bezier(.22,1,.36,1) both}
@keyframes bl-zine-ink{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
.bl-zine-stamps{position:absolute;inset:0;pointer-events:none}
.bl-zine-stamp{position:absolute;left:50%;top:50%;display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%) rotate(var(--tilt,0deg));color:var(--z-red);-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='170' height='170'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -5.5 0 0 0 4.3'/%3E%3C/filter%3E%3Crect width='170' height='170' filter='url(%23n)'/%3E%3C/svg%3E") 0 0/170px 170px;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='170' height='170'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -5 0 0 0 4.15'/%3E%3C/filter%3E%3Crect width='170' height='170' filter='url(%23n)'/%3E%3C/svg%3E") 0 0/170px 170px;transition:opacity .7s ease,filter .7s ease}
.bl-zine-stamp.bl-zine-alt{--z-red:var(--z-alt)}
.bl-zine-stamp{filter:var(--z-edge,none)}
.bl-zine-stamp.bl-zine-out{opacity:0;filter:var(--z-edge,) blur(2px)}
.bl-zine-srow{position:relative;flex:none}
.bl-zine-srow+.bl-zine-srow{margin-top:.7cqmin}
.bl-zine-stxt{position:absolute;left:50%;top:50%;font-size:100px;line-height:1;font-weight:400;font-family:var(--bl-zine-stamp,"BL Anton"),Impact,"Raavi","Nirmala UI",sans-serif;white-space:nowrap;--rim:var(--z-paper);text-shadow:.05em .01em var(--rim),-.04em -.01em var(--rim),.01em .055em var(--rim),-.01em -.038em var(--rim),.036em .03em var(--rim),-.03em .036em var(--rim),.026em -.034em var(--rim),-.038em -.028em var(--rim),0 0 .09em color-mix(in srgb,var(--rim) 85%,transparent),0 0 .16em color-mix(in srgb,var(--rim) 45%,transparent);transform-origin:50% 50%}
.bl-zine-loud .bl-zine-stxt{text-shadow:.035em .025em 0 color-mix(in srgb,var(--z-red) 40%,transparent),.05em .01em var(--rim),-.04em -.01em var(--rim),.01em .055em var(--rim),-.01em -.038em var(--rim),.036em .03em var(--rim),-.03em .036em var(--rim),.026em -.034em var(--rim),-.038em -.028em var(--rim),0 0 .09em color-mix(in srgb,var(--rim) 85%,transparent),0 0 .16em color-mix(in srgb,var(--rim) 45%,transparent)}
[data-zine-rim="0"] .bl-zine-stxt{text-shadow:none}
[data-zine-rim="0"] .bl-zine-loud .bl-zine-stxt{text-shadow:.035em .025em 0 color-mix(in srgb,var(--z-red) 40%,transparent)}
.bl-zine-sw{display:inline-block;opacity:0}
.bl-zine-gap-star{display:inline-block;width:.95em}
/* Each word is stamped: it lands slightly big and soft, then bites into the paper. */
.bl-zine-sw.bl-zine-on{animation:bl-zine-thunk .3s cubic-bezier(.2,.8,.3,1) both}
@keyframes bl-zine-thunk{0%{opacity:0;transform:scale(1.32);filter:blur(3px)}55%{opacity:1;filter:blur(0)}100%{opacity:1;transform:none}}
.bl-zine-loud .bl-zine-sw.bl-zine-on{animation-duration:.2s}
.bl-zine-star{position:absolute;overflow:visible;opacity:0}
.bl-zine-star.bl-zine-on{animation:bl-zine-star .55s cubic-bezier(.2,.8,.3,1) both}
@keyframes bl-zine-star{0%{opacity:0;transform:rotate(var(--spin,-38deg)) scale(1.45)}100%{opacity:1;transform:none}}
.bl-zine-star .i,.bl-zine-star .p{stroke:var(--z-red);stroke-width:2.6;stroke-linejoin:round}
.bl-zine-star .i{fill:var(--z-red)}
.bl-zine-star .p{fill:var(--z-pop)}
.bl-zine-star .s{fill:none;stroke:var(--z-red);stroke-width:7;stroke-linecap:round;stroke-linejoin:round}
.bl-zine-star .s2{stroke:var(--z-pop,var(--z-paper));stroke-width:3.5}
.bl-zine-grain{position:absolute;inset:0;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .22 0 0 0 0 .17 0 0 0 0 .1 11 0 0 0 -7.4'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E");background-size:200px 200px;opacity:.75}
.bl-zine[data-dark="1"] .bl-zine-grain{filter:invert(1);opacity:.36}
.bl-zine .bl-zine-on.bl-zine-still,.bl-zine .bl-zine-ink.bl-zine-still{animation:none;opacity:1}
@media (prefers-reduced-motion:reduce){.bl-zine *{animation:none!important;transition:none!important}.bl-zine-sw.bl-zine-on,.bl-zine-star.bl-zine-on{opacity:1}}
.bl-riso{position:absolute;inset:0;overflow:hidden;--r-paper:#2b1734;--r-ink:#ff4a33;--r-pop:#ff5fae;color:var(--r-ink)}
.bl-riso-paper{position:absolute;inset:0;background:radial-gradient(55% 45% at 18% 28%,color-mix(in srgb,var(--r-paper),#3a4cff 22%),transparent 70%),radial-gradient(45% 55% at 84% 74%,color-mix(in srgb,var(--r-paper),#2030a0 20%),transparent 70%),radial-gradient(40% 30% at 70% 12%,color-mix(in srgb,var(--r-paper),#ff3080 14%),transparent 70%),radial-gradient(130% 100% at 50% 50%,color-mix(in srgb,var(--r-paper),#fff 6%),color-mix(in srgb,var(--r-paper),#000 42%))}
.bl-riso[data-light="1"] .bl-riso-paper{background:radial-gradient(130% 100% at 50% 45%,var(--r-paper) 55%,color-mix(in srgb,var(--r-paper),#6b4a20 24%))}
.bl-riso-print{position:absolute;inset:0;display:none;overflow:hidden;background:var(--r-ink);opacity:.28;-webkit-mask:radial-gradient(circle,#000 0 46%,transparent 58%) 0 0/5px 5px;mask:radial-gradient(circle,#000 0 46%,transparent 58%) 0 0/5px 5px}
.bl-stage:not([data-bg="black"]) .bl-riso[data-art="1"] .bl-riso-print{display:block}
.bl-riso-print .bl-riso-img{background-size:cover;background-position:center;transform:scale(1.08) rotate(-2deg)}
.bl-riso[data-light="1"] .bl-riso-print{mix-blend-mode:multiply;opacity:.34}
.bl-riso-page{position:absolute;inset:0}
.bl-riso-sheet{position:absolute;inset:0;transition:opacity .6s ease,filter .6s ease;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -6 0 0 0 4.4'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E") 0 0/160px 160px;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -6 0 0 0 4.4'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E") 0 0/160px 160px}
.bl-riso-sheet.bl-riso-out{opacity:0;filter:blur(3px)}
.bl-riso-sheet.bl-riso-out-lift{opacity:0;filter:blur(3px);translate:0 -7%;transition:opacity .65s ease,filter .65s ease,translate .65s cubic-bezier(.5,0,.75,0)}
.bl-riso-sheet.bl-riso-out-sink{opacity:0;filter:blur(3px);translate:0 6%;transition:opacity .65s ease,filter .65s ease,translate .65s cubic-bezier(.5,0,.75,0)}
.bl-riso-sheet.bl-riso-out-scatter>*{opacity:0;translate:var(--sx,0) var(--sy,0);rotate:var(--sr,0deg);transition:opacity .6s ease,translate .7s cubic-bezier(.5,0,.75,0),rotate .7s cubic-bezier(.5,0,.75,0)}
.bl-riso-sheet.bl-riso-ghost{opacity:.07;filter:blur(1.2px);transform:translate(1.3%,-.9%) rotate(.5deg);transition:opacity .9s ease,transform .9s ease,filter .9s ease}
.bl-riso-alt{--r-ink:var(--r-pop)}
.bl-riso-row{position:absolute;white-space:nowrap;font-family:var(--bl-font,"BL Jakarta"),"Raavi","Nirmala UI","Noto Sans Gurmukhi",sans-serif;font-weight:750;letter-spacing:-.035em}
.bl-riso-w{display:inline-block;opacity:0}
.bl-riso-w.bl-riso-on{animation:bl-riso-press .5s cubic-bezier(.2,.8,.3,1) both}
@keyframes bl-riso-press{0%{opacity:0;transform:translateY(.22em);filter:blur(5px)}100%{opacity:1;transform:none;filter:none}}
.bl-riso-hero{position:absolute;transform:translateY(-50%) rotate(var(--tilt,-6deg));transform-origin:0 50%;opacity:0}
.bl-riso-script{display:block;font-family:var(--bl-riso-script,"BL Yellowtail"),"Raavi","Nirmala UI","Noto Sans Gurmukhi",cursive;line-height:1;white-space:nowrap;padding:0 .12em;-webkit-text-stroke:.03em var(--r-ink)}
.bl-riso-hero.bl-riso-on{opacity:1}
.bl-riso-hero.bl-riso-on .bl-riso-script{animation:bl-riso-press-big .6s cubic-bezier(.2,.8,.3,1) both}
@keyframes bl-riso-press-big{0%{opacity:0;transform:translateY(.12em) scale(1.06);filter:blur(7px)}100%{opacity:1;transform:none;filter:none}}
.bl-riso-hero.bl-riso-still .bl-riso-script{animation:none}
.bl-riso-script{text-shadow:.03em .022em 0 color-mix(in srgb,var(--r-pop) 50%,transparent)}
.bl-riso-loud .bl-riso-row,.bl-riso-loud .bl-riso-script{text-shadow:.06em .04em 0 color-mix(in srgb,var(--r-pop) 75%,transparent)}
.bl-riso-crop{position:absolute;overflow:hidden;background:var(--r-ink);opacity:0}
.bl-riso-crop.bl-riso-on{animation:bl-riso-crop .55s cubic-bezier(.2,.8,.3,1) both}
@keyframes bl-riso-crop{from{opacity:0;clip-path:inset(0 0 100% 0)}to{opacity:1;clip-path:inset(0)}}
.bl-riso-img{position:absolute;inset:0;background:var(--riso-art,none) no-repeat;filter:grayscale(1) brightness(1.5) contrast(2.2);mix-blend-mode:multiply}
.bl-riso[data-art="0"] .bl-riso-img,.bl-riso:not([data-art]) .bl-riso-img{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.012' numOctaves='4'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3CfeComponentTransfer%3E%3CfeFuncR type='linear' slope='3' intercept='-1'/%3E%3CfeFuncG type='linear' slope='3' intercept='-1'/%3E%3CfeFuncB type='linear' slope='3' intercept='-1'/%3E%3C/feComponentTransfer%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E") center/cover;filter:none}
.bl-riso-dots{position:absolute;inset:0;z-index:1;background:radial-gradient(circle,var(--r-ink) 0 30%,transparent 40%) 0 0/5px 5px}
.bl-riso[data-light="1"] .bl-riso-img{mix-blend-mode:screen}
.bl-riso[data-light="1"] .bl-riso-crop::after{mix-blend-mode:multiply}
.bl-riso[data-light="1"] .bl-riso-dots{opacity:.7}
.bl-riso-crop::after{content:"";position:absolute;inset:0;z-index:0;background:var(--r-paper);mix-blend-mode:lighten}
.bl-riso-comet{position:absolute;left:0;top:0;overflow:visible;pointer-events:none}
.bl-riso-comet path{fill:none;stroke:var(--r-ink);stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1}
.bl-riso-comet.bl-riso-on path{animation:bl-riso-fall .9s cubic-bezier(.55,0,.3,1) forwards}
@keyframes bl-riso-fall{to{stroke-dashoffset:0}}
.bl-riso-burst{opacity:0}
.bl-riso-on .bl-riso-burst{animation:bl-riso-burst .45s .85s ease-out forwards}
.bl-riso-burst line{stroke:var(--r-ink);stroke-linecap:round}
.bl-riso-burst circle{fill:var(--r-ink)}
@keyframes bl-riso-burst{to{opacity:1}}
.bl-riso-sig{position:absolute;right:3.4%;bottom:3.6%;font:750 clamp(10px,1.7cqmin,17px)/1 "BL Jakarta",sans-serif;letter-spacing:-.01em;word-spacing:.12em;color:var(--r-ink)}
.bl-riso-grain{position:absolute;inset:-60px;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .75 0 0 0 0 .6 0 0 0 0 .85 9 0 0 0 -6.6'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E");background-size:200px 200px;opacity:.22;animation:bl-riso-jit .42s steps(1) infinite}
@keyframes bl-riso-jit{0%{transform:translate(0,0)}33%{transform:translate(-37px,23px)}66%{transform:translate(29px,-41px)}}
.bl-riso[data-light="1"] .bl-riso-grain{filter:invert(1);opacity:.16}
.bl-riso .bl-riso-on.bl-riso-still,.bl-riso-settled .bl-riso-crop.bl-riso-on,.bl-riso-still .bl-riso-burst{animation:none;opacity:1}
.bl-riso-comet.bl-riso-still path{animation:none;stroke-dashoffset:0}
@media (prefers-reduced-motion:reduce){.bl-riso *{animation:none!important;transition:none!important}.bl-riso-on,.bl-riso-crop,.bl-riso-burst{opacity:1}.bl-riso-comet path{stroke-dashoffset:0}}
.bl-riot{position:absolute;inset:0;overflow:hidden;background:radial-gradient(120% 100% at 50% 45%,#e3121e 45%,#a10912)}
.bl-stage[data-style="riot"] .bl-glow{display:none}
.bl-riot-svg{position:absolute;left:0;top:0;overflow:hidden}
.bl-riot-svg text{font-family:"BL Anton",Impact,sans-serif}
.bl-riot-walls{opacity:.9}
.bl-riot-wall{fill:#170a0b}
.bl-riot-wall-in{animation:bl-riot-fade .8s cubic-bezier(.4,0,.2,1) both}
.bl-riot-wall-out{animation:bl-riot-fade .8s cubic-bezier(.4,0,.2,1) reverse both}
@keyframes bl-riot-fade{from{opacity:0}to{opacity:1}}
.bl-riot-ink{fill:#f1ebde}
.bl-riot-ink text{stroke:#d9101b;stroke-width:var(--rim,4px);stroke-linejoin:round;paint-order:stroke}
.bl-riot-ink tspan{stroke-opacity:0}
.bl-riot-ink tspan.bl-riot-on{stroke-opacity:1}
.bl-riot-alt .bl-riot-ink{fill:#ffd21a}
.bl-riot-ink tspan{fill-opacity:0}
.bl-riot-ink tspan.bl-riot-on{fill-opacity:1;animation:bl-riot-hit .2s ease-out both}
@keyframes bl-riot-hit{0%{fill-opacity:0}40%{fill-opacity:1}100%{fill-opacity:1}}
.bl-riot-line{transform-box:fill-box;transform-origin:50% 50%;animation:bl-riot-slam .45s .14s cubic-bezier(.16,1,.3,1) both}
@keyframes bl-riot-slam{0%{opacity:0;scale:1.07}100%{opacity:1;scale:1}}
.bl-riot-loud{animation:bl-riot-slam .4s .14s cubic-bezier(.16,1,.3,1) both,bl-riot-shake .4s .3s ease-out}
@keyframes bl-riot-shake{0%,100%{translate:0 0}25%{translate:-6px 3px}50%{translate:5px -4px}75%{translate:-3px 2px}}
.bl-riot-line.bl-riot-out{animation:bl-riot-leave .3s cubic-bezier(.4,0,1,1) both}
@keyframes bl-riot-leave{from{opacity:1;scale:1}to{opacity:0;scale:.97}}
.bl-riot-sub{position:absolute;left:50%;translate:-50% 0;text-align:center;color:#f1ebde;background:#d9101b;padding:.25em .6em;width:auto!important;max-width:80%;font-family:"BL Jakarta",sans-serif;font-weight:800;letter-spacing:.07em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;opacity:0}
.bl-riot-sub{transition:opacity .25s ease}
.bl-riot-sub.bl-riot-on{opacity:.92;transition:opacity .4s .2s ease}
.bl-riot-grain{position:absolute;inset:0;pointer-events:none;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .07 0 0 0 0 .02 0 0 0 0 .02 -8 0 0 0 4.1'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)'/%3E%3C/svg%3E");background-size:240px 240px;opacity:.35;mix-blend-mode:multiply}
.bl-riot .bl-riot-still{animation:none}
@media (prefers-reduced-motion:reduce){.bl-riot *{animation:none!important;transition:none!important}.bl-riot-sub.bl-riot-on{opacity:.92}}
`;
