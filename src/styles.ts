// Shadow-root stylesheet. Theming goes through --lcl-* custom properties (set them on the host,
// on `litha-coffee-loader { … }` in your CSS, or through the `colors` option).
// Contrast (WCAG): light button #005C35/white 8.1:1, ring on cream 7.2:1;
// dark button #1E7A4F/white 5.3:1, ring #4CB383 on #18120F 7:1.
export const CSS: string = `
:host{all:initial;position:fixed;z-index:var(--lcl-z,2147483000)}
.r{--br:var(--lcl-brand,#005c35);--bh:var(--lcl-brand-dark,#00472a);--bl:var(--lcl-brand-light,#1e7a4f);--ti:var(--lcl-brand-tint,#e6f0eb);--a:var(--lcl-accent,#c9973f);--cr:var(--lcl-crema,#c58a4c);--bg:var(--lcl-bg,#fff);--tx:var(--lcl-text,#2a1b13);--mu:var(--lcl-muted,#6b5444);--bd:var(--lcl-backdrop,rgba(20,24,18,.5));--tr:var(--lcl-track,#ece4d7);--st:var(--lcl-stage,radial-gradient(120% 95% at 50% 15%,#fffdf9 0,#f6f1e7 58%,#e9dfcf 100%));--bt:var(--br);--bth:var(--bh);--rg:var(--lcl-ring,var(--br));--tg:var(--br);--xb:var(--ti);--sh:0 12px 28px -8px #28190a42,0 40px 80px -24px #1e140a66;
font:15px/1.45 var(--lcl-font,ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Noto Sans Arabic",Tahoma,sans-serif);color:var(--tx)}
.r.dk{--bg:var(--lcl-bg,#18120f);--tx:var(--lcl-text,#f5ece2);--mu:var(--lcl-muted,#c7b29f);--tr:var(--lcl-track,#33281f);--st:var(--lcl-stage,radial-gradient(120% 95% at 50% 15%,#3b2d24 0,#241b16 60%,#1a1411 100%));--bd:var(--lcl-backdrop,rgba(4,6,4,.66));--bt:var(--bl);--bth:var(--br);--rg:var(--lcl-ring,#4cb383);--tg:var(--lcl-ring,#4cb383);--xb:#2b221c;--sh:0 14px 30px -8px #0009,0 40px 90px -20px #000b}
.bk{position:fixed;inset:0;background:var(--bd);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);opacity:0;transition:opacity .32s ease}
.w{position:fixed;inset:0;display:grid;place-items:center;padding:16px;overflow:auto;pointer-events:none}
.c{position:relative;box-sizing:border-box;width:min(100%,var(--lcl-width,350px));padding:14px 14px 18px;border-radius:var(--lcl-radius,26px);background:var(--bg);box-shadow:var(--sh);text-align:center;pointer-events:auto;outline:none;opacity:0;transform:translateY(14px) scale(.94);transition:opacity .32s ease,transform .45s cubic-bezier(.2,1.15,.35,1)}
.sm .c{--lcl-width:296px;font-size:14px}.lg .c{--lcl-width:440px}
.in .bk{opacity:1}.in .c{opacity:1;transform:none}
.out .bk{opacity:0;transition-duration:.26s}.out .c{opacity:0;transform:translateY(8px) scale(.96);transition:opacity .24s ease,transform .26s ease-in}
.hd{display:flex;align-items:center;gap:11px;margin:2px 4px 12px;text-align:start;min-height:42px}
.lo{flex:none;width:42px;height:42px;filter:drop-shadow(0 2px 4px rgba(0,60,30,.25))}
.hd div{flex:1;min-width:0}
h2{margin:0;font:600 1.08em/1.25 var(--lcl-title-font,ui-serif,Georgia,"Times New Roman",serif)}
.tg{display:none;margin:3px 0 0;color:var(--tg);font-size:.68em;font-weight:700;letter-spacing:.2em;text-transform:uppercase}
.rd .tg{display:block}.rd h2,.rd .tg{animation:pop .6s cubic-bezier(.3,1.7,.5,1)}
.sg{border-radius:calc(var(--lcl-radius,26px) - 8px);background:var(--st);overflow:hidden;box-shadow:inset 0 0 0 1px rgba(110,80,50,.1)}
svg{display:block;width:100%;height:auto}
.row{display:flex;align-items:center;gap:10px;margin:16px 6px 0}
.bar{position:relative;flex:1;height:8px;border-radius:99px;background:var(--tr);overflow:hidden}
.f,.f i{position:absolute;inset:0;border-radius:inherit}
.f{background:linear-gradient(90deg,var(--cr),var(--a));transform-origin:0 50%;transform:scaleX(0)}
.f i{background:linear-gradient(90deg,var(--bl),var(--br));opacity:0}
[dir=rtl] .f{transform-origin:100% 50%}
.rd .bar{box-shadow:0 0 0 3px var(--ti)}.dk.rd .bar{box-shadow:0 0 10px -2px var(--bl)}
.p{min-width:3.2em;font-variant-numeric:tabular-nums;font-weight:600;font-size:.88em;color:var(--mu);text-align:end}
.np .p,.ind .p{display:none}
.m{min-height:1.45em;margin:10px 8px 0;color:var(--mu);font-size:.9em;font-style:italic}
.m span{display:inline-block;transition:opacity .28s ease,transform .28s ease}
.m .o{opacity:0;transform:translateY(6px)}
.b{display:none;align-items:center;justify-content:center;min-width:132px;margin-top:14px;padding:11px 26px;border:0;border-radius:99px;font:inherit;font-weight:600;color:#fff;background:var(--bt);box-shadow:0 8px 18px -8px var(--br),inset 0 1px 0 rgba(255,255,255,.22);cursor:pointer;transition:background .15s ease,transform .15s ease}
.b:hover{background:var(--bth);transform:translateY(-1px)}.b:active{transform:translateY(1px)}
.b:focus-visible,.x:focus-visible{outline:3px solid var(--rg);outline-offset:3px}
.rd .b{display:inline-flex;animation:up .4s .25s both cubic-bezier(.2,1.2,.4,1)}
.x{flex:none;display:none;place-items:center;width:34px;height:34px;border:0;border-radius:50%;background:var(--xb);color:var(--tg);font:22px/1 sans-serif;cursor:pointer}
.dm:not(.rd) .x{display:grid}
.vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
@keyframes pop{0%{transform:scale(.85);opacity:0}100%{transform:none;opacity:1}}
@keyframes up{0%{transform:translateY(8px);opacity:0}100%{transform:none;opacity:1}}
@media (prefers-reduced-motion:reduce){.c,.bk,.m span{transition:opacity .2s linear!important;transform:none!important}.rd *{animation:none!important}}
@media (max-width:360px){.c{padding:10px 10px 14px}.lo{width:36px;height:36px}h2{font-size:1em}}
`;
