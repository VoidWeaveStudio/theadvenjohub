import { useId } from "react";
import { TANJO_PORTAL_LOGO, TANJO_PORTAL_TOKEN } from "./tanjoPortalAssets";

const PORTAL_CSS = `
.tanjo-portal{position:fixed;inset:0;z-index:1001;isolation:isolate;display:grid;place-items:center;pointer-events:none;overflow:hidden;opacity:0;visibility:hidden;color:#eff9ff;background:radial-gradient(ellipse at 50% 48%,#14294b 0%,#0d152b 38%,#070a15 77%);transition:opacity 160ms ease-out,visibility 0s linear 160ms;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
.tanjo-portal[data-active="true"]{visibility:visible;transition:none;animation:tanjo-portal-in 160ms 150ms both}
[data-theme="light"] .tanjo-portal{color:#142441;background:radial-gradient(ellipse at 50% 48%,#dcefff 0%,#edf2ff 40%,#d9def3 100%)}
.tanjo-portal__body{position:relative;display:grid;justify-items:center;align-content:center;gap:18px;width:min(100%,420px);padding:12px 20px;text-align:center}
.tanjo-portal__mark{position:relative;display:grid;place-items:center;width:clamp(156px,34vw,262px);aspect-ratio:1}
.tanjo-portal__orbit{position:absolute;inset:0;width:100%;height:100%;overflow:visible;opacity:.91}
.tanjo-portal__track{stroke:#7ebcf1;stroke-opacity:.22}
[data-theme="light"] .tanjo-portal__track{stroke:#647eb9;stroke-opacity:.23}
.tanjo-portal__arc{transform-box:view-box;transform-origin:50% 50%;opacity:0}
.tanjo-portal[data-active="true"] .tanjo-portal__arc--cyan{animation:tanjo-portal-cyan 1360ms cubic-bezier(.21,.73,.22,1) both}
.tanjo-portal[data-active="true"] .tanjo-portal__arc--violet{animation:tanjo-portal-violet 1360ms cubic-bezier(.21,.73,.22,1) both}
.tanjo-portal__logo{display:block;position:absolute;width:67%;height:67%;object-fit:contain;transform:scale(1);opacity:1}
.tanjo-portal[data-active="true"] .tanjo-portal__logo{animation:tanjo-portal-logo 1510ms cubic-bezier(.2,.76,.22,1) both}
.tanjo-portal__token{display:flex;align-items:center;gap:5px;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(.75);opacity:0;padding:5px 9px;border:1px solid #b9e6fd94;border-radius:20px;background:#10182a;color:#eef9ff;font-size:12px;font-weight:800;letter-spacing:.10em;white-space:nowrap}
.tanjo-portal__token img{width:21px;height:21px;object-fit:contain;display:block}
.tanjo-portal[data-active="true"] .tanjo-portal__token{animation:tanjo-portal-token 1410ms ease-in-out both}
.tanjo-portal__copy{display:grid;gap:7px;justify-items:center;opacity:1}
.tanjo-portal__brand{font-size:clamp(23px,5vw,31px);font-weight:750;letter-spacing:.26em;padding-left:.26em;line-height:1.15}
.tanjo-portal__label{font-size:clamp(12px,2.6vw,14px);font-weight:530;letter-spacing:.04em;color:#a9bfdd;line-height:1.45;max-width:28ch}
[data-theme="light"] .tanjo-portal__label{color:#435b85}
.tanjo-portal__signature{width:76px;height:2px;border-radius:4px;background:linear-gradient(90deg,transparent,#36dbf7 28%,#a478ff 72%,transparent)}
.tanjo-portal[data-active="true"] .tanjo-portal__copy{animation:tanjo-portal-copy 1470ms ease-out both}
.tanjo-portal[data-active="false"] .tanjo-portal__arc,.tanjo-portal[data-active="false"] .tanjo-portal__token{animation:none;opacity:0}
@keyframes tanjo-portal-in{from{opacity:0}to{opacity:1}}
@keyframes tanjo-portal-cyan{0%{opacity:0;transform:translateX(-29px) rotate(-105deg) scale(.75)}20%{opacity:1}58%{opacity:1;transform:translateX(0) rotate(12deg) scale(.91)}78%{opacity:.85;transform:rotate(32deg) scale(.77)}100%{opacity:0;transform:rotate(48deg) scale(.67)}}
@keyframes tanjo-portal-violet{0%{opacity:0;transform:translateX(29px) rotate(105deg) scale(.75)}20%{opacity:1}58%{opacity:1;transform:translateX(0) rotate(-12deg) scale(.91)}78%{opacity:.85;transform:rotate(-32deg) scale(.77)}100%{opacity:0;transform:rotate(-48deg) scale(.67)}}
@keyframes tanjo-portal-logo{0%,38%{opacity:0;transform:scale(.60) rotate(-13deg)}62%{opacity:.48;transform:scale(.82) rotate(-5deg)}78%{opacity:1;transform:scale(1.065) rotate(0)}100%{opacity:1;transform:scale(1)}}
@keyframes tanjo-portal-token{0%,24%{opacity:0;transform:translate(-50%,-50%) scale(.57)}39%,58%{opacity:1;transform:translate(-50%,-50%) scale(1)}78%,100%{opacity:0;transform:translate(-50%,-50%) scale(.8)}}
@keyframes tanjo-portal-copy{0%,30%{opacity:0;transform:translateY(6px)}78%,100%{opacity:1;transform:translateY(0)}}
@media(max-height:430px){.tanjo-portal__body{gap:10px}.tanjo-portal__mark{width:min(38vh,156px)}.tanjo-portal__brand{font-size:20px}.tanjo-portal__copy{gap:4px}}
@media(prefers-reduced-motion:reduce){.tanjo-portal,.tanjo-portal[data-active="true"],.tanjo-portal[data-active="true"] .tanjo-portal__logo,.tanjo-portal[data-active="true"] .tanjo-portal__copy,.tanjo-portal[data-active="true"] .tanjo-portal__arc,.tanjo-portal[data-active="true"] .tanjo-portal__token{animation:none!important;transition:none!important}.tanjo-portal[data-active="true"]{opacity:1}.tanjo-portal[data-active="true"] .tanjo-portal__arc,.tanjo-portal[data-active="true"] .tanjo-portal__token{opacity:0}}
`;

export interface TanjoPortalProps {
  active: boolean;
  label: string;
}

export function TanjoPortal({ active, label }: TanjoPortalProps) {
  const uid = useId();
  const cyan = `${uid}-cyan`;
  const violet = `${uid}-violet`;
  return (
    <div className="tanjo-portal" data-active={active} role={active ? "status" : undefined} aria-live={active ? "polite" : undefined} aria-atomic={active ? true : undefined} aria-label={active ? label : undefined} aria-hidden={!active}>
      <style>{PORTAL_CSS}</style>
      <div className="tanjo-portal__body" aria-hidden="true">
        <div className="tanjo-portal__mark">
          <svg className="tanjo-portal__orbit" viewBox="0 0 240 240" fill="none" focusable="false" aria-hidden="true">
            <defs>
              <linearGradient id={cyan} x1="32" y1="142" x2="173" y2="31" gradientUnits="userSpaceOnUse"><stop stopColor="#0d6eac"/><stop offset=".31" stopColor="#39e4f7"/><stop offset=".72" stopColor="#bdfdff"/><stop offset="1" stopColor="#5ddaf7" stopOpacity=".48"/></linearGradient>
              <linearGradient id={violet} x1="206" y1="101" x2="68" y2="209" gradientUnits="userSpaceOnUse"><stop stopColor="#624de3"/><stop offset=".34" stopColor="#b277ff"/><stop offset=".72" stopColor="#f3c4ff"/><stop offset="1" stopColor="#9468f9" stopOpacity=".45"/></linearGradient>
            </defs>
            <circle className="tanjo-portal__track" cx="120" cy="120" r="97" strokeWidth="1" strokeDasharray="1.2 5"/>
            <circle className="tanjo-portal__track" cx="120" cy="120" r="88" strokeWidth=".8"/>
            <g className="tanjo-portal__arc tanjo-portal__arc--cyan">
              <path d="M 34 146 C 19 97 48 53 91 40 C 126 29 166 47 186 79" stroke={`url(#${cyan})`} strokeWidth="9" strokeLinecap="round"/>
              <path d="M 42 150 C 24 108 52 62 94 48 C 125 38 155 52 174 74" stroke="#9ffcff" strokeWidth="1.3" strokeOpacity=".8" strokeLinecap="round"/>
              <path d="M 26 111 A 96 96 0 0 1 91 30" stroke="#36d9f9" strokeWidth="2" strokeOpacity=".44" strokeLinecap="round"/>
            </g>
            <g className="tanjo-portal__arc tanjo-portal__arc--violet">
              <path d="M 206 94 C 221 143 192 187 149 200 C 114 211 74 193 54 161" stroke={`url(#${violet})`} strokeWidth="9" strokeLinecap="round"/>
              <path d="M 198 90 C 216 132 188 178 146 192 C 115 202 85 188 66 166" stroke="#edc1ff" strokeWidth="1.3" strokeOpacity=".78" strokeLinecap="round"/>
              <path d="M 214 129 A 96 96 0 0 1 149 210" stroke="#a57aff" strokeWidth="2" strokeOpacity=".48" strokeLinecap="round"/>
            </g>
          </svg>
          <img className="tanjo-portal__logo" src={TANJO_PORTAL_LOGO} width="157" height="160" alt="" draggable={false} />
          <span className="tanjo-portal__token"><img src={TANJO_PORTAL_TOKEN} width="40" height="40" alt="" draggable={false} />TNJ</span>
        </div>
        <div className="tanjo-portal__copy">
          <strong className="tanjo-portal__brand">TANJO</strong>
          <div className="tanjo-portal__signature" />
          <span className="tanjo-portal__label">{label}</span>
        </div>
      </div>
    </div>
  );
}
