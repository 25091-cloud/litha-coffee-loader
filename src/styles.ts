// Shadow-root stylesheet. Theming goes through --lcl-* custom properties set on the host.
export const CSS = `
:host{all:initial;position:fixed;z-index:var(--lcl-z,2147483000)}
:host([hidden]){display:none}
.r{--a:var(--lcl-accent,#b87a2e);--bg:var(--lcl-bg,#fbf6ef);--tx:var(--lcl-text,#2a1b13);--mu:var(--lcl-muted,#6e5646);--bd:var(--lcl-backdrop,rgba(24,14,9,.46));--cr:var(--lcl-crema,#c58a4c);--tr:var(--lcl-track,rgba(80,50,30,.14));--st:var(--lcl-stage,radial-gradient(120% 90% at 50% 18%,#fff 0,#f1e7da 60%,#e6d7c4 100%));--sh:0 1px 2px rgba(40,20,10,.08),0 12px 28px -8px rgba(40,20,10,.28),0 40px 80px -24px rgba(40,20,10,.38);
font:15px/1.45 var(--lcl-font,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Noto Sans Arabic",Tahoma,sans-serif);color:var(--tx);-webkit-font-smoothing:antialiased}
.r.dk{--bg:var(--lcl-bg,#1b1411);--tx:var(--lcl-text,#f5ebe1);--mu:var(--lcl-muted,#c3ad9a);--a:var(--lcl-accent,#d9a35a);--tr:var(--lcl-track,rgba(255,235,210,.13));--st:var(--lcl-stage,radial-gradient(120% 90% at 50% 18%,#3a2c24 0,#231a15 62%,#191210 100%));--bd:var(--lcl-backdrop,rgba(6,3,2,.62));--sh:0 1px 2px rgba(0,0,0,.4),0 14px 30px -8px rgba(0,0,0,.6),0 40px 90px -20px rgba(0,0,0,.7)}
@media (prefers-color-scheme:dark){.r.au{--bg:var(--lcl-bg,#1b1411);--tx:var(--lcl-text,#f5ebe1);--mu:var(--lcl-muted,#c3ad9a);--a:var(--lcl-accent,#d9a35a);--tr:var(--lcl-track,rgba(255,235,210,.13));--st:var(--lcl-stage,radial-gradient(120% 90% at 50% 18%,#3a2c24 0,#231a15 62%,#191210 100%));--bd:var(--lcl-backdrop,rgba(6,3,2,.62));--sh:0 1px 2px rgba(0,0,0,.4),0 14px 30px -8px rgba(0,0,0,.6),0 40px 90px -20px rgba(0,0,0,.7)}}
.bk{position:fixed;inset:0;background:var(--bd);-webkit-backdrop-filter:blur(6px) saturate(1.15);backdrop-filter:blur(6px) saturate(1.15);opacity:0;transition:opacity .32s ease}
.w{position:fixed;inset:0;display:grid;place-items:center;padding:16px;overflow:auto;pointer-events:none}
.c{position:relative;box-sizing:border-box;width:min(100%,var(--lcl-width,340px));padding:14px 14px 18px;border-radius:var(--lcl-radius,26px);background:var(--bg);box-shadow:var(--sh),inset 0 1px 0 rgba(255,255,255,.12);text-align:center;pointer-events:auto;outline:none;opacity:0;transform:translateY(14px) scale(.94);transition:opacity .32s ease,transform .45s cubic-bezier(.2,1.15,.35,1)}
.sm .c{--lcl-width:290px;font-size:14px}.lg .c{--lcl-width:430px}
.in .bk{opacity:1}.in .c{opacity:1;transform:none}
.out .bk{opacity:0;transition-duration:.26s}.out .c{opacity:0;transform:translateY(8px) scale(.96);transition:opacity .24s ease,transform .26s ease-in}
.sg{border-radius:calc(var(--lcl-radius,26px) - 8px);background:var(--st);overflow:hidden;box-shadow:inset 0 0 0 1px rgba(127,90,60,.08)}
svg{display:block;width:100%;height:auto}
h2{margin:14px 8px 10px;font:600 1.12em/1.3 var(--lcl-title-font,ui-serif,Georgia,"Times New Roman",serif);letter-spacing:.01em}
.rd h2{animation:pop .6s cubic-bezier(.3,1.7,.5,1)}
.row{display:flex;align-items:center;gap:10px;margin:0 6px}
.bar{flex:1;height:8px;border-radius:99px;background:var(--tr);overflow:hidden}
.f{height:100%;border-radius:inherit;background:linear-gradient(90deg,var(--cr),var(--a) 70%,#e9c27a);transform-origin:0 50%;transform:scaleX(0)}
[dir=rtl] .f{transform-origin:100% 50%;background:linear-gradient(270deg,var(--cr),var(--a) 70%,#e9c27a)}
.rd .f{box-shadow:0 0 12px var(--a)}
.p{min-width:3.2em;font-variant-numeric:tabular-nums;font-weight:600;font-size:.9em;color:var(--mu);text-align:end}
.np .p,.ind .p{display:none}
.m{min-height:1.45em;margin:10px 8px 0;color:var(--mu);font-size:.9em;font-style:italic}
.m span{display:inline-block;transition:opacity .28s ease,transform .28s ease}
.m .o{opacity:0;transform:translateY(6px)}
.b{display:none;align-items:center;justify-content:center;margin-top:14px;padding:10px 26px;border:0;border-radius:99px;font:600 .95em/1.2 inherit;font-family:inherit;color:#fff;box-shadow:0 6px 16px -6px var(--a),inset 0 1px 0 rgba(255,255,255,.35);cursor:pointer;transition:transform .15s ease,box-shadow .15s ease}
.b{background:var(--a);background:linear-gradient(180deg,color-mix(in srgb,var(--a) 80%,#fff),var(--a))}
.b:hover{transform:translateY(-1px)}.b:active{transform:translateY(1px)}
.b:focus-visible,.x:focus-visible{outline:3px solid var(--a);outline-offset:3px}
.x{position:absolute;top:20px;inset-inline-end:20px;width:32px;height:32px;border:0;border-radius:50%;background:rgba(0,0,0,.4);color:#fff;font:20px/1 sans-serif;cursor:pointer;display:none;place-items:center}
.rd .b{display:inline-flex;animation:up .4s .25s both cubic-bezier(.2,1.2,.4,1)}.dm:not(.rd) .x{display:grid}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@keyframes pop{0%{transform:scale(.8);opacity:0}100%{transform:none;opacity:1}}
@keyframes up{0%{transform:translateY(8px);opacity:0}100%{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){.c,.bk,.m span{transition:opacity .2s linear!important;transform:none!important}.rd h2,.rd .b{animation:none}}
@media (max-width:360px){.c{padding:10px 10px 14px}h2{font-size:1.02em}}
`;
