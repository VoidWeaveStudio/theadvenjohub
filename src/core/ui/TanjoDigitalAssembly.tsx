import { useId, type CSSProperties } from "react";
import { TANJO_PORTAL_LOGO } from "./tanjoPortalAssets";
import { TANJO_DIGITAL_PARTICLES } from "./tanjoDigitalParticles";

const DIGITAL_CSS = `
.tanjo-digital{position:fixed;inset:0;z-index:1001;isolation:isolate;display:grid;place-items:center;overflow:hidden;pointer-events:none;visibility:hidden;opacity:0;color:#eef8ff;background:radial-gradient(ellipse at 50% 42%,#112b3c 0%,#0c182a 35%,#060b14 76%);font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;transition:opacity 160ms ease-out,visibility 0s linear 160ms}
.tanjo-digital:before{content:"";position:absolute;inset:0;z-index:-1;background-image:linear-gradient(#92b9e309 1px,transparent 1px),linear-gradient(90deg,#92b9e309 1px,transparent 1px);background-size:32px 32px;pointer-events:none}
[data-theme="light"] .tanjo-digital{color:#162843;background:radial-gradient(ellipse at 50% 42%,#e2f3ff 0%,#edf2ff 43%,#d8e2f1 100%)}
[data-theme="light"] .tanjo-digital:before{background-image:linear-gradient(#536c9a0b 1px,transparent 1px),linear-gradient(90deg,#536c9a0b 1px,transparent 1px)}
.tanjo-digital[data-active="true"]{visibility:visible;transition:none;animation:tanjo-digital-in 160ms 150ms both}
.tanjo-digital__body{position:relative;display:grid;justify-items:center;align-content:center;width:min(100%,480px);padding:15px 20px;gap:13px;text-align:center}
.tanjo-digital__field{display:block;position:relative;width:clamp(186px,39vw,290px);aspect-ratio:1;overflow:visible}
.tanjo-digital__diagram{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.tanjo-digital__guides{stroke:#6fa5c8;stroke-width:.8;opacity:.26}
[data-theme="light"] .tanjo-digital__guides{stroke:#5b7ea8;opacity:.35}
.tanjo-digital__particle{transform-box:fill-box;transform-origin:center;opacity:0}
.tanjo-digital[data-active="true"] .tanjo-digital__particle{animation:tanjo-digital-assemble 1120ms cubic-bezier(.17,.8,.2,1) var(--delay) both}
.tanjo-digital__logo{position:absolute;top:16.66%;left:17.29%;width:65.42%;height:66.67%;object-fit:contain;opacity:1;transform:scale(1)}
.tanjo-digital[data-active="true"] .tanjo-digital__logo{animation:tanjo-digital-logo 1450ms cubic-bezier(.17,.8,.2,1) both}
.tanjo-digital__pulse{transform-box:view-box;transform-origin:center;opacity:0}
.tanjo-digital[data-active="true"] .tanjo-digital__pulse{animation:tanjo-digital-pulse 1460ms cubic-bezier(.22,.65,.24,1) both}
.tanjo-digital__scan{transform-box:view-box;transform-origin:center;opacity:0}
.tanjo-digital[data-active="true"] .tanjo-digital__scan{animation:tanjo-digital-scan 1130ms cubic-bezier(.22,.7,.22,1) both}
.tanjo-digital__caption{display:grid;justify-items:center;gap:9px;opacity:1;max-width:100%}
.tanjo-digital__name{font-size:clamp(22px,4.7vw,30px);font-weight:720;letter-spacing:.08em;line-height:1.16;overflow-wrap:anywhere}
.tanjo-digital__line{width:90px;height:2px;background:linear-gradient(90deg,transparent,#30e4f6 27%,#a67eff 73%,transparent);border-radius:4px}
.tanjo-digital__label{font-size:clamp(12px,3vw,14px);color:#a9bfd8;letter-spacing:.04em;font-weight:550;line-height:1.4}
[data-theme="light"] .tanjo-digital__label{color:#425b84}
.tanjo-digital[data-active="true"] .tanjo-digital__caption{animation:tanjo-digital-caption 1450ms ease-out both}
@keyframes tanjo-digital-in{from{opacity:0}to{opacity:1}}
@keyframes tanjo-digital-assemble{0%{transform:translate(var(--dx),var(--dy)) rotate(var(--turn)) scale(.6);opacity:0}18%{opacity:.96}62%{transform:translate(0px,0px) rotate(0deg) scale(1);opacity:1}79%{transform:translate(0px,0px) rotate(0deg) scale(1);opacity:1}100%{transform:translate(0px,0px) scale(.5);opacity:0}}
@keyframes tanjo-digital-logo{0%,44%{opacity:0;transform:scale(.955)}67%{opacity:.48;transform:scale(1)}83%{opacity:1;transform:scale(1.035)}100%{opacity:1;transform:scale(1)}}
@keyframes tanjo-digital-pulse{0%,65%{opacity:0;transform:scale(.79)}73%{opacity:.8;transform:scale(.93)}100%{opacity:0;transform:scale(1.50)}}
@keyframes tanjo-digital-scan{0%,9%{opacity:0;transform:translateY(-66px)}25%{opacity:.85}76%{opacity:.85;transform:translateY(49px)}100%{opacity:0;transform:translateY(65px)}}
@keyframes tanjo-digital-caption{0%,29%{opacity:0;transform:translateY(7px)}74%,100%{opacity:1;transform:translateY(0)}}
@media(max-height:430px){.tanjo-digital__body{gap:6px}.tanjo-digital__field{width:min(43vh,164px)}.tanjo-digital__caption{gap:5px}.tanjo-digital__name{font-size:20px}}
@media(prefers-reduced-motion:reduce){.tanjo-digital,.tanjo-digital[data-active="true"],.tanjo-digital[data-active="true"] .tanjo-digital__particle,.tanjo-digital[data-active="true"] .tanjo-digital__logo,.tanjo-digital[data-active="true"] .tanjo-digital__caption,.tanjo-digital[data-active="true"] .tanjo-digital__scan,.tanjo-digital[data-active="true"] .tanjo-digital__pulse{animation:none!important;transition:none!important}.tanjo-digital[data-active="true"]{opacity:1}.tanjo-digital[data-active="true"] .tanjo-digital__particle,.tanjo-digital[data-active="true"] .tanjo-digital__scan,.tanjo-digital[data-active="true"] .tanjo-digital__pulse{opacity:0}}
`;

export interface TanjoDigitalAssemblyProps {
  active: boolean;
  label: string;
  gameName: string;
}

export function TanjoDigitalAssembly({ active, label, gameName }: TanjoDigitalAssemblyProps) {
  const uid = useId();
  const gradient = `${uid}-pulse`;
  return <div className="tanjo-digital" data-active={active} role={active ? "status" : undefined} aria-live={active ? "polite" : undefined} aria-atomic={active ? true : undefined} aria-label={active ? `${gameName}: ${label}` : undefined} aria-hidden={!active}>
    <style>{DIGITAL_CSS}</style>
    <div className="tanjo-digital__body" aria-hidden="true">
      <div className="tanjo-digital__field">
        <svg className="tanjo-digital__diagram" viewBox="0 0 240 240" fill="none" focusable="false" aria-hidden="true">
          <defs><linearGradient id={gradient} x1="28" y1="42" x2="212" y2="198" gradientUnits="userSpaceOnUse"><stop stopColor="#46e6ff"/><stop offset="1" stopColor="#b287ff"/></linearGradient></defs>
          <g className="tanjo-digital__guides"><path d="M57 24H31Q24 24 24 31V57 M183 24H209Q216 24 216 31V57 M24 183V209Q24 216 31 216H57 M216 183V209Q216 216 209 216H183"/><path d="M120 19V28 M120 212V221 M19 120H28 M212 120H221"/><circle cx="120" cy="120" r="96" strokeDasharray="1 5"/><circle cx="120" cy="120" r="87" strokeOpacity=".33"/></g>
          <g className="tanjo-digital__particles">{TANJO_DIGITAL_PARTICLES.map(([x,y,color,dx,dy,size,delay,turn],i)=><rect key={i} className="tanjo-digital__particle" x={x-size/2} y={y-size/2} width={size} height={size} rx={size*.24} fill={color} style={{"--dx":`${dx}px`,"--dy":`${dy}px`,"--delay":`${delay}ms`,"--turn":`${turn}deg`} as CSSProperties}/>)}</g>
          <g className="tanjo-digital__scan"><path d="M42 120H198" stroke={`url(#${gradient})`} strokeWidth="1.35" strokeLinecap="round"/><path d="M72 123H168" stroke="#8beeff" strokeOpacity=".3" strokeWidth=".7"/></g>
          <circle className="tanjo-digital__pulse" cx="120" cy="120" r="95" stroke={`url(#${gradient})`} strokeWidth="1.4"/><circle className="tanjo-digital__pulse" cx="120" cy="120" r="89" stroke={`url(#${gradient})`} strokeOpacity=".4" strokeWidth=".55"/>
        </svg>
        <img className="tanjo-digital__logo" src={TANJO_PORTAL_LOGO} width="157" height="160" alt="" draggable={false}/>
      </div>
      <div className="tanjo-digital__caption"><strong className="tanjo-digital__name">{gameName}</strong><span className="tanjo-digital__line"/><span className="tanjo-digital__label">{label}</span></div>
    </div>
  </div>;
}
