<!doctype html>
<!-- Route 18 cycli (concept): gemaakt door tools/structuur-proef/maak_motor.py uit tools/structuur-proef/basis/route-18-v13.html.tpl + motor/cycli.css + motor/cycli.js + motor/v11.css + motor/v11.js + motor/v12.css + motor/v12.js. Niet met de hand wijzigen. -->
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self' 'sha256-@@E18_CSP@@'; style-src 'sha256-ZtpgEGiF3tW4/9vWHrG2fFiO6mqOOYMvd+YtHA6u0Dw=' 'sha256-4QXJUHvyS6EE4fSgPxyDgb/MwanDLlKqrgBLauerPdc='; font-src data:; img-src data:; connect-src https://script.google.com https://script.googleusercontent.com; base-uri 'none'; form-action 'none'">
<meta name="referrer" content="no-referrer">
<meta name="description" content="@@E18_DESC@@">
<meta name="e18-title" content="@@E18_TITLE@@">
<meta name="e18-stop" content="32">
<title>@@E18_TITLE@@ · Gok, kijk, doe · Escape 18</title><link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22%3E%3Crect width=%2264%22 height=%2264%22 rx=%2214%22 fill=%22%23f2b43c%22/%3E%3Cpath d=%22M9.7 46.8V41.1H16.2V27.6H9.7V23.3Q11.4 23.2 13.4 22.6Q15.4 22 17.4 21.1Q19.3 20.2 20.9 19.2H23.5V41.1H29.7V46.8ZM43.1 47.2Q39.5 47.2 37 46.3Q34.5 45.3 33.2 43.5Q31.9 41.7 31.9 39.2Q31.9 36.8 33 35.3Q34.2 33.8 36.2 32.8Q34.3 31.3 33.5 29.9Q32.8 28.6 32.8 26.8Q32.8 24.3 34.1 22.5Q35.4 20.7 37.8 19.7Q40.1 18.8 43.1 18.8Q46 18.8 48.4 19.7Q50.7 20.7 52 22.5Q53.4 24.3 53.4 26.8Q53.4 28.6 52.6 30Q51.9 31.4 49.9 32.8Q52 33.8 53.2 35.3Q54.3 36.8 54.3 39.2Q54.3 41.7 53 43.5Q51.7 45.3 49.1 46.3Q46.6 47.2 43.1 47.2ZM43.1 42.2Q44.9 42.2 46 41.3Q47.1 40.4 47.1 38.7Q47.1 36.9 45.9 36Q44.7 35.2 43.1 35.2Q41.4 35.2 40.3 36Q39.1 36.9 39.1 38.7Q39.1 40.4 40.2 41.3Q41.3 42.2 43.1 42.2ZM43.1 30.3Q44.7 30.3 45.8 29.6Q46.9 28.8 46.9 27.1Q46.9 25.4 45.9 24.6Q44.8 23.8 43.1 23.8Q41.4 23.8 40.3 24.6Q39.3 25.4 39.3 27.1Q39.3 28.8 40.4 29.6Q41.5 30.3 43.1 30.3Z%22 fill=%22%2310262f%22/%3E%3C/svg%3E">
<style>/* Escape 18 topic escapes: design tokens and components taken from d32 src/shell.html so the new lessons look like the same family. */
:root{
  --bg:#f3f6f5; --panel:#ffffff; --sunk:#e8efed; --ink:#10262f; --muted:#52666d; --line:#d0dcd9;
  --teal:#036b66; --teal-ink:#ffffff; --teal-soft:#d9efec; --sun:#f2b43c; --sun-ink:#2a1d00;
  --ok:#1f7a4a; --ok-soft:#dcf1e4; --warn:#9a5b00; --warn-soft:#fbecd2; --stop:#a3313a; --stop-soft:#f8dfe1;
  --display:'Archivo','Arial Narrow',Arial,sans-serif; --body:'Atkinson Hyperlegible',system-ui,-apple-system,'Segoe UI',sans-serif; --mono:'IBM Plex Mono',ui-monospace,Menlo,Consolas,monospace;
  color-scheme:light;
}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]){
  --bg:#0d191d; --panel:#132328; --sunk:#0f1e22; --ink:#e3eeec; --muted:#9db1b3; --line:#2a4047;
  --teal:#3db3a9; --teal-ink:#06201e; --teal-soft:#183a38; --sun:#f2b43c; --sun-ink:#2a1d00;
  --ok:#5fcf8f; --ok-soft:#173527; --warn:#f0b35a; --warn-soft:#3a2b12; --stop:#f08a90; --stop-soft:#3d1c20; color-scheme:dark}}
:root[data-theme="dark"]{
  --bg:#0d191d; --panel:#132328; --sunk:#0f1e22; --ink:#e3eeec; --muted:#9db1b3; --line:#2a4047;
  --teal:#3db3a9; --teal-ink:#06201e; --teal-soft:#183a38; --sun:#f2b43c; --sun-ink:#2a1d00;
  --ok:#5fcf8f; --ok-soft:#173527; --warn:#f0b35a; --warn-soft:#3a2b12; --stop:#f08a90; --stop-soft:#3d1c20; color-scheme:dark}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{background:var(--bg);color:var(--ink);font:16px/1.55 var(--body);margin:0;overflow-x:hidden}
button,input,select,textarea{font:inherit;color:inherit}
a{color:var(--teal);text-underline-offset:2px}
.wrap{max-width:1180px;margin:0 auto;padding-block:18px 48px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));display:flex;flex-direction:column;gap:18px}
header.top{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.brand{display:flex;align-items:center;gap:10px;color:inherit;text-decoration:none}
.mark{width:38px;height:38px;border-radius:9px;background:var(--sun);color:var(--sun-ink);display:grid;place-items:center;font:800 20px/1 var(--display);font-stretch:112%}
.brand b{font:800 17px/1 var(--display);font-stretch:118%;letter-spacing:.04em;text-transform:uppercase}
.brand small{display:block;font:600 12px/1.3 var(--mono);color:var(--muted);letter-spacing:.06em;text-transform:uppercase;margin-top:3px}
h1,h2,h3{font-family:var(--display);line-height:1.12;margin:0;text-wrap:balance}
h1{font-size:clamp(30px,5.4vw,52px);font-weight:800;font-stretch:115%;letter-spacing:-.01em}
h2{font-size:clamp(22px,3vw,30px);font-weight:750;font-stretch:108%}
h3,.h3{font-size:17px;font-weight:700;font-stretch:104%}
h1:focus,h2:focus,[tabindex="-1"]:focus{outline:none}
p{margin:0}
.lead{font-size:18px;color:var(--muted);max-width:62ch}
.eyebrow{font:600 12px/1.2 var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--teal)}
.sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:10px 16px;border-radius:9px;border:1.5px solid var(--teal);background:var(--teal);color:var(--teal-ink);font-weight:700;cursor:pointer;text-decoration:none;text-align:center}
.btn.ghost{background:transparent;color:var(--ink);border-color:var(--line)}
.btn.small{min-height:36px;padding:6px 12px;font-size:14px}
.btn:disabled{opacity:.45;cursor:not-allowed}
.btn:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,a:focus-visible,summary:focus-visible,.switch:focus-visible,label.opt:focus-within{outline:3px solid var(--sun);outline-offset:2px}
.btn.esc-go{min-height:54px;padding:12px 22px;font-size:17.5px;border-radius:14px;box-shadow:inset 0 -5px 0 rgba(0,0,0,.25)}
.btn.esc-go.big{min-height:62px;padding:14px 30px;font-size:20px}
.row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.card{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:18px;display:flex;flex-direction:column;gap:12px;min-width:0}
.pill{display:inline-flex;align-items:center;gap:5px;font:600 12px/1 var(--mono);letter-spacing:.05em;text-transform:uppercase;padding:5px 8px;border-radius:99px;border:1px solid var(--line);color:var(--muted);white-space:nowrap}
.pill.fic{background:var(--sun);border-color:transparent;color:var(--sun-ink)}
.note{font-size:14.5px;color:var(--muted);border-left:4px solid var(--sun);padding-left:10px}
.err{color:var(--stop);font-weight:700}
.field{display:flex;flex-direction:column;gap:6px;font-weight:700}
.field input,.field textarea,.field select{font-weight:400;padding:10px 12px;border:2px solid var(--line);border-radius:12px;background:var(--panel);min-height:48px;width:100%}
.field textarea{min-height:96px;resize:vertical}
.field small{font-weight:400;color:var(--muted)}
input.code{font:600 26px/1.2 var(--mono);letter-spacing:.2em;text-transform:uppercase;max-width:9em}
fieldset{border:0;margin:0;padding:0;min-width:0;display:flex;flex-direction:column;gap:8px}
legend{font-weight:700;padding:0;margin-bottom:6px}
label.opt{display:flex;align-items:center;gap:10px;padding:10px 14px;border:2px solid var(--line);border-radius:12px;background:var(--panel);cursor:pointer;min-height:48px}
label.opt input{width:20px;height:20px;accent-color:var(--teal);flex:none}
label.opt:has(input:checked){border-color:var(--teal);background:var(--teal-soft)}
.opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:8px}
/* intro */
.esc-intro{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:22px 28px;align-items:end}
.esc-intro-l{display:flex;flex-direction:column;gap:14px;min-width:0}
.esc-title{font:800 clamp(38px,6.5vw,80px)/.95 var(--display);font-stretch:118%;letter-spacing:-.01em;hyphens:auto;overflow-wrap:break-word}
.esc-lead{font-size:clamp(18px,2.2vw,22px);color:var(--muted);max-width:40ch}
.esc-map{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:minmax(0,1fr);gap:8px}
.esc-map li{display:flex;align-items:center;gap:12px;background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:10px 12px;font-weight:700;min-width:0}
.esc-mapn{flex:none;width:36px;height:44px;border-radius:9px;background:var(--ink);color:var(--bg);display:grid;place-items:center;font:600 20px/1 var(--mono)}
.esc-rules ul{margin:0;padding-left:20px;font-size:16.5px;display:flex;flex-direction:column;gap:4px}
.esc-fic{font-size:14.5px;color:var(--muted);border-left:4px solid var(--sun);padding-left:10px}
.consent{font-size:15px;color:var(--muted)}
/* HUD */
.esc-hud{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px 18px;background:var(--ink);color:var(--bg);border-radius:18px;padding:14px 18px}
.esc-hud-t{min-width:0}
.esc-kicker{font:600 14px/1.3 var(--body);opacity:.85}
.esc-h1{font:800 clamp(22px,3vw,32px)/1.05 var(--display);font-stretch:112%;margin-top:2px;hyphens:auto;overflow-wrap:break-word}
.esc-slots{display:flex;gap:6px;list-style:none;margin:0;padding:0}
.esc-slots li{min-width:30px;height:40px;padding:0 6px;border-radius:9px;display:grid;place-items:center;border:2px dashed currentColor;font:600 20px/1 var(--mono);opacity:.6}
.esc-slots li.set{background:var(--sun);color:var(--sun-ink);border:2px solid var(--sun);opacity:1}
@media (max-width:640px){.esc-hud{padding:12px 14px}.esc-slots{grid-column:1/-1;grid-row:2}}
/* stage */
.esc-stage{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:auto 1fr;grid-template-areas:"a docs" "b docs";gap:14px 20px;align-items:start}
.esc-stage.nodocs{grid-template-columns:minmax(0,780px);grid-template-areas:"a" "b"}
.esc-a{grid-area:a;min-width:0;display:flex;flex-direction:column;gap:8px}.esc-b{grid-area:b;display:flex;flex-direction:column;gap:12px;min-width:0}.esc-docs{grid-area:docs;display:flex;flex-direction:column;gap:12px;min-width:0}
@media (max-width:860px){.esc-stage,.esc-stage.nodocs{grid-template-columns:minmax(0,1fr);grid-template-rows:none;grid-template-areas:"a" "docs" "b"}}
.esc-situ{font-size:16.5px;color:var(--muted)}
.esc-prompt{font:750 clamp(23px,2.6vw,31px)/1.15 var(--display);font-stretch:106%;hyphens:auto;overflow-wrap:break-word}
.esc-nudge{background:var(--stop-soft);border-left:5px solid var(--stop);border-radius:10px;padding:10px 13px;font-size:16px;display:flex;flex-direction:column;gap:6px;align-items:flex-start}
.esc-hint{background:var(--warn-soft);border-left:5px solid var(--warn);border-radius:10px;padding:10px 13px;font-size:16px}
.esc-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.esc-card{display:flex;align-items:center;gap:12px;min-height:66px;padding:14px 16px;border-radius:16px;border:2px solid var(--line);border-bottom-width:6px;background:var(--panel);color:var(--ink);font:700 17.5px/1.3 var(--body);text-align:left;cursor:pointer;width:100%}
.esc-card:hover{border-color:var(--teal)}
.esc-card:focus-visible{outline:3px solid var(--sun);outline-offset:2px}
.esc-card.tried,.esc-card:disabled{opacity:.6;text-decoration:line-through;border-color:var(--stop);border-bottom-width:2px;cursor:not-allowed}
.esc-card.tog .box{flex:none;width:24px;height:24px;border-radius:7px;border:2.5px solid var(--line);display:grid;place-items:center}
.esc-card.tog[aria-pressed="true"]{border-color:var(--teal);background:var(--teal-soft)}
.esc-card.tog[aria-pressed="true"] .box{background:var(--teal);border-color:var(--teal)}
.esc-card.tog[aria-pressed="true"] .box::after{content:"";width:6px;height:12px;border:solid var(--teal-ink);border-width:0 3px 3px 0;transform:translateY(-2px) rotate(45deg)}
.esc-numrow{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:6px}
.esc-numrow>span{font:700 30px/1 var(--mono)}
.esc-numrow input{flex:1 1 7em;min-width:0;font:600 30px/1.2 var(--mono);padding:10px 14px;border:2px solid var(--line);border-bottom-width:6px;border-radius:16px;background:var(--panel);color:var(--ink);min-height:66px}
.esc-fb{border-width:3px;border-radius:18px;gap:10px}
.esc-fb h2{font:800 clamp(26px,3.2vw,36px)/1 var(--display);font-stretch:112%}
.esc-fb.ok{border-color:var(--ok);background:var(--ok-soft)}.esc-fb.ok h2{color:var(--ok)}
.esc-fb.no{border-color:var(--stop)}
.esc-right{display:flex;flex-direction:column;gap:2px}.esc-right span{font-size:14px;color:var(--muted)}.esc-right b{font-size:18px}
/* documents */
.esc-doc{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:8px;min-width:0}
.esc-doc h3{font:700 15.5px/1.3 var(--body)}
.doc-kind{font:600 12px/1.2 var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.esc-note{font-size:13.5px;color:var(--muted)}
.esc-plain{margin:0;font-size:14.5px;line-height:1.5;background:var(--sunk);border-left:4px solid var(--teal);border-radius:8px;padding:8px 12px;overflow-wrap:anywhere}
.esc-plain b{display:block;font:600 12px/1.3 var(--mono);letter-spacing:.05em;text-transform:uppercase;color:var(--muted);margin-bottom:2px}
.ln{border-radius:8px;scroll-margin:90px;transition:background-color .2s}
.ln.point{outline:3px solid var(--sun);outline-offset:2px;background:var(--warn-soft)}
.ln.point::before{content:"Kijk hier";display:inline-block;margin-right:8px;font:700 12px/1 var(--mono);text-transform:uppercase;letter-spacing:.05em;background:var(--sun);color:var(--sun-ink);padding:4px 7px;border-radius:99px;vertical-align:2px}
.esc-letter{background:var(--panel);border:1px solid var(--line);border-radius:4px;padding:20px 22px 22px;display:flex;flex-direction:column;gap:10px;box-shadow:0 10px 22px -16px rgba(0,0,0,.45);font-size:16px;min-width:0}
.esc-letter header{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:4px 12px;border-bottom:3px solid var(--teal);padding-bottom:8px}
.esc-letter header b{font:800 19px/1.1 var(--display);font-stretch:110%;color:var(--teal)}
.esc-letter header span{font-size:14px;color:var(--muted)}
.esc-letter .ln{padding:3px 4px}
.esc-slip{border-top:7px solid var(--teal);border-radius:6px 6px 14px 14px}
.esc-slip-h{display:flex;justify-content:space-between;align-items:baseline;gap:4px 12px;flex-wrap:wrap;border-bottom:2px solid var(--ink);padding-bottom:8px}
.esc-slip-h span{font:600 13px/1.3 var(--mono);color:var(--muted)}
.esc-slip dl{margin:0}
.esc-slip dl div{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 10px;padding:6px 4px;border-bottom:1px solid var(--line)}
.esc-slip dl div.total{font-weight:700;border-top:2px solid var(--ink);border-bottom:0}
.esc-slip dt{min-width:0;flex:0 1 38%}.esc-slip dd{margin:0;font:600 15px/1.5 var(--mono);font-variant-numeric:tabular-nums;white-space:normal;overflow-wrap:anywhere;text-align:right;flex:1 1 40%;min-width:0}
.esc-phone{background:var(--sunk);border:2px solid var(--line);border-radius:26px;padding:12px 12px 14px;display:flex;flex-direction:column;gap:12px;max-width:440px;width:100%}
.esc-phone-top{display:flex;align-items:center;gap:10px;padding:2px 6px 10px;border-bottom:1px solid var(--line)}
.esc-phone-top b{display:block;font:600 15px/1.3 var(--mono)}.esc-phone-top span{font-size:13px;color:var(--muted)}
.esc-avatar{flex:none;width:38px;height:38px;border-radius:50%;background:var(--line);display:grid;place-items:center;font-weight:700}
.esc-chat{display:flex;flex-direction:column;gap:8px;padding:0 4px}
.esc-bubble{background:var(--panel);border-radius:18px 18px 18px 5px;padding:11px 13px 8px;max-width:94%;box-shadow:0 1px 0 var(--line);display:flex;flex-direction:column;gap:4px;font-size:16px;overflow-wrap:anywhere}
.esc-bubble.me{align-self:flex-end;background:var(--teal-soft);border-radius:18px 18px 5px 18px}
.esc-btime{align-self:flex-end;font:500 12px/1 var(--mono);color:var(--muted)}
.esc-web{padding:0;overflow:hidden}
.esc-web-bar{display:flex;align-items:center;gap:8px;background:var(--sunk);padding:8px 12px;border-bottom:1px solid var(--line);font:500 13px/1.3 var(--mono);color:var(--muted);overflow-wrap:anywhere}
.esc-web-bar i{width:10px;height:10px;border-radius:50%;background:var(--line);flex:none}
.esc-web-b{padding:12px 16px 16px;display:flex;flex-direction:column;gap:8px}
.esc-web-price{font:800 clamp(26px,3vw,34px)/1 var(--display);font-stretch:110%;color:var(--teal)}
.esc-web dl{margin:0;display:grid;grid-template-columns:auto minmax(0,1fr);gap:0}
.esc-web dl div{display:contents}
@supports (grid-template-columns:subgrid){.esc-web dl div{display:grid;grid-column:1/-1;grid-template-columns:subgrid}}  /* a box of its own, so a pointed fact can be focused and marked */
.esc-web dt,.esc-web dd{padding:5px 4px;border-bottom:1px dashed var(--line);margin:0}
.esc-web dt{color:var(--muted);padding-right:14px}
.esc-web dd{font-weight:700}
.esc-web .ln.point dt,.esc-web .ln.point dd{background:var(--warn-soft)}
.esc-web dl div.ln.point{outline:0}
.esc-contract{font-family:var(--body);border-left:6px solid var(--ink)}
.esc-contract ol{margin:0;padding-left:0;list-style:none;display:flex;flex-direction:column;gap:8px}
.esc-contract li{padding:4px 6px}
.esc-contract li b{display:block;font:700 13px/1.3 var(--mono);text-transform:uppercase;letter-spacing:.04em;color:var(--muted)}
/* clue and lock */
.esc-open{font:800 clamp(26px,3.6vw,40px)/1 var(--display);font-stretch:115%;color:var(--teal)}
.esc-cluetext{font-size:18px}
.esc-dial{display:flex;gap:10px;flex-wrap:wrap}
.esc-digit{flex:0 1 84px;display:flex;flex-direction:column;align-items:center;gap:6px;font-size:13.5px;font-weight:700;color:var(--muted)}
.esc-digit input{width:100%;aspect-ratio:4/5;text-align:center;font:600 clamp(30px,6vw,44px)/1 var(--mono);border-radius:14px;border:3px solid var(--sun);border-bottom-width:7px;background:var(--panel);color:var(--ink);padding:0;min-width:56px}
.esc-digit input:focus-visible{outline:3px solid var(--teal);outline-offset:2px}
.esc-found{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;font-size:15px}
.esc-found li{display:flex;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid var(--line)}
.esc-found b{font-family:var(--mono)}
/* win */
.esc-win{display:flex;flex-direction:column;gap:16px;align-items:flex-start}
.esc-lockbig{display:flex;gap:10px}
.esc-lockbig i{width:clamp(54px,9vw,80px);aspect-ratio:4/5;border-radius:12px;background:var(--sun);color:var(--sun-ink);display:grid;place-items:center;font:600 clamp(32px,5vw,48px)/1 var(--mono);font-style:normal}
.esc-won{font:800 min(11vw,120px)/.9 var(--display);font-stretch:125%;letter-spacing:-.02em;text-transform:uppercase}
.esc-stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:0;width:100%;max-width:520px}
.esc-stats div{background:var(--ink);color:var(--bg);border-radius:16px;padding:14px 16px;min-width:0}
.esc-stats dt{font-size:14px;opacity:.85}.esc-stats dd{margin:0;font:600 clamp(24px,4vw,36px)/1.1 var(--mono)}
.esc-wide{max-width:760px;width:100%}
.esc-chk-t{border-collapse:collapse;width:100%;font-size:15.5px}
.esc-chk-t th,.esc-chk-t td{text-align:left;padding:8px 6px;border-bottom:1px solid var(--line);vertical-align:top}
.esc-chk-t thead th{font:600 12.5px/1.2 var(--mono);text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}
.esc-take ul,.esc-talk{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:6px;font-size:16px}
.plan-card{border:3px dashed var(--teal);border-radius:16px;padding:16px;font:700 20px/1.35 var(--body);background:var(--teal-soft)}
.taps{display:flex;gap:6px;flex-wrap:wrap}
.tap{min-width:48px;min-height:48px;border-radius:12px;border:2px solid var(--line);background:var(--panel);font:700 18px/1 var(--mono);cursor:pointer}
.tap[aria-pressed="true"]{background:var(--sun);border-color:var(--sun);color:var(--sun-ink)}
.tap:focus-visible{outline:3px solid var(--teal);outline-offset:2px}
/* teacher */
.t-view{display:flex;flex-direction:column;gap:22px;font-size:clamp(16px,1.4vw,20px)}
.t-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap}
.t-sub{font:600 clamp(14px,1.3vw,17px)/1.3 var(--mono);color:var(--muted);margin-top:8px}
.t-top{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:18px;align-items:stretch}
@media (max-width:860px){.t-top{grid-template-columns:minmax(0,1fr)}}
.t-card{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:22px 24px;display:flex;flex-direction:column;gap:16px;min-width:0}
.t-card h2{font:800 clamp(22px,2.4vw,32px)/1.1 var(--display);font-stretch:110%}
.t-steps{margin:0;padding:0;list-style:none;counter-reset:tstep;display:flex;flex-direction:column;gap:10px}
.t-steps li{counter-increment:tstep;display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:center;font:700 clamp(18px,1.8vw,24px)/1.25 var(--body)}
.t-steps li::before{content:counter(tstep);width:1.7em;height:1.7em;border-radius:50%;background:var(--sun);color:var(--sun-ink);display:grid;place-items:center;font:800 .85em/1 var(--display)}
.t-code{font-size:clamp(18px,1.8vw,24px);margin:0;padding:12px 16px;border-radius:14px;background:var(--sunk);border:2px dashed var(--line)}
.t-code b{font:700 2em/1 var(--mono);letter-spacing:.14em;margin-left:8px;color:var(--teal)}
.t-link{display:grid;grid-template-columns:auto minmax(0,1fr);gap:18px;align-items:center}
@media (max-width:520px){.t-link{grid-template-columns:minmax(0,1fr)}}
.t-qr svg{display:block;width:clamp(150px,18vw,260px);height:auto;border-radius:8px;forced-color-adjust:none}
.t-url{font:600 clamp(16px,1.5vw,20px)/1.35 var(--mono);overflow-wrap:anywhere;margin:0;min-width:0}
.t-share{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;font-size:16px;border-top:1px solid var(--line);padding-top:12px}
.switch{display:inline-flex;align-items:center;gap:8px;background:none;border:0;padding:4px;cursor:pointer;font:inherit;font-weight:700}
.switch i{width:48px;height:28px;border-radius:99px;background:var(--line);position:relative;flex:none}
.switch i::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:var(--panel);transition:left .15s}
.switch[aria-checked="true"] i{background:var(--ok)}
.switch[aria-checked="true"] i::after{left:23px}
.switch:disabled{cursor:not-allowed;opacity:.6}
.t-timer{background:var(--ink);color:var(--bg);border:0;box-shadow:inset 0 -6px 0 var(--sun);justify-content:space-between}
.t-clock{font:600 clamp(68px,10vw,150px)/1 var(--mono);font-variant-numeric:tabular-nums;letter-spacing:-.03em;margin:0}
.t-timer.over .t-clock{color:var(--sun)}
.t-durs{display:flex;gap:8px;flex-wrap:wrap}
.t-dur{min-height:48px;min-width:5.6em;padding:8px 12px;border-radius:12px;border:2px solid currentColor;background:transparent;color:inherit;font:700 18px/1 var(--body);cursor:pointer}
.t-dur[aria-pressed="true"]{background:var(--sun);color:var(--sun-ink);border-color:var(--sun)}
.t-dur:focus-visible{outline:3px solid var(--sun);outline-offset:2px}
.t-timer .btn.ghost{color:inherit;border-color:currentColor}
.t-plan{border-collapse:collapse;width:100%}
.t-plan th,.t-plan td{text-align:left;vertical-align:top;padding:8px 6px;border-bottom:1px solid var(--line)}
.t-plan td:first-child{font:600 1em/1.3 var(--mono);white-space:nowrap;width:4.5em}
.t-rooms{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
@media (max-width:860px){.t-rooms{grid-template-columns:minmax(0,1fr)}}
.t-room{background:var(--panel);border:1px solid var(--line);border-top:6px solid var(--teal);border-radius:16px;padding:18px 20px;display:flex;flex-direction:column;gap:10px;min-width:0}
.t-room h3{font:800 clamp(20px,2vw,26px)/1.15 var(--display);font-stretch:108%}
.t-k{font:600 13px/1.3 var(--mono);text-transform:uppercase;letter-spacing:.06em;color:var(--teal);margin:0}
.t-key dl{margin:0;display:flex;flex-direction:column;gap:6px}
.t-key dl div{display:grid;grid-template-columns:minmax(7em,1fr) minmax(0,1fr);gap:4px 12px}
.t-key dt{color:var(--muted);font-size:.9em}.t-key dd{margin:0;font-weight:700;overflow-wrap:anywhere}
details.t-key summary{cursor:pointer;color:var(--teal);font-weight:700;min-height:44px;display:flex;align-items:center}
.t-closing{font:700 clamp(20px,2vw,28px)/1.3 var(--body)}
.t-fb{display:flex;flex-direction:column;gap:14px;max-width:760px}
.t-fb .opts{grid-template-columns:repeat(auto-fit,minmax(min(100%,160px),1fr))}
.t-two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
@media (max-width:520px){.t-two{grid-template-columns:minmax(0,1fr)}}
.sheet{display:none}
/* landing */
.l-hero{display:flex;flex-direction:column;gap:14px;padding-top:12px}
.l-test{background:var(--warn-soft);border-left:5px solid var(--sun);border-radius:12px;padding:14px 16px;font-size:17px;max-width:70ch}
.l-cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
@media (max-width:860px){.l-cards{grid-template-columns:minmax(0,1fr)}}
.l-card{background:var(--panel);border:1px solid var(--line);border-top:6px solid var(--teal);border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:10px;min-width:0}
.l-card.soon{background:transparent;border-style:dashed;border-top-color:var(--line)}
.l-card h3{font:800 22px/1.15 var(--display);font-stretch:108%}
.l-card .btn{align-self:flex-start;margin-top:auto}
.l-steps{border-collapse:collapse;width:100%;max-width:760px}
.l-steps td{padding:8px 6px;border-bottom:1px solid var(--line);vertical-align:top}
.l-steps td:first-child{font:600 15px/1.4 var(--mono);white-space:nowrap;width:5em}
.prose{max-width:70ch;display:flex;flex-direction:column;gap:12px}
.prose ul{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px}
.prose table{border-collapse:collapse;width:100%}
.prose th,.prose td{text-align:left;vertical-align:top;padding:8px 6px;border-bottom:1px solid var(--line)}
footer.foot{border-top:1px solid var(--line);padding-top:14px;color:var(--muted);font-size:14.5px;display:flex;flex-wrap:wrap;gap:8px 18px}
@media (max-width:700px){.esc-intro{grid-template-columns:minmax(0,1fr)}.esc-cards{grid-template-columns:minmax(0,1fr)}.esc-stats div{padding:10px 12px}.esc-stats dd{font-size:22px}}
@media (max-width:400px){.esc-letter{padding:16px 14px}.esc-stats{grid-template-columns:minmax(0,1fr)}}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) :is(.esc-hud,.esc-stats div,.esc-mapn,.t-timer){background:var(--panel);color:var(--ink);border:2px solid var(--line)}}
:root[data-theme="dark"] :is(.esc-hud,.esc-stats div,.esc-mapn,.t-timer){background:var(--panel);color:var(--ink);border:2px solid var(--line)}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
@media print{
  body{background:#fff;color:#000}
  .btn,.switch,.t-durs,header.top button{display:none!important}
  body.print-sheet .wrap>*:not(.sheet){display:none!important}
  body.print-sheet .sheet{display:block!important;font-size:12pt}
  body.print-plan .wrap>*:not(.print-me):not(.esc-win){display:none!important}
  body.print-plan .esc-win>*:not(.print-me){display:none!important}
  body.print-plan .esc-win{display:block!important}
  body.print-plan .print-me>*:not(.plan-out){display:none!important}
  .sheet h1{font-size:20pt}.sheet h2{font-size:14pt;margin-top:10pt}
  .sheet table{border-collapse:collapse;width:100%}.sheet td,.sheet th{border-bottom:1px solid #999;padding:4pt;text-align:left;vertical-align:top}
}
/* v2: language switch, outdated banner, paper version, teacher disclaimer */
.langs{display:inline-flex;gap:4px;align-items:center;flex-wrap:wrap}
.langs .lab{font:600 12px/1.2 var(--mono);text-transform:uppercase;letter-spacing:.06em;color:var(--muted);margin-right:4px}
.langs button{min-height:36px;padding:4px 10px;border-radius:8px;border:1.5px solid var(--line);background:var(--panel);font-weight:700;cursor:pointer}
.langs button[aria-pressed="true"]{background:var(--teal);border-color:var(--teal);color:var(--teal-ink)}
.langs button:focus-visible{outline:3px solid var(--sun);outline-offset:2px}
.banner{background:var(--warn-soft);border:2px solid var(--warn);border-radius:12px;padding:10px 14px;font-weight:700}
.t-choice{display:flex;flex-direction:column;gap:10px;border:2px solid var(--sun);border-radius:14px;padding:14px 16px}
.t-choice .q{font-weight:700;font-size:1.05em}
.t-choice button[aria-pressed="true"]{background:var(--teal);color:var(--teal-ink);border-color:var(--teal)}
.t-join{display:flex;flex-direction:column;gap:6px}
.t-join .big{font:700 clamp(20px,2.4vw,32px)/1.2 var(--mono);overflow-wrap:anywhere}
.t-disc{font-size:14.5px;color:var(--muted);border-top:1px solid var(--line);padding-top:12px}
.paper,.paper-key{display:none}
.paper .pq{break-inside:avoid;margin:8pt 0}
.paper .box{display:inline-block;min-width:3.5em;border-bottom:1.5px solid #000;margin-left:6px}
@media print{
  @page{size:A4;margin:14mm}
  /* S5 (G4): two separate prints. Pupil pages never carry the answer pages or the lock code. */
  body.print-paper .wrap>*:not(.paper){display:none!important}
  body.print-paper .paper{display:block!important;font-size:11.5pt}
  body.print-paper-key .wrap>*:not(.paper-key){display:none!important}
  body.print-paper-key .paper-key{display:block!important;font-size:11pt}
  .paper .lockp{break-inside:avoid;margin-top:14pt;padding-top:8pt;border-top:1.5px solid #000}
  /* stem G4 E8, sfmbo E9: a question (with its options, answer line and the room's digit line) never splits over two pages */
  .paper .pq,.paper .p-digit,.paper .paper-opts li{break-inside:avoid;page-break-inside:avoid}
  .paper-key table{border-collapse:collapse;width:100%}.paper-key td{border-bottom:1px solid #999;padding:4pt;vertical-align:top}
  .paper-key h1{font-size:18pt}.paper-key h2{font-size:13pt;margin:10pt 0 4pt;break-after:avoid}.paper-key table{break-inside:avoid}
  .paper h1,.paper h2{break-after:avoid}.paper img,.paper table{max-width:100%}
  .paper .esc-letter,.paper .esc-doc,.paper .esc-phone,.paper .esc-listing,.paper .esc-contract{max-width:none!important;width:100%;padding:8pt 10pt!important}
  .paper p{margin:3pt 0}.paper .esc-phone *{margin-top:0}.paper .p-digit{margin-top:8pt;padding-top:4pt;border-top:1px dashed #666}
  .paper{font-size:10.5pt!important}
  .paper .esc-slip dd{white-space:normal;overflow-wrap:anywhere;text-align:right;flex:1 1 55%}.paper .esc-slip dt{flex:0 1 38%}.paper .esc-slip dl div{flex-wrap:wrap}
  .paper .room{break-before:page}.paper .room:first-of-type{break-before:auto}
  .paper .esc-letter,.paper .esc-doc,.paper .esc-phone{box-shadow:none;border:1px solid #999;margin:6pt 0;break-inside:avoid}
}

.esc-legend{margin:6px 0 0;font-size:14.5px;color:var(--muted)}
.esc-src{margin:6px 0 0;font-size:13.5px;color:var(--muted);overflow-wrap:anywhere}
.t-src{margin:0;padding-left:20px;font-size:14.5px}
.t-src li{margin:4px 0;overflow-wrap:anywhere}
@media (max-width:560px){.esc-slip dd{white-space:normal;overflow-wrap:anywhere;text-align:right}.esc-chk-t{table-layout:fixed;font-size:14.5px}.esc-chk-t th,.esc-chk-t td{overflow-wrap:anywhere;padding:6px 4px}.esc-slip dl div{flex-wrap:wrap}}
/* Document tables with a header row (any number of columns) and the teacher answer sheet: wide tables scroll inside their own box, never the page. */
.esc-tscroll{max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;margin:6px 0}
.esc-tscroll:focus-visible{outline:3px solid var(--teal);outline-offset:2px}
.esc-grid,.t-ans{border-collapse:collapse;width:100%}
.esc-grid{min-width:max-content}.t-ans{min-width:34em}
.esc-grid th,.esc-grid td,.t-ans th,.t-ans td{text-align:left;vertical-align:top;padding:6px 10px 6px 4px;border-bottom:1px solid var(--line)}
.esc-grid th,.esc-grid td{white-space:nowrap}
.esc-grid thead th,.t-ans thead th{font:700 12.5px/1.3 var(--mono);color:var(--muted);border-bottom:2px solid var(--ink)}
.esc-grid tbody th{font-weight:600}
.esc-grid tr.total th,.esc-grid tr.total td{font-weight:800;border-top:2px solid var(--ink)}
.esc-grid tr.ln.point{outline:3px solid var(--sun);outline-offset:-3px;background:var(--warn-soft)}
.esc-grid tr.ln.point::before{content:none}
.esc-grid tr.ln.point th:first-child::before{content:"Kijk hier";display:inline-block;margin-right:8px;font:700 12px/1 var(--mono);text-transform:uppercase;letter-spacing:.05em;background:var(--sun);color:var(--sun-ink);padding:4px 7px;border-radius:99px}
@media print{.esc-tscroll{overflow:visible}.t-ans{min-width:0}}
/* v3: review fixes (lock on one row, pointer badge, answers hidden from the board, stopping the escape, smartboard) */
.esc-dial{flex-wrap:nowrap}
.esc-digit{flex:1 1 0;min-width:0;max-width:84px}
.esc-digit input{min-width:0}
.esc-cards>.esc-card:last-child:nth-child(odd){grid-column:1/-1}
.ln.point::before{white-space:nowrap;flex:none}
.esc-web dl div.ln.point::before{content:none}
.esc-web .ln.point dt::before{content:"Kijk hier";display:inline-block;margin-right:8px;font:700 12px/1 var(--mono);text-transform:uppercase;letter-spacing:.05em;background:var(--sun);color:var(--sun-ink);padding:4px 7px;border-radius:99px;white-space:nowrap;vertical-align:2px}
.t-room h3 .t-k{display:block;margin-bottom:2px}
details.t-key summary{flex-wrap:wrap;gap:4px 10px}
.t-warn{font:700 12px/1.2 var(--mono);text-transform:uppercase;letter-spacing:.05em;background:var(--stop-soft);color:var(--stop);border-radius:99px;padding:5px 9px;white-space:nowrap}
details.t-secret[open]{border:2px solid var(--stop);border-radius:14px;padding:4px 14px 14px;display:flex;flex-direction:column;gap:10px}
.t-lockcode{font-size:1.1em}
.t-chk{border-collapse:collapse;width:100%;table-layout:fixed}
.t-chk th,.t-chk td{text-align:left;vertical-align:top;padding:6px 8px 6px 4px;border-bottom:1px solid var(--line);overflow-wrap:anywhere}
.t-chk thead th{font:700 12.5px/1.3 var(--mono);color:var(--muted);border-bottom:2px solid var(--ink)}
.t-stop{display:flex;flex-direction:column;gap:12px;border:3px solid var(--sun);border-radius:16px;padding:16px 18px;background:var(--warn-soft)}
.t-timer .btn.t-stopbtn{background:var(--sun);color:var(--sun-ink);border-color:var(--sun)}
.t-timer .btn.t-stopbtn[aria-pressed="true"]{background:transparent;color:inherit;border-color:currentColor}
.esc-timeup{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 16px;background:var(--teal-soft);border:2px solid var(--teal);border-radius:14px;padding:12px 16px;font-size:17px}
.esc-stopbar{display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px 12px;color:var(--muted);font-size:14.5px;border-top:1px solid var(--line);padding-top:12px}
details.esc-recap{border:1px solid var(--line);border-radius:12px;padding:6px 12px 10px;background:var(--sunk)}
details.esc-recap summary{cursor:pointer;font-weight:700;min-height:40px;display:flex;align-items:center}
details.esc-recap dl{margin:4px 0 0;display:flex;flex-direction:column;gap:8px}
details.esc-recap dt{font-size:14.5px;color:var(--muted)}
details.esc-recap dd{margin:0;font-weight:700;overflow-wrap:anywhere}
.paper-opts{list-style:none;padding-left:0;margin:4pt 0}
/* Smartboard: the pupil view widens to about 1400 px with larger type; the teacher board (code, link, QR, timer) fits one screen. */
@media (min-width:1600px){
  body[data-view="pupil"] .wrap{zoom:1.2}
  body[data-view="teacher"] .wrap{max-width:1840px;padding-block:14px 48px}
  .t-view{font-size:22px;gap:18px}
  .t-top{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);align-items:start}
  .t-top.started .t-startc{display:grid;grid-template-columns:minmax(0,1fr) auto;column-gap:28px;align-content:start}
  .t-top.started .t-startc>*{grid-column:1}
  .t-top.started .t-startc>.t-link{grid-column:2;grid-row:1/span 3;align-self:start;grid-template-columns:minmax(0,1fr)}
  .t-top.started .t-startc>.t-join{grid-column:1/-1}
  .t-top.started .t-qr svg{width:300px}
  .t-steps li{font-size:26px}
  .t-code{font-size:28px}
  .t-join .big{font-size:40px}
  .t-clock{font-size:180px}
}
@media print{.esc-stopbar,.esc-timeup{display:none!important}}
/* Rule box ("Regels"): the room's rules next to every question. Not a document: no paper look, a teal frame and a "!" mark. */
.esc-rules-box{background:var(--teal-soft);border:2px solid var(--teal);border-radius:12px;padding:10px 14px 12px;min-width:0;overflow-wrap:anywhere}
.esc-rules-h{margin:0 0 6px;display:flex;align-items:center;gap:8px;font:700 13px/1.3 var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--teal)}
.esc-rules-ic{width:22px;height:22px;border-radius:50%;background:var(--teal);color:var(--teal-ink);display:inline-grid;place-items:center;font:800 14px/1 var(--display);flex:none}
.esc-rules-box ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:4px}
.esc-rules-box li{padding:3px 6px;border-radius:6px;font-size:15.5px;line-height:1.42}
.esc-rules-box li b{font-weight:700}
.esc-situ .ln.point{border-radius:4px;padding:1px 3px;color:var(--ink)}
.esc-introline{border-left:3px solid var(--line);padding-left:10px}
/* Lesson plan: lesson minutes, length, and the stop as a moment */
.t-plan td:nth-child(2){white-space:nowrap}
.t-plan tr.t-moment td{background:var(--stop-soft)}.t-plan tr.t-moment td:first-child{font-weight:700}
.t-plan tr.t-moment td:nth-child(2){font:600 12px/1.3 var(--mono);text-transform:uppercase;letter-spacing:.05em;color:var(--stop)}
.t-needs{margin:12px 0 0}
.t-tip,.t-care{margin-top:12px;border-radius:8px;padding:8px 12px}
.t-tip{background:var(--sunk);border-left:4px solid var(--teal)}.t-care{background:var(--warn-soft);border-left:4px solid var(--warn)}
.t-tip p,.t-care ul{margin:0}.t-care ul{padding-left:20px}
.t-tip-h,.t-care-h{margin:0 0 2px!important;font:600 12px/1.3 var(--mono);letter-spacing:.05em;text-transform:uppercase;color:var(--muted)}
@media print{.paper .esc-rules-box,.sheet .t-tip,.sheet .t-care{border:1px solid #999;background:none;break-inside:avoid}.sheet .s-plan tr.t-moment td{font-weight:700}}

.opts-hint{margin:0 0 8px;font-size:12px;line-height:1.4;color:var(--muted)}
.esc-slip dd.dd-prose{font:400 16px/1.55 var(--body);font-variant-numeric:normal;text-align:left;flex:1 1 100%}.esc-slip .row-prose dt{flex:1 1 100%;font-weight:600}
/* Plan slip: pupil end-screen card and the teacher's print-only slips (one A4, cut lines between the slips) */
.slip-card .slip-fields{display:flex;flex-direction:column;gap:12px}
.slip-card .slip-note{border-left:4px solid var(--teal);padding-left:12px}
.slip-hint{font-weight:400;color:var(--muted)}
.slips{display:none}
@media print{
  body.print-slips .wrap{padding:0;margin:0;max-width:none;display:block}
  body.print-slips .wrap>*:not(.slips){display:none!important}
  body.print-slips .slips{display:grid!important;height:266mm;width:100%;break-inside:avoid;font-size:12pt;line-height:1.3;color:#000;background:#fff}
  .slips-n1{grid-template-rows:1fr}.slips-n2{grid-template-rows:repeat(2,1fr)}.slips-n3{grid-template-rows:repeat(3,1fr)}.slips-n4{grid-template-rows:repeat(4,1fr)}
  .slip-cell{box-sizing:border-box;padding:5mm 6mm 4mm;min-height:0;display:block}
  .slip-cell:not(:last-child){border-bottom:.4mm dashed #444}
  .slip-h{font:700 16pt/1.2 var(--body);margin:0}
  .slip-i{margin:1.5mm 0 0;font-size:11pt}
  .slip-f{margin-top:3.2mm}
  .slip-r{display:flex;align-items:flex-end;gap:0 2.5mm;min-height:10.5mm}
  .slip-l{flex:0 1 auto;line-height:1.25;padding-bottom:.8mm}
  .slip-hint{font-size:11pt;font-weight:400;color:#222}
  .slip-w{flex:1 1 30mm;min-width:30mm;border-bottom:.3mm solid #000;height:10.5mm}
  .slip-hb{margin:1.2mm 0 0;line-height:1.25}
  .slip-x{display:block;border-bottom:.3mm solid #000;height:10.5mm}
  .slip-foot{margin:4mm 0 0;font-size:11pt;line-height:1.3;color:#222}
}
/* Teacher extras: audience lines, closed per-room detail, question and answer block */
.t-aud{border-left:4px solid var(--teal);padding:2px 0 2px 14px;margin:0 0 14px}.t-aud p{margin:4px 0}
.t-detail{margin:8px 0}.t-detail summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}.t-detail p{margin:6px 0}.t-detail summary{list-style:none;gap:8px}.t-detail summary::-webkit-details-marker{display:none}.t-detail summary::before{content:'';flex:none;width:0;height:0;border-left:8px solid currentColor;border-top:6px solid transparent;border-bottom:6px solid transparent;transition:transform .15s}.t-detail[open]>summary::before{transform:rotate(90deg)}.t-detail summary h2{margin:0}
.t-faq{display:flex;flex-direction:column;gap:12px;margin:0}.t-faq dt{font-weight:700}.t-faq dd{margin:2px 0 0}
@media print{.t-detail,.t-aud{display:none}}
/* Paper version: a wide document table wraps inside the page instead of running off the edge */
@media print{.paper .esc-grid{min-width:0;font-size:9.5pt}.paper .esc-grid th,.paper .esc-grid td{white-space:normal;padding:3pt 5pt 3pt 2pt}.paper .esc-grid thead th{font-size:8.5pt}}

/* ===== v3 (7 Nov 2026): Klasresultaten, teacher kit, projection mode, confidence and wish taps, wide tables ===== */
/* S7 (G4): document tables wrap; a table with 4 or more columns becomes one block per row in a narrow box, so every column stays visible */
.esc-grid{min-width:0}
.esc-grid th,.esc-grid td{white-space:normal;overflow-wrap:break-word}
.esc-tscroll{container-type:inline-size}
@container (max-width:620px){
  .esc-grid.wide thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}
  .esc-grid.wide,.esc-grid.wide tbody,.esc-grid.wide tr,.esc-grid.wide th,.esc-grid.wide td{display:block;width:auto}
  .esc-grid.wide tr{border-bottom:1px solid var(--line);padding:6px 2px}
  .esc-grid.wide tbody th{border:0;padding:2px 4px 4px;font-size:1.02em}
  .esc-grid.wide td{border:0;padding:1px 4px;display:grid;grid-template-columns:minmax(6.5em,38%) minmax(0,1fr);gap:2px 10px}
  .esc-grid.wide td::before{content:attr(data-h);font:600 12.5px/1.5 var(--mono);color:var(--muted)}
}
@container (max-width:780px){
  .esc-grid.wide.c5 thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}
  .esc-grid.wide.c5,.esc-grid.wide.c5 tbody,.esc-grid.wide.c5 tr,.esc-grid.wide.c5 th,.esc-grid.wide.c5 td{display:block;width:auto}
  .esc-grid.wide.c5 tr{border-bottom:1px solid var(--line);padding:6px 2px}
  .esc-grid.wide.c5 tbody th{border:0;padding:2px 4px 4px;font-size:1.02em}
  .esc-grid.wide.c5 td{border:0;padding:1px 4px;display:grid;grid-template-columns:minmax(6.5em,38%) minmax(0,1fr);gap:2px 10px}
  .esc-grid.wide.c5 td::before{content:attr(data-h);font:600 12.5px/1.5 var(--mono);color:var(--muted)}
}
@media print{.esc-tscroll{container-type:normal}}
/* end check: optional confidence; end screen: optional topic wish */
fieldset.conf{margin-top:10px;border-top:1px dashed var(--line);padding-top:8px}
fieldset.conf legend{font-weight:700;font-size:15px}
fieldset.conf legend small,fieldset.wish legend small{font-weight:400;color:var(--muted)}
.conf-opts{display:flex;flex-wrap:wrap;gap:8px}
label.opt.conf-opt{min-height:44px;padding:6px 12px;font-size:15px}
fieldset.wish{margin-top:12px}
.wish-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:8px}
.tap.wish-tap{font:700 15px/1.25 var(--body);text-align:left;padding:8px 12px}
.tap[aria-pressed="true"]{background:var(--teal);color:var(--teal-ink);border-color:var(--teal)}
/* N4 (G4): the teacher timer at 00:00 */
.t-timer.over{box-shadow:inset 0 0 0 6px var(--sun)}
.t-over{margin:0;align-self:flex-start;background:var(--sun);color:var(--sun-ink);font:800 clamp(18px,1.8vw,24px)/1.2 var(--display);padding:8px 14px;border-radius:10px}
/* Klasresultaten */
.t-res{border:3px solid var(--teal)}
#tres-body{display:flex;flex-direction:column;gap:14px}
.t-res-lead{font:700 clamp(18px,1.7vw,23px)/1.3 var(--body);margin:0}
.t-res .t-room p{margin:0}
.t-resno{margin:0}
.t-dev{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}
/* Klaar in 15 minuten */
.qs-top{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap}
.qs-top>div:first-child{flex:1 1 320px;min-width:0}
.qs-clock{flex:0 0 auto;background:var(--sunk);border-radius:14px;padding:10px 14px;display:flex;flex-direction:column;gap:6px}
.qs-time{font:600 40px/1 var(--mono);font-variant-numeric:tabular-nums;margin:0}
.qs-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px}
.qs-steps li{display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px;align-items:start;border:1px solid var(--line);border-radius:12px;padding:10px 14px}
.qs-steps li.done{background:var(--ok-soft);border-color:var(--ok)}
.qs-steps input[type=checkbox]{width:24px;height:24px;margin-top:4px;accent-color:var(--teal)}
.qs-steps label{font-weight:700;cursor:pointer}.qs-steps label .t-k{display:inline;margin-right:6px}
.qs-steps p{margin:4px 0 6px;font-size:.92em}
/* Probleem? */
.t-pbs{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:10px}
details.t-pb{border:1px solid var(--line);border-left:6px solid var(--sun);border-radius:12px;padding:6px 14px;background:var(--panel)}
details.t-pb summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center}
details.t-pb p{margin:6px 0}
/* Lesverslag */
.t-vs fieldset{border:0;padding:0;margin:0;display:flex;flex-direction:column;gap:8px}
.t-vs legend{font-weight:700;margin-bottom:6px}.t-vs legend small,.t-vs .field small{font-weight:400;color:var(--muted)}
.t-vs .t-two{align-items:end}
.vs-in{display:flex;flex-direction:column;gap:12px;max-width:820px}
.vs-out{border:1px solid var(--line);border-radius:12px;padding:12px 16px;background:var(--sunk);max-width:820px}
.vs-text p{margin:2px 0}.vs-text h3{font:800 18px/1.25 var(--display);margin:0 0 6px}
.vs-out ul.err{margin:0 0 8px;padding-left:18px}
@media print{
  body.print-verslag .wrap>*:not(.t-view){display:none!important}
  body.print-verslag .t-view>*:not(#tvs){display:none!important}
  body.print-verslag #tvs>*:not(.vs-out){display:none!important}
  body.print-verslag #tvs{border:0;padding:0}
  body.print-verslag .vs-out{border:0;background:none;padding:0;font-size:12pt;max-width:none}
  body.print-verslag .vs-out ul.err{display:none}
}
/* Projectiemodus: one board screen; fits 1280x720 and 1366x768 without scrolling, larger on 1920x1080 */
body[data-view="proj"] .wrap{max-width:none;padding-block:12px 12px;gap:10px}
.p-view{display:flex;flex-direction:column;gap:12px;min-height:calc(100vh - 24px)}
.p-head{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap}
.p-h1{font:800 clamp(24px,2.6vw,44px)/1.05 var(--display);font-stretch:110%;margin:0}
.p-main{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.95fr) minmax(0,1fr);gap:14px;align-items:stretch;flex:1}
.p-timer{border-radius:20px;padding:16px 18px;display:flex;flex-direction:column;gap:12px;justify-content:flex-start}
.p-timer .t-clock{font-size:clamp(84px,min(11vw,22vh),220px)}
.p-stop{color:var(--ink);padding:10px 14px}.p-stop h2{font:800 22px/1.1 var(--display)}.p-stop .t-steps li{font-size:clamp(16px,1.5vw,24px)}
.p-join{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:16px;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;min-width:0}
.p-qr svg{display:block;width:clamp(150px,min(17vw,34vh),330px);height:auto;border-radius:8px;forced-color-adjust:none}
.p-code p{margin:0}.p-codev{font:700 clamp(40px,4.6vw,80px)/1 var(--mono);letter-spacing:.14em;color:var(--teal)}
.p-go{font-size:clamp(16px,1.4vw,24px);overflow-wrap:anywhere}.p-go b{font-family:var(--mono)}
.p-wait{font:700 20px/1.35 var(--body)}
.p-side{background:var(--panel);border:1px solid var(--line);border-radius:20px;padding:16px 18px;display:flex;flex-direction:column;gap:10px;min-width:0}
.p-rules{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:4px;font:700 clamp(16px,1.4vw,24px)/1.3 var(--body)}
.p-rh{font:800 clamp(16px,1.3vw,22px)/1.1 var(--display);margin:4px 0 0}
.p-rooms{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.p-rooms li{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:6px 10px;font-size:clamp(15px,1.25vw,21px)}
.p-rooms li.now{background:var(--sun);color:var(--sun-ink);border-color:var(--sun);font-weight:700}
.p-rooms li.past{opacity:.6}
.p-rn{width:1.7em;height:1.7em;border-radius:50%;background:var(--teal);color:var(--teal-ink);display:grid;place-items:center;font:800 .9em/1 var(--display)}
.p-ru{font:600 .9em/1.2 var(--mono)}
.p-prob{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:12px}
.p-note{font-size:14px;color:var(--muted);margin:0}
@media (max-width:1100px){.p-main{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.p-side{grid-column:1/-1}}
@media (max-width:700px){.p-main{grid-template-columns:minmax(0,1fr)}}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .p-timer{background:var(--panel);color:var(--ink);border:2px solid var(--line)}}
:root[data-theme="dark"] .p-timer{background:var(--panel);color:var(--ink);border:2px solid var(--line)}
@media print{.t-res,.t-resno,.qs,.t-prob,.t-dev{display:none!important}}

/* ===== Optional lesson features (Werkproef, 7 Nov 2026; default off): reveal card, circling gate, Beroepenblad print, circle rows on the slip ===== */
.esc-revealv .esc-a{max-width:780px}
.esc-reveal .esc-reveal-h{margin:14px 0 6px;font-size:18px}
.esc-reveal-l{margin:0 0 10px;padding-left:22px;display:flex;flex-direction:column;gap:8px}
.esc-reveal-l li{font-size:17px;line-height:1.45}
.esc-reveal-n{margin:0 0 12px;font-size:14.5px;line-height:1.45;color:var(--muted)}
.esc-gate{border-left:4px solid var(--teal)}
.bblad{display:none}
@media print{
  body.print-bblad .wrap>*:not(.bblad){display:none!important}
  body.print-bblad .bblad{display:block!important;font-size:11.5pt;line-height:1.35;color:#000;background:#fff}
  .bblad h1{font-size:17pt;margin:0 0 4pt}.bblad .bb-i{margin:0 0 6pt}
  .bblad .bb-room{break-inside:avoid;border-top:.4mm dashed #444;padding-top:4pt;margin-top:6pt}
  .bblad h2{font-size:13pt;margin:0 0 2pt}.bblad ul{margin:2pt 0;padding-left:16pt}.bblad li{margin:1.5pt 0}
  .bblad .bb-src,.bblad .bb-n{font-size:9.5pt;color:#222;margin:2pt 0}
  .slip-c{display:flex;align-items:center;flex-wrap:wrap;gap:0 4mm;min-height:8.5mm;margin-left:5mm}.slip-c.slip-ci{margin-left:0;min-height:0;padding-bottom:.5mm}.slip-fc .slip-l{flex:0 0 40mm}.slip-fc .slip-c:not(.slip-ci){margin-left:42.5mm}
  .slip-cl{min-width:24mm;font-size:11.5pt}
  .slip-o{display:inline-block;border:.3mm solid #000;border-radius:1.5mm;padding:1mm 3.5mm;font-size:11.5pt;line-height:1.2}
}

/* Engine-wide fixes (7 Nov 2026, insurance gate G4 S1): a long single word in an answer (such as "Aansprakelijkheidsverzekering") wraps instead of being cut off */
.esc-card,label.opt,.esc-right,.esc-recap dd,.esc-explain,.esc-cluetext,.paper-opts li,.t-key dd{overflow-wrap:anywhere;hyphens:auto}
/* Test run 2 (17 Nov 2026): browsers with Dutch hyphenation split short words ("aan-gifte", "verhuur-der") in a 360 px answer card. Only words of 13 letters or more may get a hyphen; shorter words stay whole (E1). */
.esc-card,label.opt,.esc-right,.esc-recap dd,.esc-explain,.esc-cluetext,.paper-opts li,.t-key dd{hyphenate-limit-chars:13 6 6}
.esc-card>span,label.opt>span{min-width:0}
.esc-parts{display:block}.esc-part{display:block;padding-left:1.1em;text-indent:-1.1em}.esc-part::before{content:"\2022\00a0\00a0"}

/* Engine backlog (7 Nov 2026, G4 playtests) */
/* Euro amounts never break after the sign: keepEuro() in engine.js wraps "€ 2.140" in .eur */
.eur{white-space:nowrap}
/* Teacher timer card keeps its own height, also at 00:00 (it no longer stretches to the Start card) */
.t-top>.t-timer{align-self:start}
/* Audience lines: the first in view, the rest behind "Meer over deze les" */
.t-aud-more summary{cursor:pointer;font-weight:700;color:var(--teal);margin:4px 0}
.t-aud-more[open] summary{margin-bottom:6px}
/* Room header at phone width: the title gets the whole first row and a size that fits whole words (no break inside a word at 360 px) */
.esc-h1{hyphens:manual}
@media (max-width:640px){
  .esc-hud{grid-template-columns:minmax(0,1fr) auto}
  .esc-hud-t{grid-column:1/-1;grid-row:1}
  .esc-slots{grid-column:1;grid-row:2}
  .esc-h1{font-size:clamp(19px,6.2vw,26px)}
}
/* Teacher Start card above the fold at 1366 x 768 (mbo G4 N8): before Start the card is the sharing choice and the button, in a compact type size */
.t-choice>p:not(.q),.t-aud p{font-size:16px;line-height:1.45}
.t-top:not(.started){grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)}
@media (max-width:860px){.t-top:not(.started){grid-template-columns:minmax(0,1fr)}}
.t-timer .btn[hidden]{display:none}

/* Persona QA (7 Nov 2026) */
/* Focus ring (m10): a dark ring with a yellow halo on both sides, so the indicator has at least 3:1 on every background: the dark ring on light
   surfaces, the yellow halo on dark ones (HUD, timer card, dark mode), and ring against halo 9:1. One rule for every control. */
:root{--focus-ring:#0b1f26;--focus-halo:#f2b43c}
:focus-visible:not([tabindex="-1"]),label.opt:focus-within{outline:3px solid var(--focus-ring)!important;outline-offset:2px!important;box-shadow:0 0 0 8px var(--focus-halo)!important}
label.opt input:focus-visible{outline:none!important;box-shadow:none!important}
@media (forced-colors:active){:focus-visible:not([tabindex="-1"]),label.opt:focus-within{outline-color:Highlight!important}}
/* Feedback after Controleer lands in view with a little room above it (M2) */
.esc-nudge,.esc-fb,#cluenudge,#lockerr{scroll-margin:14px}
/* Loading line in the page before the script runs (m9): shown after a short delay, so a fast load does not flash it */
.e18-loading{font:600 17px/1.4 var(--body);color:var(--muted);padding:28px 0;display:flex;align-items:center;gap:10px;animation:e18-in .15s .25s both}
.e18-loading::before{content:"";width:14px;height:14px;border-radius:50%;background:var(--sun);flex:none}
@keyframes e18-in{from{opacity:0}to{opacity:1}}
/* "Verder waar je was" (M4) */
.esc-resume{border:2px solid var(--teal);background:var(--teal-soft)}
/* The lock-open moment (m5) */
.esc-opened{align-items:center;text-align:center}
.esc-open-h{font:800 clamp(34px,6vw,64px)/1 var(--display);font-stretch:115%}
/* Gate before the answers (M5) */
.t-gate{display:flex;flex-direction:column;align-items:flex-start;gap:10px;margin-top:10px;padding:12px 14px;border:2px solid var(--stop);border-radius:12px;background:var(--stop-soft)}
.t-keybody[hidden]{display:none}
.t-keybody:focus{outline:none}
/* Class code, short link and QR first on the started teacher card (m1) */
.t-joinfirst{display:flex;flex-direction:column;gap:12px}
@media (min-width:1600px){.t-top.started .t-joinfirst{display:contents}
  .t-top.started .t-joinfirst>*{grid-column:1;align-self:start}.t-top.started .t-joinfirst>.t-link{grid-column:2;grid-row:1/span 3;align-self:start;grid-template-columns:minmax(0,1fr);max-width:340px}}
/* Phone end screen (m6): the start/end check table is one block per question below 560 px; words wrap whole, never inside a word */
@media (max-width:560px){
  .esc-chk-t,.esc-chk-t tbody,.esc-chk-t tr,.esc-chk-t th,.esc-chk-t td{display:block;width:auto}
  .esc-chk-t{table-layout:auto}
  .esc-chk-t thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap}
  .esc-chk-t tr{padding:8px 0;border-bottom:1px solid var(--line)}
  .esc-chk-t th,.esc-chk-t td{border:0;padding:2px 0;overflow-wrap:break-word;word-break:normal;hyphens:manual}
  .esc-chk-t th[colspan]{padding-top:10px;font-family:var(--display);font-size:16px}
  .esc-chk-t td::before{content:attr(data-h) ": ";font-weight:700;color:var(--muted)}
}

/* Rekening G4 playtest (7 Nov 2026) */
/* E1: the card text is one inline flow (span.esc-card-t), so a "€ 250" span inside it is not a flex item of its own and words stay whole */
.esc-card-t{display:block;min-width:0;flex:1 1 auto}
/* E2: on a narrow screen a question shows the prompt, then the answers, hint and rules, then the documents (desktop two columns unchanged) */
@media (max-width:860px){.esc-stage.esc-qv,.esc-stage.esc-qv.nodocs{grid-template-areas:"a" "b" "docs"}}
/* E3: long unbreakable strings in documents (an e-mail address) wrap instead of widening the page */
.esc-letter,.esc-doc,.esc-phone,.esc-web,.esc-letter header b,.esc-letter header span,.esc-intro-l,.esc-cluetext,.esc-situ,.esc-prompt{overflow-wrap:anywhere}
.esc-letter header>*{min-width:0;max-width:100%}

/* Sfmbo G4 E1: tables on a phone. A document table in a narrow box (any number of columns) and the teacher's lesplan and answer tables become one
   block per row with the column names (container query, so it follows the box, not the screen). Whatever still overflows a scroll box shows a shadow
   at the side that scrolls; the page itself never scrolls sideways. */
.esc-tscroll{background:linear-gradient(to right,var(--panel) 30%,transparent) left center/28px 100% no-repeat local,linear-gradient(to left,var(--panel) 30%,transparent) right center/28px 100% no-repeat local,
  radial-gradient(farthest-side at 0 50%,rgba(0,0,0,.22),transparent) left center/12px 100% no-repeat scroll,radial-gradient(farthest-side at 100% 50%,rgba(0,0,0,.22),transparent) right center/12px 100% no-repeat scroll}
@container (max-width:440px){
  .esc-grid thead,.t-plan thead,.t-ans thead{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}
  .esc-grid,.esc-grid tbody,.esc-grid tr,.esc-grid th,.esc-grid td,.t-plan,.t-plan tbody,.t-plan tr,.t-plan td,.t-ans,.t-ans tbody,.t-ans tr,.t-ans td{display:block;width:auto;min-width:0}
  .esc-grid tr,.t-plan tr,.t-ans tr{border-bottom:1px solid var(--line);padding:6px 2px}
  .esc-grid tbody th{border:0;padding:2px 4px 4px;font-size:1.02em}
  .esc-grid td,.t-plan td,.t-ans td{border:0;padding:1px 4px;display:grid;grid-template-columns:minmax(6em,36%) minmax(0,1fr);gap:2px 10px;white-space:normal!important;overflow-wrap:break-word}
  .esc-grid td::before,.t-plan td::before,.t-ans td::before{content:attr(data-h);font:600 12.5px/1.5 var(--mono);color:var(--muted)}
  .t-plan td:first-child{width:auto}
}

/* Stem G4 playtest (8 Nov 2026) */
/* E1: on a phone a question has "Bekijk de documenten" under the prompt and "Terug naar de vraag" after the documents; hidden from 861 px (desktop unchanged) */
.esc-jump,.esc-jumpback{display:none}
@media (max-width:860px){.esc-qv .esc-jump,.esc-qv .esc-jumpback{display:flex;flex-wrap:wrap;gap:8px}}
.esc-docs:focus{outline:0}
/* "Toon waar het staat": the target flashes once after the scroll */
@keyframes e18flash{0%{box-shadow:0 0 0 10px var(--sun)}100%{box-shadow:0 0 0 0 transparent}}
.ln.point.flash{animation:e18flash 1.6s ease-out 1}
@media (prefers-reduced-motion:reduce){.ln.point.flash{animation:none}}
/* E2: chat sender labels (group chats and an optional selfName) */
.esc-from{font:700 13px/1.3 var(--mono);color:var(--teal)}
/* E6: start screen. "Zo werkt het" and the start card side by side from 701 px; on a phone the start card right under the title */
.esc-startrow{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:18px 28px;align-items:start}
@media (max-width:700px){
  .esc-intro,.esc-startrow{display:contents}
  .esc-intro-l{order:1}.esc-startf{order:2}.esc-rules{order:3}.esc-map{order:4}
}
.esc-stat-n{font-size:12.5px;opacity:.9;white-space:nowrap}
/* E7: "Let op (n punten)" right under the Start card, closed */
.t-care.t-care-top{margin-top:0;padding:10px 14px}
.t-care-top>summary{cursor:pointer;font:700 15px/1.4 var(--display)!important;letter-spacing:0;text-transform:none;color:var(--ink)}
.t-care-top[open]>summary{margin-bottom:6px!important}
@media print{.t-care-top{display:none!important}}
.esc-title.long{font-size:clamp(34px,5vw,64px)}

/* Tap targets on small screens (QA 15 Nov 2026): every button, link-button, summary, checkbox and stand-alone link is at least 44 px tall (and wide)
   from 700 px down. Larger screens are unchanged. Links inside a sentence (a "Bron:" line, a privacy sentence) stay inline text. */
@media (max-width:700px){
  .btn.small{min-height:44px;padding:10px 14px}
  .brand{min-height:44px}
  details.esc-recap summary{min-height:44px}
  .t-aud-more summary{padding:10px 0;margin:0}
  .t-aud-more[open] summary{margin-bottom:0}
  .t-care-top>summary{padding:12px 0;margin-top:-10px;margin-bottom:-10px!important}
  .t-care-top[open]>summary{margin-bottom:-4px!important}
  .qs-steps input[type="checkbox"]{transform:scale(1.85);transform-origin:center}
  .t-src a,footer.foot a{display:inline-flex;align-items:center;min-height:44px}
}
/* Testrun 17 Nov 2026. (1) A link wraps only after a slash: each part is an inline block, so "route-18/" never splits into "rout" / "e-18/".
   (2) Projectiemodus: the link pupils must type gets its own line and a larger size (it was 24 px on a 1920 board, smaller than the rules).
   (3) The lock error had no space above it: the focus ring of digit 1 covered the top of the text. (4) "Lees de intro van deze kamer nog eens"
   on every question screen: nudges such as "Hoe oud ben je?" or "Wat weet je uit de intro over Noor?" refer to the room intro. */
.lnk{display:inline-block;max-width:100%}
.p-go b{display:block;font-size:clamp(18px,min(1.8vw,4.4vh),38px);line-height:1.25;margin:2px 0}
#lockerr{margin-top:16px}
.esc-introre{margin:0 0 8px}.esc-introre summary{cursor:pointer;color:var(--teal);font-weight:700;font-size:15px;line-height:22px;padding:5px 0}
.esc-introre summary::marker{color:var(--teal)}.esc-introre p{margin:4px 0 0;border-left:3px solid var(--line);padding-left:10px}
@media (max-width:700px){.esc-introre summary{padding:11px 0}}
@media print{.esc-introre{display:none}}
/* Review 1 Dec 2026. R3: the teacher hint is the last line of the pupil start screen, also on a phone (order). R20: when the script has not started
   5 s after load (an old browser), a hint appears under "Laden…"; a render replaces both lines. CSS only, so it also works when the script cannot run. */
.esc-thint{order:9;margin:0;font-size:14.5px;color:var(--muted)}
.e18-slow{margin:0;font:400 15px/1.4 var(--body);color:var(--muted);animation:e18-slow 5s step-end both}
@keyframes e18-slow{from{visibility:hidden}to{visibility:visible}}
/* E18-READAID2 leeshulp (5 Dec 2026) */html.e18-read #app{zoom:1.25}html.e18-read.e18-read2 #app{zoom:1.5}html.e18-read #app p,html.e18-read #app li,html.e18-read #app td,html.e18-read #app th,html.e18-read #app label,html.e18-read #app legend{line-height:1.75;letter-spacing:.015em;word-spacing:.08em}.e18-ra{display:flex;justify-content:flex-end;gap:6px;max-width:1200px;margin:0 auto;padding:8px 12px 0}.e18-ra[hidden]{display:none}.e18-ra button{font:600 14px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:8px 12px;border-radius:10px;border:2px solid var(--ink,#16323a);background:var(--panel,#fff);color:var(--ink,#16323a);cursor:pointer}.e18-ra button[aria-pressed="true"]{background:var(--ink,#16323a);color:var(--panel,#fff)}.e18-ra button[hidden]{display:none}.e18-ra button:focus-visible{outline:3px solid var(--teal,#0a7d74);outline-offset:2px}@media print{.e18-ra{display:none!important}}.e18-ra-note{flex-basis:100%;margin:2px 0 0;font-size:14px;color:var(--muted,#4d6168)}.e18-ra-note[hidden]{display:none}.esc-swap{margin:.6em 0 0;font-size:.95em}.esc-quick h2{margin-top:0}
/* Route 18 v1.1 (18 Dec 2026), only with the lesson field accuracy: stars (B1), read time (B3), rank card (B1, B10), fx */
.esc-hud.acc{grid-template-columns:minmax(0,1fr) auto auto}
.esc-stars{position:relative;display:flex;align-items:center;justify-content:center;min-width:108px;padding:6px 12px;border-radius:12px;background:var(--sun);color:var(--sun-ink);text-align:center}
.esc-stars>span[aria-hidden]{display:flex;flex-direction:column;align-items:center;line-height:1.15}
.esc-stars b{font:700 21px/1.1 var(--mono);white-space:nowrap;font-variant-numeric:tabular-nums}
.esc-stars small{font:600 12px/1.2 var(--body);white-space:nowrap}
@media (max-width:640px){.esc-hud.acc{grid-template-columns:minmax(0,1fr) auto}.esc-hud.acc .esc-slots{grid-column:1;grid-row:2}.esc-hud.acc .esc-stars{grid-column:2;grid-row:2}}
.r18-st{display:inline-block;width:.95em;height:.95em;vertical-align:-.1em}.r18-st i{display:none}.r18-st svg,.r18-fly svg{display:block;width:100%;height:100%;fill:currentColor}
.esc-star-got{display:inline-flex;align-items:center;gap:8px;align-self:flex-start;padding:6px 14px 6px 10px;border-radius:99px;background:var(--sun);color:var(--sun-ink);font-weight:700;animation:r18pop .4s cubic-bezier(.3,1.6,.5,1) both}
.esc-star-got .r18-st{width:1.3em;height:1.3em}
.r18-ok{width:.78em;height:.78em;margin-right:.28em;animation:r18pop .32s ease-out both}.r18-ok circle{fill:var(--ok)}.r18-ok path{fill:none;stroke:var(--ok-soft);stroke-width:2.8;stroke-linecap:round}
.r18-fly{position:fixed;z-index:60;left:0;top:0;width:36px;height:36px;margin:-18px 0 0 -18px;pointer-events:none}
.r18-fly i{display:block;height:100%;border-radius:50%;background:radial-gradient(closest-side,#f7c64e80,#f7c64e00)}.r18-fly svg{fill:#f7c64e;stroke:#a86f10;stroke-width:1.1}
.esc-stars.r18-mini{position:fixed;z-index:59;top:10px;right:max(12px,calc(50vw - 574px));box-shadow:0 12px 26px -12px #000a}
.r18-pop{animation:r18bump .38s cubic-bezier(.3,1.6,.5,1)}
.r18-pop::after{content:"";position:absolute;inset:-3px;border-radius:15px;border:3px solid var(--sun);animation:r18ring .55s ease-out both}
@keyframes r18bump{40%{transform:scale(1.17)}}
@keyframes r18ring{to{opacity:0;transform:scale(1.3,1.55)}}
@keyframes r18pop{from{opacity:0;transform:scale(.55)}}
@keyframes r18up{from{opacity:0;transform:translateY(16px) scale(.97)}}
.esc-spotrow{gap:6px 12px}.esc-spotrow small{font-size:14px;color:var(--muted)}
.esc-readwait{font-weight:700}
.r18-read{display:flex;align-items:center;gap:12px;align-self:stretch;max-width:440px;padding:7px 14px 7px 7px;border-radius:14px;background:var(--panel)}
.r18-ring{position:relative;flex:none;width:44px;height:44px;border-radius:50%;box-shadow:inset 0 0 0 4px var(--teal-soft);display:grid;place-items:center;font:700 17px/1 var(--mono);color:var(--teal)}
.esc-readbar,.esc-readbar i{position:absolute;inset:0}.esc-readbar i{overflow:hidden;right:50%}.esc-readbar i+i{left:50%;right:0}
.esc-readbar i::before{content:"";position:absolute;inset:0 auto 0 0;width:200%;box-sizing:border-box;border-radius:50%;border:4px solid;border-color:var(--teal) var(--teal) #0000 #0000;transform:rotate(45deg);animation:r18l var(--rd,10s) var(--rdl,0s) linear both}
.esc-readbar i+i::before{left:-100%;border-color:#0000 #0000 var(--teal) var(--teal);animation-name:r18r}
@keyframes r18l{0%,50%{transform:rotate(45deg);opacity:0}50.5%{opacity:1}to{transform:rotate(225deg);opacity:1}}
@keyframes r18r{0%{transform:rotate(45deg);opacity:0}.5%{opacity:1}50%,to{transform:rotate(225deg);opacity:1}}
.r18-read.ok .r18-ring{background:var(--teal);box-shadow:none;animation:r18pop .3s cubic-bezier(.3,1.6,.5,1)}
.r18-read.ok .r18-ring::after{content:"";width:8px;height:15px;border:solid var(--teal-ink);border-width:0 3px 3px 0;transform:translateY(-2px) rotate(45deg)}
.esc-qv .esc-card[aria-disabled="true"]{cursor:not-allowed;opacity:.72}
#opennext[hidden]{display:none}
.esc-rank,.r18-goud{--rk:#f2b43c;--m1:#fff6d6;--m2:#f8d26a;--m3:#e3a82e;--m4:#a56d0e;--m5:#603d05;--rkl:#f6c75a;--rkg:#f2b43c80;--rkr:#f2b43c1f}
.r18-zilver{--rk:#c3cdd3;--m1:#fff;--m2:#e8edf0;--m3:#b4bfc5;--m4:#76838a;--m5:#434d52;--rkl:#dde4e8;--rkg:#cdd8de66;--rkr:#cdd8de1a}
.r18-brons{--rk:#d08a52;--m1:#ffe4cc;--m2:#eba872;--m3:#c77d43;--m4:#874a1c;--m5:#52290c;--rkl:#eca877;--rkg:#d08a527a;--rkr:#d08a521f}
.esc-rank{position:relative;z-index:4;width:min(100%,430px);border-radius:26px;padding:16px 20px 18px;color:#f3f6f5;background:linear-gradient(#1a3c46,#10262f 44%,#0c1e25);border:3px solid var(--rk);box-shadow:inset 0 0 0 5px #10262f,inset 0 0 0 6px #ffffff17,0 28px 50px -24px #000;display:flex;flex-direction:column;align-items:center;gap:7px;text-align:center;align-self:center}
.esc-rank-top{display:flex;align-items:center;gap:8px;font:600 13px/1.2 var(--mono);letter-spacing:.08em;text-transform:uppercase}
.esc-rank-top .mark{width:30px;height:30px;font-size:16px;border-radius:7px}
.esc-rank-title{font:800 clamp(30px,4.4vw,40px)/1 var(--display);font-stretch:118%;text-transform:uppercase;letter-spacing:.01em;color:#f3f6f5}
.r18-award{position:relative;display:grid;place-items:center}
.r18-rays{position:absolute;left:50%;top:60%;width:250px;height:250px;margin:-125px;border-radius:50%;background:repeating-conic-gradient(var(--rkr) 0 8deg,#0000 0 22.5deg);mask:radial-gradient(closest-side,#000 30%,#0000)}
.r18-medal{position:relative;width:124px;height:155px}.r18-medal svg{display:block;width:100%;height:100%}
.r18-medal b{position:absolute;left:6.7%;top:26.7%;width:86.6%;height:69.3%;border-radius:50%;overflow:hidden}
.r18-medal b i{position:absolute;top:-10%;left:-45%;width:34%;height:120%;background:linear-gradient(90deg,#fff0,#fffb,#fff0);transform:translateX(460%) skewX(-16deg)}
.r18-medal .m1{stop-color:var(--m1)}.r18-medal .m2{stop-color:var(--m2)}.r18-medal .m3{stop-color:var(--m3)}.r18-medal .m4{stop-color:var(--m4)}
.r18-medal .lf{fill:var(--m4);opacity:.8}.r18-medal .rg{fill:none;stroke:var(--m4);stroke-width:1;opacity:.45}.r18-medal .st{fill:var(--m5);opacity:.55}.r18-medal .sh{fill:var(--m1)}
.r18-rk{font:800 22px/1 var(--display);font-stretch:118%;letter-spacing:.14em;text-transform:uppercase;color:var(--rkl);margin-top:-2px}
.esc-rank-line{font:700 19px/1.3 var(--body);font-variant-numeric:tabular-nums}
.r18-cnt{counter-reset:r18n var(--n,0)}.r18-cnt::before{content:counter(r18n)}
.esc-rank:not(.anim) .r18-cnt{display:none}.esc-rank.anim .r18-n{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0,0,0,0)}
.esc-rank-stars{display:flex;flex-wrap:wrap;justify-content:center;gap:3px;--ss:clamp(19px,5.4vw,24px)}
.esc-rank-stars i{position:relative;width:var(--ss);height:var(--ss)}
.esc-rank-stars svg{display:block;width:100%;height:100%;fill:#ffffff0d;stroke:#ffffff4d;stroke-width:1.2;stroke-linejoin:round}
.esc-rank-stars svg+svg{position:absolute;inset:0;fill:var(--rk);stroke:var(--m4);stroke-width:.9}
.esc-rank-key{font-size:13.5px;color:#b9cac8;max-width:36ch}
.r18-vault{position:relative;isolation:isolate;overflow:hidden;width:100%;border-radius:28px;padding:clamp(16px,2.4vw,22px) clamp(12px,3vw,28px) clamp(18px,2.6vw,24px);display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;color:#fff;background:radial-gradient(90% 70% at 50% 48%,#1d4550,#0f262e 55%,#081419)}
.r18-glow{inset:-100%;margin:auto;width:540px;height:540px;border-radius:50%;background:radial-gradient(closest-side,var(--rkg),#0000);opacity:.6}
.r18-vault>*{position:relative;z-index:4}.r18-vault .esc-open-h{font-size:clamp(28px,3.6vw,42px)}.r18-vault .lead{color:#c3d3d1}.r18-vault .row{justify-content:center}
.r18-vault .btn.esc-go{background:var(--sun);border-color:var(--sun);color:var(--sun-ink)}.r18-vault .btn:focus-visible{outline-color:#fff}
.r18-stack{display:grid;place-items:center;width:100%;z-index:auto}
.r18-fx{position:absolute;z-index:3;left:50%;top:46%}.r18-fx i{position:absolute;margin:-4px;border-radius:1px;opacity:0}.r18-vault>i{position:absolute;z-index:-1;pointer-events:none}
.r18-lock{position:absolute;z-index:1;inset:-100%;margin:auto;width:20em;height:24em;font-size:12px}
.r18-shk,.r18-lock::before,.r18-lock::after{position:absolute;inset:0;width:100%;height:100%;transform-origin:72% 50%}
.r18-lock::before,.r18-lock::after{content:"";inset:45% 8% 2.5%;width:auto;height:auto;border-radius:2.6em;background:linear-gradient(#ffd877,#f2b43c 55%,#c68714);box-shadow:inset 0 .3em #fff8}
.r18-lock::after{inset:55% 15% 17.5%;border-radius:1.3em;background:#10262f;box-shadow:0 0 0 .3em #7a520880}
.r18-dial{position:absolute;z-index:1;left:18%;top:57.5%;width:64%;height:22.5%;display:flex;gap:.45em}
.r18-dial i{position:relative;flex:1;overflow:hidden;border-radius:.6em;background:linear-gradient(90deg,#08161b,#1e4049 48%,#08161b)}
.r18-dial i::after,.r18-dial i::before{content:"";position:absolute;inset:0;border-radius:inherit;background:linear-gradient(#10262fb3,#10262f00 34% 66%,#10262fb3)}
.r18-dial i::before{z-index:1;background:none;box-shadow:inset 0 0 0 .22em var(--sun);opacity:0;animation:r18lit .25s var(--wl,1s) both}
@keyframes r18lit{to{opacity:1}}
.r18-dial b{display:block;white-space:pre-line;text-align:center;font:2.4em/2.25 sans-serif;color:var(--rk)}
#opennext{scroll-margin-bottom:28px}.r18-open{padding-bottom:20px}
@media (max-width:560px){.r18-lock{font-size:9px}.r18-vault{border-radius:22px;padding-inline:8px}.r18-vault .esc-open-h{font-size:26px}.r18-vault .lead{font-size:15.5px}.esc-rank{padding:14px 12px 16px;gap:6px}.esc-rank-top{font-size:11.5px;letter-spacing:.05em}.r18-medal{width:104px;height:130px}.r18-rays{transform:scale(.84)}.esc-rank-key{font-size:12.5px}.esc-rank-stars{gap:2px;--ss:clamp(16px,5.4vw,22px)}}
/* scene (ms): wheels 150-1100, shackle and burst 1120, card 1640, stars 2280-3400 */
.r18-open.play .r18-shk{animation:r18shk .56s 1.12s both}
@keyframes r18shk{0%{animation-timing-function:cubic-bezier(.2,.9,.3,1)}38%{transform:translateY(-3.6em) rotate(-8deg)}62%{transform:translateY(-2.5em) rotate(-4deg)}to{transform:translateY(-2.8em) rotate(-5deg)}}
.r18-open.play .r18-lock{animation:r18out .3s 1.48s cubic-bezier(.5,0,.75,.3) both}
@keyframes r18out{to{opacity:0;transform:translateY(-1.5em) scale(.86)}}
.r18-open.play .r18-glow{animation:r18glow 1.1s 1.1s ease-out both}
@keyframes r18glow{0%{opacity:0;transform:scale(.35)}28%{opacity:1;transform:scale(1.12)}}
.r18-open.play .esc-open-h{animation:r18up .45s 1.18s cubic-bezier(.2,.9,.3,1.25) both}
.r18-open.play .lead{animation:r18up .4s 2.95s ease-out both}
.r18-vault #opennext{animation:r18up .35s ease-out both}
@keyframes e18cardin{0%{opacity:0;transform:translateY(70px) scale(.55) rotate(-5deg)}12%{opacity:1}70%{transform:translateY(-4px) scale(1.02)}to{opacity:1;transform:none}}
.esc-rank.anim{animation:e18cardin .58s 1.64s cubic-bezier(.25,.75,.35,1) both}
.esc-rank.anim .r18-medal{animation:r18drop .5s 1.7s both}
@keyframes r18drop{0%{opacity:0;transform:translateY(-14px) scale(.6);animation-timing-function:cubic-bezier(.5,0,.9,.6)}10%{opacity:1}45%{transform:translateY(4px) scale(1.06,.96);animation-timing-function:ease-out}70%{transform:translateY(-2px) scale(.99,1.01)}}
.esc-rank.anim .r18-medal i{animation:r18glint .7s 2.25s ease-in-out both}
@keyframes r18glint{from{transform:translateX(0) skewX(-16deg)}}
.esc-rank.anim .r18-rk{animation:r18pop .4s 2s cubic-bezier(.3,1.6,.5,1) both}
.esc-rank.anim .on svg+svg{animation:r18star .34s cubic-bezier(.3,1.7,.5,1) both;animation-delay:inherit}
@keyframes r18star{from{opacity:0;transform:scale(0) rotate(-40deg)}55%{opacity:1}}
.esc-rank.anim .on::after{content:"";position:absolute;inset:-35%;background:linear-gradient(#fff0,#fff,#fff0) 50%/2px 100% no-repeat,linear-gradient(90deg,#fff0,#fff,#fff0) 50%/100% 2px no-repeat;opacity:0;animation:r18spark .42s ease-out both;animation-delay:inherit}
@keyframes r18spark{0%{transform:scale(.2) rotate(-30deg)}40%{opacity:1;transform:none}to{transform:scale(1.2) rotate(30deg)}}
.r18-open.done *{animation:none!important}.r18-open.done .r18-lock,.r18-open.done .r18-fx{display:none}
.r18-hero .esc-won{font:800 clamp(30px,4.6vw,50px)/1.05 var(--display);font-stretch:115%;text-transform:none;letter-spacing:-.01em}
@media (prefers-reduced-motion:reduce){.r18-open,.r18-open *,.esc-rank.anim,.esc-rank.anim *,.esc-star-got,.r18-ok,.r18-ring{animation:none!important}.r18-lock,.r18-fx,.esc-readbar{display:none}}
.p-rooms li.p-after .p-rn{background:var(--sun);color:var(--sun-ink)}

/* Route 18 v1.2 "Het kantoor van de decaan" (pilotafwijking 4), only with the lesson field prologue. No has-selector, no container queries (Chrome 90). */
.v12-pro{display:flex;flex-direction:column;gap:12px;max-width:760px}.v12-pro h1{margin:0;font:800 clamp(28px,4vw,40px)/1.1 var(--display);font-stretch:112%}
.v12-pro p{margin:0}.v12-pro dl{display:grid;gap:10px;margin:4px 0 0}.v12-pro dl div{padding:10px 14px;border-radius:12px;background:var(--sunk)}
.v12-pro dt{font-weight:700}.v12-pro dd{margin:2px 0 0}
.v12-startline{margin:0 0 4px;padding:10px 14px;border-left:5px solid var(--sun);border-radius:8px;background:var(--panel);font-weight:600}
.v12-task{margin:6px 0 0;padding:8px 12px;border-radius:10px;background:var(--teal-soft);font-weight:600}.v12-task b{margin-right:4px}
.v12-roles{margin:0;font-weight:600}
.v12-sort,.v12-spot{display:flex;flex-direction:column;gap:10px;margin:0;padding:0;border:0}
.v12-item{margin:0;padding:8px 12px 12px;border:2px solid var(--line);border-radius:14px;background:var(--panel);min-width:0}
.v12-item legend{float:left;width:100%;padding:4px 0 6px;font-weight:700;line-height:1.35}
.v12-item .opts{clear:both;display:flex;flex-wrap:wrap;gap:8px}
.v12-item .opt{flex:1 1 8.5em;min-height:46px;padding:8px 12px}
.v12-item .opt.on{border-color:var(--teal);background:var(--teal-soft)}
.v12-item.ok{border-color:var(--ok)}.v12-item.no{border-color:var(--stop)}
.v12-res{display:block;margin-top:6px;font-weight:600}.v12-item.ok .v12-res{color:var(--ok)}.v12-item.no .v12-res{color:var(--stop)}
.v12-kal .opt{flex-direction:column;align-items:stretch;gap:4px;padding:0 0 8px;overflow:hidden;text-align:center}
.v12-kal .opt>span{display:block;padding:0 8px}.v12-kal .opt::before{content:"";display:block;height:8px;background:var(--stop)}
.v12-kal .opt input{align-self:center}
.v12-cards .v12-item legend{font-weight:600}.v12-cards .v12-item legend b{display:inline-block;min-width:1.6em;margin-right:4px;padding:1px 6px;border-radius:7px;background:var(--ink);color:var(--panel);text-align:center}
/* Review 18 Dec 2026 (MOET 1): from 861 px a sort puzzle with short rows (v12-rows: every row 40 characters or less) puts each row on one line, the
   name left and the buckets right, so six rows, the rules above them and Controleer fit on a Chromebook screen. The fieldset is a grid; its legend is
   floated, so it is an ordinary grid item and not drawn in the border. Long rows (cards, wishes) keep the stacked layout, a little tighter. */
@media (min-width:861px){.v12-rows{gap:5px}.v12-rows .v12-item{display:grid;grid-template-columns:minmax(0,31%) minmax(0,1fr);align-items:center;column-gap:10px;padding:3px 8px 3px 12px}
.v12-rows .v12-item legend{float:left;width:auto;padding:4px 0;hyphens:auto;overflow-wrap:anywhere}.v12-rows.v12-kal .v12-item{grid-template-columns:minmax(0,28%) minmax(0,1fr)}.v12-rows .v12-item .opts{clear:none;gap:6px}.v12-rows .v12-item .opt{flex:1 1 4em;min-height:44px;gap:6px;padding:4px 6px;font-size:16px}
.v12-rows.v12-kal .opt{flex-direction:row;align-items:center;gap:6px;padding:2px 8px;border-top:5px solid var(--stop)}.v12-rows.v12-kal .opt::before{display:none}.v12-rows.v12-kal .opt>span{padding:0;white-space:nowrap;font-size:15px}.v12-sort:not(.v12-rows) .v12-item{padding:6px 12px 8px}.v12-sort:not(.v12-rows) .v12-item .opt{min-height:44px;padding:6px 12px}}
.v12-locks li{min-width:34px;padding:0 4px}.v12-locks svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;overflow:visible}
.v12-locks li.set svg rect{fill:currentColor;fill-opacity:.18}.v12-lockbox{display:flex;flex-direction:column;align-items:center;gap:2px}.v12-slotn{font:600 12px/1.2 var(--body);white-space:nowrap;opacity:.85}
.v12-locks li.just{animation:r18bump .45s .1s cubic-bezier(.3,1.6,.5,1) both}.v12-locks li.just .sh{transform-origin:16px 10.5px;animation:v12shackle .5s .15s ease-out both}
@keyframes v12shackle{from{transform:translateY(0) rotate(0)}to{transform:translateY(-3px) rotate(28deg)}}
.v12-next{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin:-4px 0 0;padding:6px 12px;border-radius:12px;background:var(--panel);border:1.5px solid var(--line);font-weight:600}
.v12-role{display:inline-block;padding:1px 9px;border-radius:99px;background:var(--teal-soft);font-size:14px}
.v12-prog{display:flex;gap:5px;margin:2px 0 0;max-width:280px}.v12-prog i{flex:1;height:8px;border-radius:9px;background:var(--line)}.v12-prog i.done{background:var(--sun)}.v12-prog i.new{transform-origin:left;animation:v12fill .55s .1s ease-out both}
@keyframes v12fill{from{transform:scaleX(0)}}
.v12-enter{animation:v12in .28s ease-out both}@keyframes v12in{from{transform:translateY(12px)}}
.v12-note.stamp{animation:v12stamp .45s cubic-bezier(.2,1.5,.4,1) both}@keyframes v12stamp{from{transform:scale(1.3) rotate(-7deg)}}
.esc-star-got{position:relative}.v12-burst{position:absolute;left:22px;top:50%;width:0;height:0;pointer-events:none}.v12-burst i{position:absolute;width:7px;height:7px;margin:-3.5px;border-radius:50%;background:var(--sun);animation:v12dot .6s .05s ease-out both}
.v12-burst i:nth-child(1){--d:translate(-26px,-22px)}.v12-burst i:nth-child(2){--d:translate(4px,-32px);background:var(--teal)}.v12-burst i:nth-child(3){--d:translate(30px,-18px)}.v12-burst i:nth-child(4){--d:translate(-30px,14px);background:var(--teal)}.v12-burst i:nth-child(5){--d:translate(2px,30px)}.v12-burst i:nth-child(6){--d:translate(28px,20px);background:var(--teal)}
@keyframes v12dot{from{transform:none;opacity:1}to{transform:var(--d) scale(.4);opacity:0}}
.r18-st.half{position:relative}.r18-st.half svg+svg{position:absolute;inset:0;clip-path:inset(0 50% 0 0)}.r18-st.half svg:first-of-type{fill:none;stroke:currentColor;stroke-width:2}
.esc-rank-stars i.half svg+svg{clip-path:inset(0 50% 0 0)}
@media (prefers-reduced-motion:reduce){.v12-enter,.v12-note.stamp,.v12-prog i.new,.v12-locks li.just{animation:v12fade .2s both!important}.v12-locks li.just .sh{animation:none!important;transform:translateY(-3px) rotate(28deg)}.v12-burst{display:none}}
@keyframes v12fade{from{opacity:0}}
.v12-resl{list-style:none;padding:0}.v12-src summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:600}.v12-src p{margin:2px 0 0}
.v12-item .v12-res,.v12-line .v12-res{display:block;margin-top:2px;font-weight:700}.v12-line.no{border-color:var(--stop)}.v12-line.no .v12-res{color:var(--stop)}.v12-line.ok{border-color:var(--ok)}.v12-line.ok .v12-res{color:var(--ok)}
.v12-doc{border:2px solid var(--line);border-radius:16px;background:var(--panel);padding:12px 14px 14px;display:flex;flex-direction:column;gap:8px}
.v12-doc-h{display:flex;flex-wrap:wrap;justify-content:space-between;gap:4px 12px;align-items:baseline}.v12-doc-h h3{margin:0;font-size:18px}.v12-doc-h span{color:var(--muted);font-size:14px}
.v12-notitie{background:#fffbe9;border-color:#e8d48a}.v12-flyer{border-color:var(--teal);border-width:3px}.v12-app{background:var(--sunk)}
.v12-line{display:flex;gap:10px;align-items:flex-start;width:100%;min-height:48px;padding:10px 12px;border:2px solid var(--line);border-radius:12px;background:var(--panel);color:var(--ink);font:400 17px/1.4 var(--body);text-align:left;cursor:pointer}
.v12-line:hover{border-color:var(--teal)}.v12-line:focus-visible{outline:3px solid var(--sun);outline-offset:2px}
.v12-line .v12-ln{flex:none;min-width:1.7em;padding:1px 6px;border-radius:7px;background:var(--sunk);font:700 15px/1.4 var(--mono);text-align:center}
.v12-line[aria-pressed="true"]{border-color:var(--stop);background:var(--stop-soft)}.v12-line[aria-pressed="true"] .v12-ln{background:var(--stop);color:#fff}
.v12-line[aria-pressed="true"] .v12-tx{text-decoration:line-through;text-decoration-thickness:2px}
.v12-line.ok{border-color:var(--ok)}.v12-line.no{border-color:var(--stop)}.v12-line[aria-disabled="true"]{cursor:not-allowed;opacity:.75}
.v12-count{margin:0;color:var(--muted);font-weight:600}
.v12-tally{font-weight:700}.v12-cons{margin:6px 0 0;padding:8px 12px;border-radius:10px;background:var(--warn-soft);color:var(--ink)}
.v12-example{margin:8px 0 0;padding:8px 12px;border:2px dashed var(--line);border-radius:10px;background:var(--panel)}.v12-example b{margin-right:2px}
.v12-recall-sub{margin:.3em 0 0;color:var(--muted)}.v12-recall-q{margin:.9em 0 .6em;font-weight:700;font-size:1.08em}.v12-recall-o{margin:0 0 4px}
.v12-recall-fb{margin:0 0 12px;padding:10px 14px;border-radius:12px;background:var(--sunk);border-left:5px solid var(--line)}.v12-recall-fb.ok{background:var(--teal-soft);border-left-color:var(--teal)}.v12-recall-fb p{margin:0}.v12-recall-fb p+p{margin-top:4px}
.v12-after{display:flex;flex-direction:column;gap:6px;margin:6px 0 2px}.v12-after p{margin:0;max-width:85%;padding:8px 12px;border-radius:14px 14px 14px 4px;background:var(--sunk)}
.v12-after p.me{align-self:flex-end;border-radius:14px 14px 4px 14px;background:var(--teal-soft)}.v12-after b{display:block;font-size:13px;color:var(--muted)}
.v12-note{position:relative;display:grid;grid-template-columns:auto auto 1fr;align-items:center;gap:6px 14px;margin:8px 0;padding:14px 16px;border-radius:6px;background:#fff3b8;color:#2a1d00;box-shadow:0 10px 18px -12px #0007;transform:rotate(-1.2deg)}
.v12-note p{margin:0;font-weight:600}.v12-dg{font:800 44px/1 var(--display)}
.v12-ic{display:inline-grid;place-items:center;width:44px;height:44px;border-radius:50%;background:#2a1d0014}.v12-ic svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.v12-notes{display:flex;flex-wrap:wrap;gap:10px;margin:0;padding:0;list-style:none}
.v12-notes li{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:96px;padding:10px 12px;border-radius:6px;background:#fff3b8;color:#2a1d00;text-align:center;box-shadow:0 8px 14px -10px #0007}
.v12-notes li:nth-child(odd){transform:rotate(-1.5deg)}.v12-notes li:nth-child(even){transform:rotate(1.2deg)}.v12-notes small{font-size:13px;line-height:1.2}
.v12-planner ol{display:flex;flex-direction:column;gap:8px;margin:0;padding:0;list-style:none}.v12-planner li{display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:12px;background:var(--sunk)}
.v12-planner .v12-ic{color:var(--ink)}.v12-kastnote{margin:0;padding:10px 14px;border-radius:6px;background:#fff3b8;color:#2a1d00;font-weight:600;transform:rotate(.6deg)}
.v12-bonus{border:3px dashed var(--sun)}.v12-bonus h2{margin:0}.v12-bonustag{display:inline-block;padding:2px 10px;border-radius:99px;background:var(--sun);color:var(--sun-ink);font-weight:700}
.v12-play{border:3px solid var(--teal)}.v12-play table{width:100%;border-collapse:collapse}.v12-play th,.v12-play td{padding:4px 8px;border-bottom:1px solid var(--line);text-align:left}
@media (max-width:560px){.v12-note{grid-template-columns:auto 1fr}.v12-note p{grid-column:1/-1}.v12-dg{font-size:36px}.v12-item .opt{flex:1 1 40%;min-width:0;padding:8px 10px}.v12-kal .opt{flex-basis:28%}}
@media (prefers-reduced-motion:reduce){.v12-note,.v12-notes li:nth-child(n),.v12-kastnote{transform:none}}
.paper .v12-ptab{width:100%;border-collapse:collapse}.paper .v12-ptab th,.paper .v12-ptab td{border:1px solid #999;padding:3px 6px;text-align:left}.paper .v12-ptab td.c{text-align:center;width:5.5em}
.paper .v12-plines{margin:4px 0;padding-left:1.6em}.paper .v12-plines li{margin:2px 0}
/* ===== Route 18 v1.3 begin (concept-afwijking 12, 20 Dec 2026): only under html.v13 (the lesson field v13). Chrome 90: no has-selector. ===== */
html.v13 .btn.small,html.v13 .e18-ra button{min-height:44px}
html.v13 .esc-stars small{font-size:14px;line-height:1.25}
html.v13 .esc-stars small.bx-hudline{font-size:13.5px}
.v13-snd{display:inline-flex;align-items:center;gap:6px}.v13-snd svg{width:18px;height:18px;fill:currentColor;stroke:currentColor;stroke-width:1.6;stroke-linecap:round}.v13-snd svg .w{fill:none}
.v13-snd small{font:600 12.5px/1 var(--mono,monospace);text-transform:uppercase;letter-spacing:.04em;padding:3px 6px;border-radius:6px;background:var(--sunk,#e8efed)}
.v13-snd[aria-pressed="false"] svg .w{display:none}.v13-snd svg .x{fill:none;display:none}.v13-snd[aria-pressed="false"] svg .x{display:inline}.v13-snd[aria-pressed="true"] small{background:var(--sun,#f2b43c);color:var(--sun-ink,#2a1d00)}.v13-snd[aria-pressed="false"] small{color:var(--ink,#10262f)}
body[data-view="teacher"] .v13-snd,body[data-view="proj"] .v13-snd{display:none}
.v13-bsnd small{margin-left:6px;font:600 12.5px/1 var(--mono);text-transform:uppercase;padding:3px 6px;border-radius:6px;background:var(--sunk);color:var(--ink)}.v13-bsnd[aria-pressed="true"] small{background:var(--sun);color:var(--sun-ink)}
/* class clock in the status line */
.v13-clock{display:inline-flex;align-items:center;gap:6px;margin-left:auto;padding:2px 10px;border-radius:99px;background:var(--sunk);font-weight:600}
.v13-clock svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
.v13-clock b{font:700 17px/1.2 var(--mono);font-variant-numeric:tabular-nums}.v13-clock small{font-size:14px;color:var(--muted)}
.v13-clock.low{background:var(--warn-soft);color:var(--ink)}.v13-clock.low b{color:var(--warn)}
.v13-pace{margin:-6px 0 0;padding:6px 12px;border-radius:12px;background:var(--warn-soft);border-left:5px solid var(--sun);font-weight:600}
.v13-time{align-items:flex-start;max-width:760px}.v13-time-big{font:800 clamp(44px,8vw,72px)/1 var(--mono);color:var(--warn);letter-spacing:.04em}
/* documents as tabs */
.v13-tabs{display:flex;flex-direction:column;gap:10px;min-width:0}
.v13-tablist{display:flex;flex-wrap:wrap;gap:6px;border-bottom:2px solid var(--line);padding-bottom:6px}
.v13-tab{min-height:44px;padding:8px 14px;border-radius:10px 10px 4px 4px;border:1.5px solid var(--line);background:var(--panel);color:var(--ink);font-weight:700;cursor:pointer}
.v13-tab[aria-selected="true"]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.v13-tab:focus-visible,.v13-panel:focus-visible{outline:3px solid var(--sun);outline-offset:2px}
.v13-panel[hidden]{display:none}.v13-panel{display:flex;flex-direction:column;gap:12px;min-width:0}
/* Controleer stays in view at the bottom of the screen while the answers are on screen */
.v13-stick{position:sticky;bottom:0;z-index:6;padding:10px 0 12px;margin-top:-6px;background:linear-gradient(to bottom,transparent,var(--bg) 26%)}
.v13-rfold{border:1.5px dashed var(--teal);border-radius:14px;padding:4px 12px;background:var(--panel)}
.v13-rfold>summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700;color:var(--teal)}.v13-rfold[open]>summary{margin-bottom:6px}
/* goals, stakes, worked example, level */
.v13-goals{border-radius:14px;padding:10px 14px;background:var(--teal-soft);border-left:5px solid var(--teal)}
.v13-goals-h{font-weight:700;margin:0 0 4px}.v13-goals ol{margin:0;padding-left:1.3em}.v13-goals li{margin:2px 0}
.esc-rules .v13-goals{margin-bottom:4px}
.v13-goalgot{display:flex;gap:10px;align-items:flex-start;margin:6px 0 0;padding:8px 12px;border-radius:12px;background:var(--ok-soft);border-left:5px solid var(--ok)}
.v13-goalgot.half{background:var(--sunk);border-left-color:var(--teal)}
.v13-tick{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:var(--ok);color:#fff;font-weight:800}.v13-goalgot.half .v13-tick{background:var(--teal)}
.v13-stakes{margin:4px 0 0;padding:8px 12px;border-radius:10px;background:var(--warn-soft);border-left:5px solid var(--sun)}.v13-stakes b{margin-right:4px}
.v13-ex{margin:6px 0 0;padding:8px 12px 8px 14px;border:2px dashed var(--teal);border-radius:12px;background:var(--panel)}
.v13-ex-h{font:600 12px/1.2 var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--teal);margin:0 0 4px}
.v13-ex ol{margin:0;padding-left:1.3em}.v13-ex li{margin:1px 0}.v13-ex li.so{font-weight:700}
.v13-lvl{display:inline-flex;align-items:center;gap:4px;margin-left:8px;padding:2px 8px;border-radius:99px;background:var(--sunk);color:var(--ink);letter-spacing:.04em}
.v13-lvl.l2{background:var(--warn-soft)}.v13-lvl.l3{background:var(--ink);color:var(--bg)}
/* the scam moment */
.v13-scam{border:2px solid var(--stop);max-width:760px}
.v13-task{margin:0}.v13-mail{display:flex;flex-direction:column;gap:6px;padding:12px;border-radius:12px;background:var(--sunk);border:1.5px solid var(--line)}
.v13-stamp{align-self:flex-start;margin:0 0 4px;padding:3px 10px;border-radius:6px;background:#a3313a;color:#fff;font:700 13px/1.3 var(--mono);transform:rotate(-1.5deg)}
.v13-mp{display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-height:44px;width:100%;text-align:left;padding:8px 12px;border-radius:10px;border:1.5px solid var(--line);background:var(--panel);color:var(--ink);cursor:pointer}
.v13-mp.knop .v13-mpt{display:inline-block;padding:6px 14px;border-radius:8px;background:#56656a;color:#fff;font-weight:700}
.v13-mp.sign{border-color:var(--ok);background:var(--ok-soft)}.v13-mp.nosign{border-color:var(--line);background:var(--sunk)}.v13-mp.missed{border:2px dashed var(--stop)}
.v13-mp[aria-disabled="true"]{cursor:default}.v13-mp:focus-visible{outline:3px solid var(--sun);outline-offset:2px}
.v13-why{font-size:14.5px;font-weight:600;color:var(--ink)}
.v13-mailn{margin:0;font-weight:600}.v13-todo{padding:10px 14px;border-radius:12px;background:var(--teal-soft)}.v13-todo p{margin:0}
/* the reveal at the open cabinet */
.v13-reveal{position:relative;z-index:4;width:min(100%,560px);margin:6px auto 0;padding:12px 16px;border-radius:16px;background:#fff3b8;color:#2a1d00;text-align:left;box-shadow:0 10px 18px -12px #0007}
.v13-reveal-h{font-weight:800;margin:0 0 4px}.v13-reveal ul{margin:0;padding-left:1.2em}.v13-reveal li{margin:2px 0}.v13-twist{margin:6px 0 0;font-style:italic}
/* end screen in three steps */
.v13-steps{display:flex;flex-wrap:wrap;gap:6px;list-style:none;margin:0;padding:0}
.v13-steps li{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:99px;background:var(--panel);border:1.5px solid var(--line);color:var(--muted);font-weight:600}
.v13-steps li span{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--sunk);color:var(--ink);font-weight:800}
.v13-steps li.on{border-color:var(--ink);color:var(--ink)}.v13-steps li.on span{background:var(--ink);color:var(--bg)}.v13-steps li.past span{background:var(--ok);color:#fff}
.v13-win .r18-hero.v13-hero{padding-block:14px}.v13-win .v13-hero .esc-rank{width:min(100%,380px)}.v13-win .v13-hero .r18-medal{width:84px;height:105px}
.v13-statline{margin:0;font-weight:600}.v13-win .v13-steph{font:800 clamp(24px,3vw,32px)/1.1 var(--display);text-transform:none;letter-spacing:0}
.v13-cols{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;width:100%}.v13-col{display:flex;flex-direction:column;gap:14px;min-width:0}
@media (min-width:1000px){.v13-cols{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}}
.v13-win .v13-hero{width:100%}.v13-win .v13-hero .esc-won{font-size:clamp(26px,3.4vw,38px)}
html.v13 .v12-rows .v12-item{grid-template-columns:minmax(0,44%) minmax(0,1fr)}
/* MUST 1 (grade 20 Dec 2026): the date rows of case 3 keep the narrow label column of v1.2, and a date option never shrinks below its text (it wraps to a new line instead of "15 janu") */
html.v13 .v12-rows.v12-kal .v12-item{grid-template-columns:minmax(0,30%) minmax(0,1fr)}html.v13 .v12-kal .opt{min-width:max-content}
.v13-ticks{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.v13-tk{display:flex;gap:12px;align-items:flex-start;min-height:44px;padding:8px 12px;border-radius:12px;border:1.5px solid var(--line);background:var(--panel);cursor:pointer}
.v13-tk input{flex:none;width:24px;height:24px;margin:2px 0 0;accent-color:var(--ok)}.v13-tk span{display:flex;flex-direction:column}.v13-tk small{color:var(--muted)}.v13-tk small.ok{color:var(--ok);font-weight:700}
.v13-tk:focus-within{outline:3px solid var(--sun);outline-offset:2px}
.v13-chk p{margin:0}.v13-chk details summary,.v13-take>summary,.esc-quick>summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700}
.v13-tr form,.v13-plan form{display:flex;flex-direction:column;gap:10px}.v13-tr fieldset,.v13-plan fieldset{border:0;margin:0;padding:0}.v13-tr legend,.v13-plan legend{font-weight:700;margin-bottom:6px}
.v13-tr .opts,.v13-plan .opts{display:flex;flex-wrap:wrap;gap:8px}.v13-tr .opt,.v13-plan .opt{min-height:44px}
.v13-trfb{padding:10px 14px;border-radius:12px}.v13-trfb p{margin:0}.v13-trfb p+p{margin-top:4px}.v13-yourdate b{font-size:1.05em}
.v13-card{display:flex;flex-direction:column;gap:4px;padding:16px 18px;border-radius:16px;background:var(--panel);border:3px solid var(--ink);max-width:460px}
.v13-card-k{display:flex;align-items:center;gap:8px;font:700 13px/1.2 var(--mono);text-transform:uppercase;letter-spacing:.06em;margin:0}.v13-card-k .mark{width:28px;height:28px;font-size:15px;border-radius:7px}
.v13-card-a{font:800 22px/1.2 var(--display);margin:4px 0 0}.v13-card-d{font-size:18px;font-weight:700;margin:0}.v13-card-x{margin:0}.v13-card-h{margin:6px 0 0;color:var(--muted)}
.v13-local{max-width:760px}.v13-nav{width:100%;justify-content:space-between}
.v13-take{padding:4px 18px;gap:4px}.v13-take>summary{min-height:44px}
@media (max-width:640px){html.v13 .esc-stars small{font-size:12.5px}html.v13 .esc-stars{min-width:0;padding:6px 10px}}
@media (max-width:560px){.v13-clock{margin-left:0}.v13-steps li{padding:5px 9px;font-size:14px}.v13-tr .opt,.v13-plan .opt{flex:1 1 100%}}
@media (prefers-reduced-motion:reduce){.v13-stamp{transform:none}}
@media print{.v13-steps,.v13-nav,.v13-snd{display:none!important}body.print-plan .v13-card{border-width:2px}}
@media (min-width:1000px){.v13-win .wish-opts{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.v13-win .tap.wish-tap{font-size:14.5px;padding:6px 10px}}
@media (min-width:1000px){.v13-st1 .bx-win{padding:8px 16px;gap:2px}.v13-st1 .bx-win h2{margin:0;font-size:17px}.v13-st1 .v13-hero .r18-medal{width:64px;height:80px}.v13-win.v13-st1 .v13-hero .esc-won{font-size:32px}.v13-st1 .v13-hero .esc-rank{padding:12px 18px 14px}.v13-st1 .v13-tk{padding:6px 12px}.v13-fbrow{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px}.v13-fb .taps{gap:4px}.v13-fb .tap{min-width:44px}}
.v13-win fieldset.wish{margin-top:6px}.esc-win.v13-win{gap:12px}.v13-win .card{gap:8px}.v13-win .esc-quick{padding-block:4px}
/* the cards of case 2 on one row each from 861 px: the card left, the two choices right (less scrolling, review 20 Dec 2026) */
@media (min-width:861px){html.v13 .esc-stage.v13-wide{grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)}html.v13 .esc-map{gap:6px}html.v13 .esc-map li{padding-top:6px;padding-bottom:6px}
html.v13 .v12-cards .v12-item{position:relative;min-height:56px;padding:4px 262px 4px 12px}
html.v13 .v12-cards .v12-item legend{padding:3px 0}html.v13 .v12-cards .v12-item .opts{position:absolute;right:8px;top:50%;transform:translateY(-50%);width:246px;flex-wrap:nowrap;gap:6px}html.v13 .v12-cards .v12-item .opt{flex:1 1 auto;min-height:44px;padding:6px 10px;white-space:nowrap}}
html.v13 .e18-ra{padding-top:4px}
.v13-warn{background:var(--warn-soft);border-left-color:var(--warn)}
.v13-goalgot.pop{animation:v13pop .5s .35s both}@keyframes v13pop{0%{transform:scale(.92)}60%{transform:scale(1.03)}100%{transform:none}}
@media (min-width:861px){html.v13 .esc-hud{padding:9px 18px}html.v13 .esc-hud .esc-stars{padding:4px 12px}}
@media (prefers-reduced-motion:reduce){.v13-goalgot.pop{animation:none}}
/* a note document keeps its light paper in dark mode: its own text dark too (it was light on light in v1.2) */
html.v13 .v12-notitie>.v12-doc-h h3,html.v13 .v12-notitie>.v12-doc-h span,html.v13 .v12-notitie>.v12-count{color:#10262f}
/* second round (23 Dec 2026): zeker or gok, joker, waarom, phone call, swipe and time line in the cases, spoedzaken, sprint, class points, Doe het nu, the board */
.v13-conf{align-items:center;gap:10px}.v13-confq{font-weight:700;margin-right:2px}.v13-conf .btn{min-width:112px}.btn.v13-gok{background:var(--panel);color:var(--ink);border-color:var(--ink)}.btn.v13-gok:disabled{opacity:.6}
.esc-card[data-act="pick"][aria-pressed="true"],.esc-card.sel{border-color:var(--teal);background:var(--teal-soft)}
.v13-bolt{width:22px;height:22px;fill:#f2b43c;stroke:#7a5200;stroke-width:1.2;stroke-linejoin:round;flex:none}
.v13-volt,.v13-cel{display:inline-flex;align-self:flex-start;align-items:center;gap:8px;margin:0;padding:6px 14px;border-radius:99px;background:var(--sun);color:var(--sun-ink);font-weight:800}.v13-volt .v13-bolt{fill:#2a1d00;stroke:none}.v13-cel{background:var(--teal);color:var(--teal-ink)}
.v13-zm{margin:0;padding:8px 12px;border-radius:12px;background:var(--warn-soft);border-left:5px solid var(--warn);font-weight:600}.v13-zm.ok{background:var(--sunk);border-left-color:var(--teal)}
.v13-znudge{margin:0;font-weight:600}.v13-jk{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:0}.v13-jk.on{padding:8px 12px;border-radius:12px;background:var(--sunk);font-weight:600}.v13-jk .btn{display:inline-flex;align-items:center;gap:8px}
.v13-jkc{width:20px;height:20px;flex:none}.v13-jkc rect{fill:#fffdf4;stroke:#2a1d00;stroke-width:1.6}.v13-jkc path{fill:#d0453b}
.v13-jchip{display:inline-flex;align-items:center;gap:6px;padding:2px 10px 2px 6px;border-radius:99px;background:var(--sunk);font-weight:600}
.v13-wy{display:flex;flex-direction:column;gap:8px;margin-top:4px;padding:12px 14px;border-radius:14px;background:var(--panel);border:2px solid var(--teal)}.v13-wy p{margin:0}.v13-wy-h{display:flex;align-items:center;gap:8px;font-weight:800}.v13-wy-h svg{width:24px;height:24px;fill:var(--teal);flex:none}.v13-wy-s{font:700 19px/1.35 var(--body)}
.v13-said{margin:0;padding:8px 12px;border-radius:12px;background:var(--sunk);border-left:5px solid var(--teal)}
.v13-shortl{margin:0;padding:8px 12px;border-radius:12px;background:var(--ok-soft);border-left:5px solid var(--ok);font-weight:600}
.v13-call{max-width:780px;border:2px solid var(--teal)}.v13-callh{display:flex;gap:16px;align-items:center}.v13-callh h2,.v13-callh p{margin:0}.v13-ph{display:grid;place-items:center;width:64px;height:64px;border-radius:50%;background:var(--teal);flex:none}.v13-ph svg{width:34px;height:34px;fill:var(--teal-ink)}
.v13-ph.ring{animation:v13ring .9s ease-in-out 2}@keyframes v13ring{0%,60%,100%{transform:none}10%,30%{transform:rotate(-14deg) scale(1.06)}20%,40%{transform:rotate(14deg) scale(1.06)}}
.v13-say{position:relative;margin:0;padding:12px 16px;border-radius:4px 16px 16px 16px;background:var(--teal-soft);font:700 19px/1.4 var(--body)}
.v13-call .esc-card:disabled:not(.tried),.v13-spoed .esc-card:disabled:not(.tried){text-decoration:none;border-color:var(--line)}
.r18-open .btn.ghost#opennext{background:transparent;color:#fff;border-color:#fffc}
.esc-card.v13-good,.v13-call .esc-card.v13-good:disabled,.v13-spoed .esc-card.v13-good:disabled{opacity:1;text-decoration:none;border-color:var(--ok);background:var(--ok-soft);border-bottom-width:4px}
.v13-veeg{display:grid;gap:10px}.v13-veegn{display:flex;align-items:center;gap:10px;margin:0;font-weight:700}.v13-dots{display:inline-flex;gap:6px}.v13-dots i{width:12px;height:12px;border-radius:50%;background:var(--line)}.v13-dots i.on{background:var(--teal)}.v13-dots i.now{background:var(--sun);transform:scale(1.25)}
.v13-veegt{margin:0;font:700 clamp(20px,2.2vw,25px)/1.35 var(--body)}.v13-veegt:focus{outline:none}.v13-veeg .vf-b{font-size:18px}.v13-rev{margin:0;font-weight:700}.v13-rev:focus{outline:none}
html.v13 .esc-qv .vl-pin{font-size:15px}
.v13-spo{width:min(100%,560px);margin:0 auto;padding:10px 16px;border-radius:14px;background:var(--ink);color:var(--bg);text-align:left;position:relative;z-index:4}.v13-spo p{margin:0}
.v13-spoed{border:2px solid var(--stop);max-width:860px}.v13-sph{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px}.v13-sph .eyebrow{color:var(--stop)}.v13-sps{display:inline-flex;gap:6px;margin:0}.v13-sps i{width:26px;height:12px;border-radius:6px;background:var(--line)}.v13-sps i.ok{background:var(--ok)}.v13-sps i.no{background:var(--stop)}.v13-sps i.now{background:var(--sun)}.v13-spoed h1{margin:0}
.v13-dbl{grid-column:1/-1;display:flex;align-items:center;justify-content:center;gap:8px;margin:0;padding:4px 12px;border-radius:10px;background:#f2b43c;color:#2a1d00;font:800 18px/1.3 var(--body)}.v13-dbl[hidden]{display:none}.v13-dbl .v13-bolt{fill:#2a1d00;stroke:none}
.bx-hud.v13-sprint{background:#7a1f28;color:#fff}.bx-hud.v13-sprint .v13-dbl{animation:v13beat .8s ease-in-out 3}@keyframes v13beat{50%{transform:scale(1.03)}}
.v13-first{position:fixed;inset:0;z-index:90;display:grid;place-content:center;justify-items:center;gap:6px;pointer-events:none;animation:v13firstbg 1.7s both}.v13-first b{font:800 clamp(80px,16vw,190px)/1 var(--display);font-stretch:115%;color:#fff;text-shadow:0 6px 0 #02524e,0 18px 40px #0008;animation:v13firstp .55s cubic-bezier(.2,1.6,.4,1) both}.v13-first span{padding:8px 20px;border-radius:99px;background:#f2b43c;color:#2a1d00;font:800 22px/1.3 var(--body);animation:v13firstp .5s .14s cubic-bezier(.2,1.6,.4,1) both}.v13-first i{position:absolute;left:50%;top:46%}
@keyframes v13firstp{from{transform:scale(.2) rotate(-6deg)}to{transform:none}}@keyframes v13firstbg{0%{background:#036b6600}15%,65%{background:#036b66d9}78%{opacity:1}100%{background:#036b6600;opacity:0}}
.v13-klas{background:#10262f;color:#fff}.v13-klas p{margin:0}.v13-klas .note{color:inherit;opacity:.9}.v13-klasn{display:flex;align-items:center;gap:14px}.v13-klasn b{font:800 60px/1 var(--display);color:#f2b43c}.v13-klasn span{font-weight:600}
.v13-dolead{margin:0}.v13-who{display:flex;gap:8px;flex-wrap:wrap}.v13-who .btn[aria-pressed="true"],.v13-btabs .btn[data-v13m][aria-pressed="true"]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
.v13-do{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:10px;width:100%}.v13-win .v13-sub{padding:10px 16px;gap:10px}.v13-sub.next{opacity:.75;background:transparent}.v13-subh{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.v13-subh h2{margin:0}.v13-subh h2:focus{outline:none}.v13-subs{color:var(--muted);font-weight:600}.v13-subh .btn{margin-left:auto}
.v13-subn{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:var(--sunk);color:var(--ink);font-weight:800;flex:none}.v13-sub.on{border:2px solid var(--teal)}.v13-sub.on .v13-subn{background:var(--teal);color:var(--teal-ink)}.v13-sub.past .v13-subn{background:var(--ok);color:var(--bg)}
.v13-sub form{display:flex;flex-direction:column;gap:10px}.v13-sub fieldset{border:0;margin:0;padding:0}.v13-sub legend{font-weight:700;margin-bottom:6px}.v13-sub .opts{display:flex;flex-wrap:wrap;gap:8px}.v13-sub .opt{min-height:44px}.v13-links{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:10px 16px}.v13-links li{display:flex;flex-direction:column;gap:4px;min-width:0}.v13-links small{color:var(--muted);overflow-wrap:anywhere}.v13-after{margin:0;font-weight:700}
.v13-dt{display:flex;flex-wrap:wrap;gap:12px}.v13-dt .field{flex:0 1 220px}.v13-out{display:flex;flex-wrap:wrap;gap:18px;align-items:center}.v13-qr{display:flex;flex-direction:column;align-items:center;gap:6px;max-width:210px;text-align:center}.v13-qr svg{width:170px;height:170px;border-radius:8px;border:1px solid var(--line);forced-color-adjust:none}.v13-qr p{margin:0}
.v13-swapbox{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;padding:12px 16px;border-radius:14px;background:var(--sun);color:var(--sun-ink);width:100%}.v13-swapbox p{margin:0;font:800 20px/1.2 var(--display)}.v13-alldone{margin:0;padding:12px 16px;border-radius:14px;background:var(--ok-soft);border-left:5px solid var(--ok);font-weight:700}
.v13-btabs{display:flex;flex-wrap:wrap;gap:8px}.v13-btabs .btn{min-height:44px;padding:8px 16px}.v13-btabs .v13-bsnd{margin-left:auto}.p-view.v13-pv{gap:8px;min-height:calc(100vh - 74px)}.p-main[hidden]{display:none}
.v13-pv .p-timer .t-clock{font-size:clamp(72px,min(10vw,18vh),200px)}.v13-pv .p-timer,.v13-pv .p-join,.v13-pv .p-side{padding:12px 16px}.v13-pv .p-qr svg{width:clamp(130px,min(14vw,24vh),300px)}.v13-pv .p-rules{gap:2px;font-size:clamp(15px,1.2vw,22px)}.v13-pv .p-rooms{gap:4px}.v13-pv .p-rooms li{padding:4px 10px}
.v13-strip{display:grid;grid-template-columns:auto minmax(0,1fr);gap:16px;align-items:center;padding:8px 16px;border-radius:18px;background:#10262f;color:#fff}.v13-stripm svg{width:112px;height:115px;display:block}.v13-strips{display:grid;gap:8px;min-width:0}.v13-striph{margin:0;font-size:17px}.v13-striph b{font:800 20px/1 var(--display);margin-right:6px}
.v13-hp{position:relative;height:30px;border-radius:15px;overflow:hidden;background:#ffffff2e;border:2px solid #fff6}.v13-hp i{position:absolute;inset:0;background:#e4574f;transform-origin:left;transition:transform .5s cubic-bezier(.2,.9,.3,1)}.v13-hp i.low{background:#f2b43c}.v13-hp b{position:absolute;inset:0;display:grid;place-items:center;font:800 16px/1 var(--mono);color:#fff;text-shadow:0 1px 3px #000c}
.v13-cnts{display:flex;flex-wrap:wrap;gap:8px 18px}.v13-cnt{display:inline-flex;align-items:center;gap:6px}.v13-cnt .btn{min-width:44px;min-height:44px;padding:4px;background:transparent;color:inherit;border-color:currentColor}.v13-cnt b{min-width:1.6em;text-align:center;font:800 20px/1 var(--mono)}.v13-cntl{font-weight:700}
.v13-board{flex:1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:28px;align-items:center;padding:20px 28px;border-radius:22px;background:#10262f;color:#fff;min-height:58vh}.v13-board h2{margin:0;font:800 clamp(32px,3.6vw,64px)/1.08 var(--display);font-stretch:112%}.v13-board h2:focus{outline:none}.v13-board p{margin:0}.v13-board .btn.ghost{color:#fff;border-color:#fff8;background:transparent}.v13-board .btn:not(.ghost){background:#f2b43c;color:#2a1d00;border-color:#f2b43c}.v13-board .btn:disabled{opacity:.45}.v13-board .note{color:#d6e4e2}
.v13-mon{width:100%;height:auto;max-height:52vh;display:block}.v13-mon .ps{fill:#fffdf4;stroke:#b7ab8c;stroke-width:1.5}.v13-mon .pl{stroke:#c9bfa6;stroke-width:2.5;fill:none}.v13-mon .sh{fill:#0006}.v13-mon .fp{fill:#fff6d8;stroke:#8a7a4e;stroke-width:3}.v13-mon .st{fill:none;stroke:#c23b3b;stroke-width:4}.v13-mon .face circle,.v13-mon .face ellipse{fill:#10262f}.v13-mon .face .w{fill:#fff;stroke:#10262f;stroke-width:3}.v13-mon .ln{fill:none;stroke:#10262f;stroke-width:7;stroke-linecap:round;stroke-linejoin:round}.v13-mon .okk{fill:none;stroke:#5fcf8f;stroke-width:18;stroke-linecap:round;stroke-linejoin:round}
.v13-bergm{position:relative;display:grid;place-items:center}.v13-bergm .v13-conf-p{position:absolute;left:50%;top:40%;width:12px;height:18px}.v13-bergm.bam .v13-mon{animation:v13bam .5s}@keyframes v13bam{15%{transform:translateX(-16px) rotate(-3deg)}35%{transform:translateX(14px) rotate(3deg)}60%{transform:translateX(-8px)}}.v13-hit{position:absolute;top:8%;right:14%;font:800 clamp(48px,6vw,96px)/1 var(--display);color:#f2b43c;opacity:0}.v13-hit.go{animation:v13hit 1.1s ease-out both}@keyframes v13hit{0%{opacity:0;transform:scale(.4)}20%{opacity:1;transform:scale(1.2)}70%{opacity:1}100%{opacity:0;transform:translateY(-60px)}}
.v13-bergs{display:grid;gap:8px}.v13-berg{padding:14px 24px}.v13-board.v13-berg h2{font-size:clamp(26px,2.5vw,52px)}.v13-berg .v13-hp{height:38px;border-radius:22px}.v13-berg .v13-hp b{font-size:22px}.v13-bergt{font:600 clamp(18px,1.5vw,28px)/1.3 var(--body)}.v13-berg form{display:grid;gap:6px}.v13-berg label{font-weight:700;font-size:18px}.v13-berg input{width:96px;min-height:48px;font:800 30px/1 var(--mono);text-align:center;border-radius:12px;border:3px solid #fff;background:#fff;color:#10262f}.v13-berg input:focus-visible{outline:4px solid #f2b43c;outline-offset:2px}.v13-berg .row{align-items:center}.v13-berg.won{background:#02524e}
.v13-kin{grid-template-rows:minmax(0,1fr) auto}.v13-kina{display:grid;place-items:center}.v13-kint{display:grid;gap:18px}.v13-kint h2{font-size:clamp(44px,5.4vw,104px)}.v13-kint p{font:600 clamp(24px,2.3vw,44px)/1.3 var(--body);color:#e8f3f1}.v13-kinf{grid-column:1/-1;display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap}.v13-kin .v13-dots i{width:16px;height:16px;background:#fff4}.v13-kin .v13-dots i.on{background:#3db3a9}.v13-kin .v13-dots i.now{background:#f2b43c}
.v13-art{width:min(100%,46vh);height:auto}.v13-art *{fill:#fffdf4;stroke:#0b1a20;stroke-width:4;stroke-linejoin:round;stroke-linecap:round}.v13-art .a{fill:#3db3a9}.v13-art .r{fill:#e4574f}.v13-art .d{fill:none;stroke:#56656a}.v13-art .r2{fill:none;stroke:#e4574f;stroke-width:9}.v13-art .g{fill:none;stroke:#0b8a5a;stroke-width:12}.v13-art .wh{fill:none;stroke:#0b8a5a;stroke-width:10}.v13-art .r+.wh{stroke:#fff;stroke-width:4}.v13-art .dk{fill:none;stroke:#0b1a20;stroke-width:7}
.v13-kin h2{animation:v13firstp .5s cubic-bezier(.2,1.5,.4,1) both}.v13-kin .v13-kina>svg{animation:v13firstp .55s .08s cubic-bezier(.2,1.5,.4,1) both}.v13-kin .v13-kint p{animation:v13kinp .5s .45s ease-out both}@keyframes v13kinp{from{transform:translateY(24px)}to{transform:none}}.v13-kin.k-ping{background:#7a1f28}.v13-kin.k-start{background:#02524e}
.v13-dob .t-clock{color:#f2b43c;font-size:clamp(96px,min(15vw,30vh),280px);line-height:1}.v13-dow{font:800 clamp(22px,2vw,38px)/1.25 var(--body);margin:8px 0 14px!important}.v13-dow.pop{animation:v13beat .8s 3}.v13-dol{margin:16px 0;padding-left:1.3em;font:700 clamp(22px,2.1vw,42px)/1.35 var(--body);display:grid;gap:8px}.v13-doq{font-weight:600;font-size:clamp(17px,1.4vw,26px)}
.v13-board .row{gap:10px}
@media (max-width:1000px){.v13-board{grid-template-columns:minmax(0,1fr);padding:16px}.v13-mon{max-height:34vh}.v13-art{max-height:26vh}}
@media (max-width:560px){.v13-conf .btn{flex:1 1 40%;min-width:0}.v13-confq{flex:1 1 100%}.v13-strip{grid-template-columns:minmax(0,1fr)}.v13-stripm{display:none}.v13-jchip{padding:2px 8px 2px 4px}}
@media (prefers-reduced-motion:reduce){.v13-ph.ring,.bx-hud.v13-sprint .v13-dbl,.v13-bergm.bam .v13-mon,.v13-hit.go,.v13-kin h2,.v13-kin .v13-kina>svg,.v13-kin .v13-kint p,.v13-dow.pop{animation:none}.v13-hp i{transition:none}}
@media print{.v13-who,.v13-qr,.v13-swapbox,.v13-btabs{display:none!important}}
/* ===== Route 18 v1.3 end ===== */
/* ===== Route 18 cycli begin (structuurproef Gok, kijk, doe; concept-afwijking 13): only under html.cy ===== */
.cy-top{position:sticky;top:0;z-index:20;display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;padding:10px 14px;border-radius:16px;background:#10262f;color:#fff;box-shadow:inset 0 0 0 1px #ffffff2e}
.cy-tl{display:grid;line-height:1.1;min-width:0}.cy-k{margin:0;font:600 12.5px/1.3 var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--sun)}
.cy-top h1{font-size:clamp(19px,2.6vw,24px);font-stretch:105%;color:#fff}
.cy-locks{display:flex;gap:4px;margin:0;padding:0;list-style:none}.cy-lk{display:grid;place-items:center;width:32px;height:36px;border-radius:9px;background:#ffffff1a}
.cy-lk svg{width:22px;height:22px;fill:none;stroke:#c9d3d6;stroke-width:2}.cy-lk.open{background:var(--teal)}.cy-lk.open svg,.cy-lk.half svg{stroke:#fff}.cy-lk.open svg .sh{transform:translateY(-3px)}
.cy-lk.half{background:linear-gradient(90deg,var(--teal) 50%,#ffffff33 50%)}.cy-lk.half svg .sh{transform:translateY(-1.5px)}.cy-lk.now{box-shadow:inset 0 0 0 2px var(--sun)}
.cy-stars{margin:0;font:700 18px/1 var(--body);color:var(--sun)}.cy-stars b{color:#fff}
.cy-clock{margin:0 0 0 auto;padding:4px 12px;border-radius:10px;background:#ffffff1f}.cy-clock b{font:700 22px/1.2 var(--mono);font-variant-numeric:tabular-nums;color:#fff}
.cy-clock.low{background:var(--sun)}.cy-clock.low b{color:var(--sun-ink)}
.cy-top .cy-peekb{margin:0;min-height:44px;background:transparent;border-color:#ffffff80;color:#fff}.cy-top .cy-peekb small{font-weight:400;opacity:.85}
.cy-top .cy-clock+.cy-peekb,.cy-top .cy-stars+.cy-peekb{margin-left:0}.cy-top>.cy-peekb:only-of-type{margin-left:auto}
.cy-mis,.cy-watch{gap:12px;max-width:920px;width:100%;margin:0 auto;padding:18px clamp(14px,3vw,28px)}
.cy-steps{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}
.cy-steps li{display:inline-flex;align-items:center;gap:6px;padding:5px 12px 5px 6px;border-radius:99px;background:var(--sunk);color:var(--muted);font-weight:700;font-size:15px}
.cy-steps li b{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--line);color:var(--ink);font-size:13px}
.cy-steps li.now{background:var(--sun);color:var(--sun-ink)}.cy-steps li.now b{background:var(--ink);color:var(--bg)}.cy-steps li.done b{background:var(--ok);color:#fff}
.cy-h2{font-size:clamp(22px,3vw,30px)}.cy-lead{margin:0;font-weight:600;color:var(--muted)}
.cy-points{display:grid;gap:4px;margin:0;padding:8px 12px;list-style:none;border-radius:12px;background:var(--teal-soft);border-left:5px solid var(--teal)}
.cy-points li{display:flex;gap:8px;align-items:baseline;font-weight:600}.cy-points b{display:inline-grid;place-items:center;flex:none;width:22px;height:22px;border-radius:50%;background:var(--teal);color:#fff;font-size:13px}
.cy-pos{margin:0;font-weight:700;color:var(--muted)}
.cy-fb{margin:0;padding:10px 14px;border-radius:12px;font-weight:600;border-left:5px solid}.cy-fb p{margin:0}
.cy-fb.ok{background:var(--ok-soft);border-color:var(--ok)}.cy-fb.no{background:var(--stop-soft);border-color:var(--stop)}.cy-fb b{margin-right:4px}
.cy-star{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:99px;background:var(--panel);font-weight:800;color:var(--ink)}
.vf-card .cy-who{margin:0;font-size:18px}.cy-av{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:var(--teal);color:#fff;font-weight:800}
.cy-tag{display:inline-block;padding:2px 9px;border-radius:8px;background:var(--ink);color:var(--bg);font:600 13px/1.4 var(--mono);letter-spacing:.04em;vertical-align:2px}
.cy-chip{display:inline-block;padding:2px 10px;border-radius:9px;background:var(--cream,#fff6d6);border:2px solid var(--sun);font-weight:800;color:#2a1d00}.cy-chip.c2{background:var(--teal-soft);border-color:var(--teal);color:var(--ink)}
.cy-sub{margin:0;color:var(--muted);font-weight:600}.cy-main{margin:4px 0 0;font:800 clamp(20px,2.6vw,26px)/1.25 var(--body)}.cy-fact{margin:0;font-weight:600;color:var(--muted)}
.cy-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.cy-kb{width:100%;margin:0;align-self:stretch;min-height:60px;font-size:18px;padding:8px}
.cy-kn{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:6px;background:#0000001f;font-size:14px}
@media (max-width:520px){.cy-3{grid-template-columns:1fr}}
.cy-mail{margin:0;padding:10px 14px;border-radius:12px;background:var(--sunk);border:1.5px solid var(--line);font-weight:600}
.cy-whys{margin:0;padding:8px 12px 8px 30px;border-radius:12px;background:var(--stop-soft)}.cy-whys li{margin:3px 0}
.cy-stick{position:sticky;bottom:0;z-index:6;padding:10px 0 8px;margin-top:-4px;background:linear-gradient(to bottom,transparent,var(--panel) 30%)}
.cy-stick{pointer-events:none}.cy-stick>*{pointer-events:auto} /* the see-through top of the bar never takes a tap (MUST 4, 20 Dec 2026) */
.cy-code{display:grid;gap:8px;margin-top:4px}.cy-codel{font-weight:800;font-size:18px}.cy-code .row{flex-wrap:wrap;align-items:center}.cy-codein{width:6.2em;min-height:56px;padding:6px 14px;border-radius:12px;border:2px solid var(--ink);background:var(--panel);color:var(--ink);font:800 30px/1 var(--mono);letter-spacing:.18em;text-align:center}
.cy-codein:focus-visible{outline:3px solid var(--sun);outline-offset:2px}
.cy-coach{display:grid;gap:6px;padding:12px 14px;border-radius:14px;background:var(--teal-soft);border:2px solid var(--teal)}.cy-coach h3{margin:0;font-size:20px}.cy-coach ul{margin:0;padding-left:20px;display:grid;gap:4px}.cy-coach .cy-k{color:var(--teal)}
.cy-free{border-color:var(--stop)}
.cy-more>summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700;color:var(--teal)}.cy-more[open]>summary{margin-bottom:6px}
.cy-doc{border-radius:16px;padding:12px;background:var(--sunk);border:1.5px solid var(--line)}.cy-doch{margin:0 0 8px;font:600 13px/1.3 var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
.cy-doc ul{display:grid;gap:8px;margin:0;padding:0;list-style:none}
.cy-line{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;width:100%;min-height:52px;padding:10px 14px;border-radius:14px;border:2px solid var(--line);background:var(--panel);color:var(--ink);text-align:left;font:600 17px/1.35 var(--body);cursor:pointer}
.cy-app .cy-line{border-radius:16px 16px 16px 4px}.cy-notitie .cy-line{border-radius:6px;background:var(--cream,#fff6d6)}.cy-flyer .cy-line{border-style:dashed}
.cy-line:hover{border-color:var(--teal)}.cy-line.on{border-color:var(--stop);box-shadow:0 0 0 2px var(--stop)}.cy-line.key{border-color:var(--stop);background:var(--stop-soft)}.cy-line.bad{border-style:dashed}
.cy-line[aria-disabled="true"]{cursor:default}.cy-lt{flex:1 1 60%}
.cy-ln{display:inline-grid;place-items:center;width:26px;height:26px;border-radius:50%;background:var(--ink);color:var(--bg);font-size:14px;font-weight:800}
.cy-mk{padding:1px 8px;border-radius:99px;background:var(--stop);color:#fff;font-size:13px;font-weight:800}.cy-why{flex-basis:100%;font-size:15px;font-weight:600;color:var(--ink)}
.cy-n{margin:0;font-weight:700;color:var(--muted)}
.cy-chat{display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:16px;background:var(--sunk);border:1.5px solid var(--line)}.cy-chath{margin:0;display:flex;align-items:center;gap:8px}.cy-chath small{color:var(--muted)}
.cy-bub{margin:0;max-width:86%;padding:8px 12px;border-radius:16px 16px 16px 4px;background:var(--panel);border:1.5px solid var(--line);font-weight:600}
.cy-bub.me{align-self:flex-end;border-radius:16px 16px 4px 16px;background:var(--teal-soft);border-color:var(--teal)}.cy-bub b{display:block;font-size:13px;color:var(--muted)}
.cy-pickq{margin:0;font-weight:800}.cy-opts{display:grid;gap:8px}
.cy-opt{min-height:52px;padding:10px 14px;border-radius:14px;border:2px solid var(--line);background:var(--panel);color:var(--ink);text-align:left;font:600 17px/1.35 var(--body);cursor:pointer}
.cy-opt:hover{border-color:var(--teal)}.cy-opt:disabled{opacity:.55;text-decoration:line-through;cursor:default}
.cy-sq{margin:0;font-size:18px}
.cy-watch{text-align:left}.cy-eye{display:grid;place-items:center;width:84px;height:84px;border-radius:50%;background:#10262f}.cy-eye svg{width:48px;height:48px;fill:none;stroke:var(--sun);stroke-width:2}
.cy-watch h2{font-size:clamp(28px,4vw,40px)}.cy-big{margin:0;font-size:19px;font-weight:600}.cy-cue{margin:0;padding:10px 14px;border-radius:12px;background:var(--warn-soft);border-left:5px solid var(--sun);font-weight:700}
.cy-story{display:grid;gap:4px;padding:10px 14px;border-radius:12px;background:var(--sunk)}.cy-story p{margin:0}
.cy-banner{margin:0;padding:8px 12px;border-radius:10px;background:var(--sun);color:var(--sun-ink);font-weight:800}
.cy-note{align-self:center}.cy-note p small{font:600 12px/1 var(--mono);letter-spacing:.08em;text-transform:uppercase}.cy-do{margin:0;text-align:center;font-weight:700}
.cy-lockbig{align-self:center;display:grid;place-items:center;width:108px;height:108px;border-radius:28px;background:var(--teal)}
.cy-lockbig svg{width:70px;height:70px;fill:none;stroke:#fff;stroke-width:1.8}.cy-lockbig svg .sh{transform:translateY(-4px);transition:transform .5s cubic-bezier(.3,1.6,.5,1)}
.cy-lockbig.half{background:linear-gradient(90deg,var(--teal) 50%,var(--muted) 50%)}.cy-lockbig.half svg .sh{transform:translateY(-2px)}
.cy-ph-open h2,.cy-ph-half h2{text-align:center;font-size:clamp(26px,4vw,38px)}.cy-ph-open .cy-big,.cy-ph-half .cy-big{text-align:center}
.cy-digit{display:inline-grid;place-items:center;min-width:52px;height:56px;padding:0 10px;border-radius:12px;background:var(--sun);color:var(--sun-ink);font:800 36px/1 var(--display);vertical-align:middle}
.cy-pts{color:var(--muted);font-size:16px}
.cy-keep{padding:10px 14px;border-radius:12px;background:var(--teal-soft);border-left:5px solid var(--teal)}.cy-keep p{margin:0}.cy-keep .cy-k{color:var(--teal);margin-bottom:4px}
.cy-turbo{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;padding:12px 14px;border-radius:14px;border:2px dashed var(--sun)}.cy-turbo p{margin:0;flex:1 1 260px;font-weight:600}.cy-turbo .btn{margin:0}
.cy-turbok{margin:0;font:700 13px/1.3 var(--mono);letter-spacing:.1em;text-transform:uppercase;color:var(--warn)}
.cy-wait{margin:0;font-weight:700;text-align:center}
.cy-rcs{margin:0;font-size:19px;font-weight:700}
.cy-dlg{position:fixed;inset:0;z-index:80;display:grid;place-items:center;padding:16px;background:#10262fb3}
.cy-dlgbox{display:flex;flex-direction:column;gap:10px;width:min(720px,100%);max-height:calc(100vh - 32px);overflow:auto;padding:20px;border-radius:20px;background:var(--panel);color:var(--ink)}
.cy-sumh{margin:0;font:600 13px/1.3 var(--mono);letter-spacing:.08em;color:var(--muted)}.cy-sum{display:grid;gap:8px;margin:0;padding:0;list-style:none}
.cy-sum li{display:grid;grid-template-columns:minmax(80px,120px) minmax(0,1fr);gap:4px 12px;align-items:baseline}.cy-sum li.gap{margin-top:8px;padding-top:10px;border-top:2px dashed var(--line)}
.cy-sum b{font:800 18px/1.2 var(--display);color:var(--teal)}.cy-sum small{display:block;font-weight:600;color:var(--muted)}
.cy-tg{display:inline-block;margin:0 4px 4px 0;padding:3px 10px;border-radius:8px;background:var(--teal);color:#fff;font-weight:800}.cy-tg.alt{background:var(--sun);color:var(--sun-ink)}
.cy-tcard{border:2px solid var(--sun)}
@media (max-width:640px){.cy-top{padding:8px 10px;gap:6px 10px}.cy-lk{width:26px;height:30px}.cy-lk svg{width:18px;height:18px}.cy-clock b{font-size:19px}.cy-top .cy-peekb small{display:none}.cy-mis,.cy-watch{padding:14px 12px}.cy-bub{max-width:94%}.cy-sum li{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.cy-lockbig svg .sh{transition:none}}
@media print{.cy-top,.cy-dlg{display:none!important}}
/* ===== Route 18 cycli end ===== */
/* start code screen: the class code of this laptop, the skip question, the teacher's own class code (grade 74.5, MUSTs 1 to 3) */
.cy-klas{margin:6px 0 2px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;font-weight:700}.cy-klas b{font:800 20px/1 var(--mono);letter-spacing:.12em}
.cy-klasf{display:grid;gap:8px;margin:6px 0 10px;padding:12px;border:2px solid var(--ink);border-radius:12px}.cy-klasf .row{flex-wrap:wrap;align-items:center;gap:8px}.cy-klasf input{width:8em;min-height:48px;text-transform:uppercase;text-align:center;font:800 22px/1 var(--mono);letter-spacing:.14em}
.cy-skip{display:grid;gap:10px;margin-top:6px;padding:14px;border:3px solid var(--sun);border-radius:14px;background:var(--panel)}.cy-skip:focus-visible{outline:3px solid var(--sun);outline-offset:2px}.cy-skipq{margin:0;font-size:22px}.cy-skip .row{flex-wrap:wrap;gap:10px}
.cy-waitn b{font:800 1.2em/1 var(--mono)}.cy-tk{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:6px}.cy-tk input{width:7em;text-transform:uppercase;text-align:center;font:700 18px/1 var(--mono);letter-spacing:.12em}
/* On a phone the bar with Zeker and Gok would cover the cards: there it stands under the task */
@media (max-width:640px){.cy-stick:has(.v13-confq){position:static;background:none}}
/* ===== Route 18 cycli v1.1 (concept-afwijking 13, versie 1.1) ===== */
.cy-doewho{margin:0;font-weight:700}.cy-doewho b{display:inline-block;margin-right:6px;padding:4px 12px;border-radius:99px;background:var(--sun);color:var(--sun-ink)}
.cy-doebox.esc-wide{width:100%;max-width:none}.cy-doebox{display:flex;flex-direction:column;gap:14px;align-items:stretch}.cy-doeq{margin:0;font-size:clamp(22px,3vw,30px)}
.cy-doeopts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,210px),1fr));gap:10px}.cy-doeopts .cy-opt{min-height:56px;font-size:18px;font-weight:700}.cy-doeopts.small{grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr))}.cy-doeopts.small .cy-opt{min-height:46px;font-size:16px}
.cy-doeopts .cy-opt[aria-pressed="true"]{border-color:var(--teal);background:var(--teal-soft);box-shadow:inset 0 0 0 1px var(--teal)}
.cy-doechips{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:0}.cy-doechips>span:not(.sr){padding:4px 12px;border-radius:99px;background:var(--sunk);font-weight:700}
.cy-doe{display:grid;gap:16px;margin:0;padding:0;list-style:none;counter-reset:doe}.cy-doe>li{display:flex;flex-direction:column;align-items:flex-start;gap:8px;min-width:0;padding:14px;border-radius:14px;border:1.5px solid var(--line);counter-increment:doe}
.cy-doe h2{display:flex;align-items:center;gap:8px;margin:0;font-size:20px}.cy-doe h2::before{content:counter(doe);display:grid;place-items:center;flex:none;width:30px;height:30px;border-radius:50%;background:var(--ink);color:var(--bg);font-size:16px}
.cy-doe .note{margin:0}.cy-doe .cy-doeopts{width:100%}
.cy-doedate{width:100%;padding:10px 14px;border-radius:12px;background:var(--sunk)}.cy-doedate p{margin:0}.cy-doedate p+p{margin-top:4px}.cy-doedate.ok{background:var(--ok-soft)}.cy-doedate.no{background:var(--warn-soft)}.cy-doeday b{font-size:1.12em}
.cy-doedo{margin:0;font-size:18px;font-weight:700}.cy-url{margin:0;overflow-wrap:anywhere}.cy-url a{font-weight:800;font-size:18px;overflow-wrap:anywhere}.cy-url small{display:block;color:var(--muted);font-size:15px}
.cy-doepick{display:flex;flex-direction:column;align-items:flex-start;gap:8px;width:100%}.cy-doepick p{margin:0}.cy-doeown{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-weight:600}.cy-doeown input{min-height:46px;padding:6px 10px;border-radius:10px;border:2px solid var(--line);background:var(--panel);color:var(--ink);font:inherit}
.cy-doecard{max-width:none}.cy-doecard .cy-url{color:var(--muted);font-size:15px}
.cy-roles{margin:0;font-weight:700}.cy-spoed{border-color:var(--stop)}.cy-opt[aria-pressed="true"]{border-color:var(--teal);background:var(--teal-soft)}.cy-opt.v13-good:disabled{opacity:1;text-decoration:none;border-color:var(--ok);background:var(--ok-soft)}.cy-opt.v13-good~.cy-opt:disabled,.cy-opts:has(.v13-good) .cy-opt:disabled:not(.v13-good){text-decoration:none}
.cy-mis .v13-callh h2{margin:0}.cy-stick.row{flex-wrap:wrap}.cy-stick .v13-confq{font-weight:700}@media (max-width:560px){.cy-stick .v13-confq{flex:1 1 100%}.cy-stick .btn.esc-go{flex:1 1 40%}}
.cy-doelate{margin:0;padding:8px 12px;border-radius:12px;background:var(--warn-soft)}.cy-doebox .v13-qr{align-items:flex-start}
@media (min-width:1000px){.cy-doe{grid-template-columns:minmax(0,1.15fr) minmax(0,1fr) minmax(0,1fr);align-items:start}.cy-doe .cy-doeopts:not(.small){grid-template-columns:1fr}}
@media print{body.print-plan .cy-doecard{margin-bottom:12px;break-inside:avoid}}
/* the cabinet: only what the code needs (the class board shows the same planner) */
html.cy #app:has(form[data-form="lock"]) :is(.v12-next,.esc-stopbar,.v12-notes small,.v12-planner header small,section.esc-a>.esc-cluetext,#hudboss,#hudstars small){display:none}
/* the open cabinet: the moment and one button; the rank follows on the end screen */
html.cy #app:has(#opennext) :is(.esc-rank,.lead){display:none}
@media (max-width:560px){html.cy .v13-steps li:not(.on){font-size:0;gap:0;padding:6px}html.cy .v13-steps li:not(.on) span{font-size:15px}}
/* ===== second round (23 Dec 2026): code field on top, queue, lock animation, found day ===== */
.cy-look{display:flex;align-items:center;gap:12px}.cy-look svg{flex:none;width:46px;height:46px;padding:7px;border-radius:50%;background:#10262f;fill:none;stroke:var(--sun);stroke-width:2}
.cy-watch .cy-look{font-size:clamp(24px,3.4vw,36px)}.cy-watch .cy-code{margin:0;padding:12px 14px;border-radius:14px;border:2px solid var(--teal);background:var(--teal-soft)}.cy-watch .cy-klas{margin:0}
.cy-late{margin:0;padding:8px 12px;border-radius:10px;background:var(--sun);color:var(--sun-ink);font-weight:800}
.cy-stars small{margin-left:4px;font:700 14px/1 var(--body);color:#fff}
.cy-later{display:grid;gap:8px}.cy-later p{flex:none}
.cy-rijh{display:flex;flex-wrap:wrap;align-items:center;gap:4px 18px}.cy-rijh p{margin:0}.cy-rijn{font-weight:700}.cy-rijn b{font:800 30px/1 var(--mono);color:var(--teal)}.cy-opt .cy-kn{margin-right:8px}
.cy-rijc{border-color:var(--teal);width:100%}.esc-wide .cy-h2{margin:10px 0}
.cy-scale{display:flex;justify-content:space-between;gap:12px;max-width:330px}
.cy-found{padding-top:4px}.cy-found input{max-width:100%}.cy-found #cydplace{flex:1 1 180px;min-width:0}.cy-place{overflow-wrap:anywhere}
.cy-lockbig{position:relative}.cy-lockbig i{display:none}.cy-lockbig.open svg .sh{transform-box:fill-box;transform-origin:100% 100%;transform:translateY(-2px) rotate(24deg)}
@media (prefers-reduced-motion:no-preference){
.cy-lockbig.anim{animation:cylock .55s cubic-bezier(.3,1.6,.5,1)}.cy-lockbig.anim svg .sh{animation:cyshackle .7s .1s cubic-bezier(.3,1.6,.5,1) backwards}
.cy-lockbig.anim i{display:block;position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px;border-radius:3px;background:var(--sun);opacity:0;animation:cyspark .7s .25s ease-out}
.cy-lockbig.anim i:nth-of-type(1){--a:0deg}.cy-lockbig.anim i:nth-of-type(2){--a:45deg}.cy-lockbig.anim i:nth-of-type(3){--a:90deg}.cy-lockbig.anim i:nth-of-type(4){--a:135deg}.cy-lockbig.anim i:nth-of-type(5){--a:180deg}.cy-lockbig.anim i:nth-of-type(6){--a:225deg}.cy-lockbig.anim i:nth-of-type(7){--a:270deg}.cy-lockbig.anim i:nth-of-type(8){--a:315deg}}
@keyframes cylock{0%{transform:scale(.7)}60%{transform:scale(1.08)}to{transform:none}}@keyframes cyshackle{0%{transform:none}to{transform:translateY(-2px) rotate(24deg)}}
@keyframes cyspark{0%{opacity:1;transform:rotate(var(--a)) translateX(30px)}80%{opacity:1}to{opacity:0;transform:rotate(var(--a)) translateX(92px)}}
/* step 1 of the end screen in this lesson: no brand line above it (the pair reads the feedback first) */
html.cy #app:has(.v13-st1,#opennext)>header.top,html.cy .v13-st1 .v13-steps,html.cy .v13-st1 #v13fbh{display:none}
html.cy #app:has(form[data-form="lock"]) :is(.esc-kicker,#lt,.v12-slotn,.v12-planner .v12-doc-h span){display:none}
.cy-tclock p{margin:0 0 8px}
/* ===== Route 18 cycli v1.2 (concept-afwijking 13, versie 1.2) ===== */
/* K4: Kort or Gewoon on the start screen, two big buttons that start */
.cy-keuze{display:grid;gap:8px;margin:4px 0 10px}.cy-keuze h2{margin:0}.cy-keuze .note{margin:0}.cy-kz2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.cy-kz{display:grid;gap:4px;align-content:center;justify-items:start;min-height:104px;padding:12px 14px;border:3px solid var(--ink);border-radius:18px;background:var(--panel);color:var(--ink);text-align:left;font:600 16px/1.25 var(--body);box-shadow:0 5px 0 var(--ink);cursor:pointer}
.cy-kz b{font:800 clamp(24px,3vw,30px)/1.05 var(--display)}.cy-kz:nth-child(1){background:var(--sun);color:var(--sun-ink)}.cy-kz:hover{filter:brightness(1.04)}.cy-kz:active{transform:translateY(4px);box-shadow:0 1px 0 var(--ink)}
.cy-kz:focus-visible{outline:4px solid var(--teal);outline-offset:3px}
html:not(.cy-stem) :is(.cy-zeg,.cy-zegt){display:none!important}
.cy-zeg{display:inline-flex;align-items:center;gap:8px;align-self:center;min-height:48px;padding:8px 18px;border:2px solid var(--teal);border-radius:99px;background:var(--panel);color:var(--ink);font:700 17px/1 var(--body);cursor:pointer}
.cy-zeg svg{width:24px;height:24px;fill:var(--teal);stroke:var(--teal);stroke-width:2;stroke-linejoin:round}.cy-zeg .w{fill:none;stroke-linecap:round}.cy-zeg:focus-visible{outline:3px solid var(--sun);outline-offset:2px}
/* the header: locks, clock, Kort, one help button; stuck: the yellow bar */
.cy-tools{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.cy-tools .btn{margin:0;min-height:48px}.cy-tools .cy-lees{margin-left:auto}.cy-tools [hidden],.cy-top [hidden]{display:none!important}
.cy-lees::before{content:'';flex:none;width:34px;height:20px;margin-right:8px;border-radius:99px;background:radial-gradient(circle at 10px 10px,var(--panel) 7px,transparent 7.5px),var(--muted)}.cy-lees[aria-pressed="true"]::before{background:radial-gradient(circle at 24px 10px,var(--panel) 7px,transparent 7.5px),var(--teal)}.cy-lees{display:inline-flex;align-items:center}
.cy-peekb small{margin-left:6px;font-weight:600;color:var(--muted)}
.cy-top .cy-kijkb{flex:1 1 100%;margin:0;min-height:52px;border:0;background:var(--sun);color:var(--sun-ink);font:800 19px/1.1 var(--display)}.cy-kijkb small{margin-left:8px;font:700 15px/1 var(--body)}
.cy-top.kort .cy-tl{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
/* a card in Kort */
.cy-doe1{margin:0;font:700 clamp(18px,2.2vw,22px)/1.3 var(--body)}
.cy-kk{display:grid;gap:8px;justify-items:center;width:100%}.cy-kk p{margin:0}.cy-pijl{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px}.cy-pijl .cy-chip{padding:6px 14px;border-width:3px;border-radius:12px;font:800 clamp(20px,3vw,28px)/1.1 var(--display)}
.cy-pijl svg{flex:none;width:44px;height:22px;fill:none;stroke:var(--ink);stroke-width:4;stroke-linecap:round;stroke-linejoin:round}.cy-kw{font-size:18px;font-weight:700;color:var(--muted)}
.cy-km.multi{display:grid;gap:6px;justify-items:center}.cy-km .wie{font-size:.72em;color:var(--muted)}
.cy-dots{display:inline-flex;gap:6px}.cy-dots i{width:12px;height:12px;border-radius:50%;background:var(--line)}.cy-dots i.done{background:var(--teal)}.cy-dots i.now{background:var(--sun);box-shadow:0 0 0 2px var(--ink)}
.cy-steun{display:flex;flex-wrap:wrap;gap:8px;margin:0;padding:0;list-style:none}.cy-steun li{padding:7px 13px;border-radius:99px;background:var(--teal-soft);border:2px solid var(--teal);font-weight:700}
/* Even samen kijken: one card at a time */
.cy-kijk{align-items:stretch}.cy-kijkz{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:0;color:var(--muted);font-weight:600}
.cy-kijkk{display:grid;gap:10px;justify-items:center;align-content:center;min-height:190px;padding:20px;border-radius:18px;border:3px solid var(--teal);background:var(--teal-soft);text-align:center}.cy-kijkk>b{font:800 clamp(30px,6vw,46px)/1 var(--display);color:var(--ink)}.cy-kijkk p{margin:0}
.cy-kijkk .cy-tg{margin:0 3px 6px;padding:6px 14px;font-size:clamp(20px,3.4vw,26px)}.cy-kijkn{font-weight:700;font-size:18px}.cy-kijk .row{flex-wrap:wrap;align-items:center}
/* ahead: one card, one prize */
.cy-voor{border-style:solid;background:var(--warn-soft)}.cy-voor small{display:block;margin-top:4px;font-size:15px;font-weight:600;color:var(--muted)}.cy-voor b{font-size:1.08em}
.cy-exn{display:inline-block;padding:4px 12px;border-radius:10px;background:var(--sun);color:var(--sun-ink);font:800 20px/1.1 var(--mono)!important}.cy-exl{font-weight:700}
.cy-turbok{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}.cy-turbok .cy-exl{font:700 15px/1.2 var(--body);letter-spacing:0;text-transform:none;color:var(--ink)}.cy-genq{font-size:clamp(21px,2.6vw,27px)}
.cy-3.n5{grid-template-columns:repeat(5,minmax(0,1fr))}
@media (max-width:720px){.cy-3.n5{grid-template-columns:repeat(2,minmax(0,1fr))}.cy-3.n5>:last-child{grid-column:1/-1}}
@media (max-width:640px){.cy-kz{min-height:92px}.cy-top{gap:6px 10px}.cy-top.kort{flex-wrap:nowrap}.cy-top.kort:has(.cy-kijkb:not([hidden])){flex-wrap:wrap}.cy-top .cy-locks{gap:2px}.cy-top .cy-lk{width:21px;height:30px;border-radius:7px}.cy-top .cy-lk svg{width:17px}.cy-top.kort .cy-gered{margin:0 auto}.cy-top .cy-gered small{display:none}.cy-top .cy-clock{padding:3px 8px}.cy-tools{gap:6px}.cy-tools .btn,.cy-tools .cy-zeg{padding:6px 10px;font-size:15px}.cy-tools .cy-lees::before{margin-right:6px}.cy-voor .btn{width:100%}}
@media (prefers-reduced-motion:no-preference){.cy-top .cy-kijkb{animation:cykijkin .5s cubic-bezier(.3,1.5,.5,1)}.cy-kijkk{animation:cykaart .3s ease-out}.cy-exn{animation:cypop .45s cubic-bezier(.3,1.6,.5,1)}}
@keyframes cykijkin{from{transform:scaleX(.6);opacity:0}}@keyframes cykaart{from{transform:translateX(24px);opacity:0}}@keyframes cypop{0%{transform:scale(.6)}60%{transform:scale(1.15)}to{transform:none}}
/* K2: the counter Gered, the price tag, De spijtbalie */
.cy-gered{display:flex;align-items:center;gap:8px;margin:0;padding:5px 12px;border-radius:99px;background:var(--sun);color:var(--sun-ink);font-variant-numeric:tabular-nums}.cy-gered small{font:700 14px/1 var(--body)}.cy-gered b{white-space:nowrap;font:700 18px/1.2 var(--mono)}.cy-gered b+b{padding-left:8px;border-left:2px solid #0000003d}
.cy-red{display:grid;justify-items:center;gap:6px;text-align:center}.cy-red p{margin:0;font-weight:700}.cy-kaartje{padding:14px 26px 14px 48px;background:var(--sun);color:var(--sun-ink);font:800 clamp(24px,4.4vw,38px)/1.05 var(--display)!important;border-radius:12px;clip-path:polygon(28px 0,100% 0,100% 100%,28px 100%,0 50%);transform-origin:0 50%}
.cy-bon{display:flex;flex-wrap:wrap;justify-content:center;gap:2px 10px;width:100%;margin:8px 0 0;padding:7px 12px;border:2px dashed var(--stop);border-radius:12px;font-weight:600;font-size:16px}.cy-bon b{white-space:nowrap}
.cy-toen{display:inline-block;margin-right:8px!important;padding:3px 10px;border-radius:8px;background:var(--ink);color:var(--bg);font:600 14px/1.3 var(--mono)}
.cy-eind{margin:0;padding:12px 16px;border-radius:14px;background:var(--sun);color:var(--sun-ink);font:800 clamp(19px,2.6vw,26px)/1.25 var(--display);text-wrap:balance}
@media (max-width:640px){.cy-gered{padding:5px 9px;gap:6px}.cy-gered b{font:800 15px/1.2 var(--body)}.cy-gered b+b{padding-left:6px}}
@media (prefers-reduced-motion:no-preference){.cy-gered.pop{animation:cypop .5s cubic-bezier(.3,1.6,.5,1)}.cy-kaartje{animation:cyzwaai .7s cubic-bezier(.3,1.5,.5,1) backwards}.cy-terug{animation:cyspoel .55s}}
@keyframes cyzwaai{from{transform:rotate(-18deg) scale(.4);opacity:0}}@keyframes cyspoel{0%{transform:none}45%{transform:translateX(-26px) skewX(5deg)}100%{transform:none}}
/* the start screen on a phone: the choice is in the first screen, the long lead and the rules under it */
@media (max-width:640px){html.cy #app:has(.cy-keuze) :is(.eyebrow,.esc-lead,.esc-map){display:none}html.cy .esc-startf{gap:8px;padding:14px}html.cy .esc-startf .consent{font-size:15px}}
.cy-steps li:not(.now){padding:5px}
/* Route 18 v1.2 eindbaas "Het spreekuur" (19 Dec 2026, pilotafwijking 4 A13), only with the lesson field boss. Chrome 90: no has-selector, no
   container queries. Only transform and opacity move, 200 to 600 ms, and nothing waits for them; with reduced motion a short fade (the stamp and
   the clock chip stand still). */
.bx-intro,.bx-end{max-width:780px}.bx-intro h1,.bx-end h1{margin:0;font:800 clamp(28px,4vw,40px)/1.1 var(--display);font-stretch:112%}
.bx-intro p,.bx-end p{margin:0}.bx-goal{font-weight:700}.bx-rules{margin:0;padding-left:1.2em}.bx-rules li{margin:4px 0}
.bx-startbox{display:grid;gap:8px;padding:12px 14px;border-radius:14px;background:var(--sunk)}.bx-big{font:800 30px/1.1 var(--display)}.bx-big small{font:600 16px/1 var(--body)}
.bx-bar{position:relative;height:14px;border-radius:9px;background:var(--line);overflow:hidden}
.bx-bar i{position:absolute;inset:0;border-radius:9px;background:var(--teal);transform-origin:left;transform:scaleX(0);transition:transform .25s linear}
.bx-hud{display:grid;grid-template-columns:minmax(0,1fr) auto auto;grid-template-areas:"t s p" "c c c";gap:10px 14px;align-items:center;background:var(--ink);color:var(--bg);border-radius:18px;padding:12px 16px}
.bx-ht{grid-area:t;min-width:0}.bx-h1{margin:2px 0 0;font:800 clamp(20px,2.6vw,28px)/1.05 var(--display);font-stretch:112%}
.bx-sc{grid-area:s;display:flex;align-items:center;gap:10px}.bx-pts{margin:0;display:flex;flex-direction:column;align-items:center;line-height:1}.bx-pts b{font:800 30px/1 var(--display)}.bx-pts small{font:600 12px/1.2 var(--body);opacity:.85}
.bx-combo{margin:0;padding:4px 10px;border-radius:99px;border:1.5px solid currentColor;font-weight:700;font-size:15px;white-space:nowrap}.bx-combo.hot{background:var(--sun);color:var(--sun-ink);border-color:var(--sun)}
.bx-combo.pop{animation:r18bump .45s cubic-bezier(.3,1.6,.5,1)}
.bx-hud .bx-pausebtn{grid-area:p;color:inherit;border-color:currentColor;background:transparent}
.bx-time{grid-area:c;position:relative;display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:10px}.bx-time p{margin:0;font:800 22px/1 var(--mono);min-width:3.2em}.bx-time p small{display:block;font:600 12px/1.3 var(--body)}
.bx-hud .bx-bar{height:16px;background:#ffffff33}.bx-hud .bx-bar i{background:var(--sun)}
.bx-lat{position:absolute;top:0;bottom:0;width:4px;margin-left:-2px;background:#fff;border-radius:2px;transition:left .3s ease-out}.bx-time.low .bx-bar i{background:#f08a3c}.bx-time.crit .bx-bar i{background:#f08a90}.bx-time.wait .bx-bar i{opacity:.45}
.bx-tchip{position:absolute;right:6px;top:-10px;padding:2px 8px;border-radius:8px;background:var(--panel);color:var(--ink);font:800 15px/1.2 var(--body);pointer-events:none;animation:bxup .6s ease-out both}
@keyframes bxup{from{transform:translateY(8px) scale(.6)}25%{transform:translateY(0) scale(1)}75%{transform:translateY(-4px) scale(1)}to{transform:translateY(-14px) scale(.4)}}
.bx-stage{position:relative}.bx-stage h2{margin:0;font:700 clamp(21px,2.4vw,26px)/1.3 var(--body)}.bx-type{margin:0;font:600 13px/1.2 var(--mono);letter-spacing:.06em;text-transform:uppercase;color:var(--teal)}
.bx-tf{display:grid;grid-template-columns:1fr 1fr;gap:12px}.bx-tf .btn{min-height:60px;font-size:20px;border-radius:14px}
.bx-chips{display:flex;flex-wrap:wrap;gap:10px}.bx-chipb{min-height:52px;padding:8px 16px;border:2px solid var(--line);border-radius:12px;background:var(--panel);color:var(--ink);font:600 18px/1.2 var(--body);cursor:pointer}
.bx-chipb:hover{border-color:var(--teal)}.bx-chipb[aria-pressed="true"]{border-color:var(--teal);background:var(--teal-soft)}.bx-chipb[aria-pressed="true"]::before{content:"✓ "}
.bx-chipb:focus-visible,.bx-part:focus-visible{outline:3px solid var(--sun);outline-offset:2px}.bx-tapn{margin:0;font-weight:600;color:var(--muted)}
.bx-res{margin:0;padding:8px 12px;border-radius:12px;border:2px solid var(--line);background:var(--panel);color:var(--ink)}.bx-res p{margin:0}.bx-res.no,.bx-res.near{background:var(--warn-soft);border-color:var(--warn)}.bx-res.ok{border-color:var(--ok)}
.bx-stamp{display:inline-block;margin-right:4px;padding:3px 12px;border-radius:10px;font:800 19px/1.2 var(--display);white-space:nowrap;vertical-align:baseline}
.bx-stamp.ok{background:var(--ok);color:var(--bg)}.bx-stamp.no{background:var(--sunk);color:var(--ink);border:2px solid var(--line)}
.bx-res.pop .bx-stamp{animation:bxpill .45s cubic-bezier(.3,1.6,.5,1)}.bx-res.no.pop{animation:bxshake .36s ease-out}
@keyframes bxpill{0%{transform:scale(1.5) rotate(-6deg)}60%{transform:scale(.95) rotate(-2deg)}to{transform:none}}@keyframes bxshake{20%{transform:translateX(-7px)}40%{transform:translateX(7px)}60%{transform:translateX(-4px)}80%{transform:translateX(3px)}}
/* Stamp and clock chip (ZOU 8, review 19 Dec 2026): they only scale and move, never fade, so their text keeps its full contrast (above 4.5:1) for
   all 650 ms they are in view; with reduced motion they stand still and go. */
.bx-prev{margin:0;padding:8px 12px;border-radius:10px;background:var(--warn-soft);color:var(--ink)}.bx-prev b{margin-right:4px}
.bx-sort .v12-item legend{font-weight:600}
.bx-mail{border:2px solid var(--line);border-radius:14px;background:var(--panel);overflow:hidden}
.bx-oef{margin:0;padding:7px 12px;background:var(--warn-soft);color:var(--ink);font-weight:700;border-bottom:2px dashed var(--warn)}
.bx-mhead{display:grid;gap:2px;padding:8px 12px;border-bottom:1.5px solid var(--line)}.bx-mhead p{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 6px;margin:0}.bx-mhead .k{min-width:5.6em;color:var(--muted);font-weight:600}
.bx-mbody{display:grid;gap:4px;padding:10px 12px}.bx-mbody p{margin:0}
.bx-part{display:inline-block;max-width:100%;min-height:48px;padding:6px 8px;border:2px dashed var(--line);border-radius:9px;background:transparent;color:var(--ink);font:inherit;text-align:left;cursor:pointer;overflow-wrap:anywhere}
.bx-part:hover{border-color:var(--teal)}.bx-part.sign{border:2px solid var(--ok);background:var(--ok-soft)}.bx-part.nosign{border:2px solid var(--line);background:var(--sunk)}.bx-part.missed{border:2px solid var(--stop);background:var(--stop-soft)}
.bx-part[aria-disabled="true"]{cursor:default}.bx-why{display:block;margin-top:3px;font:700 14.5px/1.3 var(--body)}.bx-part.sign .bx-why{color:var(--ok)}.bx-part.missed .bx-why{color:var(--stop)}
.bx-part.found{animation:r18pop .35s ease-out}
.bx-fakebtn{display:inline-block;padding:9px 18px;border-radius:8px;background:#4f5f67;color:#fff;font-weight:700}
.bx-mtime{grid-template-columns:auto minmax(0,1fr);padding:8px 12px;border-bottom:1.5px solid var(--line)}.bx-mtime p{font-size:18px}.bx-mtime .bx-bar i{background:var(--warn)}
.bx-mcount{margin:0;font-weight:700}
.bx-signs{display:grid;gap:8px;margin:0;padding:0;list-style:none}.bx-signs li{padding:8px 12px;border-radius:10px;border:2px solid var(--ok);background:var(--ok-soft)}.bx-signs li.missed{border-color:var(--stop);background:var(--stop-soft)}
.bx-signs b{display:block}.bx-todo{margin:0;padding:10px 12px;border-left:5px solid var(--sun);border-radius:8px;background:var(--panel);font-weight:600}
.bx-paused{align-items:flex-start}
.bx-result{display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px}.bx-final{margin:0;font:800 56px/1 var(--display)}.bx-final span{font:600 18px/1 var(--body)}
.bx-rank{margin:0;padding:6px 16px;border-radius:99px;background:var(--sun);color:var(--sun-ink);font:800 20px/1.2 var(--display)}
.bx-rec{position:relative;padding:8px 12px;border-radius:10px;background:var(--sunk);font-weight:700}.bx-rec.new{background:var(--sun);color:var(--sun-ink)}.bx-rec .v12-burst{left:18px}
.bx-learn summary{cursor:pointer;min-height:44px;display:flex;align-items:center;font-weight:700}.bx-learn ul{margin:4px 0 0;padding-left:1.2em}.bx-learn li{margin:4px 0}
.bx-hudline{display:block;margin-top:1px;font:700 12px/1.2 var(--body);white-space:nowrap}.bx-banner{margin:0;padding:10px 14px;border-radius:12px;background:var(--sun);color:var(--sun-ink);font-weight:700}
.bx-openline{margin:0;padding:8px 12px;border-radius:10px;background:var(--sunk);color:var(--ink);font-weight:600}
.bx-win{border:3px solid var(--sun)}.bx-win p{margin:0}
.bx-won{position:relative;isolation:isolate;overflow:hidden;align-items:center;text-align:center;color:#fff;border:3px solid var(--sun);background:radial-gradient(90% 70% at 50% 28%,#1d4550,#0f262e 55%,#081419)}
.bx-won>*{position:relative;z-index:2}.bx-won p{color:#dbe7e5}.bx-won .eyebrow{color:#f6c75a}.bx-won h1{color:#fff}.bx-won .bx-final,.bx-won .bx-final span{color:#fff}.bx-won .bx-result,.bx-won .row{justify-content:center}
.bx-won{max-width:none}.bx-won .bx-rank{color:var(--sun-ink);font-size:24px}.bx-won .bx-rec{background:#ffffff1f;color:#fff}.bx-won .bx-rec.new{background:var(--sun);color:var(--sun-ink)}.bx-won .bx-learn summary{color:#fff}.bx-won .bx-learn li{text-align:left}
.bx-won .btn.esc-go{background:var(--sun);border-color:var(--sun);color:var(--sun-ink)}.bx-won .btn.ghost{background:transparent;color:#fff;border-color:#fff}.bx-won .btn:focus-visible{outline-color:#fff}
.bx-wonstory{font-weight:700;font-size:18px}.bx-glow{position:absolute;z-index:0;left:50%;top:20%;width:440px;height:440px;margin:-220px;border-radius:50%;background:radial-gradient(closest-side,#f2b43c38,#f2b43c00)}
.bx-trophy{position:relative;width:118px;height:118px;margin:2px auto 0}.bx-trophy svg{position:relative;z-index:1;display:block;width:100%;height:100%}
.bx-rays{position:absolute;left:50%;top:50%;width:270px;height:270px;margin:-135px;border-radius:50%;background:repeating-conic-gradient(#f2b43c33 0 8deg,#f2b43c00 0 22.5deg);-webkit-mask:radial-gradient(closest-side,#000 30%,#0000);mask:radial-gradient(closest-side,#000 30%,#0000)}
.bx-fx{position:absolute;z-index:3;left:50%;top:20%;width:0;height:0;pointer-events:none}.bx-fx i{position:absolute;margin:-4px;border-radius:1px}
.bx-won.play .bx-trophy svg{animation:bxtrophy .6s .1s cubic-bezier(.3,1.5,.5,1) both}.bx-won.play .bx-rays{animation:bxrays 2.4s ease-out both}
.bx-won.play #bossh{animation:bxpop .45s .35s cubic-bezier(.3,1.6,.5,1) both}.bx-won.play .bx-rank{animation:bxpop .45s .75s cubic-bezier(.3,1.6,.5,1) both}
@keyframes bxtrophy{from{transform:translateY(-40px) scale(.4) rotate(-12deg)}to{transform:none}}@keyframes bxrays{from{transform:scale(.3) rotate(0)}to{transform:scale(1) rotate(60deg)}}@keyframes bxpop{from{transform:scale(.6)}to{transform:none}}
.bx-stamp.near{background:var(--sun);color:var(--sun-ink)}.bx-swipe{background:transparent;border:0;box-shadow:none;padding-left:0;padding-right:0}
@media (prefers-color-scheme: dark){:root:not([data-theme="light"]) .bx-hud{background:var(--panel);color:var(--ink);border:2px solid var(--line)}:root:not([data-theme="light"]) .bx-hud .bx-bar{background:var(--line)}}
:root[data-theme="dark"] .bx-hud{background:var(--panel);color:var(--ink);border:2px solid var(--line)}:root[data-theme="dark"] .bx-hud .bx-bar{background:var(--line)}
@media (max-width:640px){.bx-hud{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"t t" "s p" "c c";padding:10px 12px}.bx-final{font-size:44px}}
@media (max-width:420px){.bx-tf{grid-template-columns:1fr}.bx-mhead .k{min-width:0}}
@media (prefers-reduced-motion:reduce){.bx-won .bx-trophy svg,.bx-won .bx-rays,.bx-won #bossh,.bx-won .bx-rank{animation:none!important}.bx-fx{display:none}.bx-lat{transition:none}}
@media (prefers-reduced-motion:reduce){.bx-stamp,.bx-stamp.no,.bx-tchip,.bx-res{animation:none!important}.bx-combo.pop,.bx-part.found{animation:none}.bx-rec .v12-burst{display:none}.bx-bar i{transition:none}}
/* ===== E18 vormen v1 begin: source tools/lesfabriek/src/vormen/vormen.css, copied into each template by tools/lesfabriek/vormen.py sync ===== */
/* Veeg (swipe card), Tijdlijn (cards on pins) and Schuif (slider). Meaning never rests on colour alone: tags and badges carry a sign and a word,
   the card that is up has a pointer sign and aria-pressed, the reveal of the slider has words. Nothing fades (contrast stays); motion only moves. */
.vf{display:grid;gap:12px}.vf-deck{position:relative;padding-bottom:12px}
.vf-under{position:absolute;left:14px;right:14px;top:10px;bottom:0;border:2px solid var(--line);border-radius:18px;background:var(--panel)}.vf-u2{left:28px;right:28px;top:20px;bottom:-6px;background:var(--sunk)}
.vf-card{position:relative;z-index:1;display:grid;align-content:center;gap:8px;min-height:150px;padding:34px 18px 22px;border:2px solid var(--line);border-radius:18px;background:var(--panel);color:var(--ink);text-align:center;box-shadow:0 6px 16px #10262f1f;touch-action:pan-y;cursor:grab;-webkit-user-select:none;user-select:none}
.vf-card h2{margin:0;font:700 clamp(21px,2.4vw,26px)/1.3 var(--body)}.vf-card .bx-type{justify-self:center}
.vf-drag{cursor:grabbing;transition:none}.vf-back{transition:transform .28s cubic-bezier(.3,1.5,.5,1)}
.vf-armL{border-color:var(--stop)}.vf-armR{border-color:var(--ok)}
.vf-tag{position:absolute;top:8px;padding:3px 10px;border-radius:99px;font:800 15px/1.3 var(--body);color:var(--bg);transform:scale(0);pointer-events:none}.vf-tl{left:10px;background:var(--stop);transform-origin:left center}.vf-tr{right:10px;background:var(--ok);transform-origin:right center}
.vf-hint{margin:0;text-align:center;color:var(--muted);font-weight:600}@media (max-width:640px){.vf-wide{display:none}}
.vf-btns{display:grid;grid-template-columns:1fr 1fr;gap:12px}.vf-b{min-height:60px;font-size:20px;border-radius:14px}.vf-ar{font-weight:800}
.vf-ghost{position:fixed;z-index:60;margin:0;pointer-events:none;animation:vfR .55s cubic-bezier(.5,0,.8,.4) forwards}.vf-ghost.vf-goL{animation-name:vfL}
.vf-ghost.vf-ok{border-color:var(--ok);border-width:3px}.vf-ghost.vf-no{border-color:var(--stop);border-width:3px}.vf-ghost.vf-goR.vf-no{animation-name:vfRno}.vf-ghost.vf-goL.vf-no{animation-name:vfLno}
.vf-badge{position:absolute;left:50%;top:50%;display:grid;place-items:center;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;background:var(--ok);color:var(--bg);font:800 36px/1 var(--body)}.vf-no .vf-badge{background:var(--stop)}
@keyframes vfR{from{transform:var(--vf-from)}to{transform:translateX(110vw) rotate(24deg)}}@keyframes vfL{from{transform:var(--vf-from)}to{transform:translateX(-110vw) rotate(-24deg)}}
@keyframes vfRno{0%{transform:var(--vf-from)}12%{transform:var(--vf-from) translateX(-10px)}24%{transform:var(--vf-from) translateX(10px)}36%{transform:var(--vf-from) translateX(-6px)}to{transform:translateX(110vw) rotate(24deg)}}
@keyframes vfLno{0%{transform:var(--vf-from)}12%{transform:var(--vf-from) translateX(10px)}24%{transform:var(--vf-from) translateX(-10px)}36%{transform:var(--vf-from) translateX(6px)}to{transform:translateX(-110vw) rotate(-24deg)}}
.vl{display:grid;gap:12px}.vl-turn{margin:0;font-weight:600}.vl-turn b{font-weight:800}
.vl-tray{display:flex;flex-wrap:wrap;gap:10px;min-height:68px;margin:0;padding:10px;list-style:none;border:2px dashed var(--line);border-radius:14px;background:var(--sunk)}.vl-none{align-self:center;color:var(--muted);font-weight:600}
.vl-card{position:relative;min-height:48px;padding:8px 14px;border:2px solid var(--line);border-radius:12px;background:var(--panel);color:var(--ink);font:600 17px/1.25 var(--body);text-align:left;cursor:grab;box-shadow:0 2px 0 var(--line);-webkit-user-select:none;user-select:none}
.vl-card:hover{border-color:var(--teal)}.vl-card.up{border-color:var(--teal);background:var(--teal-soft);box-shadow:0 0 0 3px var(--teal)}.vl-upm{color:var(--teal);font-size:.8em}
.vl-card:focus-visible,.vl-pin:focus-visible,.vs-step:focus-visible{outline:3px solid var(--sun);outline-offset:2px}
.vl-line{position:relative;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px;margin:0;padding:0;list-style:none}
.vl-line::before,.vl-line::after{content:"";position:absolute;left:8px;right:8px;top:23px;height:6px;border-radius:4px;background:var(--line)}.vl-line::after{background:var(--teal);transform:scaleX(0);transform-origin:left}
.vl-line.vl-full::after{animation:vlfill .6s ease-out both}@keyframes vlfill{from{transform:scaleX(0)}60%{transform:scaleX(1)}to{transform:scaleX(1)}}
.vl-slot{position:relative;z-index:1;display:grid;align-content:start;gap:8px;min-width:0}
.vl-pin{display:grid;justify-items:center;align-content:start;gap:6px;width:100%;min-height:72px;padding:12px 4px 8px;border:2px solid transparent;border-radius:12px;background:transparent;color:var(--ink);font:700 16px/1.2 var(--body);text-align:center;cursor:pointer}
button.vl-pin:hover,.vl-over button.vl-pin{border-color:var(--teal);background:var(--teal-soft)}.vl-pinend{cursor:default}
.vl-dot{width:24px;height:24px;border-radius:50%;border:5px solid var(--teal);background:var(--panel)}.vl-pinend .vl-dot{border-color:var(--sun);background:var(--sun)}
.vl-here{display:grid;gap:6px;margin:0;padding:0;list-style:none}.vl-here .vl-card{width:100%;font-size:15.5px;padding:6px 10px}
.vl-move{transition:transform .38s cubic-bezier(.2,.9,.3,1.15)}.vl-hit .vl-dot{animation:vlhit .45s ease-out}.vl-land{animation:vlland .4s ease-out}
@keyframes vlhit{40%{transform:scale(1.45)}}@keyframes vlland{30%{transform:translateY(-4px) scale(1.04)}}
.vl-ghost{position:fixed;z-index:60;margin:0;pointer-events:none;box-shadow:0 10px 24px #10262f40;transform:rotate(-2deg)}.vl-lift{border-style:dashed}
@media (min-width:641px){.vl-card{touch-action:none}}
@media (max-width:640px){.vl-line{grid-auto-flow:row;grid-auto-columns:auto;gap:4px}.vl-line::before,.vl-line::after{left:21px;right:auto;top:10px;bottom:10px;width:6px;height:auto}.vl-line::after{transform:scaleY(0);transform-origin:top}
  .vl-line.vl-full::after{animation-name:vlfillv}@keyframes vlfillv{from{transform:scaleY(0)}60%{transform:scaleY(1)}to{transform:scaleY(1)}}
  .vl-pin{grid-auto-flow:column;justify-content:start;align-items:center;justify-items:start;min-height:52px;padding:6px 8px;text-align:left}.vl-here{padding-left:44px}.vl-card{touch-action:manipulation}}
.vs{display:grid;gap:8px}.vs-val{margin:0;text-align:center;font:800 48px/1 var(--display)}.vs-val span{font:600 20px/1 var(--body)}.vs-val b{display:inline-block}.vs-tick{animation:vstick .22s ease-out}@keyframes vstick{40%{transform:scale(1.18)}}
.vs-row{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:12px;align-items:center}
.vs-step{width:52px;height:52px;border:2px solid var(--line);border-radius:50%;background:var(--panel);color:var(--ink);font:800 26px/1 var(--body);cursor:pointer}.vs-step:hover{border-color:var(--teal)}
.vs-range{width:100%;height:48px;margin:0;background:transparent;cursor:pointer;-webkit-appearance:none;appearance:none}
.vs-range::-webkit-slider-runnable-track{height:14px;border-radius:9px;background:linear-gradient(90deg,var(--teal) var(--vs-k,50%),var(--line) var(--vs-k,50%))}
.vs-range::-webkit-slider-thumb{width:40px;height:40px;margin-top:-13px;border:4px solid var(--ink);border-radius:50%;background:var(--sun);-webkit-appearance:none;appearance:none}
.vs-range::-moz-range-track{height:14px;border-radius:9px;background:var(--line)}.vs-range::-moz-range-progress{height:14px;border-radius:9px;background:var(--teal)}
.vs-range::-moz-range-thumb{width:32px;height:32px;border:4px solid var(--ink);border-radius:50%;background:var(--sun)}
.vs-range:focus-visible{outline:3px solid var(--sun);outline-offset:4px;border-radius:8px}
.vs-ends{display:flex;justify-content:space-between;margin:0;color:var(--muted);font-weight:600}
.vs-rev{position:relative;height:64px;margin:4px 36px 0}.vs-revbar{position:absolute;left:0;right:0;top:28px;height:8px;border-radius:5px;background:var(--line)}
.vs-mark{position:absolute;top:20px;width:24px;height:24px;margin-left:-12px;border-radius:50%;font-style:normal}.vs-mark span{position:absolute;left:50%;transform:translateX(-50%);padding:1px 6px;border-radius:6px;white-space:nowrap;font:700 13px/1.3 var(--body)}
.vs-true{z-index:1;border:3px solid var(--ok);background:var(--ok)}.vs-true span{bottom:28px;background:var(--ok);color:var(--bg)}.vs-mine{border:3px dashed var(--ink);background:var(--panel)}.vs-mine span{top:28px;background:var(--sunk);color:var(--ink)}
.vs-slide{transition:left .6s cubic-bezier(.2,.9,.3,1.1)}
@media (max-width:420px){.vf-btns{grid-template-columns:1fr 1fr;gap:8px}.vf-b{font-size:18px;padding-left:8px;padding-right:8px}.vs-val{font-size:40px}}
@media (prefers-reduced-motion:reduce){.vf-ghost,.vl-ghost{display:none}.vl-move,.vf-back,.vs-slide{transition:none}.vl-hit .vl-dot,.vl-land,.vs-tick,.vl-line.vl-full::after{animation:none}.vl-line.vl-full::after{transform:none}}
/* ===== E18 vormen v1 end ===== */
</style>
<script src="../config.js"></script>
</head>
<body>
<main id="app" class="wrap"><p class="e18-loading" role="status">Laden…</p><p class="e18-slow">Werkt het niet? Gebruik Chrome of Edge. Lukt het niet? Op <a href="https://ollie0409.github.io/escape18/docenten/">de docentenpagina</a> staat per les een papieren versie.</p></main>
<noscript><p class="wrap">Deze les werkt alleen met JavaScript aan. Lukt het niet? Op <a href="https://ollie0409.github.io/escape18/docenten/">de docentenpagina</a> staat per les een papieren versie.</p></noscript>
<style>/* Fonts: OFL, see kamers-engine/assets/fonts/LICENSES.txt */
@font-face{font-family:'Archivo';font-style:normal;font-weight:100 900;font-stretch:62% 125%;font-display:swap;src:url(data:font/woff2;base64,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) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:'Atkinson Hyperlegible';font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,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) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:'Atkinson Hyperlegible';font-style:normal;font-weight:700;font-display:swap;src:url(data:font/woff2;base64,d09GMgABAAAAAER0ABEAAAAAmBwAAEQPAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGoEkG6VqHINuBmAAg2QIbAmcDBEICoHJAIGvFAuDZAABNgIkA4dCBCAFhCQHhjMMgT0bI4gH2DaNmN/tYBxl1L9UzEbYsHEQ4P24+shAHgcx6tMk//9nJZUxNKmaFGCo6nA/BIsyHZXasrfPQGsNQ/tea9mFLCi90+eoFZ3ONJpwaeDCIR6rp0ItqeF9Co0NQWwWiyV6lMh1zV8WK9AiR3N6I29kaGvP7w//ZsMKxuOEFpn9Rlor5+uDlEnSAinSLQfKmUFiOqo0LNN16344kfixUHVyeUtUnfmuPcKeJJ6bWwTGLXzUnHoJ4vdLZ9+/S0pAKqqEKEmVFZCrRcVGVTPYssX9eTr1/X8XNA0a+ZoUSQEPYuGpGKiO6lYqI7KOrDSxA/w2e12qOAvUiUHUe/AekQKiPKpUaGdjYSQqTlRW5tK5mXOuwlu4/2+VP+7aXUSuL2r6/68zu/fBB0keJns4gKAA+rjyaBYUp9pq6+B2NdXVHurMk0woGSlgBx16QBUYtuk7dlrKc3kqDvZv95IkkIibJJGAkpoJYmm+fJb4oO9Zupm/V9YneIxrz7cm0QHjkbZ167DcPHn6RDZnQjOJt+v/785b5UBD6qD+eylxOLfBAb4xmlpL+65AYClypMbz+U2BYFH/XvQXwD+0y1dhbpbMKbyor65m13hUuPGN+fe5sZrfazPtQFEBKTDKhP12A3SAs9pD1ASl856L2kWtrvrSYeDxXfNfmxSGlLHxQG5Cxfp7/oQdz9vuvy6xNMG2GaXhXJcBWtPWuDE9EPrpu/6dYzvGsUOwxJceQre/lbJSGxDgS6AfzvXNNO3BvOTqzKEioSjQbXY/gvAbm9hDIEnb76dJbyq5ThWIBmyB7M8bkkLldxOGEAvzbzqr/X8+A5Lw7vNsdEi6fU6XeVc0wOVcb3fVlV//z2jmzx+BNEJYATAIw4JgdyVh9oRwYCTZO4QCb0pRCNtL2MilHOoUqhSK6trr7touhS7EouuO5/nf71dloxIKa90Qf+q08Aw5iI5pE9NGq2ORXyGNpDZtIgH4fm1U5/2ZRViThhYVQV2LyRKPg3IR00nkHlDAZ0ljet2er/tK9WBmNkkvohVFDkupgyxkWew9PT9zv1++FgWstnmZUaL4bXe47LSf/UyD0cx16oGLMR9L8NL2tz/7zZb1aYG6PIcF4xWcGwsYV/hdcBomxMOD8AkhYlKInAKiooZQ9BB7RogjZ4grN4gnX0iAYEg4hXCHPIK89Q6hTj1CoyaEZs2QFq0InboQEAQ0g7BqyEIWUkaWNxQCWnAx3PLpB/2HA+YxKzYZMM8p6dMAgwRkNz2eJfbdzZoG/wnpBuwrOdWWszRCaHJQVR0kiUBn1boLRHXl9kRkItHT3HuSk/DiwjBr0FGRQCpmCJwtkHbNAGnaZEgJfbbXqYl21uxLzfGnEv/aCUyoislJUPkP25juyKasybIsSGZmJCkxmZjRGZr+6ZmwBMQrLjFEF1UksQoLk+i/P/1smw2+i4svbPCR97zhJastNd9sj3vQLLdlUwxucJVLnGe600xwquMd6WD7GmWIfnropJ2UCkVyERNh+Ou7Li3qvPHMA3ci321me5BrLqhUDDmSLlAcz35QkNgMCkOegkKbehIVwCd6pF/ob3mG3KXFlRHrX9GAaTyN5PZgi5IADYFp/AT4GOipaHekZsAn/GoLYVFcYxUNWilwK13SVTWuUFVGmPDLFa6V4SqMrAwWD+8nqi7KV8aMCkhT/tvxJcU+L3lcFaFoNASm6aRSJhNcwXZ5XRla5C5UxS3taZGUi2scNxZwFbgDiWRIzX3V56Md6o+8kRvyRItQKuIIfYMaHRrOZwG5ogEoFo6JYdyTQHVAJGIgC2SJeEiAxEiKVAjPdYc8H32Qsc2Ca+FyuBDOhlPheNgEx/ERn+F+XqET35WiXWg7Wo9OoVOoJ4wq6CTycmJMuL4XFly6IEHtSK1DygrkT+EJ85MDz+szUn6FjWAWx1JnFu5WZt0FbwUeA9EJ4Mv1Hfc7H3t20mLsJt6Wynz+OV/LUVW6md+gShhj7VzZUjh4rQZq0/woXKOTns2C8ln/nlC5tbYfyj5qN+UL1Uil45mdL+zGorqUZRtlDQ1hCekW49mvX8+FtZwl9FRv3iFnFVeZXWOlFGXIpwZshXrJI3I8NtXw0OjkHM5jFsHT8Qv5IY2kUCHRqCF9egqDjh6TPQMWx7sqmzMXHG5Vebz5sOLfVyBQCOFBPl2ynrRS9GGQqj9SuvlShoUSzqaXjpJlD2sHlNMzuSHUPY/0tYy9OEhiJEzMsawIpkXCdBKHvcRlkHiM9cTaAyOxuUt0PhKTL0dCIcJIDEGSpWCJJkRiCZeiREiRdkpIlkTYIyEHJOwgWcOsfRzphGx2Fgk7F0MKLocTV6hGZ3IJdh2J68Zzw3TTXcg9tWgeeIh1CjwvHebSccSSICSCUMe2VKIjMSKgACNZ0essJebhU4ugBQFzSV3U9yOSVOciDloTidYTCa2XFKGPhNZXjzCwUgSKQBEQYzhS6MEQVBtk2d9CjnwY+5Yo70u47BqWTna+i3A8ut+dCMgFJLDuyLTAzK/d0XV9rfP7aK/pgLZpxXx/Ns3l87zpypTdNtPwyW6ixt+jbBhYcyquJtfY6l89K6h1+2RN7NbEk72hyWKzzXLWWjvFsQ5vhccnvJ6wrbl/pJrc5ulWTFf/6bl80YFt07TeNZuqHYDt+/cYQHNWMAExFikFLjUtAWs6YjbsSTlyo+TBh7UAQeyECAearRNsgSCmRXqxDOh1s8127rJ49svm7Zxyka7mxmCN//8h/uuGkRY9Mlo4LyLIop1jBXrWYuR7FrTYeRPCpmWBR8R+f3aIyGEiR4gcJXKMyHEi15NIIRTCYT2g8JACZrc/c6GEedGIAw41qQD2N5GRzCdN/1rQYRlgTytPDr2LRzy+KJwgEVQwOAJZWAAOT1hpnVL/OxCkw7Ruy8+2NLl4Pf3U1U2FqMKPl3/KKHRDBIXBEcjCPuPwBKV+swAD2lKXDBous4/mzN9c/rMZ2SZ7nZQyWpfupt4AQzAyMYNDOegwsLCyFfYPhyfEk/HCxy+QMIkgKiaekt+/3Io5FSaDyHHlJDpUmrggeTKrLbvYppy6UQVcGT06bG07Or+ubZcuGTS8Md2zR4X5LE5ludq0nX3PQY4jUqKolEX7RBdkCpowOAIZykGHgYWVrbAVhycUzxMvH79Awm4iiIqJJ4GklPTNTMryfqlaAYSRAY0VMy+OGdCguZxkendztpiT+SxONm2TUlB25g7IeNTByMQMLsgTFAZHIDvTCSHkUDG5vXgkvE9EomLi97cAU5uughdWXRwDdbMh6UiHBVQybzHraSObPduRXcq/NmkUJ5StdTU39VMGMTIxg4O4QYHBEcjOUgCAw2HhbVGH0CgDAFR5cj2wZVybCRCJgZPHy+szWys7XPzXGOGL1HiArkNdf7ULJ5wDLqJzVBdgCJyC3u3JLlNqjG+0aAyO3olBjEzM4C8ylXihBjhGr8xILkAnwevhqJ6f13alSwYNl9lbc+ZvLq9tRrbp3T92sOvQcaRzlER7RheqosMECytbYdc4PKF4gpePXyDhEBEVS5ySOJaUki6ZXdkLpfWKpD3wzz8pIvoeA4xMzOAg+6DA4Ajk0eUWqipjacJdPRn9ajvgAnhnTI/pd/+aFDX6XQxiZGIGB9kHBQZHII+rMKGNRLtqPU+N2nHYgMY5ERtA+47cmOzHxwcREdGnEgyOQEY8v1hjvI3g12CtOjzCosJgECyyGfsRTj1HQ3dbAjcj1s30bcTwBl5OsOlXKx3Ogr1pm2wPPltoxgi61utZ94jawy1GbDF0/vRPyBxxf+1aupuYUfspctsmdQZAr4LqVaC+p2WkAv4TyefYL4jJGYD0WAHtI1/duqVNlvSPAhFBNaQU3r88hIYLcpXpJj32pqL20jjBJFgQ0lTLLRIJ46KbQjSvNvmzhGA7k7e+Q1pEhXX1IDZQCxixOiJhdwIKYqC2bP1OvSatutgYdo5P15ydnM7dW3Uatehs1LcyQ7HoDRSgTCIA4h4eA1h59VXYZTfliper17pIw21Wudx2fdvXqMZ1zuvYej/xoo0YFRQKVRKlnhd3ZPFJNTRQzqQKcC6+7PiAezAE7ThwV91cT94AR1GYwxmwRZT+vwneL5S6bYAKED+zH9APYTqHQeYolsi4/941ndxKJA6KK39hCpRar9ecM0qYdKOVw3ItL/KqEEESTGpNKSgNpaPsqAAqiqKtt3QCnbh7CZgmtuYmQLh1ynQ/1j4iW6nz4lAJiOqAFSWjVDX8PzD2lx8N2scg7+HlDWTG5AeQx0GWZ79/C5NKAP/e6nsHgyPZmtl3+x+96XnTDeGCazwLUbH4KuSBG/Da3c3Hq0KlKtXy5LN6YBg7BycXN4+fbHDMcYd6fesctclZOXLlyVeiVJlyj9QwOe+Ciy7ZZ5fLrrjqmut22/i7ZdWTTjntjKy1CxQqUvziVqpSbY8bbrrltjvu2m+ne8zuq11sLzdTo7c6tQhGt9ns6eE4DZATk4DpAJlkZLAonTmpnF6+lu/+L405vL5t+A3f/vdc8Q0yo9+hz3yrROvXYD6sQ3z66bHdRfsRRpSevQN7/C/LlLRDPjHWAl4BrrArgIRBKiCgrEYVMNiyrcCBujNu7V5PGjikECTjtUbycHgFmAdjgp6A2cQO/P244MGAQVD1Tywwm2Ku9y8/IWCyFEedJggDHvpTLb7iRwV8Chfw6J/4DPjKTi+uoY7w/x58/llaNdgOW4gn3oJz3fvl/5Fq0kvDw/vvjL1MHCS9Bx9KGW2xQ5sKgR2h1/ti8D+JRpQu6p9AZWHUy7yuJsIe2AsH1b/PAOzQOQQ89oA7G2YnzaSQp+dX8dqWYVHRa0Ea1S4qUFRFmhRAXx3wyaIVBFBL4D12BIk7HlISyEmMtWvtVQVR5RhBJLLUCGEQkQ0jAvmG7dpVO4RQbJiU4kv8QyP340PwedeHHRP31LNaJbAnDxRGNwo7O6sgAQoHBbCpgZysJGECvKtE4GYE1IYhFR9VQBwnmxxe89J4BhhlleIFg7u+LRVFWRC28t46D9CszmToK0VQcK8VvAfl4NTU1CnchMQouFy/C6a0MDifMtw2YzGWCGCwCSFvC0wiVNKZMSfDk4GprWGr720FCxkPTvB1tq2CDa8RRC2uLeK5JZIo7AH4mNs2AwQXVDFT0jUvbWpqEAZKH03iIcBTUqwf+Mx3Tl/C6HmsAmfDrl/fvw8Y65GzposMtDnUqMgCqgUkVKwEdsnWA7QzgDaYwPlbzypMB++SLmzrNrtYXvWeGoYEYE+iT10Ki8tPbDydHAYrxIyzZoA77IAIOCtI9fE15qGXwScHHjQJtTCTwEjgKqFwFW71Ybl3pyciWgBucaA6u1NTfIvdF2qTfGTwBhIEAgKhgEEkcCAWeJAIAkgFEWSCBHJBBoWgtEzBNigJsVo/8Ew10E/A4Kd9hlHhl/1Xn1eMykZXWYkexiHrBqD64p4gi4xjVVlbYwMb2sjG1lpnE+PSvgDNOC1YpgaEFTVc441ZNXToC9j6e0xo4W+aUmEFomWyaJzjBEf3wol0owGwlu/i2Zw4Ad1kWJUs6HrrP6qkfKOibSBr34K+cd+8Qw+NckI3BhT85D3XAP4/JrLcHE/krXryXiV7oBlaliEMuOLw3M20j/rBTIUDfD9Q17OSeYiMZeMV1RwFNAHTtZouzlJMRPInJvFmJikHitbvvrepRwD4CEYDvF8UhbMutaIaB6dpkYhm0gHUctxA9Zp+iKp3RpTwMa1ksgd/xtvt0ohEvh2rJNselZSaWX5eCkco0mf1kPDknWkCnqFjCIxd0PicmVIPyS7nvEhk2pgm81KcMAyVS8CeU0pHGqjVGTHu6sEgEcFjyokZBZ8ZEZxxQkmmQ+h1aoUTfTDqhISMwjwz0a44DUIl0ZaAbEwsWXd2ngokaxurVZ76mmbYGu+9Trz5eKyA6Mqw1fpFNmRewCsW05Pb152/UgsoT3oocnKK7TVzgoGp1iROUwf0O2ZPPc1onXt1BxM1Lz3xntkZ/fL8gmdd5CvAUWyafBU4jlSqBGZHMR3gp0BkjX4LXAuCD1Ejaz8coQdZfPKs8VoH1TxBI/U6sjrmAtvdrX8ploFM5CKp7LwzPGEsZEJWeQU3WuBooBl2U8GvkOVOkUhVA7xleL5vFghy7U7PsVcekttdd5ABVQLYR+3uHDvMwb3dgd8y1bSUmlpj5n04dQD37ikPUACW+Ao8LKRHHQmPS/VkAVjmaSE960h4Xvr/AmcAvYZ4acnJmRFck7dS+vimYEYI7Y7o0la8NUo6QlqULZQV8qKiI5RlVLzhXOPc4Nzi3OHc4zzgPML9xsj0jDgmAy/YM1P4PVP8Hs0hzvmvAPYsPHwsyxq0+qiYWafYpJ6tQ2gHYNnDc0Do+FFzckpzTnNJcz120q1B94brwTQ8M7wyvDN8XG0F4CsC/ES0/1Hs1W0SwinKanfu2RqrKgMYH3p3xmfsN3igzmUIym7jAL8A8RmIVgBtHwKdLwBVG4AyDBhxBZoQq6DZhzeMuCCGaDTkRJwvpzo1sdblZ8xVNJzAMJLLimYSUZBfFHUQ19NYC+nHymMQqbVIIhCIMBB+NTIEiEakt0i0EHQx8BKY4dHPu2Gyzo9vQW7XbBbMPVtZOreKkf2BuWQdfVHE0DSF+2AbE9n5ja9523Fv2m1sWXPkeGoLrnnN+a1tvdbShyIjKeXC6Sh4Da3VOujupsmd+pqthluqeOdSNuyCzInHqwrSKGXW/CcdTZ2sskaxZqWW6mpN0V9jBR/Yq5RyTorVVV071gvzc8e9Ut8jc9NMvH4tJD6UVLSTdZP3eXg1fsc1Mysei73hskwp34XA/MRRq0PBahmyqIzqPurlputiPzL9dC7kMRW55EEu232uPBUoz3WWxa7jGpBnJVyK12O5CPz/k40pQTnm8P895IE0Uc3QKq2l4UKeWHKE5XdUXP6oo128+ol/l8o0eta8iAoktADe1xSCOC/S3uLNR0Pa3qLgy3JIl7qOpD3JUc4BgU9N1VPM9lvVbGhpUrTtpKWRsYNHP2bM7ype4AFCyN05W8h1PyqWyZNVJ/m/ElbTqCPrOpvZ4A4mMRKvbYBHY4pQdOUm6nHbIJUSGkkY9+BCsXcLdKvWUkw7aORGK5595hv6NzfalysuaFrSBBIyVELjScOrBaufzL5HFjaV+GVLkWHUonQFtlq6IalATsHhE8wlpWVRoRpjD6wi5ualt1SatfmmDdTUWpqhTNQUmFcV+8LGqrJJ5+WA5xQhqyAspJwudlfkiWTd/6HpnwMJN1N2VXCn9Gu0Nw/E31ObcIGE40w+IJ5TqNGbhja7L7FnC5RjwF0hT9Q4gBvhlqRepnL6859nKFkQWZ8QkA+/0vs5SN8h9nAB3UC8Naof23VXgRc1tzRnyEmgtztLu8uiHnkHYbuEVUrpXHtJIovhZweHr3jKSgO6B0iYsyiRl0A3KbQD8+oW8Ha5bRMSM8msR7yifqOQVUxNB1h61OzeZ7sASz1naA6cVJBkGMqp5RKpcCLMnPLb1vDSgQHvH6dE94Hf0CCY0mGikmnrTHLPGUxZTKRBqmeb4dWgB5MKhgp1SeG0ZoAdiN/flgt7oQ0eEwyCglv8CJL3trCcqJgWDvIBD6MShH5pllR1E/GOm6KoMTCRV+zrfOeyCYf/jxET6imPig00h36c0uWlatOitoWrVA/EcCDSW4aokG11vZw6a54jTKm8xJQUbpr70IM/yIvBwKJf6X2a9B1H73qC3dgxinPdTph+P5cl8KzfTmQNTYZbjQUxCmRM5sQdpuC3Npf4LfB9qEJhIinjgOg2TKra3A57xe87u8PVgKGOD2puIBf+mHl2TYzVnR8pWMs+ARR78Wl1nrXdB1i3u93DWaxiibuJvYWqHQmlDBvUqeJstofGRivZFC6RB/FWGAbK4clcf+uZZc2ts6upgXIhxyna0Y52kZxSM0SDZr1LNICBEzgucJINRYcbukPY222dNMUtRZ41ri3QbFHn9suAhu+QkDNZNo/JUYBgw1HMsnuZdGDxHfiy/Zo/fcoBov/Egisg6in9JENSS5PsQVepkh0h/xH7n40u+M3onO2eU5nbdyWONRb7KhAeulm4iHboxCAtRvAJPgAdfB/WdL3Wd10/jc3fjCAc7o/E7Tlxq/h/Lykic7Tn71jFkqExyfoMz9LAdORWlV/cbYZneJra+Zz1u+4VjylCOVdPXGbzc8FhsOrIaWvi/W0J2/WQUISPfQcp/HbwJ9tjjj7SS87XOdADro3D3r20vePUei5HCOgbLZQFMitYdrzX9JoNMSKIkw1NXuVCaxvAe329EjyDrF26zcPqtARBQiVspRWHBBab0Wn+l/U64hVcme9amxhEhxH78IKMO12inrr4sXPeoIrOZ0lMnkoHpuq3lDhjnXFwJdHu0H6XKElzt4puDA9OONn3O9v9KjgFuEoxHSUa9899IC2X4eZzKDsoLuhwS14Gz2ghrukYFJwd7+FJOdLJeQMbcgojrkg524qThbhYMbsBW0lfJwG4wu5C7Ek3thEboqhncJD1PIxL3B6GNWdpssIw5S946qLZHHnDIO4FmT/8msKUT1pWq/fnAEfCmT/OoC/J/5UiQ7rjRbmfqyelLvuAX/yvf0x9hDgJyTopSVIYK4OcwEj1NWcP+xVi2D3PUVC+QdoPhpsWTNa4OuRuRbmEo+GA/QC+IrLf/6b8EEo20+npAKKqk+sU8ko+3VGhGtL9ynHGDfh5ntp1dTeL3Z6kPapaMlwTG5Qy1XWDiXVfozIcPRvrzx7gam4YL/Dpdkmr49tznuScW2nxyvkW5XZuXLlKKT6nV163GXD666P6uQuEuRTdrrJv/2VST0pmXyGqcE+VtH6iYBnzRV5wMo5XS+NSW1hsAAduyXHiqxlaSrkLDDSf9bOnKYaZ12OtKbw4GiE1F5U+N6lEddJXuj4mT4f4CkCXW5QnxekFc8xZJ4Il6DpqD31E2dA2lWQ/Mb5KkmexXT9ArDTLrzWVV1+vadmRw0NxbsWJ/1dWo6M8lqs+tkDDUH05Iljk4bbmzIx1lV4/98j9cPSk5FT5zXjHmpdtuxwVfr8AsU2Wda1eEt56SlejgLtCVb6zV4OAxGm7HRpCl6Q8rxmOWPMFwVAGd5DdkKkstfyqvbSoo1XsmIjLIbLheKAD6I7Q5FEywE+xGsjCvLZt37StLK7w/V7jx1AjYKHh0O2McqHCk+VCLpWNskeNzSSKunMXdJadgJwG9051wUSHiCamJTtSHDcemD+IYUiMJ4cdP26Zm/r4G1HrqJP7wqjeI1AuGOpTc6+euvp26yV+2/pA0QX4FWgh3i3Gan/rRZ7QgCrqs8unaw/senHrNuc/UFti7X9O0sOdnPWaRin8yJTP/folEj87rUvbLPjvzYlugTrqu7S2GRKxZ1PhdEhVxqBVU3DnXxjiYNWbDG5VHSRz5lQePz3qyOnhEFGZVTizQjXEuammgaweEMyyx3FrnYUsiPYNSLm/b5DDNedUpouYLrSGTpfDQnEeCfVlD06jL+iEVYXb1E2q/RNDhf2F20QJc7e5VJSr34TTb2K98RVFoJRJsjViloEk7+eAjhtBJCZYaognZdXyFFUWk6F6PR+Ro0o7coU7inW4LSpfg8xiquRPD7B3jmIFijxnvyqFI60SZleo1Uhdm8zYzBHJBQIRwmWfEQolcq0tJsPW86wHMsiZKEuQoy3TysTm3m9XaQVsl5MnFjt5LJcgK2yRxJKt0ZZ1c8yn02rS0l3paQPpaYOpTB7CA+gIzOMjMB1EuOqTt/je3agvquUyH6LIqavLQRQNcnm9AheJwSnMBwAbzwJdj4n5ArIa6By5iL3y7+ncv6fP0TrCaB3WX0+O+AeCZsj6ljSFQcME1M6HEq3MqPB0Afk7d48Ad3H428DIxCgPIJFovFFxM6pmjy13urbWOjVury7ZaqNoRrhuIxFkGrmMUpWvtFFLzcPVDnNpmlErB5r5yLoVX2OShEpKJX01pq14q2wzwrCs+Y6Uq1CQ8r6zxDAQGjSzbKTC//7I+wMVIyxo5pMRuV8+Ik8AS1Dl2+ymmdpax+SErdK9VU1TDoj+UNjyWWYWXKz1lTRbKErMOTp6b4i/viZRn+Poh2Zmlzq6dadnE9AJNHGw+HBx0B0sPFwYBJ+jfN2VGPtO/rrNB3BcS97M7EzP5u3A0nSRjyJurVZjel68ExtpuEc9WuPlI7h8yp+HP9n6yc8zU2tmozfui15jD6n/D3/50eTMS6EIOYiqmna4pmtqeMG0o6qauUvBnbGBk89ml2i1gOU4DrspDkMz4a5BkqXI7bIUw1eIy/tdXQ1lnkIikU9TahiXhPVVDun6hb+cJWneidqKHTbxC9sHrM5QwKpLXh4J/rZEsHhs1FSDSvboFrvswl/av6GETEMak2VIy6zhiVENY+6M3B28T02wKL0wG0tSUj15sQWFkMggFnLMVo53LVdYkZ6brdzOu6UgsZg3cSm7kzzxA7a1GoCh5AvY1jyRN43zTfy7I8aRd+MJRtS+jXumArNbOAm6TpGoOkHH2TIbmNq0h/zT59OHJ36Y/OHIF9OEU3PTs4Wvlb12uPy1wtdm56ZPVL5d8TYt6pmzQXVt4MbgjWvfqJ45TXsWxxapkSv+j5ePhR2GF//HSRK+K29cMRLbZR4vGmHdRrmaSbAcltm1u0klqwSpHNxPPX3wBj/iqG0pamnAL9evRtTbUv9txy+rhm+ooi2rStJoa4PBUhTgpAQSFFtmJh4FRgKAvFwmas3PF3WU5zS1Q3KTWiXXQrBcYTLLkY2JKGszIumwWHL8rTlGhj1Zl1naC9/4Pj0V+7NA+DwqFX/xXje0Vc+3JnKeoOTlOaKO/HxRa7lMDjqAwKOJF5RVlXt3oRU/WEmrnRsxm+SKP9RalVpu2khD5a3PVrVbc3VtgRyd1W+S9q9wNfFUPDqJ/GmAUeMXLIi+iO2CGAo42xW0+q35UhpiS1GqA3Rgf7qy3l8fhMkvgTaMllffDX3Aw7JnOJ7frLZ0YZlYVmd0yRpLBDyWE7yIVm56ObilrdOasepdtl4ugmC5FFHI5Ve5MxMPUAN54lJNbSVzIoLU9QWFzVCpluBLCEVFoSopVB6Vwm9FgsX+3x55lo84KMr3C9X4F66AlDaf8mSCmZlqx3i4MxM1R65cuPXaG/gLoQVhD/0dmRbzkyRu4jvSBSojSOA+2iJAUGaeSKoBI/7nBvklWroZTyhMUI6smrwP9n1BZtGVyHLnhLzMTWnKUepOkd7vKdC3dgrVqoSlv8CjYX2OynZmFmLJfQDBD3ItMgTmzO3ajFYamVgG+qE/A3CCge+qoqCjVaOSG+fvhjzHbJKr6rmnzOuMzrxOBwg6UcZz7DgFWrn5JVwEmD606dkV90R0q0xmeU7YqNKc712z3EcBRUFdLmvjxLk4lOiQ9E8LAzWqN+fVEPOFBwxKf3Jc4lF3jBbl0Wfzs9XVRJk2wL3cx6zlEq1A7PmV6+I8sQ5ZtgQxN1D4y3X2JnhkTbcGJ4L1/vr/kQ5ToKDgY1SEgZ1RpKRPJKq2UuAR9crJR5tFarscKj539uE+X34svu/cQ0Kw++FeQ25O7k7CuTZemfqo1qvx0sLK8PGfjjoC9sBRics34VHv9ortVPlcYwYxkRq49tOhUkGx4NC1h71stTEVATK6wv75dpV2Lf1jdsFk2egmW1rM1MSuTSFlVixCG00iL2SRKZIF17UgoZCz7E+JA3MKjTmJQV/GoK+Ih63AJBDJoRnvFPAHfz2kB4bw2cX8gd8O68AJABgEE/JMd3DZu/iDgw13s6Yuc0h1V7R/ebLWYsOddYJH3QWNtGloZMbaxma0eBAAA0VNH7iYBggywkzIIHXm6QoDE4aMXbgJFDA5qk/cNwFdosYBDPqHPvGeBgZyncG+Stv95u7F+etDbexNysCeN8YWXxhdHH2DEnt/undxOmX/MN9HJbcpY8dImJjkNT7YmfFAk86XP0NlYSOz7Tt2Hl2pTbyHiVccYKJQXYoy2q7FXW+eGXtzz+L+3Yu735zf/ebYIu+C6GGoL6yRvA2lDQqKiwVBnVYQlNjEtLqeIWwIAj1FVeIKutFIrxCL6V5wVND1cgS9oAKXL6K3unmcbUg4y8QxZLVj9RXD+JF3+OmNa9c2pvN9/IUpGOXU/5dBegZDD8MMnfVDsHHQdU66PtODm8rImMJlnHxPdFL8bCH+Zv3NmlDN46+i6pyFUNg4gD+ab+Q5FDlJCRsSko5xC/B/mBwzs/J4mSKHVceedbFfGhaZ6MkF+PLlidiO+CSEHGuPRajo1+MT3shz41eaqIKcfD4n4yXxiecEynkNVsWXnRMqzn2OXbsEKliQEcYdOfD/9XIe2QjxuQ4Hl49Vsv4s+V34G9y7F5gAwHEAGACBQdzc5bX/oTxuMyQkTMdGB8dHf7XR75ULebbBTxcx6O6TyemK/S2Do8/so8CG2dwA6Y1hUI0D5FweIFdngNlujcno1spMiedJpPOJmNsk0m0GhWYR/QVrO/fvKfLC6Juji7zG+1N917ell/TUPhqsn83tHCUZ/mW58EnlOxKXxHB+zlJSSzSH1aT8DQro8S5J4saEpGOKAvzvalo7nycSOa1a6eJLhBVJBbjyZYvb45IV+9Dibx5CNLXJ8lpIDkKETXxHaP8cFLvEhoW53JIloQj1033vT4vble3KzlV8bF9Y39LlFJZcu7erOlXt239a9K669CQad2r9ha8/SEnZwYZUhHuDnFT1Nr1X0UbWGaQKnU539yk30vgcGALAAQDsBIGurG4Q6j2gewvp1F2cQg+/U7O8yFWlIu56velTPOkrqlZgErrcZG7GSxevEZcl4tcDek1rB6KTeBlGI+h1UWB6BUCJ5kvLX17a2tOQvYUQlVi6DSYuu9ElBcb9LTpA04YeGIcDw+HxYNur/iw/a2i4h3dsjDlZWHrIGWqjYFZMTy6bTsHPtdW+8/1hMgpfdNHbctG7o+xW+S1aZF9oKkQdlcFGiJicHJ6MfdKwCmd/Avw1f2ke/EvwfNsSvCfnuN9vX/M9c823ZHJ/fG8IPfwE/StGQgm9W8EQ2ObfgGkICf4N8TVswKCfEtV9l90ypI11mgtX9zhTtTt4h6Wd+wbXFTJEBjGidTSxLqj1at3KgDJVtZ2Hv7HjQL9trQZkKPmItrhV8Iup95+bPd/ApowlWljoUlLq42Gvj9KFHj7fLRSlBR6BUIhlQCQsi/Ot6YvTffenS3cTPsZfLgLeFO7HYp4FzQVY+N1857EZHrdA2IH/mXBB/Hsl4ef/RbJ7NYizivhCQ42V+HuakcgTGovoUo6TKcplM8RFSrCoDk7TDveh9KK+P4Jbzr610ZcRccsWl5Tqx2FNWPRCeFly6dmeHWfLsMTRHYJzunpTpizMIessn/bUiO/xHDvFLuGd+qDnY3lBCnEOKXB/HKwX3JG4dvIdmfdqeiyfytel7CvWcCX5JRlYa5qo0l1ZlJFqLc6Q5DcG56X9cvFC6ObF0LcQDU7p4vineCcr+cUNmg0ZXSjD/R+JjV2xb3zZdEranNSBhTVICeRldbPKGaUIrHZgpbwAAYdL66YfmOxfvmXyAKMnDYcjBCSMOdmoLIUwFyDiY9N6GLtOtC/vOLGL3p0WiycG+Fl2LKxGShnlzG6mFypBYI0dmyWoOkraJktP2JZQQ1lhkrq11Pn0tfGzeB95hUnsVm9TuWzS4NfzwN9N16+Lea+nzv6+qJatjTphQ7kSWZWjl1dVSF7thfrfxyTXELqhb70CoVn3/+hqi1hawqpBCdtOL21Ix1r0xudYBYVFV+hAD5rp6jekKQc4RxE8GbDh8X8+n+vTW5ZEl2lOGvcmUvUYXCprOyMQZ4rnkBTx8nhCkgr1YY2Bp1DQS8ikYrr0+Ps49IxE/urQhg4NOXdksmqttrrHAk6B4MR1xpQ20rjBsCGHkloeBC+OLbHGyq5Ww8acjeZDzJjNqBSGhH2rRCERhDmdX69v2sDccItAMCQl29itIgVOn59JZcmdSaoMrkRZRhQDuWgFW7KBSf1qKdXEx8VFXeuSaokWvRhkq15UVxKE4twKRnRFpj0u+TSuQbApBYOdF21A0ifS0ycRDIUGj5yCrmM5wMuLrzOpy11c7RAzbflMIasA2LyO0I9OSn+eKVmTxiJ48Dc8lJIiJTAIlA1xIOB4GCUrjZJP+xkncio6tsp37+3vsYn0wz+7AhUl2AlsiSBSrwAiAyTFtWNrtRn/5bIhED4+ubAOqe2GHapaMDs/mx7L9gvzc/Syknpmy8oPp8JHvG0fDH8w6B0J7/wst+PQr1vvKYAXQ2FjTez96cn708nUTNrS9LiYuGaWp/9HAd67AhNDn0QnoKvi0StoVcDF0MlQhgC/v85moaZ55EfFj/NNdeG2sDJbWPhSQldRcVEgQZmBAkzoJ28tfutMhjOzcC5G1cR9tr+v/nWCR1qdqa1TdOLVmX/34uCHFnxdUx392sHkyA5e263vRkmq06dT+rDdUJe+xjU15agSe7FDd/sWrrKDxsPt7GFfKXNZ7Dw2u1hLfOnwes7txIbzy+Fymx6a3u9zO71WLN5IlqJBotMdWlNEPoEnkvEnyEWs11AuNjwfYeMua5mh1Ip0xkHgEPeJLbAmXlKyCqwdJunAClczSc0FyeSHnQyfny/bZLSEqtK/EX4Z2wXTlfBvy+Czsoj8sMIkWmrREl6NMrVnKqu1qpzqGmkWV5nSH9bfffhc9RWZh1Su7ehcev7DrxrblV0kHGt3FTdzJHKh8Aabk4nwhZlyC2dONvHo2ADby9oqO78FamjC2VRmuVLRn1jgGRgYHiwoGHpowxYDVrCavWVgFVCMf0AgJF8sBjzAHQ6Fjbu/jQP/wPEAb2QDuYJ5U76+VWY67pOtFZ2htWLkE1zNXikYQFY5y/iV/sxrKyglKCMo2MUkobXdTB1BcxoXpKA/CzTUHLK7tAqkFP+68IvYdzBDAUc9/bpdlocQ/FB0yhB7xO1qXY7uGOoIE2W27DEPmUWVwQkVM3dB+FAwLxu6fQ398E0J8iYvOTlMumZsEJLCyS4/baRsqlHsw9HN48MxaYrdmzcoZ02RhdNYhp85ESMo/3gouaWcpufICmj6rJSmyb42Z5+NoAkxKUoCBdJkYi4D+rmICNZiml6fpBMzSdoMWh+TpNlsdReBgzkXfQBLocnRmKT4pOQHweHkjp7itt8e4SSA+YeGCM7cromVpKknuOjnwCh61jltjnFxs0Bo5AWfWFdz63bWo2eK+OTKJpx01c+XLXX5qmHfvj0mtoMHNPpoB1hKgFi91Xxzq9eZbezQKPcE10pNrnmx97sQIuP+jbadpsGH1csjdG4fV3eoSmqX5XV7v/Uc8fd+75foiE75hELs+7H/O80dDT7uXWg3aIDPWSLc6vX7vvWMCratSl11B5G0smm50godKZMKA0QposFm0LCuS3iEtxse4cNbV91vn8oAtNmn7g+1lqlD4UfIxqEKUY0Oi2q036dnQhWiHtFFvW+1k2tRks++GAkMH+uEIz5fBdEO0Re9LPO1rU0foXMnr+MQg9G24cF224PHxR48Ir7wQnQBhZt1GyLXVfx/V1xypXlXzguKDoSXxa7qvKujwTGkh3bq2Kuemhi+txXo59iXowiVkXfw+x+re4A6KHcqzYlDxGhxQkXG/a7dZ4WJn4lPxIIyc4igqKpP0a+6rM/pz5w6vvsfJ1DGVAbENB5dy21bECc+FZ9gNP90xGXVQWLzrUqjpGiS9LYcC0CMXmNZgdixxvIHMZu2cl+qIZDYc3LEYpq3RIoGgsk5IKZh3FGg3GRceAstCu1B9ZIZD8Zw5Vh8Kj5JNgM5qdBTQcSMJgeOy2mCQJkA84OFw6jJvSb78WERIE+cMII1BTTCgXCAOTInme7nDqzodH/RsQa89V85iztg/P+5ybkscopRhTWQUEiLSe1j5VBA5StIneBQ6GSm55/Zegw9rur9XMKG4t4sQBWNAbjRY75DNLcOcpfKGh12Qpp7ZiUBkEQLydbMQ7UrH0AOebokgl18ZgsOImDdQPgciN9jrfAIOryPgYZuOH7dXYpHLG0HQt2EojWGUGVEzBva92Yoogm8zUxaXwUesa2UI07i1Vy5lxHCt7JIrRAlTNCiuDWLMOuqB3CJAsVkSYlkl57ZWYuET+RKjSI1DaFv+yzpEOtW62LvOsuDTE4B69gg51W9q0OVaeDK+AI3dVWjB0kwe5zb+hrR9iHvii7wiOUTVrGyS22oMkBXfMjzWhxEuqKVNAKHebvA8y+75o6EdYbATXyEdaMa8tz3LmmC6NTLeN2u6zIZpSMrYgmTu26fayg8iKCq0emGM296oPUyqMMaOurOjbRxV+dhwBUEwtZPQLaKIIXs4pGUEBEnvSBG9xx4NGhhG8RwkgbBwaEy8ctmv03jKHAIFJRvGjv/zBZTpAcDoh3aBGm+tY29aAXLzD5Y3yEpl9jYW/8YNzeztbNmJKAmCoMh7EBf6N7NEhRQTr6FJbu88mBGXICOAm8+KewLt/R854d3/5JpXIrLJkiltgGoDce6YQVlMHVrBYsFIx1eHK0haprQxQ1GtIcZMA+08d92K4pYsoW9ZfgCoBnAbkzMxLdyS9ZPgpShvx41QAX60Aryrez8ex5rdqfKERMoFO0+jXdBzcPpo2eVQkhuGqaqKNCeEtFSDjnykjRncIc+zyBY1XU0gco1zKiAU21fKKusFGrUJAo67YSkglkFjjlZBG0puyCFYjDO8XBzmy1JUJQtMTsrCwf71oH6VDs70S7Ex4GBTwWh0xDeVm+FeI621GxTFe7YG49qYeKhvYdYyGCzR3u96DmTDh21Icf45FBJ8dJcpSnIVFIBEpLEu3LDMCgKZI0zeB8A63OBaKGmU8UbKdIrs1P/WIfjhXYykYfshmnUV40Sys0Vc+qmrAQ01KYA6SjElAYjRQQQT6kxIsrKwVGVZtgiBYqyZhogqdpWRbTuGdTyGOmqsp+VNA55SmZcAVkgDhmCUnluDwlULT/MBZ1oNPNCWzreAdYuSb0HH+apEa1fyzaJHaJ7rGFtQKFvqjbpyy/eHhtfjMyXNmvXBuvhXtBIvf1IFUknFLsZw8vD/KBxZl0anNzNdR+DG6ZQvZ5/sUwMTpq1HS5c7IklrWPjZRuEeZz29owmEeCexQejQzbNg0jRMGh14VdBRUnsiM2ibTKOayRlBuRogJSphf/yEFmZQkdXWDSHzuiT9AwYHCn8gWRze5YQQld3L1dDTelUA0Jku/J85we5f8msCVoritcU3Aarm+HYMxaESBC/YYI2Aov0leEuDUDVbBQmFU17bHsmH5m2815ZFBL5pzyP+uGvWLQrEe2dy1k1S5PQt01j0SztmMgmsk6gIauOQoIKLCpu89FpshFUmtIMNdY8HnRi3a56PqN2jwlOKDHCICB3MEerSS6mUjvRUbKEvItTSTA45Gi5yK6AlhODIBifzUxtm7wQhwY2ziCqlMSUBWSRxpzSmPNIhQPmtYOjYmXuf7nEZEMavv/SdJV2mmXj2lFOG4iEZpwg+lQfJGe2dozOo3MbDVHs6vNfVRfmjmtC+k5WILLzYNU89jm+M+N+6O5U6yGtao6bkATtQpV0TEKYcLAso8xJoFFHS9+fRajuSocqNYzykfVz5jYOJJFBUFF1bogcQSF5rmiFtBjpS1BcBpnVNlJTvb6SVpMO0iRvCnuZsr7vHOk4jgBe4wQfuRglHivtcQYsKofNKICKacOzz2nj/gSRKssoCQnxMC7y1RjoHZWc6b0JY+dqKA1YDUjKopK2XnbZmoc0aTEX9t7Dte+apOhPLZ5IxqditeAoQnHDdGnGC66u4JjBujfODvhLlYS1SaiU6Ko7e7K4rWYgX3CmKdYdV/eeKAF5ZUOZKYyk9+yH9vQwOD0kp8jQaSbrUTZ7IXkssDKhdm+aaqr6i2ZuzOXPH8Ltl/RnuP2y1IFgDcDPipB/AnkU03tB8FiQB7jpCwJUGPMPFUAMfOjEBG9aOrn9TubAt1ohEXOlp4gxjqkae1OAkMuJxrziITuisyPt/PPfMRL8sOK6TCDsnrt42J0QgRiMXCb4ypk6v511g6KzuArTJxAJCzuZyIH5zloVGStCSGlzCDEPJHkNCrqkUQLScgx27tJQ83/EXr4MSzg6VWYt5gl0Q0fp62h0PVLvHAxgwLa9xBuSEqEG2fzCbhCapKIEd0ZzcYjkO11fhU3UOETvYx/NhdxQK/6odqr35VKfT71sOyb3d4M6fIyjf56go9/c8xyUrWTVuAxpWiPQhCOs5+s148vh2r92DWYc3ZBk4jSO9w4PKWurln5S0oAuYzAnjgStV6EmyV+E0D8MHg94dYChIH0dvl9BJ9YDIx4kuHwBUKOOCHKyPOIheAptH8Soj4qie1fPRXT7z+F+uxezdtvNetoV2YWEqbkiHUbVH0ZJFKjq6fD0Gn2/au1DONFWMnBI491UcVgRY9c8BgzweFw31rlcFFRj/huPWrHDpto5dL6tp74NgnNGA9x69KbVztV9icoaCUYVmYlBqajcjR7B2BJ41/U0Eb8zAkqLdREHeJqdwW4CqCSkt11+b5CdGyrdynR6bhmxNEGtVy2Wz34/jLqIavoy/kCUn2u5jk17a3iSPQogiA6YVdFTuTo2sM0sYf2DGjoHz8vHIw9AZ28trJQS4ItjPK0xW5tjPtI/z21/t5elTv4Qw/oENC7mAfEd0bLO2BegQ0/wto+UGZjCJzZyOPKVMvLVMJoB42D08T+Ca7WSVbGjLFL8Y6M9B6u8q09sTsjiIqyPken/Oe0tD+rDdcwUoI4+W9+kUIqn6J95ZOrzEocDVygTX9l9TroTBI/hswClAPnmNDmrH/xxO16hY5Ongcd7zQgTHkK5fPNTuwqP07CF13ZPxv3MGaBX52tdgAJNGw3Wp27UB14PFRwjCmLUQVEyxSJ9qiDjcMK5RsZXBOQL8BFpNw/2hVqO9H5WAcxXhmPMfebNXF6BPJu/YtOXWdsiuvJttjcbtZJW/WLeTuNBky6NB2vHLi5lx3b8x+nnRDid+tJgsEWq0rcSQKOirxq/RUVrbqiDv00zdpgn5ue6FQKD2BcJ2R3TJoH95tMaQGQarGh1mkiW0Ts/IkQwpwNydrfJ8iyEX4OR66BoJiWzNmu4bvY0WHGlRALXOOG+4ctWzI8dBjdacdmHu6X0AcklDdCby4AVf08RPbx/+t/Zf4fflvN2xO5kO0RzuIHfvHVNlEqLTWl6fXRfPJyxxQ3DoP/lnr0egj3Qlv9oL1aIuST+dNsvSuR1uEP+tMU4rqHVrmc1WVBaExIrx1Sg06Y1AHFKHh2kAsFaM4vYvZ3cX77fwvKActfXQxCbHC0N+ylmDcQyTJoSAii+mTAE+3xt9TXIrkqZ6HgSocqnkRNWhaAk2gCzrdmOoiy74QHcbV9Y0GKKQvtYT25F5c0zW33tl90oTQZuIo8q1o0TcCl8ocsH6jl0PvnIsFguBMnwGQWaAV1vcxMpaTPUJQKWLc9X4RnDCiIbRljkFHO5I7lvdazST3xv1rAm2iC0I4R9ZiM8/dC7l9FzbRvR5S/98eq4G5fLaplEbuEVtmM7lPggfPxToFPc+vQx8z1Ju2yAYMfaUqE0vLBe891AOkdIRKnzzRLcOSp7UTCkw9MjuTveL2/z9Pf+YNIWeRxZUU5f54tOYmnXlu6Ods9GRGcu0xfhQ91/EtEKT1Xj9JhDvm3gdVF/K78YfziSkcKHTYgFwIf+KZZjgT3bub/khN/QqRWW42Pe5tUv8/k7R0+3cTFxBSOYamvZda89TNcwDGoKE+uBOJQ1fwzarXKhc+lXy0q2HfqRjAgS4AwziGcZeAoTOnhBCK8MeleKN6SJxIUrZtHCrfiqMMTIWYjF9ApiGIfaxYzZMol8z6GNs1QmVv20daJpRDgPtbm4rYuhp6GxA5HDGdgssNiDrDQTyBz31AlBbXdDBToRiJatoAfeFTufMzW8tG/79k1GGhEhftFcDxtXjfelThdmTNEWoKuWIoM60/z+dViNiTdMpq+OWuZV12HFU1CE8V52jECReuYFni0DT4GkQEcCIWUg4GcmF7657tpRNatni3mcZOFxgPYkaOQ4mlrATBSMPEVDUXQ9JlNHXeuSHxcluv4ktm5Et5gv/2g94XaDpNz+ULq8DD5vkAW+umn7kMbSZXyT21uslfDizQhlSu1PlHjzK1adUYmn5383a94E1j479OeBRogeRmxBk2ijStBQRYnvI8JP4+av/V2/aC91/6JBMZz3zvFlhPtN/RdxVjg05dgYxklf4Tp7+zDQb/HGvIbUM6YJSR2eHIrBQNhnwp7N5/mUAu3wSEUgutZx5Dk8KJbRcUK8zIPnFR3bDEGTaIuHc4Zim6uRtVEGxeTbSVbt6lgGtdXtq1myrw4XsyekCBsoFIRyhDwMdNjw5rzumgRBwRfFcjEDVokBc0DQVo9dvp9hGQtz3gYruy0KnIU+gZfu2Wzq4vJXUqwp6OsSoAW5BPzVMAJxJhIqzSZvWNSpae26/k2wOcH9a8JJCa4K1XoKPBPgKSdqncjh6O4n3HpqJnlqMhYxPtTKHuPDp1r2HNvHZ+69Dudbzwhwo7exHRr0VHhAGo3aisYwtrMjEgOteyR7uskCQy4fsfaDE6Zw4hMGI4QF+m7DhwMQ0VJPtWWf48YSAwvCA73tad6Yzqa6lxBwHEMXVx41+lKdAZc1ePe4KIrVuvthKTuro3e5PLGpL3H1ZYvowp/d6bpfzLtxXeZZHHqOyTnhBF5ic6bfiQafExqSmW+UrZxaryGf9Un57x4+Cr1t2NohsrKGC7SaNrAdihsknHEFapaCAwb5dwopix+TiJDsuNqm0efO2q0pMNtXj2mhM9MkS0YqX6j8FEuonsp5UBBDG16qkGGiCUCgIcaEWqQhhYI1qvqspmbn+zfRQ6/uoHgLl1c20LTB5ryzhpTq2PG+0fexUogM5cMYKOuqZM5DjinaaGsbtXHLfBCjaZXtiVjAsMx8pCFyEUrH7xiTac1ALWhbEWM4inwQZTKV+cwHN0Rn3rrtZDseNnWeBsAjPeaITezqTf0p/t3hm9w3f7fCDbBmS1VzllHnpdhWg5EwIg6rvDGd+FRXBq6+m3biSybqxEqiDF448cVwC7b2mUklYJbZAJXAFCXrosmZCVXNyRrqArMNol7O7PkJY9D8QrF02yF2UWCxBVMH3mx3z8IH32xuz0iBVdg940CpMyxRxTpTQgqy/B6NE6bJOX5ZXpm9vSEJASVjjRyzSjXFPm7RbQOBzpkdZ1R7JhjH0nhPvsk924re6ftJ+Psvm202qwKwWGPFNWjTUULOqimtqTAj4wU0QpEIjcVJO4aRMmhu3NWjhNEUagHrisF4Lc34e6XoY0Wb1rd/IIN/UotAe9ofR9QZ/OfgcJHgC/+rfhEADf0asHupAACBRObaX9+Z1ZNig/6aRzQBvD1gFmwfP+/360e7K5MmxNVBEDoMEOAJhfz1o4bjfywhrWHjn4UHHh2Nhpi8fVOVczjnAq7tC7ETIHQWyY0B7Bx41cIrM6HWHbsWQiuLgXoEfXOpLApIMfMETqXkFv518+B2txyn6Qur2V+HzQo3B/TdNDCZlCYSW3bTtQVWlSZnqYJ5pVPB14isw+GWGXsAPimZzsoyoncH4ZHAqZvoriy+aAHEJxNuLtTgWjAmkPQYIEGc+awpXkq5AOWJYGfY0FoDTWJr29jDCzFGVP/cXYr36DF2INAZfvd6vHsAkOQYjTM7ozsweGd2wwMswHETIItzdzj66Gt0D/61zhnBRgPOBxsMGSxOVT6j94XMgAwASiU8sgkdgCC5sLhLRolT9mIYHsi0DExtaCY9iDcMmQYpWoiHp1xGJifl02alQ4unJogVY3BUZ5Z4AoYTCwKezVUjSMwVAkezIg5uUwPzk+mHAnY9vKjGNn8xTl+BU1T77j/oG++ytO4bYEVUibFu0MEW/ZxBNkL5ttTyfKCjthcTZFY8kQ8yMnoKoM7tH2ckQOZcPqr/cwxz4ol240Q0UEcpp3viADwMOgZUdeCUOWQAK2EWzIR4KIQ8qIDgUTULK8tVaIh8NRdbBJeu2Pj6D+CX0VYbagXMwSjbgCsnNmAIaCbOcqhmAWBrxqcrEYd4rMSY4bCS0NsXK0leclfS9FSzks6DD+MuBlvmv9du1kbCdWAar1Y+zW+pDTPVpx7T9MWqndRBNEyQxeq2UqO27kY6XUes0mP1hVUnL0/csAhNsQrOAsJIalLx3Llwu3t8BKJkpFYp084fvIa9rx+eQWYx89MJezK2Hht+U463NosMlJtM3bZvF2q8nWQw5cI72MV8i9d0FfPgto1QIpKXKSxL5n1YI34+wXZCD56uCl64hgb9fbzKQOV9vJiwcKBZyN/H0y8QBRFABAlCImISUjJyCkoqNmzZsWdg5MCRE2cuXLlx58GTF28+fPnxFyBQkGBR1DS0dPQMjEzMLHKfpC3H8s+YAusUKvKe10qVuaJYiatWO8vkvGoHnHHcOi8stz00RIeN1rjsTTDgoGzffPWdFsWajp6aRohQYRAKSivQ0DEwWWCxxMbBxWOFT2CiEqXKHLLCSjV2abLKJusdtdYWncGE5woV2eCIrdod1qJDl3L5ClyXayqveTclqdOgXiOfCk1eFut/bpmpWas2r7vjrnsy+HXoVOW++2rlifeORx5L8KM51uvSrUdQn14hS7Wp1PyNHDwCGBEJOQoE5XB5fIFQJJZIU7SSK5QqtWYvxuIwmZYpravbG31sNsKO91BwRZ4gTnC5HMHq1+2V5q9a1dRYOZn+ToJHPBdustFXv0AO6oO+jpK92nwB+kJAyCf6vD7Ip2Cj76dcbmSZt91f+Z431Mck5ENwoI/exOOK4n3Z3Gi6g/KAmIky9RXP9HZ45IcWIXOqieXHRD7iKx36BN6HKLGRKtLvq69goomK2wkFGP/hxtLRBQhtujmLnmim5LsAGFOfwfFMgMP3m771RrVgJli397EVwyQfJ2ZN/dbDOmy4AMHyAhwTwu4p2EcpCdO/A665duezwZcAMULbVC7DnAbT70rGfpNUKS8B1dzGL/YHSbg7ZWvRTaKR4Dq8o+6V98mND/iV/ifETBB1AwAAAA==) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:'IBM Plex Mono';font-style:normal;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,d09GMgABAAAAADl0ABEAAAAAoSAAADkQAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGkwbhlIchlYGYACEWAhACYJzERAKgookgetwC4QyAAE2AiQDiGAEIAWDOgeJaQyDNBuPjiXK7ZMCdAeAD68sLSjYNundjkTR3nNoNDKCjQOAInu97P+/JVdjCJwDXssGi7RT4d0UwZnUNdUwngYdnIhTjm3xpqZBorepuK3epk0zfJa4FPNnVGS4lHCoehdRll7Qn31wcTmIpZXxTzgcttddaS+/XhLlMX94Qqag4o209rojNPZJLpfgeZvavL8yHtMqgCg7SFKAHQCujzvAkiql0xE0bYCrQ/L+PJ7+n5t0GaAMctdBzig8UXmwi48BmtN/2iRYMI0TURKifhdRIhchSAhBtIJJ9ZfKK9Xt14RuVAUY20p9UhGZeW1av9T17kr2/z9vpbkqqVOlBKq4Ipbh7COfM+NMPOmB7FYqmhBU4RJbxitd/dsD0oxmNCNYrWAk3mXt3fLx3gfA6NsOEuCIIzt65SDyy174HRKGnyo3hc7sIPIjnv5i+/4Bn9nR6elBSTNNYUVxoE1gTRSIvQYEyBJ4pUv3Uu7Od0aEA88rJAOpTJcUndOaQW8ixADPLlR4ySq0QQpjlgGyMASuRk75f+sv5fn/7vlt+BBO1loBBgcs4WQE5glGlEFwll/BGX5/qXYIcWtbWhJDo0Jbq2ft+yA90P9aOnv/Hp+SvlR9jlKF+zdrTspNcqmbZGfiKF3VZktXwWg04zMIiVCRKKzl53Waq75dHcNWoP1uWApIW28vPH0psawvGVi2dXbCjg9kCINTYnIIz3VKhCPBMAFPU9eReOqwzvX/W+oX7ftKrZ7Z3JK9wn1qUwJQznQmUxPYfnpW/VapVP4+PZO1KWlzcKlaPrIke2KiG9EClNjCxQvYEraYDBzi6cdaXlwSyU5KxGrC/9w9LNp0onfzTmnUQkgM/ULOTAf6r101d7eyGYRW3t8EjajxZb90LyB43KGNTGlUZP2a/4nT2qfgQmg8NTRVZPqVZZQMIbzjtNdbxvS/z+3l81a3xUFLBGQlDGl/IIC7AUiEIOusCBvIkFPIpELmFLJcITsUcvK/ogDUBnj4kQmHgHYsyfBK5/zljC89h/Ygb5Ej+8hgAIp3MWwp0QrIcv6BzEuxSAR/icXfEBhAEIDiYWRA8RER1omBf7z0s3deeOQO2h0XnXbUfu/c6XV/ZKfN1lpuzkRiQEMTPR5ttmlAjL07qpS8luZ5BMXP0rj6aYLjVbsU6gckrEzGNXa4wBZDvIiZXUrbrwAGJ6x5VVCKPrsQ7DnDNWrKA4wItANKuKUEAk6AoBIlcyDHhlhlrWmDwgzmsIDl11oRBSZZ4TGrCBTTQkG+xwNQE0C0IAeIzvFasOFU5wvFDYvGqgybF5vHeHexkQzs2oXteVlus58KDRIHmH0sT4bpW/uJlcXZnVC8AF7+0wkdydhiiFt8ggW+hylcrPAMXsUBRxiscUKtNspxMyyB8AO9kBQXIUGQNKNhKRM29ILmECAhmB9Q2BvT1Ej7tfYrpouik/MRICzsOMLAT+itgAxBkMiWLXsPSHyZw3Xf/r2iq36eijUIncPj6N5D/NkCEhxaDDE4byAifTW+lcybPTGowXvHSCFMmktapEdGZJK6JEQ4LMQQR863kyMyVnFvnDALg9hyAx0o8E0E2gwtRzh9UjBiCD/AZHB1ENURgyYlUoR8DySfQZx5mkIUJ6v9SJwYogYi2DKlS40cMd/kpQ8E8pYRxyCaoilEVclYek/WviYOPE0h6u6QMGdMnzZ1yuShxAvnj8WRJUOafkopbr5mr/2iuPhUFemdculNcaRXmZCXDrGXpSmaoimaoimaoilEBRCCHdp24MiJCwLImniiCBypdS0FBNAEYTRqXxgGFTbARTsp7WJkFaeXoCocyPgQw5GCCAchTVrqEBhsh8JSmgiBgp3FcTLEigUHLChibiJBjoCoIwL3mz6MFfhAej4FgXnsX0Ws5xxRawKWlmNhAlj2I7AdGACAOeuCfMpJ0GOmU/7/PSgFGmyMQa8BUgn/BsjhQAIy4GE4BDyMkZ4FOjHxIYB7mHHAFC9NnSb/T9mGN02kc+leepBNIZQ4ZJRHjWmqpmumzb65aZ4l7C0T25+XV/fI6IaP30W4B8mcI3cJKPWWhxee9JGKJWLwjPClBk3aFBu6a65fMeJIBNAMivug2AYoqkH3jG5Rd9dtwP//x8T8f+PqcMDV01XiVc1V9FXClTtX5l2JXqm6XHvZBQHMANYDO4BDakCMAkAMsc4fYlBwjf9zi4fFCVKhSxamQImSlKvmj8UHxU+ARg2aJHCXLF2KSt64pkiVLU1VssVq16lNtxy52JoUidbKQ4G/Zqh1xVUcX8jT7P+Yz4rFeOOlt+Jttclm222xzQ477bfHXvscdsBBh+x2xAlHHXPKcXVOuuCsc8676IxV+vXoNajPgCHDJowaM27WlGkzRsxbZsGiFZbUW269NdZaZ4PVTPVR37mrFFmkaPK6RZZabIllHjNJxWirzXDMIR2er485llqJuwupu2OO5titORZpjoOaU4mbPnF3usk0GLQ1tC2uXox4udaIYgFQeeZjbciG9YMbYlCed+ys1GPj4IY0qCEGlAc3ZIPyznrWu3NptWctfz73c7Y+n+/Md2zaWi/1dpjTFrqerw3N65ZVd/aFl1fL9Wm1p15LdNVqEwY3lFRoS1AIZM93SWt3MVb9PxtNg+YhwazP4uqSav3Cs0/Vp1VqT5XLeUf9K9cH9ZVcrtUKjM2FZEQ5u/Px4qIWc/MAK7Yq4Jc5fprNVHv+ec7fs1y/4LJz33M4ObSGrwZrGuhp1gZlkVnvjkZcWOzPX4DwVA/e4E21p9Z4lcENbYPmLat2VBKoHq3BAsEJvqbiHQ8Qj0MaRvTnoTtS6R+gvwD/C554A7wgO/TiiSdM4d2Rw6S1KLiJhCdRYk0IRY7MJZoxtHg0Z9lMbYWvl+0KgAaKzS+TaVhUmTC7MJfKGe4q8kx0QInOnzccYeSv4GFjY0XFZslGlK3AzrxISxYhQURn3nFV9NV1g6HhT1Wf287w29FZV0itxWQxDnqgJvfxoukPh01Ow6YYNYQrlm037tpBO5q2hJl2xapumuGwLaIpqHabG0kXlXZA6cC13GnqkNZQP2O2rlAZliSc392JNldbanoThlGc224V50ErXR251HNdbib8A0t/93OutV3onC/O5oxFF9q5m2ohC8fRTj8KQp/eK22UCoQSuSx6V2uZ9ZK2qXaM1rFe8XieUWpmURhRuJIeSibA6Ap3vmSeTaTmNjbWdzxwnqEXrJck3BP0LKwi2L27o8BhQvMw3Vti3BWAunUDaK2EN2GJkIZqWGZv7G6GB/gvUQKZg2eh7yBkQQ68ILm0PY9wfWdD9+IzAeGLIkeXRa4nzvaX/fmDGyo8ZmS5xVJZaV1dAcyHgMy7RWtyvB1mFA5vlQcs5ZMJxJTymlNd8rndRDZtTBQUdpNCT/yFEDOecL8M+nufaMahMzXZC8okgfMeIN4DTBSU1kCZycwIFK54xjVzb8twDugyB4bWK09mqhT+LbnW3Ai2AG86kdiwjTqGOBeOlcTLMnJDLBxg9gSBeQy2UyG51qXQdqcRmAVVaNpyuRi1FaEGjeGKwSzK2tE13QpowxXKmjvAihecsT0k9wZYZIiv6uVnVLY5BVk0MD0dIDOT21OjKYbz9CqPsnsZrxv+qQ1/kR7fnABmKRdYMvODyljqLbzGZW17HQODojpOGeMWkicTSRKDRYymNJTSUo1QIMdGUn9Wm6o0ReeMVn1ZM9cRfEGKSUvCjWFLxy3Z27KYyvgk5jI1gzsOLuzs53c0rTkAKgOMCEiVKcrzhxNnHjB2d00Aqnxzb8lV+Hr374k4EbLRkcSWDFm6JVFlQ9e1K3OfPJBs22BRaIxCLMpWm3D7MBO8uY3+JW6eMJn16baN2JR2Nw7GWANUDhghUXjDyAukJLCmAPIU0T5xLHEdWooVno0KnD6iXx3nR4pn4Oxa1gb4K87/vvJb+cPDiQYSBri7g0tNAndXb86xkzbjJzK9/EJcNYon+/Bih82FRXLR6lfGoRgRYvCApqrjKzcUlmtfLcTC3pH2+cl0u/hwSGWJPZJMpGwgDtqFgmXRUny51a95amC4bR0H0gmrlVi1ObPNM9MdVbRgYDj7ttZlRMngcAMQXn4UOH5O4s6mz+2K2U7A3HRg7V/7wdT8YAXq1/946FLpR+xccFSYlrBsuOmYQHOr0ZpcnkK11enDNk7uV0Hyp0L+VLp/r31e9kv5ae55B5FHrSGYgbGaV3cpf7S52jvMIrp5R6zGCX8M5k/Cp6/Z4utw+OESEd/MGctpogjJl1x7S10UO4vo+c6CMw+ArW53/oWFYPFGt6QnAS6H5jAnYUtxO3VvqKwdKprDoMDAuNzaxBaWbX32lBmTU5GkocsU1UG9vL7GlqyA5gElIle+k8FbYQb70hK1XFeueIPkaLSoVrClqeOmLFvH35SSsWID58hKGdJP1efcUDCh3IlGXV/zExnR761NmvQVIVfDe+cq/mdKxUtGuxnXPPsSBwpFrfHRPqcFfzruillsqSt0hBMBkjNo56ZfsWgJC0LtgmFZBBskKjow5zgXbIvctj4Y0q30D2cwQQhD1J1tOkB5dIGBFtSrQUJt6mGhXtPO9JXDJrQvyAvu+u8byhfBA7jfcJk1TLK0kN++st4MHTAZg5NzdLr6S2eMidzeSt8W/TIM2UEaNKHUErnyqnR9URYaRz9id91Zh/5+REru/5wCZD0o2PvZ2tFL7rDlT85SFo5aZa7z93y0/g9nh8uelOyd3jd7ABfvmdqbGza071xZwCJ4t+qtiLMm6BegqwFJFXT+Orwo0CgiJKqma7HGWs6FxxGbD/FBD1nJyPi/PIrGlsNbZIXmKd3tg0wDLY43hnlzyOEAhuNIGIFESwC8VgqcwaWYUItXXLB3hZ4gQ4jBmlNGj0oosKompr6GAdmf3Mi6qF8crrK+eHSXwS4Ley8lJ1C8BDYBraQ8q1BSCSaUJVyU/VLI/j6rjNCKE0IvaArM92o0rDtAxOKW9PCdX/JoZaFNz6RvPntveA6OIrB2Wu2/mllrrkbJWqGquai6FOusMtb6H/wZvh2Eqt806aRqNueKfteWAgkiFEX4swA1sGGran/J79Ur61/SSrFnDxfqjr+Ax6RMbntDq85rP0Ox0Cc7vCwCEr5twchyjXGydjxfv34nFRLHsDF/qIWb+NUmCzogk5sGxoZHen/y3JkAVzbE5k07sFD19zPn2AHP16tCqW56fK1SQP6BtFtOOOmw4NfPTT2RdPVAEChJgRPEfH6nSfIGajCi5TbS3POswylweCDjkEpk5+Zci33aPqYpGYOjLCc050ZSCrSy6C1AYMe7u4xcIJ2vtJ8B+1rJmevoGw6ZXf8UsqxXEgKU9XgNZ/uyuo9/6+GOqyKD36qGSKGpur/6hX43FQX3bcqMofmD1Q3XOVAHTwj/uSdjR+t8jnHM3br2BzdDw9/8sFCIwMgiWIbmyUZr8qCx2ICd4qREseTsHzs5XSxXMqMSqrojcoxXiVUH+/upT3LSLQLdA3EQVteyU9fAohGrm4Tw2MHuXYWM5t5l5V9EW7u4s6Ys8I90OhSVcKn7n1u0pMrylDTGNzhVSZ3ESYweT5bEojpiLzHmT+oQBWks2q1WdiXUGM4eBmmqkdFyKgn6JjxORBK3t6F5FDst6xz8Idjyg401hBEgJLOvThf3zQbvhYpUgdVAWXlPMtNLwZ3l0oQndaPMsD+v9FSORLe/GeojCI0HLuNyM7OpC3eT+yBjzjLwEibCVDuzBZz5poVghrsr5WEycnYFH77Pek0dm7Altl88Owokc7U/72Q/0DxlrHjKPKirG7yCQjma7JYKlDoOSjepQS7nHHNQ9y+GRmrfvnwdemten5MHfGYdf3NVXr4JHao+ta/skKpdGg5UHVxvtxx+dVBqibuuZYfMsRNb0NmKrNccpXJFtqPcFuWW535kc6Oj4TBdQZ+yy8jr37V1+6kyhaxjem/rlyUzxZJJGHuV+KVEkSGS5GuK+utoEKMwc26PQp1eHVMzt2OWfen+icMUmVRbf2925xaI33QFRjjng3S6PJAYMxUK794gHXnhe+3+NkNRWzc5Jknsvj4t7JE+DaC+VaWvaW/pvs995XliEZLyku4rtr63Vf5L0WwAkWTla9xhr8Vc7+iYJpC9VQh1dH5gdTbmV1ppY6kHYzaSxXhOUJ/lm2bW0ajZ9EVLdnrhvHBLuHFozhyGDfarC4dccNd8OfpfuRE1jjLK/0Ub7ZAxGE5jbsVzl5DouC4PbWJ8x+fOXBVS6qcqDLioSoWPKow+isRWroN+u61lcUm1JQxikMgo6SQLgSLZYLQSAPKwcYSuF08gIVIapKiNBVUqNTGqMvopIiFEUejxpRLqrDxiyeIPyUJbkWwk2qh33y3oWlxPjKMjiSazockD7O8fBUcbhWKdYh94eeNlZtIn/fFWrtw51zpvoFmnZn7cmxSaiaKbeuAvhW4JDa1zWvLZ8qMJuBPEsLGddAKrY9AwOrU1n50889ChtRXXk3MfUVqrS6xWPT5LfUTII7o0TqODOeFRLuRgOYNKZefk7joX0dstb21lvCO4I7UVNpfKpAKVefclvvxaV5OtgzSRk5YzQUJScN54/ziYeHI/OBqtmf8XCAO9/vwe804GSR3rIQ/UP3ddh5dAezZV3fzsZ1n0AjLo+sgVLQaOlh0F4VuPgqMmMdyqhH88xmJPALBrKo6GGfDUWkv028mEbmafO4FEWHR6RqrgLihv3TSxkGI/RWnEV6lV+KjALor5JaMqNb6qiAgE3MWQFQpGwD3WCpgLaszjxLiuT20ntbY/6suVnPqksQNr+teA38xD/BMEDWZXxAAV6x5fAA+08pDudvFQhTHAUCvtTE7W91veZriQwz+pSUzat522DLaxlmXkLvmwSkFUaRn03Ij4qSOPPEzU0eltMijEOqF1LzgHBaIWOo7/AP7Qz4dZ/YFXI91CqFoX3NXw5yjMbbld/C28Zd5xR2EgFmaSf5wQ+DgIPmF74A1OWL37QLz3QH2v6lPE+L+VjmaVD67w2ZvLJv6ZjK30d8vdcKnb2911DeZ6177AdWM91g52y4Yu/+nx37afhqNY0Oewt+rBdY06AHqfys+9wozAzbHpD3RCZULEdbE6MPZTqCbi0ShN/8H22ewWJtpCAXF05G9muU4gZoh0Qvnmf5frRJ9wadxPRSu+btEj5/SPHTjACc3hGvLROV+YCIPdKZMEr2ugobWhStBLmEzpHjQRvsxGG/KBirHTcwYO7NuHOHNOf2KGoLbG5kY8eaEmui00vt8S+sFpcb4MWQKh8VFL9Q9Gi1Hl+KgMMb/DziO3Tjux92jP2GyeKZ+Vs8dEGKxPuYqHnAMNzaJUf/F2Fmhz68yrgaclzs4jyjQVNA4J04TVLHMgYL9wP3Dwgbc9HkMUYk0RG4rtqvOkWovTQPjnW7Aytdaw7x+LJskX7XgCjUPNsNK2i29qXlL+Xl0V7R6HZtosonPlD+NX1Y5F4x9WOMabewWxVbv1446Z221xdvt41092NxEWUlvKVZSiF/h96EGBnWh5gMnn15j1pjEzV5SmQaJWYZqvdAVzvDyfsFWUBhUFQuP/RWoawmHuPbKbPnOnaAdPyNsh2un7frijHV1aitEu5oVyZzmT3ek2RcYbkgNrPtnojeyHBp37AjXeuEPsil2M6SPGxP+3OGYGA1nRBdZMzgvxNPZig0aw1oR0JNFB0ipMQeVApAlqlRC3n3UX6Uw2hbJoiSXJmkQ3kLZhiZFZLVHfjJnQzO8sVItqeGxYgChe28LjtaxFFAuGoeXOlDaOw081mfxUjiOlzbnc+MelsZKqMmscwhpXVea/NAaGxGM2zPKUa/GleytK98anXMMst4jHeqCt8dDWLk3Ys6R0DbxiTWBJ2fPoLV/YNehfCvct9Q6W3Ya6pmb8OlIZPQZthvs3R49V/DqSEaK/tS2h9Fpu2f5H2eStiUkHbekz0n22g8wBAxRQWcYL0p6snKw9JPsPXthnuSCIOzAMH907f+aopTT/mv/bq2xdpThJowN1WlCLsKI3M8vtaIHQha3BWArpOYblS9mndvV5k1dazFpBnNQokUlBbuCXM8EifSaL7cjZSNAxiQYT+jj8bGj9UhqbaH0RxIo5xszI4te/3Lhajy2wOgFNvNoOOLzmSO/ioJX9de+P9Yb6xWUXk/fAwy9nSDMT41a9lXLsmC68UyDAQw8CBdJCMFPX8/qXG5PBfwlmu8MQb3A4LPxIvTEhb3Z/oBApCZCVICGqdnIWmWeU+Hc3Lwo6AIhd+aNuiVuq49iwXbhinqAA+tJfIDKanQ5TvMkZzJM7pG5f2kz+PNvn16zI6SYWUlWKO4uzsMwO76/xrVpI6eqoaGxkk0s5Jd8a/6vDa2bhLDdDOKXR6tUpc5Qenc3mYTC0bvGBRpk4RWyW6fVmAC5pTu6Yk7PIMiOYo5HrXS3YsXU4J19AgB78pOR+P37YnbOf9DtIjhELzzfQUSduxHiOkG1s6sUkXS6loGrT2SpdwSUpjW1kxacNxHxAK5lmLkHUwqL4IcBGK+laO9izPOyvRVz3qTlGlo5UtO/qA4qZlSo2aY6fnd5nr+Wra1Hr6ttxGxXhIF2hhCgiXV5I2G6SIdbdK1SZaqdPN9WpcpBtb+yIPJ8x4iqxL1ozV55azbRamco+5zh5hLqOOkJm7gRUwM7B9QiICOUqEq1PrLlIa9CarNj5Cm00YwoqAzWFYUeSG2GkiRzsnhlj927mkq2OWTi3NQvIRlzKtmfjRM8BYdZcXOZzUcL553ZJLu5zra5Fqzdad/a5GTZZJKiz3x37Ao0gmEN+wZKmLvPR357ogzf7TP3N99MMMCe5dpQLa2AVFRjdII5SU7zJB4vowRSpXiJXmnTXrOgV8iZrPgaUORzKn29RmuMmtU/SY5ag+0uxhTAobbOVbXEftPvltQWdWr82wAaH3IPuzbbyc7izZy+JsYPyze6tDjDBre4ttjJ0+GTxvDz19djrakbnG+/pQFEvZm4madAj75KWwL5MoxqIoFPtBA1EatqXsCXS/3aiNaTNzIPqTx2MvpeIRwTmMBVOHWYSHiFe9jEcn6pNeW9k13rnf+vo3UhIyeLs0/PM7Mw+xkr8O2bewjLviUxU3p1RvSc4A0t6p6xORJ7k8rmT5P7euvExD8BGZL+HsfjF84zzsuNX1BnrDKjwJZHy9VTyZxZLNpsTzGd/03aLKvuPQW1m/+bJsbgEXJkFQtSRAXp4Z8z7rNVXnsBiX4hJbrze5FdFroL7RA+Px/z9mGDR98Xm1FCqWchK1zSzXT5Oj8PO6RUYiIYHmOwOjVm8rwV+ilpPKhEoBQE2ODQrWLkDJRGLq9LtcYfN3C9g9hE0hradIWOuYuBUd3BTtewWVglVj8aj9TQa8/iopyYjUzFAfCreUBA7lVeMy8IV86Zix78IMfQxH+ZnFM3OtrGpBqwSlReXhyJLfqrZ/p2f84Tj/25Ork67AKZdoM7lzo7xwJ0bnBvgMZ7ZvXurCz7Kg39YUyRewBY7eWYLxukg/fjhyuZFmR9htGadajdVeuA95oncRJ6KfhjHWM8qs3vDPggK22xQGPJBYauQfYulYN1i2137WNPJd3/aTCZv/uku2YvUcFrY7BbODxXwfZ9EZa27y9pvWty365wuS3dOc8d6xzMbr/tIbHH/nvTVt/9PvyJnwXz9csptS++YhW9iKBPVpm9xEz44Zjy62hdKFLfyDNU6ubIjE9uSar+YVmqIKqiyg0fSIcRQrJcuZjeaIAtCdfUCeOGqfdYCTZUCPgBzEWvO99bzdpgz13yqANa77dtjxuojUkTc50/39qn7JM5/KwOqtrz5/vkQhwHFu/a99VZdiHeZvmyoygXFNIfMZn2/W2gnlzUGNBViCpsAO8HsM47JheCXiFxWp3A12HHKMlDe0FBu+VP7vq8WCiECvVir1S8Ordh1zcyZmflMTaoemjGjZqgsqUFdp4W7tZrfTsmrV+zYhxgs9ukAeN1uk0LiCS0JSTyKtuPfCQb8wm6eEszF5YmuF4Zvyr4xvCA4lDITnqZ0LzTgj4N/WAZtDSvIQFEyDR0xOLdlAUwO3nHejxO76tVTfxy1Fsr0dp2DkaE78JnhOCkT/6z74h3EHFc0J9EDb9HzJpXFPBARlRrIq3BEX3NlRWytuhaEV0s9Pw6DrKxXN+gG0nY8KdjcUBNXq+7t5i3UJ/947C/5gPi8AfnX14BuxAqOjY8ZhiY7yk90wFe+1FiGDMIT9lTnUqTMYrM6Q86ARgTsoFL3XNO2feCYgmPfRsDkWiLNWdzZIZ6ab+KWFGX+XJ/qWt+5N0rBCywKA+yeXpycx+0/mg0JJec5qYx/ucMcHmgmniSa+8N3UZl6qX4vVZXqrVNWEClZ2AghG/+8J4fx/b7gkis5mcvSUt57/0gyUJpcPTT9nP850fr5ab/yZ7mjsBw1Q7e0b3GTNEBSAvgKhQJfIQUcpCJVsaSLN6QPr6kylJVqEkxsaFaiWVOu7T4BuG1Oo9NtA1xfuAG4KF6hyaT5Kma35ofEF6fRhab8c2r7pA97jqqD9fLvv86O/+R7nE6zcll0y4EieqHR3+gPBrpbpO810cwBCwv5oTQTy/hMHaseRoO89PepxowqtSojSjW+Ty/UcnAwL8Bg2qydHeK3+WZukJPxifmxa33tUgFiX+203N1riw17NgSK9z6pjW0Ph4XkYkBUiVbqQX3IrzHlA2XS2jTwwPOUk0M3V+p/zuySXFi7flyhi2NOw87fNho2/rXT8BY3UDt9cMZSff/Z3Pn3BSJRj7oyp7nObRLQmFJ3bNtZYYXWmmKX1sWcOAdc3cSJ61T9dEg7FDedhSydzik+oqjZlDfbfdzuDM1eTZm1c6+IGOp+s5ViIp3n2NcHL31S/NRbCub0Hdi3j51zUstS5A3IzfT5OppHCHF9daFxaOXuSE1jWRkPPbJ7w4vdomGukDss2h2NnP/SpVralfcFDbwof2FC8PlVCZdwtiPwWO/GeQfM/JaEBvH/BrSgpopfesycJptbfz4FHYtKIZAKurzu4vhHOLVOyS0UardUWi8G8guo9lx4PhOH7bqxLf40X2bmscl3X8Oy0XSeXa6X3GY8vdlHok7HxkocbME0VrVBHfJ6oDfICI+3LMijPGWpWE8p/dnJFekfJyYkfpz+Sz1vYmPF18HCviYJiPXyfy09vGNGSagIkbkbhfpxnWHbKZFsEZ1ZbLfLj/JfB8jVwvV/PznOJmATc+NyxQUkPonwTXpc1m1U0aKV+eFC8X/0gsEz8JcnSGxQ1G3cPawYuu55XMQt0qpm7IbN3NXEqOb33Js8m4zFF6BhKBUm91C3KWniimBrfDvigz8JnJt8AaDzFlYrAZOSPF04Vh54RQtsCLqGl5PYI1wBqDuAVaORaDX22x0WaFgwVytpfyUeyNNqWNVqrZhJ7HoDHxVhqVdlsqtUrGgU/qaLyLwqqzqP/TY7LvtbLGbHrMGjchNyUfiza7vV+L3DfjgNoyL1fU79ILMjL8xC6HZDwhO8lS1b9RAroVnliFUHMRy1GalYiD3ldv8T+9frX33+lQRE5U/gT4hKwkqf/9dLl4rKTgW8lfYoyv2mPzE5fdOPcdevkN7kzt1yMg9cyl5qwK/LSslah7djN3Dx2HyzBNplJpLGv+lhKyYhlf8zbdml9pnfL6F6liZv68/58P28Nc8rMwP9IyoH9SPa/hg4Mv+IV6EnWkh/UVWxE3VqyaXd18kyKvmprp3bWxd6/2mhvsvNWd08cEtW1xnZW5AZycjzscc0FNxJ94sd4fzMuGjdPTw53LH+1v7lGn9algfm0bdMHR4/bq43xXDHtz7pjyytTQnwf/cij6waHCz7+chgk8lY3x0jigBGNHECVTGnn7JvQ0NcdTplWEXPe9PPOhYLLJD68AFaXszxYrKeYf/BwL8pSQQe28HvX4ngF0IQ0g7/kYNwo6Ad+e2pSJ3n+opqP9Jg1Hm1GTIibam6ROkhgXRwflpKnmRLrvwHf0BEOEnyJBtcTEY4ueRJNrgN8Wz8rE/iFUieZEsu/kAuwumWPMkGt6WECsD2VaLhSi2lVNIjsdoMuwSQHa4FqaWEgnbEBamlhIIBBAylK7WUUkHAXLpSSwnlrHu3+qLbBGjK+KzFQ1MjfqS/Hqb5sf5GmOYn+uv6G/qbYZqf6m+Faf0zfq6/ob+lvxOm6UXBGfnTfZP/Mps5xK3Mf+H+/XoMAwn+O33FVCzv9avguf7qrRjeSiz6fYS86JvoTMlwuW0xD0u35nLsSS+E0xuvKJEyTc7gth7+7EdOoOYBSu0uBVJnGjee/jgrs1l9magZMp3+fedGUDqjqjs8KLuIdPrX3cBxHkg9kE7/uhvwqN34L91R1cxR3czJ0s+52zMlXuJgvI6dPGK4G0HHNpWOhDyuqoM0ITsGHnlvFviKmkcuyNO4+FprLmb8yP2AUaQrgR+5H8CGUib/hH1fJkKJ8YjB3V4eFErxscOP3A/YniRIs1BqKoNo/7InezQnxrsnoypw4r27eJTKR1F6UJSkahvGnaIjDRgck0VTajQ9bhQ3kkXZhHz8Knkr55xe/gbFOe/DD+gCfOFX4LkfwPrTAPT3D2gAmRoFoS025+1X/3/phY0tFpmiPM8ZWSHWYzRBC/4dW9bhNylMrupMRatFQXUWv/wHmjnyQoRlBKDmQujAyBhBRkj1K3KWnRUiPUKT3/JnzrIiJRAEpSuQQlDGQgoUkdQzSaiHVGT1WyT7JXktD5ZKM7lNpFC7pcNUSby2YPQN4QMNHqQg/SBoldGb0SUzZoJBT6ArvRUqiMWq8YQlyUKoqgrUuKpAkjO/TCZJFeT9uJr5ULxC5ckqoj3KUDSOslMA6kmpnCvyWsAllmwrkPOgmRXEe/wSjGdB/AslpKw/o3ZNa2Dyq9bYpqq6R2SP9YnMf66Hnqj4MpavY8E7nRB9dHL6Lyp+4eRjJ/hEyRdO0LZLsovjmTKiVy8gw+uCPGOadW3i/ZyS/oTclut5hy6wQPIj/8CZpzP1pKW66rVFCjcJlX9OuAyA3S8x9r0+aaGlH/hBdHCmFyJ1aEfGwHldulp5Evcq+KBWToeQeRaU5s3xoo0dADn9DilSLJfcok7swK/wzwUiyHnCrq5GizDRSGX/aWFiupbzvbZhxhFE7NAwKvoLGrQGnplsRWQMq50QVkh5qZIPCYliLPRgfWhwjV06gYJQZMNcuIAslGkKgM6I9WNx35NFyBvHAYL7CGDI7/l8kvuUGU712zASbuQ78QxSN+JZm9nSZTCI31XkTTa1VokdsD8cOTjORmYTow0zs2y09MI3AhIEHSMbuY+VUfcY8/3KSP9gvcjQqMcXjOxN7Hlhw+JewkRmiWzF7wXaHoOKhstDRna/TWkrha28AsAjeEHipl63IK2K+H64tWA/rvgCAoLY2sc5GroT03px/ee4MYFd1jC+8qzHtdCA8DWx4PFI9NPJgoElPcG5/Qyx6B+ArJgy84L7IzPMFUFiBxz+/AsuHtnEoe8D7212cl5kzpHHk30gmsqPcBo3wF/FqtwOimCeOD5nb5xbKH/B0q3l1VnrLHlWmJpdqApdo3Y+nIegHyig4AnLN/V0Akg/JspMmUlgtoDalPRAcUOTX18wZafSpcNnzEDEwDZ0RBSFCZ8MwNPQObKds3WaCAIEygrZouCO2AjnHZ4PsiDlxz/dWOoN1bCY26BFawHXJerZTtgiV9uc+hDARHOiMRUzvmeXikh2VRF34vbPhq0ow/C7UfIAgs4HtvojP0N8bqPt8fjtkDGLFBPG3eqp04slxu/uWjCfd/MwdJEQThLBZiCQs5cTZ95mlQ2F/krCxkxFmCMiaSIQRpdgZozZQjzFc8pDs4+pyZBpZ2U44treMVIfhpWKE821CKoDI4/Rtv0UqezWpHYNxXDBFwOTHypHgEWTDfxyIOV7UyOBgRdGvKwgq2XdTstLMcsSdVLzVKbyop8I3EtlmSbcjwltguxLJzA0S2LKAWtHQgGn8XFm5YziDWIJvxtDjLJ0WisB9K+rppEYO8DIjePg6+Yc2yVMOLBaCwOPDxg5ZZTF/V+Yn1xwH9eiHpjYJswlWyqE83FCs/tJQi6etZyDz5UdwBYC41gBOGzlOzpl3K7jekcMLKInzGvqQQQ/dzAhFRkVAr7Ksm7C+8YEKwB78UoLhfAW3vJEDVFdCJfK3ANXzrqaU1wMCkw8xfaVawH1xpceo3R6qQZ/+zK2ZQcf4vvnKRcHT8jkCkEw0kSjDTS3iSRQ8fVuUBGbDZaJw6IkIDHRu964Jb/fp0lnQls/T4LEFSYl3XEVdV0Z8VdUQG1Ef+CLob5Q3ZgsyLsFX4m5EvJ2XBbTUOp4bmFJM8yiYaqeLbC/mzo+bq27bHp5MuRSjeytnF0bTINRUk8AgKoQmKrkQDJpVHAOsahExKQVLigAzGFUjLl74zatshV5e3sSR7APBN2e2I8mZOuJf5tQK7cimfnKpIxpHAGKstD1xmOcy2IYD93KWLeSeBcouKhS77sTzzJo16vhuijY2I3SoX1gbQXXY6FrhDY/nJ7kaaAWxk5uestj6SwCEm6lWPXZUe9MHd0dY4G19CQdJJ2e66kEgOqpzDkaQ+lJT92R1O7mKEoJ+XWUEb47sGNt7l7b3SFXPsOBuhu8AKCsH9FvIfLfm30dm3d5EzTMYNto2LfOjF6jMquJoHRvrK7iXbygONh9+iqGzd7cCC1sU9ZojRvNM8VL1dELBG04HGym+pCF4RU5UbALUrazC0gSsNfh8tz/xWzONYLdm1cDvYtnIlYNTy0PrRVbDnVrRuPxeEJVwn05wD354L46WPcGefzFqamkkq8bBmKUdswXhdDVPJGOFeptKJMleQSBspcsHGgRoKLPoCJe18KX6FVgD+NUD8GcfcWHrtw5uXYktG5ckdkag0nqwziHJ/Ok10sTHrhFh1t1o0M3OoTwTrKm4Fic84QSxo0OASlYB0cMABLxVhG7iZM45p0zwHpXJhl9hEZ840Rrp13qpSVq42Sj9RZTaV1ZtK0yTd24W5AGaNk1rFtmgnEwKEnPGV09D2D2/CLmODaRTqyFLWfOaW59wkI81Sz0KscVCOl5WIF4kyLAeldlalGEFqzvprWuNOifPNTG2pP+pQtfuPCSkl2Ax0Wv52KIoYHchr/fGULzZwCeY8SnVjwv26UnKJT7UXT2S4NazjbTqksscf9YOih7z+vskCR7yj1lcK98wpMTuWO37pLy8HxW7D2WMo5a80n/S9HwUO+XjD/hi6fR3ZC8WrswIsWbrY1+/L+PvAL41m/hkyIZPyEOI5APPCkrOTmAcKtpv4hVtDrpeyc97tWF3rl3MesXDqB63vQDhxVWG1AsWhGpyVKWJXjMCWIKAAfUfqsgiO1gVq8QEhS1z97Ehn4iSh5qQJl88dH2qanOn07XnTd5XmvKSDNZjWRWGjCeccuok1hTyASB6rZIBXmVOzc0hFtdBPrgYwAYiAgQz/gFF9nIQ47dRrszIpEK/+XhgUZbwyJZs5AJSSUmChA+KX8gyRzim/K037BYK5khHXOidSeiwNNDULASTrckXFDtcqHq3bBR26iQMfD/DLmgqsLGqdMA/zN//4TD3u9SjnGS34kpg1VOYubyIQCXAlYEpGZtGysRIj3F5djUF6z9yTkIcBmh4PL5LqaeG9ajxguu8b1k8dZ3bbTSPT3sogTAczmhHvYInT1JkMUcfjCsjLBAQwTx3d9gcCS4go6Ahmi2+i1WOhRXbstAiq4GKv5sJOoqV/ulpLwO/VMMmssOl0c97KV2XTphYMClynz4GHhzL0ydNOvqjYwJhVBHi3/S+BhPV4sSJNRiwBVKVKXCKbKuNvPYb8HCchcGFZtuXgn4i1+KirXYE/zTeNsQLxf+iwy9QfxL5mis9zE1QwJ05sz5ovmfDbkNBcBSgkBrOU5bTsgOuO1g1cyFS7C6b7fJnvzGC58ITNJ8ymxgxNxJsMXK55y5odaN7AGYAM5nE26nAZZl+jzxdjw3aKYKEpuIeidAWghu4OmCNgioc71a6im/SL3G+RhSqm/bvcqL1dJPTKP3Agn6gdatNaKphJSVX0DaJl2c2UmyxK4JPN+GXD2ra2PPotZ7FyRsdUKNl/hB3I4KR3ex47UDsJOLk5iGYiE4/J1ygvGUasb6Y8jGbr67GptERj11cLw6jVjUrG9e5eFMP284rLwv2NnbGGpaxM5Mm74hdJhGOyT3cl+NkrDcO7eui3avNqneQIkH3wJxJAyXeEfnVJ281ztzOXgpxXcX8pGC+6x3K8ZL072nAehB0GcxzfpndL7uXNRY/stQAGFmWY9zFSLBJWtlN3R5xz42PixyALOSvrvElAt1pZOftw7xd+9CC1/np2GyRmBsJdtcV5KqXi7VBWMbryr4DbQvOb3zqk/9ynv1EHgbhgVl0tCRxhE/wpZFX0kbGHaZ2ZZsSMWhoQSjCaX/w969J5RCe7+f34SlAav3y91KPHKsfxKxw0CMWMXoMUEl17izVqrLcQHkKvXmYgTvnibePcpVBNQO53ckTXHgxJy718hTefBTkzYQzStZNQm5UGhZgV2A1lm9+FA7u6A9ysyHn+nSjNKVFmQbt2Wyw9rLFQoWpyQYCM2q1O7h3XMvSII1vdUS10IihbgBvTtMxJRgvi8BIGNSapk0Vp31FM3exyKZyrhuEyyDbdGQholPy1xPIlbqkHjsoaeWIYweO/sFdjlHIcsRopglqdEWAYO6nCOY3fF92TdaKNtWFFozsMZtXfUbkP7suNZbkVY6pBxJyOWlLS1n0vmxT6J7Ez15cgACLTmzHgKYM6LwXUKbzy2EEAGuZ0wtiebmxqyxWzbg2kb+BtQ/jIr/Mh4zcDHk4z1GzVzI0z1STnOiJzNmoLAmMME6Z+nnADCW433OGErHKV81rIAKRBsGwH0hwvz0quozqjapIJKhU60CpqUppdzoTTxqM6xjoEJa0nfHAnpOT3YdQTJFZD0Bi1mPEFZzHOFOiq+TGrOAByWgvb5WZ9bxx9O5AebySYaBVvh5eK9udVrOiPNUqQ5xKUJbH3Y9NbO/lnGI13Aoquna4BfInId0yBnT33weBgxzc4PfVualVusRK54OvnKDfk5hSsfGJi5ew8WmksGu5O1KPbKMXIEUVKy8DGveNd6H3gYYLGbturprDH30do2PXMc18PaHdM6YsYTtTXenoAdw4+UzeBCYQTxJgwc4xXeNd+iEm5hhvFgGD/acap7WXNxXgNJc+Q3be/z+VzSurHnxC4PwWuzo+0WzH504icGerN32522P3sRRm9eCfeUW9tcV617D3csKHweOyFqUfx1skCEIY+jiTwNmfcwMwDK+lgolZBIMb1hyunKt2rNr00uQGsGKdcWixaG1hGfEPOIeUWx56Od/hOpFUYvXQtEPCGj0z92IAkC8Blxj5Dqfk8ELjw4Y14bCmvAWaqHJ19z2G+0HSstdHHMS+x0/iM7bECFS0R2qYBO4jzHiWWx9gdu1O/jTeOAJx771Q4ipJh5l8rFAUD2P8QX9e3xujEuTj7WxWLgyPqcJygvI4Aa7tIvnlZV0SOQ09QjVbEimW+HzQXk/9UEZ4D3w1MEaE23tkhX/EUgAwNynMsyss/InBS9vvTggvT+6bUb0Da7bGKgFB9spk2XmhHp76IRJ2RQ2kXl7qESNVQ27HKVIohCAQNjWTsui6KBKk+XudVJb3mUnsDce16rILd5J/4eAgOT0887er+l9yt95AvkP4NKSvUNc+biNdf/z3/YtKoWBNhhAgH9c+naqZpJ/DPoMmZ+Kx1MQyQ6vpxQOtATE4qjSqFwDV8RB9AnT46CiKaOFoyLigxeMUSYhi5QLFCtNd8CgphSbDnbyg5GRoKSHSyGKjkdkiVaMZCmfOhssysQ4nnUWNr9Ez5TY3pj9TnvMY1q+hN3OswLyDEIcLmr0VLizoTM0L2NgSkJvjBtbjA5pllhqrh+sxkoajfCpGk+Dy/jgWQ6L7CBGQnw5b9FDYiC8BGCpRuWvValIEZOiVvilMtYpWg5eFmNnzmKhxSCuxaQpQij0l1xMuirrbbPGTrvtM2JH8zC/6XzUHsp7Mqz3pkanHLrADstN+d8h/fb76ej0bVCU6NDkhhX2Ot9VvabqFjVrtOsUcAw43x8gHo+3mHIREEA7SPD34RDQKgsOlRwAq3GXFUTJswpGzI0Kzt5chcFQSYWPnPgKQZd1EXMnYIeKZbqEI7PT5dKVyU1LhRk1VV4K5PcUK5PNTAhvgfywBAlVIFONIMWKFDMRLlO2SgXSlImWqUy5XMWKkCyZspLbIUc75Ggxco264zT6CKcsr3N3zap40GGJ2qo2sk2wUryr5izYIWVWCaXMt2qK5K5AAZLcKOdKpsgsVe44g+nh5WtFO2dwUNkc/TigkqngxZsPX378BQgUJFiIUGHCRYgUJVqMWHHiJUiURJsOXXr0GTBkxJgJU2YFbsGSFWs2bD09QnH2F6XJkCX322zWbrX/ownSIhEY7LQLi6RNVIlTI4TPXvvstsdpZxx1zAYbrcKwkiZhIlwxJUslxc3hwEFAine69OjXZ8CiJe1BIBtEEdylEfPVuG9GkdRpOKXbakd0JA468ZuSK1+BPEUKLVfsgxJlypW6q0KVapWJhxq16jWos0KjHXp90aRFq2afHHTBOZQt0m01IiMJ8F6m8y665LIrrromC+26bDeN2ma7z265LccdH0377neP/4MwLdtxn6LijxEZiiVSGSNXKHupUveq1xqtzsjYxNTM3MJSb+Wsu91rmSGA/z3Ese4Rrq2dvYOjC5euXLtx687JvSc8SUcPSPti/4i8qtbNR4bxWMe+ncO4T4HO1Aj+9jjJ3e/29/RZilfe1A/j7y9tcMvBpiNt/4031jxNxt86fV+X+7QfF872D8ju6Gj77Gx6785jlK1t54l6Uhh/1sd+8ec2bec+1eepNgLdIBA1EfFEENQP4UQEIl5V7+Md9w4HjlxwyRXXPMWGp3mGZ3lubOfra6/T92k9OrALNnsOXLFlM65PP8fdXlXv7PraDhZu2nL0SBdX/cvcGNd1r7T3q4sOa2/fuWdr1/85ho7CgrTLcVM85RB732eOTf1q11heaPs4N6wn3Z09O4t9cFrDapWEmnkoH6yY0vZErhO9eXYUDHSDtAQ2MMaJwFz06c3xZMeIOmmgdeCXRDHZMKBGSuBVHSGJAjgxJBejI0wYD9Z0KbAALkeUV4ypIcDgyrJcIcmgMp9QLFZ0VAQIZvSKFXki6IifBV1aZEkIAQHBmINRW6IjQYY0KZEmLHQkZFS1JCz6QmFhAVyZs3YdJEYQ/8AG+IgMRcYxSUFHJbZJTEdwg0kJy28J6u2Gj0lGRrCM5VyjZC0mt6RSOA7zXaGJt6OiLwMAAAA=) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}
@font-face{font-family:'IBM Plex Mono';font-style:normal;font-weight:600;font-display:swap;src:url(data:font/woff2;base64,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) format('woff2');unicode-range:U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD}</style>
<script>window.E18_BUILD={"version":"@@E18_BUILD@@"};
window.E18_LESSON=@@E18_LESSON@@;
/* All interface text of the Escape 18 engine and site pages, one table per language. nl is the default and must have every key;
   other languages may miss keys (they fall back to nl). A value is a string or a function of its arguments.
   Dutch legal terms (zorgtoeslag, huurtoeslag, DUO, DigiD and the like) stay in Dutch in every language, with a short gloss the first time. */
(function (g) {
  'use strict';
  const nl = {
    langName: 'Nederlands', langLabel: 'Taal',
    consentChoice: 'Je docent heeft gekozen of de klas antwoorden zonder namen deelt.',
    checkEndLeadB: 'Nu een paar andere vragen. Daarna zien jullie wat er goed was, voor en na.', colResult: 'Jullie antwoord',
    joinType: 'Open deze korte link op je laptop of Chromebook:', joinCode: 'Typ dan de klascode hierboven in. Een QR-code mag ook.', qrExtra: 'Of scan de QR-code. Deze link heeft de klascode er al in:',
    shareQ: 'Antwoorden van deze klas zonder namen delen met Escape 18?', shareDoubt: 'Twijfelt u? Kies Nee.', shareGain: 'Kiest u Ja, dan krijgt u na de les een klasrapport met de resultaten van uw klas, zonder namen.', shareWhat: 'Escape 18 ontvangt dan alleen de antwoorden die de tweetallen kiezen, hoe lang ze erover doen en hoeveel hints ze nemen. Nooit namen. Na de stop ziet u de resultaten van de hele klas samen, als het delen lukt. Lukt dat niet? Tel dan met handopsteken.',
    shareNoNote: 'Nee: er wordt uit deze klas niets verstuurd. De klascode bestaat dan uit vijf cijfers. Daaraan herkent elk leerlingscherm dat. Uw feedback onderaan gaat alleen mee als u die zelf verstuurt en bevestigt.', shareLocked: 'De les is gestart. Wilt u uw keuze veranderen? Kies Nieuwe klascode.',
    chooseFirst: 'Kies eerst hierboven Ja of Nee. Dan krijgt u een klascode, een link en een QR-code.',
    licenceA: 'Lesmateriaal: ', licenceName: 'CC BY-NC-SA 4.0', licenceB: '. Gratis gebruiken en aanpassen, niet commercieel, met naamsvermelding.', licenceUrl: 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.nl',
    disclaimer: (c, v) => `Educatief materiaal, geen financieel of juridisch advies. Gecontroleerd op ${c}; regels en bedragen kunnen na ${v} veranderen.`,
    outdated: 'Let op: sommige bedragen kunnen verouderd zijn.',
    paperBtn: 'Kamers op papier (leerlingen)', paperKeyBtn: 'Antwoorden (docent)', paperNote: 'Geen laptops? Print Kamers op papier (leerlingen): de kamers en vragen voor de tweetallen, zonder antwoorden en zonder de code. Print Antwoorden (docent) één keer voor uzelf. Op papier is er geen tip bij een fout antwoord: loop rond. Er wordt dan niets verstuurd.', paperKeyH: 'Antwoorden per kamer', paperKeyWarn: 'Alleen voor de docent. Deel deze pagina niet uit.', paperKeyCode: 'Code van het slot',
    paperIntro: 'Werk met z\'n tweeën. Lees de documenten, kruis het antwoord aan en schrijf per kamer het cijfer op. Je docent heeft de antwoorden.', paperAnswer: 'Antwoord:', paperMulti: 'Kruis alle goede antwoorden aan.',

    within: 'binnen', srcLabel: 'Bron:', srcH: 'Bronnen', srcChecked: d => `gecontroleerd op ${d}`, teacherNoteH: 'Voor de docent',
    notTranslated: 'Deze les is nog niet vertaald. De opdrachten staan in het Nederlands.',
    kind: { letter: 'Brief', table: 'Overzicht', chat: 'Berichten', listing: 'Advertentie', contract: 'Contract' },
    hardWords: 'Moeilijke woorden', letterFrom: f => 'Brief van ' + f, chatFrom: f => 'Berichten van ' + f, listingOf: f => 'Advertentie: ' + f, me: 'Jij',
    notYet: 'nog niet', digitsLabel: 'Cijfers voor het slot', 
    hudLock: 'Het slot', allDone: 'Alle kamers klaar', roomOf: (i, n) => `Kamer ${i} van ${n}`,
    consent: 'Escape 18 bewaart alleen welke antwoorden de klas kiest, nooit namen. Zo wordt de les beter.', privacyMore: 'Lees meer over privacy',
    klasIs: 'Klas', klasLabel: 'Klascode', klasHelp: 'Staat op het bord. Geen code? Laat het vak leeg.', klasErr: 'Deze code klopt niet. Kijk nog eens op het bord, of laat het vak leeg.',
    eyebrowStart: (n, m) => `Escape 18 · ${n} kamers · ongeveer ${m} minuten`, roomsList: 'De kamers', lockItem: n => `Het slot met ${n} cijfers`,
    howTitle: 'Zo werkt het', rules: ['Speel met z\'n tweeën op één scherm. Overleg bij elke vraag.', 'Fout? Je krijgt een tip en je mag het nog een keer proberen.', 'Het telt hoeveel vragen je in één keer goed hebt, niet hoe snel je bent.', 'Lees rustig: je docent let op de tijd. Kom je er niet uit? Neem een hint.', 'Elke kamer geeft een cijfer. Schrijf het op. Met alle cijfers open je het slot.'],
    start: 'Start', forTeacher: 'Voor de docent', teacherHint: 'Docent? Open de docentlink uit het docentblad of de pilotmail.',
    checkStart: 'Startcheck', checkEnd: 'Eindcheck', checkStartH: 'Wat weet je al?', checkEndH: 'Wat weet je nu?',
    checkStartLead: 'Beantwoord deze vragen samen, voordat jullie de kamers in gaan. Jullie zien nog niet wat goed is. Gok gerust.', checkEndLead: 'Dezelfde vragen als aan het begin, in een andere volgorde. Daarna zien jullie wat er goed was, voor en na.',
    chkErr: 'Kies bij elke vraag een antwoord.', done: 'Klaar',
    roomN: i => 'Kamer ' + i, firstQ: 'Naar de eerste vraag', qOf: (i, n) => `Vraag ${i} van ${n}`,
    good: 'Goed!', goodNow: 'Goed, nu wel!', rightAns: 'Het goede antwoord', nextQ: 'Volgende vraag', toDigit: 'Naar het cijfer van deze kamer',
    notGood: 'Nog niet goed.', showSpot: 'Toon waar het staat', toDocs: n => n === 1 ? 'Bekijk het document' : 'Bekijk de documenten', toQ: 'Terug naar de vraag', introAgain: 'Lees de intro van deze kamer nog eens', rulesH: 'Regels', ruleH: 'Regel', ruleN: n => `Regel ${n}:`, tableScroll: x => `${x} (schuif opzij voor de hele tabel)`,
    ansSheetH: 'Antwoordblad', hint: 'Hint:', hintBtn: 'Hint', tried: 'Al geprobeerd: ',
    answers: 'Antwoorden', answersMulti: 'Antwoorden, kies er een of meer', multiErr: 'Kies eerst een of meer antwoorden.', check: 'Controleer', and: ' en ',
    yourAnswer: 'Jullie antwoord', inUnit: u => ` (in ${u})`, numErr: 'Typ alleen een getal, bijvoorbeeld 1250 of 12,50.',
    found: 'Gevonden!', thisDigit: 'Dit is het cijfer', writeDown: 'Schrijf op:', remember: 'Dit neem je mee', toLock: 'Naar het slot', nextRoom: 'Naar de volgende kamer',
    clueRetry: 'Lees de aanwijzing nog eens en kijk in de documenten.', yourDigits: 'Jullie cijfers', yourDigit: 'Jullie cijfer', digitOnly: n => n > 1 ? `Typ alleen de ${n} cijfers.` : 'Typ alleen het cijfer.', roomDone: 'Kamer klaar!',
    clueLead: n => n > 1 ? `Jullie ${n} cijfers voor het slot zijn ` : 'Jullie cijfer voor het slot is ',
    lockTitle: 'Open het slot', lockIntro: 'Zet de cijfers van de kamers achter elkaar, in de volgorde van de kamers.', digitN: i => 'Cijfer ' + i, lockGroup: 'Code van het slot',
    lockErr: 'Dat is niet de code. Controleer elk cijfer.', lockOpen: 'Open het slot', lockFound: 'Dit zijn de cijfers per kamer:',
    roomItem: (i, t) => `Kamer ${i}: ${t}`, nDigits: n => n > 1 ? n + ' cijfers' : '1 cijfer',
    won: 'Het slot is open!', statHints: 'Hints', statFirst: 'In één keer goed', statFirstNote: 'zonder hint', statFirstOf: (a, b) => `${a} van ${b} gemaakte vragen`,
    chkTitle: 'Jullie start- en eindcheck', beforeAfter: (a, b, c, d) => `Voor: <b>${a} van ${b}</b> goed. Na: <b>${c} van ${d}</b> goed.`,
    colQ: 'Vraag', colRight: 'Goed antwoord', colBefore: 'Voor', colAfter: 'Na', ok: 'goed', wrong: 'fout',
    takeTitle: 'Dit neem je mee', talkTitle: 'Praat erover met je buur', planTitle: 'Mijn plan', planIntro: 'Kies elk een moment en wat je dan doet. Zeg je plan tegen je buur.',
    planCard: (w, t) => `Als ${w}, dan ${t}.`, planNote: 'Dit plan blijft alleen op dit scherm. Het wordt niet verstuurd en niet bewaard. Maak een foto of print het als je het wilt houden.',
    printPlan: 'Print mijn plan', planAgain: 'Maak een ander plan', when: 'Als ...', then: 'dan ...', own: 'Of schrijf zelf wat je dan doet', ownHelp: 'Dit blijft op dit apparaat. Het wordt nergens heen gestuurd.',
    planErr: 'Kies een "als" en een "dan", of schrijf zelf wat je dan doet.', makePlan: 'Maak mijn plan',
    detailH: 'Achtergrond en bronnen bij deze kamer', faqH: 'Dit wordt vaak gevraagd', mboAsk: 'Vraag aan de klas:', mboSrc: 'Bronnen:',
    slipTitle: 'Mijn volgende stap', slipBtn: 'Print de papiertjes',
    revealH: 'Zo kom je bij dit werk', bbBtn: 'Print beroepenblad', bbTitle: 'Beroepenblad',
    bbNote: label => `Werken tweetallen op papier? ${label}: één A4 per tweetal. Daarop staat per kamer welk beroep het was en hoe je er komt. Er wordt niets bewaard of verstuurd.`,
    slipNote1: (label, copies) => `${label}: één per A4. Kies bij het printen het aantal exemplaren: voor 30 leerlingen ${copies}. Er wordt niets bewaard of verstuurd.`,
    hideKernH: 'Niet op het bord: beroep en route',
    slipNote: (n, copies) => `Eén A4 met ${n} ${n === 1 ? 'strookje' : 'strookjes'}, met kniplijnen. Kies bij het printen het aantal exemplaren: voor 30 leerlingen ${copies}. Er wordt niets bewaard of verstuurd.`,
    slipPaper: 'Vul je strookje op papier in.', slipPaperMore: 'Dit staat erop:',
    slipScreenNote: 'Dit wordt niet opgeslagen en niet verstuurd.', slipScreenMore: 'Het blijft alleen op dit scherm. Schrijf het ook op je strookje of maak een foto, want als je dit scherm sluit, is het weg.',
    pfbThanks: '<b>Dank je!</b> Zo wordt de les beter.', pfbTitle: 'Wat vonden jullie ervan?', fun: 'Hoe leuk was de les?', funLo: 'niet leuk', funHi: 'heel leuk',
    learned: 'Hoeveel hebben jullie geleerd?', learnedLo: 'niets', learnedHi: 'heel veel', ofFive: v => `${v} van 5`, send: 'Verstuur', pfbNote: 'Alleen jullie tikken worden verstuurd, zonder namen.', restart: 'Opnieuw beginnen',
    // teacher
    qrLabel: 'QR-code met de link naar deze les', link: 'Link: ',
    fileNote: 'Dit is een bestand op deze computer, geen webadres. Een QR-code werkt alleen met een webadres. Leerlingen openen dan zelf de les en typen de klascode in.',
    shareLine: 'Resultaten zonder namen delen met Escape 18: ', on: 'aan', off: 'uit', privacy: 'Privacy',
    shareNoConfig: 'In deze versie is delen niet ingesteld. Er wordt niets verstuurd.', shareOffNote: 'Uit: de klascode blijft staan, maar er wordt niets verstuurd uit deze klas. De link voor leerlingen eindigt nu op &log=0.',
    digitForLock: 'Cijfer voor het slot',
    // Paper digit line (stem G4 E8): "Cijfer 1 van het slot: <clue>"; the clue's own "Het 1e cijfer (van het slot):" goes, "Typ ..." becomes "Schrijf ... op".
    paperDigit: (k, n) => n === 1 ? `Cijfer ${k} van het slot` : n === 2 ? `Cijfers ${k} en ${k + 1} van het slot` : `Cijfers ${k} tot en met ${k + n - 1} van het slot`,
    paperClue: x => x.replace(/^Het \d+e cijfers?(?: van het slot)?(?::| is)\s+/, '').replace(/(^|[.?!]\s+)Typ ([^.?!]+)\.\s*$/, '$1Schrijf $2 op:').replace(/(^|[.?!]\s+)Typ ([^.?!]+)\./g, '$1Schrijf $2 op.'),
    timer: 'Klastimer', chooseTime: 'Kies de tijd', min: d => d + ' min', pause: 'Pauze', resume: 'Verder', startTimer: 'Start de timer', reset: 'Opnieuw',
    fbH: 'Hoe ging de les?', fbLead: 'Vul dit in na de les. Zo wordt Escape 18 beter. Het kost ongeveer een minuut. Alleen de eerste twee vragen zijn verplicht.', fbAgain: 'Zou u deze les nog eens geven?', fbJa: 'Ja', fbTwijfel: 'Twijfel', fbNee: 'Nee',
    fbUsed: 'Hoeveel van de les hebt u gebruikt?', fbHeel: 'De hele les', fbKort: 'Een korte versie', fbDeels: 'Een deel', fbPupils: 'Aantal leerlingen (mag leeg blijven)', fbMinutes: 'Hoeveel minuten duurde de les? (mag leeg blijven)',
    noNames: 'Noem geen namen van leerlingen of collega\'s.', fbWorked: 'Wat werkte goed?', fbNotworked: 'Wat zou u de volgende keer anders willen?', max500: 'Hooguit 500 tekens.',
    fbErr: 'Vul de eerste twee vragen in: nog eens geven en hoeveel u hebt gebruikt.', sendNoConfig: 'In deze versie is versturen niet ingesteld. Er wordt niets verstuurd.',
    fbWhere: 'Uw feedback gaat naar Escape 18, los van uw keuze over de antwoorden van de klas. E-mailadressen en telefoonnummers worden weggehaald. De tekst in de tekstvakken wordt 90 dagen na ontvangst gewist.', fbSend: 'Verstuur feedback', fbNeeNote: 'U koos Nee bij delen. Uw feedback gaat alleen naar Escape 18 als u dat hieronder bevestigt. De klascode van deze klas gaat dan mee.', fbNeeOk: 'Ja, verstuur mijn feedback naar Escape 18.', fbNeeErr: 'U koos Nee bij delen. Zet het vinkje als uw feedback toch naar Escape 18 mag.', fbPay: 'Zou uw school voor extra\'s (klasrapporten, impactrapport, voorrang op nieuwe lessen) iets willen betalen? (mag leeg blijven)', fbPay150: '150 euro per jaar', fbPay300: '300 euro per jaar', fbPayNiet: 'Niet', fbPayWeet: 'Weet ik niet', gateLead: 'Tik op Toon waar het staat en lees die plek goed. Daarna kun je het goede antwoord zien.', gateNoSpot: 'Lees de regels en het document nog eens goed. Daarna kun je het goede antwoord zien.', gateFirst: 'Tik eerst op Toon waar het staat.', gateWait: 'Lees eerst. Over 8 seconden kun je het antwoord zien.', gateShow: 'Toon het goede antwoord', gotDigit: 'gevonden', ctlTag: '(controlevraag over een ander onderwerp, telt niet mee. Geef dit antwoord pas na de Terugblik.)', ctlPupil: '(extra vraag, telt niet mee)', pStopLead2: 'De tijd is om. Ga door naar de eindcheck.', pStopLead2NoCheck: 'De tijd is om. Ga door naar het eindscherm.', ctlLine: (a, b) => `Extra vraag (hoorde niet bij deze les): vóór ${a == null ? '-' : a ? 'goed' : 'fout'}, ná ${b == null ? '-' : b ? 'goed' : 'fout'}. Je docent vertelt het antwoord later.`, strookH: 'Voor de klasstrook', strookLine: (a, b, x, y) => `Lesvragen vóór: 3 of 4 goed: ${a ? 'ja' : 'nee'}. Ná: ${b ? 'ja' : 'nee'}.` + (x == null && y == null ? '' : ` Extra vraag vóór: ${x ? 'goed' : 'fout'}. Ná: ${y ? 'goed' : 'fout'}.`), hardQ: 'Wat was het lastigst?', hardOpt: '(mag je overslaan)', hards: { uitleg: 'De opdracht was niet duidelijk', regels: 'De regels of wetten zelf', rekenen: 'Het rekenen', samen: 'Samenwerken op één scherm', techniek: 'De laptop of het internet', niets: 'Niets, het was makkelijk' }, buddy: 'Zeg tegen je maatje één ding dat je onthoudt.', pfbDone: 'Je antwoorden zijn klaar. Je docent hoeft hier niets voor te doen.', syncOk: 'Delen: verbonden.', syncBad: 'Delen lukt nu niet: kies Nee, speel door en tel met handopsteken.', syncWait: 'Delen: verbinden ...', typedNote: 'Leerlingen krijgen geen melding als de tijd om is. Zeg zelf: stop, en tik op We stoppen.', repMailBtn: 'Mail mijzelf de rapportlink', repMailSubj: x => `Klasrapport: ${x}`, repMailBody: (x, u) => `Het klasrapport van ${x}:\n${u}\n\nHet rapport toont alleen getallen voor de hele klas, zonder namen.`, verLine: v => `Lesversie ${v}.`, verChanges: 'Wat is er veranderd?', vsVer: v => `Lesversie: ${v}`, fbSecond: 'Wat hebt u nodig om deze les een tweede keer te geven?', fbSecondOpts: [['', 'Kies (mag leeg blijven)'], ['niets', 'Niets, ik kan het zo opnieuw doen'], ['tijd', 'Meer tijd in het rooster'], ['ict', 'Laptops of wifi die werken'], ['aanpassing', 'Een aanpassing aan mijn klas of vak'], ['akkoord', 'Akkoord van mijn sectie of leiding'], ['anders', 'Iets anders']], fbColleague: 'Wie op uw school zou dit ook willen gebruiken?', fbColleagueOpts: [['', 'Kies (mag leeg blijven)'], ['mentoren', 'Andere mentoren'], ['vak', 'Collega\'s van mijn vak'], ['lob', 'De LOB-coördinator'], ['sectie', 'Een andere sectie'], ['niemand', 'Niemand'], ['weetniet', 'Weet ik niet']], codeCheck: c => `Klascode ${c}: staat dit op het bord?`, stopNotAll: 'Het slot gaat pas open als jullie alle kamers af hebben. Tik hieronder op de knop om verder te gaan.', roomsDone: (k, n) => `Jullie haalden ${k} van de ${n} kamers.`, swap: 'Wissel nu: wie leest voor, wie klikt?', quickH: 'Snel klaar?', quickNote: 'Schrijf je antwoord samen op. Je docent bespreekt het.', quickTH: 'Snel klaar? (voor tweetallen die klaar zijn)', quickQ: 'Vraag:', quickA: 'Antwoord:', fbDecOpts: [['', 'Kies (mag leeg blijven)'], ['teamleider', 'Teamleider'], ['sectie', 'Sectie'], ['directie', 'Directie'], ['ict', 'ICT'], ['weetniet', 'Weet ik niet']],
    fbDecider: 'Wie beslist dat op uw school? (mag leeg blijven)', fbDeciderNote: 'Kies een functie. Er komt geen naam in.', fbQuote: 'Olivier mag mij later per e-mail vragen of hij een zin van mij mag gebruiken. Dit is nog geen toestemming om iets te publiceren.', fbShare: 'Kent u een collega voor wie dit nuttig is? Deel de les:', fbShareLink: 'Mail de les naar een collega', fbShareSubj: L => 'Gratis les: ' + L, fbShareBody: (L, u) => 'Misschien iets voor jouw klas: ' + L + ', een gratis les van Escape 18. Leerlingen hebben geen account nodig.\n\n' + u, fbSent: '<b>Dank u wel!</b> Uw feedback wordt naar Escape 18 verstuurd.', fbOffline: '<b>U bent offline.</b> Uw feedback wordt verstuurd zodra u weer online bent.', radioHint: 'Kies met de pijltjestoetsen of klik.',
    sheetTitle: t => t + ': antwoordblad', sheetCode: c => `Escape 18. Code van het slot: <b>${c}</b>`, colAns: 'Antwoord', colWhy: 'Waarom', chkHead: 'Start- en eindcheck',
    classCode: 'Klascode', newCode: 'Nieuwe klascode (nieuwe klas)', lookQ: 'Eerst rondkijken?', lookLes: 'Lees de lespagina', lookRest: 'of probeer het leerlingscherm. Tik pas in de klas op Start de les.', startLesson: 'Start de les', startNote: 'Tik op Start de les. Dan ziet u de klascode, de korte link en een QR-code voor de leerlingen.', audMore: 'Meer over deze les',
    toPupil: 'Naar het leerlingscherm', tSub: (m, lv) => `Escape 18 · ${lv || 'havo en vwo'} · tweetallen · ${m} minuten`, startTitle: 'Zo begin je',
    steps: ['Ga naar de korte link hierboven.', 'Typ de klascode in.', 'Speel met z\'n tweeën op één scherm en tik op Start.'],
    planH: 'Lesplan', goal: 'Leerdoelen:', colMin: 'Min', colWhat: 'Wat', colHow: 'Hoe', colLessonMin: 'Lesminuut', colDur: 'Duur', planRange: (a, b) => `${a} tot ${b}`, planDur: n => `${n} min`, planMoment: 'moment', planTotal: n => `Totaal: ${n} minuten.`, tipH: 'Tip voor de docent', careH: 'Let op', careTop: n => `Let op (${n} ${n === 1 ? 'punt' : 'punten'})`, needs: 'Nodig:', print: 'Print het antwoordblad', discussH: 'Nabespreken per kamer', core: 'Kern',
    showAnswers: 'Toon antwoorden', lockCode: 'Code van het slot:', closeH: 'Afsluiten', debriefNote: 'De tweetallen zien deze vragen op hun eindscherm:', teacherTitle: 'Voor de docent: ',
    noscript: 'Deze les werkt alleen met JavaScript aan.',
    // answers hidden from the board, stopping the escape, recap on the digit screen
    keyWarn: 'Niet tonen op het bord', keyWarnLong: 'Niet tonen op het bord. Open dit alleen op uw eigen scherm, of als het bord uit staat.', allAnswersH: 'Alle antwoorden en de code van het slot',
    formN: f => 'Vorm ' + f, perRoomH: 'Per kamer: kern en antwoorden', withinCard: w => `Dat doe ik binnen ${w}.`,
    stopBtn: 'Stop de escape', stopUndo: 'Verder met de escape', stopNote: 'De schermen van de leerlingen stoppen niet vanzelf. Zeg: tik op We stoppen.', stopH: 'De escape is gestopt',
    stopBoard: ['Tik op We stoppen, onderaan je scherm.', 'Hebben jullie alle cijfers? Typ ze in. Anders: tik op Naar de eindcheck.', 'Maak daarna de eindcheck en je plan.'],
    stopBoardNoCheck: ['Tik op We stoppen, onderaan je scherm.', 'Hebben jullie alle cijfers? Typ ze in. Anders: tik op Naar het eindscherm.', 'Maak daarna je plan.'],
    stopTeacher: 'Lees de code van het slot niet voor, anders kan een volgende klas het slot openen zonder te spelen.',
    weStop: 'We stoppen', weStopAsk: 'Zegt je docent dat de tijd om is?', weStopSure: 'Weet je het zeker? Je docent zegt wanneer je stopt.', weStopYes: 'Ja, we stoppen', weStopNo: 'Nee, we gaan door', timeUp: 'De tijd is om.', timeUpText: 'Rustig afronden. Tik op We stoppen als je docent dat zegt.',
    pStopH: 'Jullie stoppen met de escape', pStopLead: 'Goed gewerkt! Hebben jullie alle cijfers van het slot? Typ ze dan hieronder.',
    pStopSkip: 'Naar de eindcheck', pStopSkipNoCheck: 'Naar het eindscherm', pStopOr: 'Niet alle cijfers? Dat geeft niet. Ga meteen verder.', pStopBack: 'Terug naar de escape',
    wonStop: 'Goed gewerkt!', wonStopNote: 'De tijd was om, dus jullie zijn eerder gestopt. Kijk hieronder wat je meeneemt.',
    recapH: 'Kijk terug: de vragen van deze kamer',
    // persona QA 7 Nov: progress kept on reload, the lock-open moment, the gate before the answers, the loading line
    resumeH: 'Je was al bezig', resumeText: w => `Op dit apparaat staat een escape die nog niet klaar is: ${w}. Ga verder waar je was, of begin opnieuw.`, resumeGo: 'Verder waar je was', resumeNo: 'Opnieuw beginnen',
    resumeAtCheckStart: 'bij de startcheck', resumeAtCheckEnd: 'bij de eindcheck', resumeAtLock: 'bij het slot', resumeAtRoom: (n, x) => `in kamer ${n}, ${x}`, resumeAtQ: (n, x, q) => `in kamer ${n}, ${x}, vraag ${q}`,
    openLead: 'Goed gedaan! Zo meteen de eindcheck.',
    // Route 18 v1.1 "nauwkeurigheid telt" (only with the lesson field accuracy, B1 to B10)
    accRules: s => ['Speel met z\'n tweeën op één scherm. Overleg bij elke vraag.', 'Heb je een vraag in één keer goed? Dan krijg je een ster. Meer sterren is een hogere rang: brons, zilver of goud.', `Fout? Lees eerst ${s} seconden de regel. Daarna kies je opnieuw.`, 'Vast? Neem een hint. Een hint kost wel de ster. Snelheid telt niet mee: je docent let op de tijd.', 'Elke kamer geeft een cijfer. Schrijf het op. Met alle cijfers open je het slot.'],
    accProjRules: s => ['Speel met z\'n tweeën op één scherm.', 'In één keer goed? Dan krijg je een ster.', `Fout? Eerst ${s} seconden lezen, dan opnieuw kiezen.`, 'Vast? Neem een hint. Die kost de ster.', 'Schrijf elk cijfer op.'],
    accOf: (a, b) => `${a} van ${b}`, accStarsSub: 'in één keer goed', accStarsSr: (a, b) => `Sterren: ${a} van ${b} vragen in één keer goed.`,
    accStarGot: 'Een ster erbij!', accHintCost: 'Een hint kost de ster van deze vraag.', accSpotCost: 'Dit telt als hint.',
    accRead: s => 'Lees eerst de regel.', accReadGo: 'Kies nu opnieuw.',
    accRankKicker: 'Escape 18 · slot gekraakt', accRankH: 'Rang', accRank: { goud: 'Goud', zilver: 'Zilver', brons: 'Brons' },
    accRankLine: (a, b) => `${a} van ${b} in één keer goed`, accRankLineStop: (a, b) => `${a} van ${b} gemaakte vragen in één keer goed`,
    accRankKey: (g, z) => `Goud vanaf ${g} sterren, zilver vanaf ${z}, anders brons.`,
    accOpenLead: 'Laat jullie kaart zien aan je docent. Daarna doen jullie de eindcheck.', accRankSay: (k, a, b) => `Jullie rang is ${k}, met ${a} van ${b} vragen in één keer goed.`,
    accStuck: s => ['Wijs op de knop Hint bij de vraag. Een hint kost de ster van die vraag.', `Fout? Het tweetal krijgt een tip en leest eerst ${s} seconden. Daarna kiest het opnieuw. Toon waar het staat wijst de plek aan en telt als hint.`, 'Weer fout? Dan leest het tweetal eerst de plek waar het staat. Na 8 seconden kan het het goede antwoord zien, met uitleg.', 'Zet de antwoorden niet op het bord. Ze staan op uw geprinte antwoordblad.'],
    accProjAfter: 'Eindcheck, daarna Snel klaar?', accProjNote: m => `Richttijd: ${m} minuten per kamer. Daarna de eindcheck en de vraag Snel klaar? op het eindscherm. De klastimer loopt door. Met Esc gaat u terug naar het docentenscherm.`,
    keyGate: 'Dit is voor de docent. Laat dit niet aan leerlingen zien.', keyGateBtn: 'Ik ben de docent: toon de antwoorden', keyGateLabel: 'Alleen voor de docent',
    loading: 'Laden…',
    // v3 (7 Nov 2026): Klasresultaten (backend-v2/CLIENT_SPEC.md section 2), this device's record (section 3)
    resH: 'Klasresultaten', resWait: 'Klasresultaten laden...', resStart: (n, title) => `Begin bij kamer ${n}, ${title}: daar ging het minst vaak in één keer goed.`,
    resDone: (a, b) => `${a == null ? 'Minder dan 3' : a} van ${b} tweetallen klaar.`, resFewRoom: 'Minder dan 3 tweetallen begonnen aan deze kamer.', resHard: 'Lastigste vraag:', resHardPct: p => `${p}% had het in één keer goed.`,
    resWrong: 'Meest gekozen fout antwoord:', resWrongN: n => n == null ? '(minder dan 3 tweetallen)' : n === 1 ? '(1 tweetal)' : `(${n} tweetallen)`, resEmpty: 'Nog geen antwoorden.',
    resCheck: (s, e, max) => `Startcheck gemiddeld ${s} van ${max}. Eindcheck gemiddeld ${e} van ${max}.`,
    resFoot: time => `Alleen de hele klas samen, nooit per tweetal. Bijgewerkt om ${time}.`,
    resFew: 'Nog te weinig tweetallen voor een samenvatting. Er zijn er minstens 3 nodig. Dit scherm probeert het elke 20 seconden opnieuw.',
    resErr: 'De klasresultaten zijn nu niet te laden. Gebruik de vragen bij Nabespreken per kamer hieronder.',
    resNo: 'U koos Nee bij delen. Daarom zijn er geen klasresultaten. Gebruik de vragen bij Nabespreken per kamer hieronder.',
    resRefresh: 'Vernieuw de klasresultaten',
    devNote: 'Dit apparaat onthoudt welke lessen u hier startte. Dat blijft op dit apparaat.', devForget: 'Vergeet dit apparaat',
    // end check: confidence per question (optional), end screen: topic wish (optional)
    confQ: 'Hoe zeker zijn jullie?', confOpt: 'Niet verplicht.', confs: ['Gok', 'Een beetje', 'Heel zeker'],
    wishQ: 'Over welk onderwerp willen jullie hierna een les?', wishOpt: 'Niet verplicht. Kies er één.',
    wishes: { zorgverzekering: 'Een zorgverzekering kiezen', abonnementen: 'Abonnementen en kleine lettertjes', verzekeringen: 'Andere verzekeringen, zoals voor schade of op reis', belasting: 'Belasting en toeslagen', budget: 'Rondkomen met je geld', anders: 'Iets anders',
      studiekeuze: 'Een studie of opleiding kiezen', studiefinanciering: 'Studiefinanciering en DUO', wonen: 'Op kamers: huren en huurtoeslag', werk: 'Je eerste baan en je loonstrook' },
    // teacher kit: Klaar in 15 minuten, Probleem?, Projectiemodus, Lesverslag, timer at 00:00
    tOver: 'De tijd is om: stop de escape.',
    qsH: 'Klaar in 15 minuten', qsLead: 'Vijf stappen om de les voor te bereiden. Een klok houdt de voorbereidingstijd bij. U ziet die terug in het lesverslag op dit scherm.',
    qsLocal: 'De voorbereidingstijd blijft alleen op dit scherm. Er wordt niets bewaard of verstuurd.', qsTimeK: 'Voorbereidingstijd', qsStart: 'Start', qsPause: 'Pauze', qsGo: 'Verder', qsReset: 'Opnieuw',
    qsStep: n => `Stap ${n}`, qsStatus: (a, b) => `${a} van ${b} stappen klaar.`, qsFin: m => `Klaar. Voorbereiding: ${m} ${m === 1 ? 'minuut' : 'minuten'}.`, qsOpenPupil: 'Open het leerlingscherm', qsToProj: 'Naar de Projectiemodus',
    qsSteps: [['plan', 'Lees het lesplan en de kern per kamer', 'Het lesplan staat hieronder. Onder Nabespreken per kamer staat bij elke kamer de kern. Daarmee leidt u het gesprek na de stop.'],
      ['print', 'Print het antwoordblad', 'Op het antwoordblad staan de antwoorden en de code van het slot. Lees de code niet voor en zet het blad niet op het bord, anders kan een volgende klas het slot openen zonder te spelen.'],
      ['paper', 'Print Kamers op papier als reserve', 'Werkt het internet of een laptop niet? Dan werken tweetallen op papier. Geen reserve nodig? Vink deze stap dan zelf aan.'],
      ['link', 'Test de link', 'Open het leerlingscherm in een nieuw tabblad. Ziet u het startscherm van de les? Dan werkt de link. Deze test verstuurt niets.'],
      ['board', 'Start de les en zet het bord in Projectiemodus', 'Kies Ja of Nee bij de vraag over delen en tik op Start de les. Zet dan het bord in Projectiemodus: groot, met de klascode, de QR-code en de timer.']],
    probH: 'Probleem?', probBtn: 'Probleem?', pending: n => n === 1 ? '1 resultaat nog niet verstuurd' : `${n} resultaten nog niet verstuurd`,
    probs: [['join', 'Leerlingen komen niet in de les', ['Laat ze de korte link precies overtypen. Of laat ze de QR-code scannen.', 'Klopt de klascode niet? Leerlingen laten het vak leeg en tikken op Start. De les werkt ook zonder klascode. Hun antwoorden tellen dan niet mee in de klasresultaten.', 'Werkt de link op één laptop niet? Laat dat tweetal meedoen met een ander tweetal: met z\'n vieren op één scherm.']],
      ['log', 'Het delen van antwoorden lukt niet', ['Zonder delen werkt de les precies hetzelfde. Voor de leerlingen gaat er niets mis.', 'Blokkeert het schoolnetwerk het versturen? Dan komen de antwoorden niet aan. Tel met handopsteken en gebruik de exittickets.', 'U ziet dan na de stop geen klasresultaten. Vraag welke kamer het lastigst was en gebruik de vragen bij Nabespreken per kamer.']],
      ['paper', 'Geen internet of geen laptops', ['Wie de les al open heeft, speelt gewoon door. Laat ze de pagina niet verversen.', 'Geen laptops? Print Kamers op papier (leerlingen), één per tweetal. Print Antwoorden (docent) één keer voor uzelf. Op papier wordt niets verstuurd.', 'Op papier is er geen tip bij een fout antwoord. Loop rond en help waar het nodig is.']],
      ['ready', 'Een tweetal is al klaar', ['Laat het de vraag Snel klaar? op het eindscherm doen. Het antwoord staat bij Antwoorden.', 'Daarna bespreekt het de vragen onder Praat erover met je buur en vult het alvast het papiertje in.', 'Laat het geen ander tweetal voorzeggen.']],
      ['timer', 'Timer kwijt of scherm dicht', ['Open het docentenscherm opnieuw met dezelfde link. Binnen 3 uur staan dezelfde klascode en een lopende timer er nog.', 'Tik niet op Nieuwe klascode.', 'Telt de timer niet meer? Zet hem opnieuw op de tijd die nog over is.']],
      ['typo', 'Een tweetal typte de klascode verkeerd', ['Na Start ziet het tweetal de klascode op zijn scherm. Laat het die vergelijken met het bord.', 'Een tikfout geeft geen melding: de les werkt gewoon, maar de antwoorden tellen niet mee in de klasresultaten.', 'De klascode heeft geen letter O en geen cijfer 0. Typ hem in hoofdletters zonder spaties.']],
      ['stuck', 'Een tweetal zit vast', ['Wijs op de knop Hint bij de vraag.', 'Fout? Het tweetal krijgt een tip, ziet waar het antwoord staat en mag het nog een keer proberen. Is het dan weer fout, dan leest het eerst de plek waar het staat; na 8 seconden kan het het goede antwoord zien, met uitleg.', 'Zet de antwoorden niet op het bord. Ze staan op uw geprinte antwoordblad.']],
      ['lock', 'Het slot gaat niet open', ['Het slot zegt dat het nog niet opengaat. Kijk of de cijfers in de volgorde van de kamers staan.', 'Na drie foute codes laat het slot per kamer het cijfer zien.']]],
    projBtn: 'Projectiemodus', projBack: 'Terug naar het docentenscherm', projEyebrow: m => `Projectiemodus · ${m} minuten`,
    projRules: ['Speel met z\'n tweeën op één scherm.', 'Fout? Je krijgt een tip en je mag het nog een keer proberen.', 'Het telt hoeveel vragen je in één keer goed hebt, niet hoe snel je bent.', 'Vast? Neem een hint.', 'Schrijf elk cijfer op.'],
    projStopAt: m => `stop op lesminuut ${m}`,
    projRoomsH: 'Kamers met richttijd', projUntil: c => `klaar bij ${c}`, projNote: 'Richttijd: de tijd van de escape gelijk verdeeld over de kamers. Met Esc gaat u terug naar het docentenscherm.',
    projNoteW: 'Richttijd: de tijd van de escape verdeeld over de kamers, naar de minuten per kamer in de les. Met Esc gaat u terug naar het docentenscherm.',
    projNoCode: 'Tik eerst op het docentenscherm op Start de les. Dan staan hier de klascode, de link en de QR-code.', projJoin: 'Ga naar', projJoinCode: 'en typ de klascode hierboven in.',
    vsH: 'Lesverslag', vsLead: 'Maak na de les een kort verslag voor uzelf, uw sectie of de school. Print het, of kies bij het printen Opslaan als pdf.',
    vsLocal: 'Het verslag blijft alleen op dit scherm. Er wordt niets bewaard of verstuurd. Noem geen namen van leerlingen.',
    vsDate: 'Datum', vsGroup: 'Klas of niveau', vsGroupHelp: x => `Bijvoorbeeld ${x || 'havo 5'}`, vsPupils: 'Aantal leerlingen', vsPrep: 'Voorbereiding in minuten', vsHard: 'Lastig volgens handopsteken', vsHardHelp: 'Aantal leerlingen per kamer. Niet verplicht.', vsNote: 'Wat viel u op?', vsNoteHelp: 'Eén of twee zinnen, zonder namen.',
    vsPrint: 'Print het lesverslag', vsPreview: 'Zo ziet het verslag eruit', vsResOn: 'In het verslag staan de klasresultaten hierboven: de hele klas samen, zonder antwoorden.', vsResOff: 'Nog geen klasresultaten op dit scherm. Ze komen na de stop, als u Ja koos en het delen lukt. Lukt dat niet? Tel dan met handopsteken.', vsResNee: 'U koos Nee bij delen, dus er komen geen klasresultaten. Tel met handopsteken.', vsResNone: 'Delen is niet ingesteld, dus er komen geen klasresultaten. Tel met handopsteken.',
    vsTitle: t => `Lesverslag Escape 18: ${t}`, vsLDate: d => `Datum: ${d}.`, vsLGroup: g => `Klas: ${g}.`, vsLPupils: n => `Leerlingen: ${n}.`, vsLPrep: n => `Voorbereiding: ${n} ${n === 1 ? 'minuut' : 'minuten'}.`,
    vsLRes: 'Klasresultaten (zonder namen, de hele klas samen):', vsLPairs: (p, e) => `Tweetallen: ${p}, aan het eind: ${e == null ? 'minder dan 3' : e}.`, vsLLock: (o, r) => `Slot open: ${o == null ? 'minder dan 3' : o} van ${r} tweetallen bij het slot.`, vsLLockFew: 'Bij het slot: minder dan 3 tweetallen.',
    vsLRoom: (n, title, a, b) => b == null ? `Kamer ${n}, ${title}: minder dan 3 tweetallen begonnen.` : `Kamer ${n}, ${title}: ${a == null ? 'minder dan 3' : a} van ${b} tweetallen klaar.`, vsLHard: (q, p) => `Lastigste vraag: ${q} (${p}% in één keer goed).`,
    vsLHands: 'Lastig volgens handopsteken:', vsLHand: (n, title, k) => `Kamer ${n}, ${title}: ${k} ${k === 1 ? 'leerling' : 'leerlingen'}.`, vsLNoHands: 'Lastig volgens handopsteken: niet geteld.',
    vsLNote: x => `Wat de docent zag: "${x}"`, vsLEnd: 'Er staan geen namen of antwoorden van leerlingen in dit verslag. Het is op dit apparaat gemaakt en niet verstuurd.',
    vsErrPupils: 'Vul bij het aantal leerlingen een getal van 1 tot en met 60 in.', vsErrPrep: 'Vul bij de voorbereiding 1 tot en met 120 minuten in.', vsErrHand: (title, max) => `Bij ${title}: vul 0 tot en met ${max} in.`,
    // site pages
    site: {
      brandSub: 'Klaar voor later',
      planSum: 'Ik ga dit geven', planWhen: 'Wanneer ongeveer?', planWhenOpts: [['deze week', 'deze week'], ['deze maand', 'deze maand'], ['later', 'later']], planLevel: 'Welk niveau?',
      planLevels: [['pro', 'praktijkonderwijs'], ['vmbo', 'vmbo'], ['havo', 'havo'], ['vwo', 'vwo'], ['mbo', 'mbo'], ['anders', 'anders']], planSend: 'Verstuur', planNeedWhen: 'Kies wanneer ongeveer.',
      planNote: 'Dit stuurt alleen naar Escape 18: welke les, wanneer ongeveer en welk niveau. Geen naam en geen school.', planThanks: 'Dank je wel. Veel plezier met de les!', open: 'Open de les', soon: 'Binnenkort', backHome: 'Terug naar Escape 18',
      indexTitle: 'Escape 18', indexDesc: 'Escape 18: gratis escape-lessen voor havo en vwo over wat er verandert als je 18 wordt.', eyebrow: 'Gratis lessen voor havo en vwo',
      lead: 'Escape 18 is een escape voor in de klas. Leerlingen van 16 tot 18 jaar oefenen met wat er verandert als je 18 wordt. Ze werken met z\'n tweeën op één scherm en lossen opdrachten op met echte soorten documenten, zoals een brief, een loonstrook of een huurcontract. Je eigen docent leidt de les. Leerlingen hebben geen account nodig.',
      test: 'Dit is een gratis testversie die ik nog verder ontwikkel. Gebruik en test hem gerust. Ik hoor graag wat werkte en wat niet.',
      lessons: 'De lessen', teachersH: 'Voor docenten: zo gaat een les van 45 minuten',
      teachersLead: 'Open een les met de docentlink (die eindigt op #docent). Daar vind je het lesplan, een klascode met QR-code, een klastimer, een antwoordblad om te printen en vragen voor het nabespreken.',
      steps: [['2 min', 'Klassikale start', 'Laat de tweetallen hun apparaat alvast aanzetten. Daarna gaat het scherm even dicht. Stel de klas een of twee open vragen over het onderwerp. Schrijf kort op het bord wat de klas al weet.'], ['2 min', 'Uitleg en inloggen', 'Zet het docentenscherm op het bord. Leerlingen openen de korte link of scannen de QR-code. Ze werken met z\'n tweeën op één scherm.'], ['2 min', 'Startcheck', 'Elk tweetal beantwoordt vier vragen en een controlevraag over een ander onderwerp. Ze zien nog niet wat goed is.'],
        ['22 min', 'Escape', 'Start de klastimer. Tweetallen lossen de kamers op en schrijven per kamer een cijfer op. Met alle cijfers openen ze het slot.'],
        ['minuut 28', 'Stop', 'Tik op Stop de escape. Iedereen stopt, ook wie nog niet klaar is. Lees de code van het slot niet voor. Tweetallen tikken op We stoppen.'],
        ['3 min', 'Eindcheck', 'Andere vragen over dezelfde regels. Elk tweetal ziet wat het goed had, voor en na.'],
        ['8 min', 'Nabespreken', 'Begin bij de kamer die het lastigst was. Op het docentenscherm staan gespreksvragen en de antwoorden.'], ['5 min', 'Afsluiten', 'Laat twee of drie leerlingen hun als-dan-plan hardop zeggen. Stel daarna de slotvraag en vul het korte feedbackformulier in.'],
        ['1 min', 'Reserve', 'Voor inloggen dat uitloopt, of een gesprek dat langer duurt.']],
      stopAt: m => `minuut ${m}`, stopRange: (a, b) => `minuut ${a} tot ${b}`,
      stepsNote: 'De minuten verschillen per les een beetje. Het precieze lesplan staat op het docentenscherm van elke les.',
      needs: 'Nodig: een laptop, tablet of telefoon per tweetal, pen en papier, en een digibord.', madeBy: 'Escape 18 begon als studentenproject van team Klaar voor Later (Erasmus Universiteit Rotterdam). Olivier Runge zet het nu voort als gratis testversie.', teacherSheet: 'Docentblad (PDF)',
      cards: { 'eerste-maand': ['Je eerste maand als 18-jarige', 'Je loonstrook nakijken, een brief van je zorgverzekeraar lezen, een nepbericht herkennen en op tijd aanmelden voor een vervolgopleiding.'],
        'op-kamers': ['Op kamers', 'Een kamer huren: een nepadvertentie herkennen, je huurcontract lezen, je inschrijven bij de gemeente en nagaan of je huurtoeslag krijgt.'], studiefinanciering: ['Studiefinanciering', 'Studiefinanciering aanvragen bij DUO, thuis of op kamers wonen, extra geld of lenen, en wat je later terugbetaalt.'] },
      contactNone: 'Vragen of feedback? Vul na de les het korte formulier in op het docentenscherm van de les.', contact: 'Vragen of feedback? Neem contact op: ',
      privTitle: 'Privacy · Escape 18', privDesc: 'Wat Escape 18 bewaart, wat nooit, waar, wie het ziet en hoe lang.', privEyebrow: 'Privacy', privH: 'Wat Escape 18 bewaart en wat niet',
      privIntro: 'Escape 18 is een gratis les in ontwikkeling, geen bedrijf. Escape 18 wil weten wat goed werkt in de les en wat niet. Daarom bewaart Escape 18 <b>zonder namen</b> welke antwoorden de klas kiest. Dat gebeurt alleen als de docent op het docentenscherm bij "Antwoorden van deze klas zonder namen delen met Escape 18?" kiest voor Ja. Kiest de docent Nee, dan wordt er niets verstuurd uit die klas. Ook de papieren versie stuurt niets.',
      whoH: 'Wie is verantwoordelijk', who: 'Olivier Runge, voor Escape 18. Escape 18 begon als studentenproject van team Klaar voor Later (Erasmus Universiteit Rotterdam). Olivier Runge zet het nu voort als gratis testversie, geen bedrijf.',
      storedH: 'Wat Escape 18 bewaart', colWhat: 'Wat', colWhen: 'Wanneer', colData: 'Welke gegevens',
      rows: [['Start van de les', 'De docent start de les (alleen bij Ja)', 'Welke les het is, hoeveel kamers die heeft en in welke taal.'], ['Start', 'Een tweetal begint', 'Dat er een tweetal begint, welke versie van de les en in welke taal.'],
        ['Start- en eindcheck', 'Na de check', 'Welke versie van de check (A of B), welke vragen goed waren en hoeveel, bijvoorbeeld 2 van de 3. Bij de startcheck ook of alles al goed was. Bij de eindcheck per vraag hoe zeker het tweetal was: gok, een beetje of heel zeker. Dat tikt het tweetal alleen aan als het wil.'], ['Antwoord', 'Na elke vraag', 'Welk antwoord het tweetal als eerste koos: een letter, een getal of een lijstje korte codes. Bij sorteren is dat per regel het gekozen vak, bij fouten aantikken de aangetikte regels. Er staat nooit getypte tekst in. Verder of het in één keer goed was, hoe vaak ze het probeerden, of ze een hint namen en hoeveel seconden de vraag duurde.'],
        ['Kamer', 'Na elke kamer', 'Hoeveel seconden de kamer duurde.'], ['Slot', 'Bij het slot', 'Of het slot openging en na hoeveel seconden.'],
        ['Mening', 'Aan het eind, als het tweetal dat wil', 'Twee tikken van 1 tot 5: hoe leuk de les was en hoeveel ze leerden. Als het tweetal wil ook één tik: over welk onderwerp het hierna een les wil, gekozen uit een vaste lijst.'], ['Einde', 'Aan het eind', 'Hoe lang de escape duurde.'],
        ['Feedback van de docent', 'Als de docent het formulier verstuurt', 'Of je de les nog eens geeft, hoeveel je ervan gebruikte, het aantal leerlingen, het aantal minuten, wat werkte en wat je anders wilt, wat je nodig hebt voor een tweede les en wie op je school het ook zou willen gebruiken (twee keuzelijsten, een functie en geen naam), en of Olivier je later mag vragen om een zin te gebruiken. Wat werkte en wat je anders wilt schrijf je zelf, zonder namen. E-mailadressen en telefoonnummers in je tekst worden automatisch weggehaald. De tekst in de tekstvakken wordt 90 dagen na ontvangst automatisch gewist.'],
        ['Ik ga dit geven', 'Als een docent op de startpagina bij een les op Ik ga dit geven tikt en het verstuurt', 'Welke les, wanneer ongeveer (deze week, deze maand of later) en welk niveau, bijvoorbeeld havo. Geen naam en geen school.'],
        ['Les opnieuw gestart', 'Als een docent een les start die op hetzelfde apparaat al eens op een eerdere dag gestart is (alleen bij Ja)', 'Dat het de 2e, 3e, 4e of 5e keer of vaker is, en of de vorige keer deze week, deze maand of langer geleden was.']],
      alsoStored: 'Bij elk van deze regels staan ook: de naam en versie van de les, de klascode en een willekeurige code voor deze ene keer spelen. De klascode is 5 tekens en wordt door het docentenscherm verzonnen. Koos de docent Ja, dan staan er letters in, bijvoorbeeld K7MQX. Koos de docent Nee, dan zijn het 5 cijfers, bijvoorbeeld 48273; uit die klas wordt niets verstuurd. De willekeurige code is bij elke keer spelen nieuw. Zolang een tweetal speelt, bewaart de browser van dat apparaat deze code samen met de voortgang, zodat het tweetal verder kan na een storing. Die voortgang blijft op het apparaat en wordt niet verstuurd. Na de eindbaas bewaart de browser ook het hoogste getal als record op dat apparaat, zonder code of naam; dat wordt niet verstuurd. Bij Ik ga dit geven staat geen klascode.',
      teacherDevH: 'Wat het docentenscherm onthoudt', teacherDev: 'Kies je Ja en start je de les? Dan onthoudt de browser op jouw apparaat welke les je startte, hoe vaak en op welke dag. Dat blijft op jouw apparaat. Na Start de les onthoudt het docentenscherm ook 3 uur lang de klascode, je keuze Ja of Nee en de klastimer, zodat je het tabblad opnieuw kunt openen. Nieuwe klascode wist dat. Het docentenscherm stuurt alleen het bericht Les opnieuw gestart uit de tabel hierboven. Daarin staat geen code van jou of van je apparaat. Wissen kan met de knop Vergeet dit apparaat op het docentenscherm. Je kunt ook de sitegegevens in je browser wissen.',
      classResH: 'Wat de docent na de les ziet', classRes: 'Na de stop ziet de docent op het docentenscherm een samenvatting van de hele klas. Per kamer: hoeveel tweetallen klaar waren, welke vraag het lastigst was en welk fout antwoord het vaakst gekozen werd. Dat kan alleen als de docent Ja koos en als minstens 3 tweetallen meededen. Je ziet nooit welk tweetal wat antwoordde. Iedereen die de klascode kent, kan deze samenvatting tot 30 dagen na de les opvragen. Daarna is ze niet meer op te vragen. Er staat geen naam in en niets over één leerling.',
      neverH: 'Wat Escape 18 nooit bewaart', never: ['Namen of e-mailadressen van leerlingen.', 'Tekst die leerlingen zelf typen, zoals hun als-dan-plan. Dat plan blijft op hun eigen scherm.', 'Het internetadres (IP-adres), het soort apparaat of de browser.', 'Iets anders waarmee een leerling of een apparaat te herkennen is.'],
      google: 'De antwoorden staan in een Google Sheet in het persoonlijke Google-account van Olivier Runge. Google is de host. Daarom krijgt Google bij het versturen en bij het ophalen van de klassamenvatting technisch het internetadres (IP-adres) van de verbinding. Escape 18 bewaart dat adres niet en ziet het ook niet.',
      whereH: 'Waar en wie', where: 'Alleen Olivier Runge kan alle gegevens zien. De docent ziet alleen de samenvatting van de eigen klas. Olivier krijgt elke week een e-mail met aantallen, de moeilijkste vragen en hoeveel nieuwe feedback van docenten er is, zonder de tekst die docenten typen. Hij gebruikt de gegevens om de lessen beter te maken, bijvoorbeeld om te zien welke vraag te moeilijk is.',
      queue: 'Wat nog niet verstuurd is, staat even in de browser van het apparaat (bijvoorbeeld als er geen internet is). Zodra het verstuurd is, wordt het daar gewist.',
      howLongH: 'Hoe lang', howLong: 'Alle gegevens worden uiterlijk op 31 augustus 2027 verwijderd.', contactH: 'Contact',
      dpaH: 'Voor scholen', dpa: 'Escape 18 (Olivier Runge) is zelf verwerkingsverantwoordelijke voor de antwoorden die een klas deelt (AVG art. 4 lid 7): Escape 18 bepaalt welke gegevens, waarvoor (de lessen verbeteren) en hoe lang (tot uiterlijk 31 augustus 2027). De school geeft geen opdracht en levert geen gegevens. Bewaard worden alleen antwoorden met een willekeurige klascode, een willekeurige code per tweetal en het tijdstip. Dat zijn gepseudonimiseerde gegevens; Escape 18 behandelt ze als persoonsgegevens. Escape 18 is dus geen verwerker van de school en sluit geen verwerkersovereenkomst; het Privacyconvenant geldt hier niet (convenant 4.0, art. 2 lid 3). Kiest de docent Nee, dan wordt er niets verstuurd uit die klas. Wil de privacy officer dit controleren? Neem dan contact op met Olivier Runge via het adres hieronder.', contactMissing: 'Het contactadres volgt nog.'
    }
  };
  const en = {
    langName: 'English', langLabel: 'Language',
    consentChoice: 'Your teacher has chosen whether the class shares answers without names.',
    checkEndLeadB: 'Now a few other questions. Then you see what you got right, before and after.', colResult: 'Your answer',
    joinType: 'Open this short link on your laptop or Chromebook:', joinCode: 'Then type in the class code above. A QR code works too.', qrExtra: 'Or scan the QR code. This link already has the class code in it:',
    shareQ: 'Share this class\'s answers without names with Escape 18?', shareDoubt: 'In doubt? Choose No.', shareGain: 'If you choose Yes, you get a class report after the lesson with the results of your class, without names.', shareWhat: 'Escape 18 then only gets which answers the pairs choose, how long they take and how many hints they take. Never names. After the stop you see the results of the whole class together, if sharing works. If it does not, count with a show of hands.',
    shareNoNote: 'No: nothing is sent from this class. The class code is then five digits, so every pupil screen knows. Your feedback at the bottom only goes if you send and confirm it yourself.', shareLocked: 'The lesson has started. Want to change your choice? Choose New class code.',
    chooseFirst: 'First choose Yes or No above. Then you get a class code, a link and a QR code.',
    licenceA: 'Course material: ', licenceName: 'CC BY-NC-SA 4.0', licenceB: '. Free to use and adapt, not commercial, with credit to the author.', licenceUrl: 'https://creativecommons.org/licenses/by-nc-sa/4.0/deed.en',
    disclaimer: (c, v) => `Educational material, not financial or legal advice. Amounts checked on ${c}; they may change after ${v}.`,
    outdated: 'Note: some amounts may be out of date.',
    paperBtn: 'Rooms on paper (pupils)', paperKeyBtn: 'Answers (teacher)', paperNote: 'No laptops? Print Rooms on paper (pupils): the rooms and questions for the pairs, without answers and without the code. Print Answers (teacher) once for yourself. On paper there is no tip after a wrong answer: walk around. Nothing on paper is sent.', paperKeyH: 'Answers per room', paperKeyWarn: 'For the teacher only. Do not hand this page out.', paperKeyCode: 'Code of the lock',
    paperIntro: 'Work in pairs. Read the documents, tick the answer and write down the digit for each room. Your teacher has the answers.', paperAnswer: 'Answer:', paperMulti: 'Tick all right answers.',

    notTranslated: 'This lesson is not translated yet. The tasks are in Dutch.',
    kind: { letter: 'Letter', table: 'Overview', chat: 'Messages', listing: 'Advert', contract: 'Contract' },
    hardWords: 'Hard words', letterFrom: f => 'Letter from ' + f, chatFrom: f => 'Messages from ' + f, listingOf: f => 'Advert: ' + f, me: 'You',
    notYet: 'not yet', digitsLabel: 'Digits for the lock', 
    hudLock: 'The lock', allDone: 'All rooms done', roomOf: (i, n) => `Room ${i} of ${n}`,
    consent: 'Escape 18 only keeps which answers the class chooses, never names. This helps improve the lesson.', privacyMore: 'Read more about privacy',
    klasIs: 'Class', klasLabel: 'Class code', klasHelp: 'It is on the board. No code? Leave the box empty.', klasErr: 'This code is not right. Look at the board again, or leave the box empty.',
    eyebrowStart: (n, m) => `Escape 18 · ${n} rooms · about ${m} minutes`, roomsList: 'The rooms', lockItem: n => `The lock with ${n} digits`,
    howTitle: 'How it works', rules: ['Play in pairs on one screen. Talk about every question.', 'Wrong? You get a tip and you can try again.', 'What counts is how many questions you get right first time, not how fast you are.', 'Read calmly, your teacher keeps the time. Stuck? Take a hint.', 'Every room gives you a digit. Write it down. With all the digits you open the lock.'],
    start: 'Start', forTeacher: 'For the teacher', teacherHint: 'Teacher? Open the teacher link from the teacher sheet.',
    checkStart: 'Start check', checkEnd: 'End check', checkStartH: 'What do you know already?', checkEndH: 'What do you know now?',
    checkStartLead: 'Answer these questions together before you go into the rooms. You do not see yet what is right. Just guess.', checkEndLead: 'The same questions as at the start, in a different order. Then you see what you got right, before and after.',
    chkErr: 'Choose an answer for every question.', done: 'Done',
    roomN: i => 'Room ' + i, firstQ: 'Go to the first question', qOf: (i, n) => `Question ${i} of ${n}`,
    good: 'Right!', goodNow: 'Right this time!', rightAns: 'The right answer', nextQ: 'Next question', toDigit: 'Go to the digit of this room',
    notGood: 'Not right yet.', showSpot: 'Show where it is', toDocs: n => n === 1 ? 'See the document' : 'See the documents', toQ: 'Back to the question', introAgain: 'Read the intro of this room again', rulesH: 'Rules', ruleH: 'Rule', ruleN: n => `Rule ${n}:`, tableScroll: x => `${x} (scroll sideways for the whole table)`,
    ansSheetH: 'Answer sheet', hint: 'Hint:', hintBtn: 'Hint', tried: 'Already tried: ',
    answers: 'Answers', answersMulti: 'Answers, choose more than one', multiErr: 'First choose one or more answers.', check: 'Check', and: ' and ',
    yourAnswer: 'Your answer', inUnit: u => ` (in ${u})`, numErr: 'Type a number only, for example 1250 or 12,50.',
    found: 'Found it!', thisDigit: 'This is the digit', writeDown: 'Write down:', remember: 'Take this with you', toLock: 'Go to the lock', nextRoom: 'Go to the next room',
    clueRetry: 'Read the clue again and look at the documents.', yourDigits: 'Your digits', yourDigit: 'Your digit', digitOnly: n => n > 1 ? `Type only the ${n} digits.` : 'Type only the digit.', roomDone: 'Room done!',
    clueLead: n => n > 1 ? `Your ${n} digits for the lock are ` : 'Your digit for the lock is ',
    lockTitle: 'Open the lock', lockIntro: 'Put the digits of the rooms in a row, in the order of the rooms.', digitN: i => 'Digit ' + i, lockGroup: 'Code of the lock',
    lockErr: 'That is not the code. Check each digit.', lockOpen: 'Open the lock', lockFound: 'These are the digits per room:',
    roomItem: (i, t) => `Room ${i}: ${t}`, nDigits: n => n > 1 ? n + ' digits' : '1 digit',
    won: 'The lock is open!', statHints: 'Hints', statFirst: 'Right first time', statFirstNote: 'without a hint', statFirstOf: (a, b) => `${a} of ${b} questions done`,
    chkTitle: 'Your start and end check', beforeAfter: (a, b, c, d) => `Before: <b>${a} of ${b}</b> right. After: <b>${c} of ${d}</b> right.`,
    colQ: 'Question', colRight: 'Right answer', colBefore: 'Before', colAfter: 'After', ok: 'right', wrong: 'wrong',
    takeTitle: 'Take this with you', talkTitle: 'Talk about it with your partner', planTitle: 'My plan', planIntro: 'Each of you picks a moment and what you will do then. Tell your partner your plan.',
    planCard: (w, t) => `If ${w}, then ${t}.`, planNote: 'This plan only stays on this screen. It is not sent and not saved. Take a photo or print it if you want to keep it.',
    printPlan: 'Print my plan', planAgain: 'Make another plan', when: 'If ...', then: 'then ...', own: 'Or write what you will do', ownHelp: 'This stays on this device. It is not sent anywhere.',
    planErr: 'Choose an "if" and a "then", or write what you will do.', makePlan: 'Make my plan',
    detailH: 'Background and sources for this room', faqH: 'Often asked', mboAsk: 'Ask the class:', mboSrc: 'Sources:',
    slipTitle: 'My next step', slipBtn: 'Print plan slips',
    revealH: 'How you get into this work', bbBtn: 'Print job sheet', bbTitle: 'Job sheet',
    bbNote: label => `Pairs working on paper? ${label}: one A4 per pair. It shows after each room which job it was and how you get there. Nothing is saved or sent.`,
    slipNote1: (label, copies) => `${label}: one per A4. Choose the number of copies when you print: for 30 pupils ${copies}. Nothing is saved or sent.`,
    hideKernH: 'Not on the board: job and route',
    slipNote: (n, copies) => `One A4 page with ${n} ${n === 1 ? 'slip' : 'slips'} and cut lines. Choose the number of copies when you print: for 30 pupils ${copies}. Nothing is saved or sent.`,
    slipPaper: 'Fill in your slip on paper.', slipPaperMore: 'This is on it:',
    slipScreenNote: 'This is not saved and not sent.', slipScreenMore: 'It only stays on this screen. Also write it on your slip or take a photo, because when you close this screen it is gone.',
    pfbThanks: '<b>Thank you!</b> This helps improve the lesson.', pfbTitle: 'What did you think?', fun: 'How much fun was the lesson?', funLo: 'no fun', funHi: 'great fun',
    learned: 'How much did you learn?', learnedLo: 'nothing', learnedHi: 'a lot', ofFive: v => `${v} of 5`, send: 'Send', pfbNote: 'Only your taps are sent, without names.', restart: 'Start again',
    qrLabel: 'QR code with the link to this lesson', link: 'Link: ',
    fileNote: 'This is a file on this computer, not a web address. A QR code only works with a web address. Pupils then open the lesson themselves and type in the class code.',
    shareLine: 'Share results without names with Escape 18: ', on: 'on', off: 'off', privacy: 'Privacy',
    shareNoConfig: 'Sharing is not set up in this version, nothing is sent.', shareOffNote: 'Off: the class code stays, but nothing is sent from this class. The pupil link now ends in &log=0.',
    digitForLock: 'Digit for the lock',
    paperDigit: (k, n) => n === 1 ? `Digit ${k} of the lock` : n === 2 ? `Digits ${k} and ${k + 1} of the lock` : `Digits ${k} to ${k + n - 1} of the lock`,
    paperClue: x => x.replace(/^(?:The )?\d+(?:st|nd|rd|th) digits?(?: of the lock)?(?::| is)\s+/i, '').replace(/(^|[.?!]\s+)Type ([^.?!]+)\.\s*$/, '$1Write down $2:').replace(/(^|[.?!]\s+)Type ([^.?!]+)\./g, '$1Write down $2.'),
    timer: 'Class timer', chooseTime: 'Choose the time', min: d => d + ' min', pause: 'Pause', resume: 'Continue', startTimer: 'Start the timer', reset: 'Reset',
    fbH: 'How did the lesson go?', fbLead: 'Fill this in after the lesson. It helps improve Escape 18. It takes about a minute. Only the first two questions are required.', fbAgain: 'Would you teach this lesson again?', fbJa: 'Yes', fbTwijfel: 'Not sure', fbNee: 'No',
    fbUsed: 'How much of the lesson did you use?', fbHeel: 'The whole lesson', fbKort: 'A short version', fbDeels: 'A part', fbPupils: 'Number of pupils (optional)', fbMinutes: 'How many minutes did the lesson take? (optional)',
    noNames: 'Do not name any pupils or colleagues.', fbWorked: 'What worked well?', fbNotworked: 'What would you like to do differently next time?', max500: 'At most 500 characters.',
    fbErr: 'Fill in the first two questions: teach again and how much you used.', sendNoConfig: 'Sending is not set up in this version. Nothing is sent.',
    fbWhere: 'Your feedback goes to Escape 18, separate from your choice about the class answers. E-mail addresses and phone numbers are removed. The text in the text boxes is deleted 90 days after receipt.', fbSend: 'Send feedback', fbNeeNote: 'You chose No for sharing. Your feedback only goes to Escape 18 if you confirm below. The class code of this class goes with it.', fbNeeOk: 'Yes, send my feedback to Escape 18.', fbNeeErr: 'You chose No for sharing. Tick the box if your feedback may still go to Escape 18.', fbPay: 'Would your school pay something for extras (class reports, impact report, priority for new lessons)? (optional)', fbPay150: '€150 a year', fbPay300: '€300 a year', fbPayNiet: 'No', fbPayWeet: 'Don\'t know', gateLead: 'Tap Show where it is and read that part well. Then you can see the right answer.', gateNoSpot: 'Read the rules and the document again. Then you can see the right answer.', gateFirst: 'First tap Show where it is.', gateWait: 'Read first. In 8 seconds you can see the answer.', gateShow: 'Show the right answer', gotDigit: 'found', ctlTag: '(control question on another topic, not scored. Give this answer only after the look-back.)', ctlPupil: '(extra question, not scored)', pStopLead2: 'Time is up. Go on to the end check.', pStopLead2NoCheck: 'Time is up. Go on to the end screen.', ctlLine: (a, b) => `Extra question (not part of this lesson): before ${a == null ? '-' : a ? 'right' : 'wrong'}, after ${b == null ? '-' : b ? 'right' : 'wrong'}. Your teacher tells you the answer later.`, strookH: 'For the class count', strookLine: (a, b, x, y) => `Lesson questions before: 3 or 4 right: ${a ? 'yes' : 'no'}. After: ${b ? 'yes' : 'no'}.` + (x == null && y == null ? '' : ` Extra question before: ${x ? 'right' : 'wrong'}. After: ${y ? 'right' : 'wrong'}.`), hardQ: 'What was hardest?', hardOpt: '(you may skip this)', hards: { uitleg: 'The task was not clear', regels: 'The rules or laws themselves', rekenen: 'The sums', samen: 'Working together on one screen', techniek: 'The laptop or the internet', niets: 'Nothing, it was easy' }, buddy: 'Tell your partner one thing you will remember.', pfbDone: 'Your answers are done. Your teacher does not need to do anything for this.', syncOk: 'Sharing: connected.', syncBad: 'Sharing does not work right now: choose No, play on and count by show of hands.', syncWait: 'Sharing: connecting ...', typedNote: 'Pupils get no notice when the time is up. Say it yourself: stop, and tap We stop.', repMailBtn: 'Mail myself the report link', repMailSubj: x => `Class report: ${x}`, repMailBody: (x, u) => `The class report of ${x}:\n${u}\n\nThe report only shows numbers for the whole class, without names.`, verLine: v => `Lesson version ${v}.`, verChanges: 'What has changed?', vsVer: v => `Lesson version: ${v}`, fbSecond: 'What do you need to teach this lesson a second time?', fbSecondOpts: [['', 'Choose (optional)'], ['niets', 'Nothing, I can do it again as it is'], ['tijd', 'More time in the timetable'], ['ict', 'Laptops or wifi that work'], ['aanpassing', 'A change for my class or subject'], ['akkoord', 'Approval from my department or management'], ['anders', 'Something else']], fbColleague: 'Who else at your school would want to use this?', fbColleagueOpts: [['', 'Choose (optional)'], ['mentoren', 'Other mentors'], ['vak', 'Colleagues in my subject'], ['lob', 'The careers coordinator'], ['sectie', 'Another department'], ['niemand', 'Nobody'], ['weetniet', 'I do not know']], codeCheck: c => `Class code ${c}: is this on the board?`, stopNotAll: 'The lock only opens when you have done every room. Tap the button below to go on.', roomsDone: (k, n) => `You did ${k} of the ${n} rooms.`, swap: 'Swap now: who reads out, who taps?', quickH: 'Done early?', quickNote: 'Write your answer down together. Your teacher will discuss it.', quickTH: 'Done early? (for pairs that are finished)', quickQ: 'Question:', quickA: 'Answer:', fbDecOpts: [['', 'Choose (optional)'], ['teamleider', 'Team leader'], ['sectie', 'Department'], ['directie', 'School management'], ['ict', 'ICT'], ['weetniet', 'Do not know']],
    fbDecider: 'Who decides that at your school? (optional)', fbDeciderNote: 'Choose a role. No name is stored.', fbQuote: 'Olivier may ask me later by e-mail whether he may use a sentence of mine. This is not yet permission to publish anything.', fbShare: 'Do you know a colleague who might find this useful? Share the lesson:', fbShareLink: 'E-mail the lesson to a colleague', fbShareSubj: L => 'Free lesson: ' + L, fbShareBody: (L, u) => 'Maybe something for your class: ' + L + ', a free lesson by Escape 18. Pupils do not need an account.\n\n' + u, fbSent: '<b>Thank you!</b> Your feedback is being sent to Escape 18.', fbOffline: '<b>You are offline.</b> Your feedback will be sent as soon as you are back online.', radioHint: 'Choose with the arrow keys or click.',
    sheetTitle: t => t + ': answer sheet', sheetCode: c => `Escape 18. Code of the lock: <b>${c}</b>`, colAns: 'Answer', colWhy: 'Why', chkHead: 'Start and end check',
    classCode: 'Class code', newCode: 'New class code (new class)', lookQ: 'Looking around first?', lookLes: 'Read the lesson page', lookRest: 'or try the pupil screen. Only tap Start the lesson in class.', startLesson: 'Start the lesson', startNote: 'Tap Start the lesson. Then you see the class code, the short link and a QR code for the pupils.', audMore: 'More about this lesson',
    toPupil: 'Go to the pupil screen', tSub: (m, lv) => `Escape 18 · ${lv || 'havo and vwo'} · pairs · ${m} minutes`, startTitle: 'How to start',
    steps: ['Go to the short link above.', 'Type in the class code.', 'Play in pairs on one screen and tap Start.'],
    planH: 'Lesson plan', goal: 'Aim:', colMin: 'Min', colWhat: 'What', colHow: 'How', colLessonMin: 'Lesson minute', colDur: 'Length', planRange: (a, b) => `${a} to ${b}`, planDur: n => `${n} min`, planMoment: 'moment', planTotal: n => `Total: ${n} minutes.`, tipH: 'Tip for the teacher', careH: 'Take care', careTop: n => `Take care (${n} ${n === 1 ? 'point' : 'points'})`, needs: 'You need:', print: 'Print the answer sheet', discussH: 'Discussion per room', core: 'Key point',
    showAnswers: 'Show answers', lockCode: 'Code of the lock:', closeH: 'Closing', debriefNote: 'The pairs see these questions on their end screen:', teacherTitle: 'For the teacher: ',
    noscript: 'This lesson only works with JavaScript turned on.',
    keyWarn: 'Do not show on the board', keyWarnLong: 'Do not show on the board. Only open this on your own screen, or when the board is off.', allAnswersH: 'All answers and the lock code',
    formN: f => 'Form ' + f, perRoomH: 'Per room: key point and answers', withinCard: w => `I will do that within ${w}.`,
    stopBtn: 'Stop the escape', stopUndo: 'Go on with the escape', stopNote: 'The pupils\' screens do not stop by themselves. Say: tap We stop.', stopH: 'The escape has stopped',
    stopBoard: ['Tap We stop, at the bottom of your screen.', 'Do you have all the digits? Type them in. If not: tap Go to the end check.', 'Then do the end check and your plan.'],
    stopBoardNoCheck: ['Tap We stop, at the bottom of your screen.', 'Do you have all the digits? Type them in. If not: tap Go to the end screen.', 'Then make your plan.'],
    stopTeacher: 'Do not read out the code of the lock, or a next class can open the lock without playing.',
    weStop: 'We stop', weStopAsk: 'Does your teacher say time is up?', weStopSure: 'Are you sure? Your teacher says when you stop.', weStopYes: 'Yes, we stop', weStopNo: 'No, we go on', timeUp: 'Time is up.', timeUpText: 'Finish calmly. Tap We stop when your teacher says so.',
    pStopH: 'You stop the escape', pStopLead: 'Well done! Do you have all the digits of the lock? Then type them below.',
    pStopSkip: 'Go to the end check', pStopSkipNoCheck: 'Go to the end screen', pStopOr: 'Not all the digits? That is fine. Go straight on.', pStopBack: 'Back to the escape',
    wonStop: 'Well done!', wonStopNote: 'Time was up, so you stopped early. See below what you take with you.',
    recapH: 'Look back: the questions of this room',
    resumeH: 'You were already playing', resumeText: w => `This device has an escape that is not finished: ${w}. Go on where you were, or start again.`, resumeGo: 'Go on where you were', resumeNo: 'Start again',
    resumeAtCheckStart: 'at the start check', resumeAtCheckEnd: 'at the end check', resumeAtLock: 'at the lock', resumeAtRoom: (n, x) => `in room ${n}, ${x}`, resumeAtQ: (n, x, q) => `in room ${n}, ${x}, question ${q}`,
    openLead: 'Well done! The end check comes next.',
    accRules: s => ['Play in pairs on one screen. Talk about every question.', 'Right first time? Then you get a star. More stars give a higher rank: bronze, silver or gold.', `Wrong? First read the rule for ${s} seconds. Then you choose again.`, 'Stuck? Take a hint. A hint costs the star. Speed does not count: your teacher keeps the time.', 'Every room gives you a digit. Write it down. With all the digits you open the lock.'],
    accProjRules: s => ['Play in pairs on one screen.', 'Right first time? Then you get a star.', `Wrong? Read for ${s} seconds first, then choose again.`, 'Stuck? Take a hint. It costs the star.', 'Write down every digit.'],
    accOf: (a, b) => `${a} of ${b}`, accStarsSub: 'right first time', accStarsSr: (a, b) => `Stars: ${a} of ${b} questions right first time.`,
    accStarGot: 'One more star!', accHintCost: 'A hint costs the star of this question.', accSpotCost: 'This counts as a hint.',
    accRead: s => 'First read the rule.', accReadGo: 'Choose again now.',
    accRankKicker: 'Escape 18 · lock cracked', accRankH: 'Rank', accRank: { goud: 'Gold', zilver: 'Silver', brons: 'Bronze' },
    accRankLine: (a, b) => `${a} of ${b} right first time`, accRankLineStop: (a, b) => `${a} of ${b} questions done right first time`,
    accRankKey: (g, z) => `Gold from ${g} stars, silver from ${z}, else bronze.`,
    accOpenLead: 'Show your card to your teacher. Then you do the end check.', accRankSay: (k, a, b) => `Your rank is ${k}, with ${a} of ${b} questions right first time.`,
    accStuck: s => ['Point to the Hint button at the question. A hint costs the star of that question.', `Wrong? The pair gets a tip and reads for ${s} seconds first. Then it chooses again. Show where it is points to the spot and counts as a hint.`, 'Wrong again? Then the pair first reads the spot; after 8 seconds it can see the right answer, with an explanation.', 'Do not put the answers on the board. They are on your printed answer sheet.'],
    accProjAfter: 'End check, then Done early?', accProjNote: m => `Guide time: ${m} minutes per room. Then the end check and the question Done early? on the end screen. The class timer keeps running. Esc takes you back to the teacher screen.`,
    keyGate: 'This is for the teacher. Do not show it to pupils.', keyGateBtn: 'I am the teacher: show the answers', keyGateLabel: 'For the teacher only',
    loading: 'Loading…',
    resH: 'Class results', resWait: 'Loading class results...', resStart: (n, title) => `Start with room ${n}, ${title}: fewest pairs got it right first time there.`,
    resDone: (a, b) => `${a == null ? 'Fewer than 3' : a} of ${b} pairs finished.`, resFewRoom: 'Fewer than 3 pairs started this room.', resHard: 'Hardest question:', resHardPct: p => `${p}% got it right first time.`,
    resWrong: 'Most chosen wrong answer:', resWrongN: n => n == null ? '(fewer than 3 pairs)' : n === 1 ? '(1 pair)' : `(${n} pairs)`, resEmpty: 'No answers yet.',
    resCheck: (s, e, max) => `Start check average ${s} of ${max}. End check average ${e} of ${max}.`,
    resFoot: time => `Only the whole class together, never per pair. Updated at ${time}.`,
    resFew: 'Not enough pairs for a summary yet. At least 3 are needed. This screen tries again every 20 seconds.',
    resErr: 'The class results cannot be loaded now. Use the questions under Discussion per room below.',
    resNo: 'You chose No for sharing, so there are no class results. Use the questions under Discussion per room below.',
    resRefresh: 'Refresh class results',
    devNote: 'This device remembers which lessons you started here. That stays on this device.', devForget: 'Forget this device',
    confQ: 'How sure are you?', confOpt: 'Not required.', confs: ['A guess', 'A bit', 'Very sure'],
    wishQ: 'Which topic would you like a lesson about next?', wishOpt: 'Not required. Choose one.',
    wishes: { zorgverzekering: 'Choosing a health insurance', abonnementen: 'Subscriptions and small print', verzekeringen: 'Other insurance, such as for damage or travel', belasting: 'Tax and benefits (toeslagen)', budget: 'Getting by on your money', anders: 'Something else',
      studiekeuze: 'Choosing a study or course', studiefinanciering: 'Student finance (studiefinanciering) and DUO', wonen: 'Renting a room and huurtoeslag (rent benefit)', werk: 'Your first job and your payslip' },
    tOver: 'Time is up: stop the escape.',
    qsH: 'Ready in 15 minutes', qsLead: 'Five steps to prepare the lesson. The preparation time runs along, so you can put it in the lesson report.',
    qsLocal: 'The preparation time stays on this screen only. Nothing is kept or sent.', qsTimeK: 'Preparation time', qsStart: 'Start', qsPause: 'Pause', qsGo: 'Go on', qsReset: 'Reset',
    qsStep: n => `Step ${n}`, qsStatus: (a, b) => `${a} of ${b} steps done.`, qsFin: m => `Done. Preparation: ${m} ${m === 1 ? 'minute' : 'minutes'}.`, qsOpenPupil: 'Open the pupil screen', qsToProj: 'Go to projection mode',
    qsSteps: [['plan', 'Read the lesson plan and the key point per room', 'The lesson plan is below. Under Discussion per room you find the key point of each room. Use it to lead the talk after the stop.'],
      ['print', 'Print the answer sheet', 'The answer sheet has the answers and the code of the lock. Do not read out the code and do not put the sheet on the board, or a next class can open the lock without playing.'],
      ['paper', 'Print Rooms on paper as a backup', 'Internet or a laptop not working? Then pairs work on paper. No backup needed? Then tick this step yourself.'],
      ['link', 'Test the link', 'Open the pupil screen in a new tab. Do you see the start screen of the lesson? Then the link works. This test sends nothing.'],
      ['board', 'Start the lesson and put the board in projection mode', 'Choose Yes or No for sharing and tap Start the lesson. Then put the board in projection mode: large, with the class code, the QR code and the clock.']],
    probH: 'Problem?', probBtn: 'Problem?', pending: n => n === 1 ? '1 result not sent yet' : `${n} results not sent yet`,
    probs: [['join', 'Pupils cannot get into the lesson', ['Let them type the short link exactly. Or let them scan the QR code.', 'Class code not accepted? Leave the box empty and tap Start. The lesson also works without a class code. Their answers then do not count in the class results.', 'Link not working on one laptop? Let that pair join another pair: four on one screen.']],
      ['log', 'Sharing answers does not work', ['The lesson works exactly the same without sharing. Nothing goes wrong for the pupils.', 'Does the school network block sending? Then the answers do not arrive. Count with a show of hands and use the exit tickets.', 'You then see no class results after the stop. Ask which room was hardest and use the questions under Discussion per room.']],
      ['paper', 'No internet or no laptops', ['Pupils who already have the lesson open just play on. Do not reload the page then.', 'No laptops? Print Rooms on paper (pupils), one per pair. Print Answers (teacher) once for yourself. Nothing on paper is sent.', 'On paper there is no tip after a wrong answer. Walk around and help where needed.']],
      ['ready', 'A pair is done early', ['Let it do the Done early? question on the end screen. The answer is on this screen under Done early?.', 'Then the pair writes down the questions under Talk about it with your neighbour.']],
      ['stuck', 'A pair is stuck', ['Point to the Hint button at the question.', 'Wrong? The pair gets a tip, sees where it is and can try again. Wrong again? Then the pair first reads the spot; after 8 seconds it can see the right answer, with an explanation.', 'Do not put the answers on the board. They are on your printed answer sheet.']],
      ['lock', 'The lock does not open', ['The lock says it does not open yet. Check that the digits are in the order of the rooms.', 'After three wrong codes the lock shows the digit of each room.']]],
    projBtn: 'Projection mode', projBack: 'Back to the teacher screen', projEyebrow: m => `Projection mode · ${m} minutes`,
    projRules: ['Play in pairs on one screen.', 'Wrong? You get a tip and you can try again.', 'What counts is how many questions you get right first time, not how fast you are.', 'Stuck? Take a hint.', 'Write down every digit.'],
    projStopAt: m => `stop at lesson minute ${m}`,
    projRoomsH: 'Rooms with a guide time', projUntil: c => `done by ${c}`, projNote: 'Guide time: the escape time split evenly over the rooms. Press Esc to go back to the teacher screen.',
    projNoteW: 'Guide time: the escape time split over the rooms by the minutes the lesson gives each room. Press Esc to go back to the teacher screen.',
    projNoCode: 'First tap Start the lesson on the teacher screen. Then the class code, the link and the QR code appear here.', projJoin: 'Go to', projJoinCode: 'and type the class code above.',
    vsH: 'Lesson report', vsLead: 'After the lesson, make a short report for yourself, your department or the school. Print it, or choose Save as PDF when printing.',
    vsLocal: 'The report stays on this screen only. Nothing is kept or sent. Do not name any pupils.',
    vsDate: 'Date', vsGroup: 'Class or level', vsGroupHelp: x => `For example ${x || 'havo 5'}`, vsPupils: 'Number of pupils', vsPrep: 'Preparation in minutes', vsHard: 'Hard by show of hands', vsHardHelp: 'Number of pupils per room. Not required.', vsNote: 'What did you see?', vsNoteHelp: 'One or two sentences, without names.',
    vsPrint: 'Print the lesson report', vsPreview: 'This is how the report looks', vsResOn: 'The report has the class results above: the whole class together, without answers.', vsResOff: 'No class results on this screen yet. They come after the stop, if you chose Yes and sharing works. If it does not, count with a show of hands.', vsResNee: 'You chose No for sharing, so there are no class results. Count with a show of hands.', vsResNone: 'Sharing is not set up, so there are no class results. Count with a show of hands.',
    vsTitle: t => `Lesson report Escape 18: ${t}`, vsLDate: d => `Date: ${d}.`, vsLGroup: g => `Class: ${g}.`, vsLPupils: n => `Pupils: ${n}.`, vsLPrep: n => `Preparation: ${n} ${n === 1 ? 'minute' : 'minutes'}.`,
    vsLRes: 'Class results (without names, the whole class together):', vsLPairs: (p, e) => `Pairs: ${p}, at the end: ${e == null ? 'fewer than 3' : e}.`, vsLLock: (o, r) => `Lock open: ${o == null ? 'fewer than 3' : o} of ${r} pairs at the lock.`, vsLLockFew: 'At the lock: fewer than 3 pairs.',
    vsLRoom: (n, title, a, b) => b == null ? `Room ${n}, ${title}: fewer than 3 pairs started.` : `Room ${n}, ${title}: ${a == null ? 'fewer than 3' : a} of ${b} pairs finished.`, vsLHard: (q, p) => `Hardest question: ${q} (${p}% right first time).`,
    vsLHands: 'Hard by show of hands:', vsLHand: (n, title, k) => `Room ${n}, ${title}: ${k} ${k === 1 ? 'pupil' : 'pupils'}.`, vsLNoHands: 'Hard by show of hands: not counted.',
    vsLNote: x => `What the teacher saw: "${x}"`, vsLEnd: 'This report has no names or answers of pupils. It was made on this device and not sent.',
    vsErrPupils: 'Fill in a number from 1 to 60 for the number of pupils.', vsErrPrep: 'Fill in 1 to 120 minutes for the preparation.', vsErrHand: (title, max) => `For ${title}: fill in 0 to ${max}.`,
    site: {
      brandSub: 'Ready for later',
      planSum: 'I am going to teach this', planWhen: 'Roughly when?', planWhenOpts: [['deze week', 'this week'], ['deze maand', 'this month'], ['later', 'later']], planLevel: 'Which level?',
      planLevels: [['pro', 'praktijkonderwijs'], ['vmbo', 'vmbo'], ['havo', 'havo'], ['vwo', 'vwo'], ['mbo', 'mbo'], ['anders', 'other']], planSend: 'Send', planNeedWhen: 'Choose roughly when.',
      planNote: 'This only sends to Escape 18: which lesson, roughly when and which level. No name and no school.', planThanks: 'Thank you. Enjoy the lesson!', open: 'Open the lesson', soon: 'Coming soon', backHome: 'Back to Escape 18',
      indexTitle: 'Escape 18', indexDesc: 'Escape 18: free classroom escapes for havo and vwo about what changes when you turn 18.', eyebrow: 'Free lessons for havo and vwo',
      lead: 'Escape 18 is a classroom escape. Pupils aged 16 to 18 practise what changes when you turn 18. They work in pairs on one screen and solve tasks with real kinds of documents, such as a letter, a payslip or a rental contract. Their own teacher leads the lesson. Pupils do not need an account.',
      test: 'This is a free test version that I am still developing. Feel free to use and test it. I would love to hear what worked and what did not.',
      lessons: 'The lessons', teachersH: 'For teachers: how a 45-minute lesson runs',
      teachersLead: 'Open a lesson with the teacher link (it ends in #docent). There you find the lesson plan, a class code with a QR code, a class timer, an answer sheet to print and questions for the discussion.',
      steps: [['2 min', 'Whole-class start', 'Pairs switch their device on, then close the screen for a moment. Ask the class one or two open questions about the topic. Write on the board what the class already knows.'], ['2 min', 'Explain and log in', 'Put the teacher screen on the board. Pupils open the short link or scan the QR code. They work in pairs on one screen.'], ['2 min', 'Start check', 'Each pair answers four questions and one control question on another topic. They do not see yet what is right.'],
        ['22 min', 'Escape', 'Start the class timer. Pairs solve the rooms and write down a digit per room. With all the digits they open the lock.'],
        ['minute 28', 'Stop', 'Tap Stop de escape. Everyone stops, also pairs that are not done. Do not read out the code of the lock. Pairs tap We stoppen.'],
        ['3 min', 'End check', 'Other questions on the same rules. Each pair sees what it got right, before and after.'],
        ['8 min', 'Discussion', 'Start with the room that was hardest. The teacher screen has discussion questions and the answers.'], ['5 min', 'Closing', 'Ask two or three pupils to say their if-then plan out loud. Then ask the closing question and fill in the short feedback form.'],
        ['1 min', 'Buffer', 'For logging in that takes longer, or a talk that runs over.']],
      stopAt: m => `minute ${m}`, stopRange: (a, b) => `minute ${a} to ${b}`,
      stepsNote: 'The minutes differ a little per lesson. The exact lesson plan is on the teacher screen of each lesson.',
      needs: 'You need: a laptop, tablet or phone per pair, pen and paper, and a digital board.', madeBy: 'Escape 18 began as a student project by team Klaar voor Later (Erasmus University Rotterdam). Olivier Runge now continues it as a free test version.', teacherSheet: 'Teacher sheet (PDF, in Dutch)',
      cards: { 'eerste-maand': ['Je eerste maand als 18-jarige (your first month at 18)', 'Checking your payslip, reading a letter from your health insurer, spotting a fake message and applying for further study in time.'],
        'op-kamers': ['Op kamers (renting a room)', 'Renting a room: spotting a fake advert, reading your rental contract, registering with the municipality and checking if you get huurtoeslag (rent benefit). The lesson is in Dutch.'], studiefinanciering: ['Studiefinanciering (student finance from DUO)', 'Applying for studiefinanciering at DUO, living at home or in a rented room, extra money or a loan, and what you pay back later. The lesson is in Dutch.'] },
      contactNone: 'Questions or feedback? After the lesson, fill in the short form on the teacher screen of the lesson.', contact: 'Questions or feedback? Get in touch: ',
      privTitle: 'Privacy · Escape 18', privDesc: 'What Escape 18 keeps, what it never keeps, where, who sees it and for how long.', privEyebrow: 'Privacy', privH: 'What Escape 18 keeps and what it does not',
      privIntro: 'Escape 18 is a free lesson in development, not a company. Escape 18 wants to know what works well in the lesson and what does not. That is why Escape 18 keeps records <b>without names</b> of which answers the class chooses. This only happens if the teacher chooses Yes for "Share this class\'s answers without names with Escape 18?" on the teacher screen. If the teacher chooses No, nothing is sent from that class. The paper version sends nothing either.',
      whoH: 'Who is responsible', who: 'Olivier Runge, for Escape 18. Escape 18 began as a student project by team Klaar voor Later (Erasmus University Rotterdam). Olivier Runge now continues it as a free test version, not a company.',
      storedH: 'What Escape 18 keeps', colWhat: 'What', colWhen: 'When', colData: 'Which data',
      rows: [['Lesson start', 'The teacher starts the lesson', 'Which lesson it is, how many rooms it has and in which language.'], ['Start', 'A pair starts', 'That a pair starts, which version of the lesson and in which language.'],
        ['Start and end check', 'After the check', 'Which version of the check (A or B), which questions were right and how many, for example 2 of 3. For the start check also whether everything was already right. For the end check, per question, how sure the pair was: a guess, a bit or very sure. The pair only taps this if it wants to.'], ['Answer', 'After each question', 'Which answer the pair chose first: a letter, a number or a short list of codes. For sorting that is the chosen box per line, for spotting errors the lines that were tapped. It never contains typed text. Also whether it was right first time, how often they tried, whether they took a hint and how many seconds the question took.'],
        ['Room', 'After each room', 'How many seconds the room took.'], ['Lock', 'At the lock', 'Whether the lock opened and after how many seconds.'],
        ['Opinion', 'At the end, if the pair wants to', 'Two taps from 1 to 5: how much fun the lesson was and how much they learned. If the pair wants, also one tap: which topic it would like a lesson about next, chosen from a fixed list.'], ['End', 'At the end', 'How long the escape took.'],
        ['Teacher feedback', 'When the teacher sends the form', 'Whether you would teach the lesson again, how much you used, the number of pupils, the number of minutes, what worked and what you would change, what you need for a second lesson and who else at your school might use it (two choice lists, a role and never a name), and whether Olivier may ask you later to use a sentence. What worked and what you would change you write yourself, without names. E-mail addresses and phone numbers in your text are removed automatically. The text in the text boxes is deleted automatically 90 days after receipt.'],
        ['I am going to teach this', 'When a teacher taps I am going to teach this for a lesson on the home page and sends it', 'Which lesson, roughly when (this week, this month or later) and which level, for example havo. No name and no school.'],
        ['Lesson started again', 'When a teacher starts a lesson that was already started on the same device on an earlier day (only with Yes)', 'That it is the 2nd, 3rd, 4th or 5th time or more, and whether the last time was this week, this month or longer ago.']],
      alsoStored: 'Each of these records also has: the name and version of the lesson, the class code and a random code for this one play. The class code has 5 characters and is made up by the teacher screen. If the teacher chose Yes, it contains letters, for example K7MQX. If the teacher chose No, it is 5 digits, for example 48273; nothing is sent from that class. The random code is new every time. While a pair is playing, the browser on that device keeps this code with the progress, so the pair can go on after a hiccup. That progress stays on the device and is not sent. I am going to teach this has no class code.',
      teacherDevH: 'What the teacher screen remembers', teacherDev: 'Do you choose Yes and start the lesson? Then the browser on your device remembers which lesson you started, how often and on which day. That stays on your device. After Start the lesson the teacher screen also remembers the class code, your choice Yes or No and the class timer for 3 hours, so you can open the tab again. New class code clears it. The teacher screen only sends the message Lesson started again from the table above. It contains no code of you or your device. You can delete it with the Forget this device button on the teacher screen, or by clearing the site data in your browser.',
      classResH: 'What the teacher sees after the lesson', classRes: 'After the stop the teacher sees a summary of the whole class on the teacher screen. Per room: how many pairs finished, which question was hardest and which wrong answer was chosen most. This only works if the teacher chose Yes and at least 3 pairs took part. You never see which pair answered what. Anyone who knows the class code can request this summary up to 30 days after the lesson. After that it can no longer be requested. It contains no name and nothing about one pupil.',
      neverH: 'What Escape 18 never keeps', never: ['Names or e-mail addresses of pupils.', 'Text that pupils type themselves, such as their if-then plan. That plan stays on their own screen.', 'The internet address (IP address), the kind of device or the browser.', 'Anything else that could identify a pupil or a device.'],
      google: 'The answers are kept in a Google Sheet in Olivier Runge\'s personal Google account. Google is the host, so when data is sent and when the class summary is requested, Google technically receives the internet address (IP address) of the connection. Escape 18 does not store that address and does not see it.',
      whereH: 'Where and who', where: 'Only Olivier Runge can see all data. The teacher only sees the summary of their own class. Olivier gets a weekly e-mail with counts, the hardest questions and how much new feedback from teachers there is, without the text teachers type. He uses the data to improve the lessons, for example to see which question is too hard.',
      queue: 'Anything not yet sent is kept for a short time in the browser of the device (for example when there is no internet). As soon as it is sent, it is deleted there.',
      howLongH: 'How long', howLong: 'All data is deleted by 31 August 2027 at the latest.', contactH: 'Contact',
      dpaH: 'For schools', dpa: 'Escape 18 (Olivier Runge) is itself the controller for the answers a class shares (GDPR Art. 4(7)): Escape 18 decides which data, for what (improving the lessons) and for how long (until 31 August 2027 at the latest). The school gives no instructions and supplies no data. Only answers with a random class code, a random code per pair and the time are stored. These are pseudonymised data; Escape 18 treats them as personal data. So Escape 18 is not a processor for the school and signs no processing agreement (verwerkersovereenkomst); the Dutch Privacyconvenant does not apply here (convenant 4.0, art. 2(3)). If the teacher chooses No, nothing is sent from that class. Does the privacy officer want to check this? Contact Olivier Runge at the address below.', contactMissing: 'The contact address will follow.'
    }
  };
  const TABLE = { nl, en };
  const LANGS = Object.keys(TABLE);
  // t(lang)(key, ...args): the text in that language, falling back to Dutch.
  function t(lang) {
    const T = TABLE[lang] || nl;
    return (key, ...a) => { const path = key.split('.'); let v = T, d = nl; for (const p of path) { v = v == null ? v : v[p]; d = d == null ? d : d[p]; } if (v == null) v = d; return typeof v === 'function' ? v(...a) : v; };
  }
  // Lesson text: any field may be {nl: ..., en: ...}; pick one language, Dutch when that language is missing.
  const isLoc = v => !!v && typeof v === 'object' && !Array.isArray(v) && (typeof v.nl === 'string' || Array.isArray(v.nl)) && Object.keys(v).every(k => /^[a-z]{2}$/.test(k));
  function localise(v, lang) {
    if (isLoc(v)) return v[lang] != null ? v[lang] : v.nl;
    if (Array.isArray(v)) return v.map(x => localise(x, lang));
    if (v && typeof v === 'object') { const o = {}; for (const k of Object.keys(v)) o[k] = localise(v[k], lang); return o; }
    return v;
  }
  function hasLang(v, lang) {
    if (isLoc(v)) return v[lang] != null;
    if (Array.isArray(v)) return v.some(x => hasLang(x, lang));
    if (v && typeof v === 'object') return Object.keys(v).some(k => hasLang(v[k], lang));
    return false;
  }
  g.E18I18N = { TABLE, LANGS, t, localise, hasLang, isLoc };
  if (typeof module === 'object' && module.exports) module.exports = g.E18I18N;
})(typeof window !== 'undefined' ? window : globalThis);

/* Escape 18 results logging, following /home/claude/e18_dev/LOGGING_SPEC.md (v3, 7 Nov 2026): v2 plus `lang` in `start` and
   `teacher_start`, `form` and `items` in `check`, the types `plan` and `reuse` (backend-v2/CLIENT_SPEC.md section 1) and three optional
   fields: `ceil` in `check` (start score = max), `conf` (1 to 3) per check item, `wish` (a topic id) in `pupil_feedback`.
   - Optional fields are marked with opt(): left out = fine, present and invalid = the whole event is refused. Any key that is not in the
     whitelist of its type also refuses the whole event.
   - Endpoint comes only from window.E18_CONFIG.endpoint. Empty endpoint: every call is a no-op, nothing touches storage or the network.
   - Every event is checked against a whitelist per type before it is queued; anything else is dropped. No free text from pupils can pass:
     the only free text fields allowed are the teacher's `worked` and `notworked` in `feedback` (cut to 500 characters).
   - Queue in memory, mirrored to localStorage['e18q'] (max 500, oldest dropped). Each event carries a random "eid" (8 characters a-z0-9)
     so the backend can drop a repeat. An event leaves the queue only when a fetch (mode cors, credentials omitted, keepalive,
     text/plain) is answered with JSON ok:true (handoff platform chat, 1 Dec 2026). Flush every 15 s, on request (room done, end),
     when the page is hidden, on 'online' and on page load when the queue holds events. After a failed send (network error, an error
     status, a reply without ok:true) the next try waits 15 s, 30 s, 60 s, then every 60 s. On pagehide only: sendBeacon of the queue;
     the events stay queued (no reply), a repeat is dropped by eid. Offline: keep the queue and flush on the 'online' event. */
(function (g) {
  'use strict';
  const KEY = 'e18q', MAX_Q = 500, MAX_BATCH = 50, EVERY_MS = 15000, MAX_NUM = 10000000; // MAX_BATCH = MAX_EVENTS of backend v2.9+ (more in one request: ok:false 'more')
  const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const CODE_RE = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{5}$/;
  const ID_RE = /^[a-z0-9][a-z0-9_-]{0,39}$/i;
  const cfg = () => (g.E18_CONFIG && typeof g.E18_CONFIG === 'object') ? g.E18_CONFIG : {};
  const endpoint = () => { const e = cfg().endpoint; return typeof e === 'string' && /^https:\/\/script\.google(usercontent)?\.com\//.test(e.trim()) ? e.trim() : ''; };

  // Field checks. Each returns the clean value or undefined (which drops the whole event).
  const int = (lo, hi) => v => (Number.isInteger(v) && v >= lo && v <= hi) ? v : undefined;
  const oneOf = list => v => list.includes(v) ? v : undefined;
  const bool = v => typeof v === 'boolean' ? v : undefined;
  const id = v => (typeof v === 'string' && ID_RE.test(v)) ? v : undefined;
  const choice = v => {
    if (typeof v === 'number') return Number.isFinite(v) && Math.abs(v) <= MAX_NUM ? v : undefined; // MAX_NUM as in Code.gs
    if (typeof v === 'string') return id(v);
    if (Array.isArray(v) && v.length <= 20 && v.every(x => id(x) !== undefined)) return v.slice();
    return undefined;
  };
  const text500 = v => typeof v === 'string' ? v.slice(0, 500) : undefined;
  const SEC = int(0, 86400);
  const lang = v => (typeof v === 'string' && /^[a-z]{2}$/.test(v)) ? v : undefined;
  const CONF = [1, 2, 3];
  const itemOk = x => x && typeof x === 'object' && !Array.isArray(x) && id(x.q) !== undefined && typeof x.right === 'boolean' // E18-P1: choice (option id) and ctl (control question), backend v2.10
    && Object.keys(x).every(k => k === 'q' || k === 'right' || (k === 'conf' && CONF.includes(x.conf)) || (k === 'choice' && id(x.choice) !== undefined) || (k === 'ctl' && x.ctl === true));
  const items = v => (Array.isArray(v) && v.length >= 1 && v.length <= 50 && v.every(itemOk))
    ? v.map(x => Object.assign({ q: x.q, right: x.right }, x.conf === undefined ? {} : { conf: x.conf }, x.choice === undefined ? {} : { choice: x.choice }, x.ctl ? { ctl: true } : {})) : undefined;
  const HARD = ['uitleg', 'regels', 'rekenen', 'samen', 'techniek', 'niets'], SECOND = ['niets', 'tijd', 'ict', 'aanpassing', 'akkoord', 'anders'], COLLEAGUES = ['mentoren', 'vak', 'lob', 'sectie', 'niemand', 'weetniet'];
  const slug = v => (typeof v === 'string' && /^escape18-[a-z0-9-]{1,40}$/.test(v)) ? v : undefined;
  const OPT = Symbol('optional'), opt = f => { const g2 = v => f(v); g2[OPT] = true; return g2; };
  // Topic wish on the end screen (one tap, a fixed id, never text). The labels are in src/strings.js `wishes`. The last four (7 Nov 2026, persona QA m6:
  // topics beyond money and insurance) need the same ids in backend-v2 Code.gs WISHES; until then the backend drops the field and keeps the event.
  const WISHES = ['zorgverzekering', 'abonnementen', 'verzekeringen', 'belasting', 'budget', 'anders', 'studiekeuze', 'studiefinanciering', 'wonen', 'werk'];
  const TYPES = {
    teacher_start: { variant: id, rooms: int(1, 50), lang },
    start: { variant: id, lang },
    check: { phase: oneOf(['start', 'end']), form: oneOf(['A', 'B']), score: int(0, 100), max: int(1, 100), items, ceil: opt(bool) },
    answer: { room: id, q: id, choice: opt(choice), first: bool, tries: int(1, 20), hint: bool, sec: SEC, right: opt(bool) },
    room: { room: id, sec: SEC, clue: opt(int(0, 2)) },
    lock: { opened: bool, sec: SEC },
    pupil_feedback: { fun: int(1, 5), learned: int(1, 5), wish: opt(oneOf(WISHES)), hard: opt(oneOf(HARD)) },
    end: { sec: SEC },
    feedback: { again: oneOf(['ja', 'twijfel', 'nee']), used: oneOf(['heel', 'kort', 'deels']), pupils: opt(int(0, 500)), minutes: opt(int(0, 600)), worked: text500, notworked: text500, second: opt(oneOf(SECOND)), colleague: opt(oneOf(COLLEAGUES)), pay: opt(oneOf(['150', '300', 'niet', 'weetniet'])), decider: opt(v => typeof v === 'string' ? v.slice(0, 120) : undefined), quote: opt(bool) },
    plan: { product: slug, when: oneOf(['deze week', 'deze maand', 'later']), level: opt(oneOf(['pro', 'vmbo', 'havo', 'vwo', 'mbo', 'anders'])) },
    reuse: { product: slug, times: int(2, 5), since: oneOf(['week', 'maand', 'langer']) }
  };
  function clean(type, data) {
    const spec = TYPES[type]; if (!spec || !data || typeof data !== 'object') return null;
    if (Array.isArray(data) || Object.keys(data).some(k => !Object.prototype.hasOwnProperty.call(spec, k))) return null; // unknown key: refuse
    const out = {};
    for (const k of Object.keys(spec)) {
      if (spec[k][OPT] && data[k] === undefined) continue;
      const v = spec[k](data[k]); if (v === undefined) return null; out[k] = v;
    }
    return out;
  }

  let mem = [], timer = 0, wired = false, busy = false, fails = 0, nextAt = 0, retryT = 0;
  const BACKOFF = [15000, 30000, 60000]; // after 1, 2, 3 and more failed sends in a row
  const eidOk = v => typeof v === 'string' && /^[a-z0-9]{8}$/.test(v);
  const newEid = () => rand(8, 'abcdefghijklmnopqrstuvwxyz0123456789');
  // Read the stored queue; events from before the eid (or without a queue time) get one now, so a retry is never counted twice.
  function load() {
    try { const a = JSON.parse(g.localStorage.getItem(KEY) || '[]'); if (!Array.isArray(a)) return [];
      return a.filter(x => x && typeof x === 'object' && !Array.isArray(x)).map(x => Object.assign(x, { eid: eidOk(x.eid) ? x.eid : newEid(), _t: Number.isFinite(x._t) ? x._t : Date.now() })).filter(x => Date.now() - x._t <= 7 * 864e5); } catch (e) { return []; } // privacy-security #12: nothing older than 7 days
  }
  function save() { try { g.localStorage.setItem(KEY, JSON.stringify(mem)); } catch (e) { /* storage blocked or full: the memory queue still works */ } }
  function wire() {
    if (wired || !endpoint()) return; wired = true;
    const old = load(); if (old.length) { mem = old.concat(mem).slice(-MAX_Q); save(); } // save: the eids given in load() stay the same
    timer = g.setInterval(flush, EVERY_MS);
    g.addEventListener('pagehide', beacon);
    g.document.addEventListener('visibilitychange', () => { if (g.document.visibilityState === 'hidden') flush(); });
    g.addEventListener('online', () => flush());
  }
  const outOf = x => { const o = Object.assign({}, x); delete o._t; return o; }; // _t (time queued) never leaves this device
  // The page is closing: hand the queue to sendBeacon (no reply can come). The events stay queued; the next page load sends them again
  // and the backend drops the repeat by eid.
  function beacon() {
    const url = endpoint(); if (!url || !mem.length) return;
    // privacy-security #5 (audit 4 Dec): fetch with keepalive and no credentials in place of sendBeacon (which sends cookies); keepalive bodies stay under 60 kB.
    try { let n = Math.min(mem.length, MAX_BATCH), body = JSON.stringify(mem.slice(0, n).map(outOf)); while (body.length > 60000 && n > 1) { n = Math.floor(n / 2); body = JSON.stringify(mem.slice(0, n).map(outOf)); }
      g.fetch(url, { method: 'POST', mode: 'cors', credentials: 'omit', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, e18Pagehide: true }).catch(() => {}); } catch (e) { /* nothing else to try */ }
  }
  let lastOk = null;
  function flush() {
    const url = endpoint(); if (!url || !mem.length || busy) return;
    if (g.navigator.onLine === false) return; // offline: keep the queue, the 'online' event flushes it
    if (Date.now() < nextAt) return; // waiting after a failed send (backoff)
    const batch = mem.slice(0, MAX_BATCH), ids = new Set(batch.map(x => x.eid)), json = JSON.stringify(batch.map(outOf));
    busy = true;
    const done = ok => {
      busy = false; lastOk = ok; try { g.dispatchEvent(new g.Event('e18log')); } catch (e) { /* no events */ } // E18-P1: the Delen status line
      if (ok) { mem = mem.filter(x => !ids.has(x.eid)); save(); fails = 0; nextAt = 0; if (mem.length) g.setTimeout(flush, 0); return; }
      const wait = BACKOFF[Math.min(fails, BACKOFF.length - 1)]; fails++; nextAt = Date.now() + wait;
      g.clearTimeout(retryT); retryT = g.setTimeout(flush, wait);
    };
    // keepalive has a 64 kB budget per page; a larger batch goes without it rather than being refused.
    let p = null, small = true; try { small = new Blob([json]).size <= 60000; } catch (e) { /* no Blob: assume small */ }
    try { p = typeof g.fetch === 'function' ? g.fetch(url, { method: 'POST', mode: 'cors', credentials: 'omit', keepalive: small, headers: { 'Content-Type': 'text/plain' }, body: json }) : null; } catch (e) { p = null; }
    if (!p || typeof p.then !== 'function') { done(false); return; }
    p.then(r => (r && r.ok ? r.json() : null)).then(j => done(!!(j && j.ok === true)), () => done(false));
  }
  // Events of this device's queue that wait longer than ms (teacher screen: "x resultaten nog niet verstuurd").
  const pending = ms => { const t = Date.now() - ms; return (wired ? mem : load()).filter(x => x._t <= t).length; };
  // ev: { type, product, version, cls, session, data }
  function send(ev) {
    if (!endpoint()) return false;
    const data = clean(ev.type, ev.data);
    if (!data || typeof ev.product !== 'string' || !/^escape18-[a-z0-9-]{1,40}$/.test(ev.product)) return false;
    const cls = CODE_RE.test(ev.cls || '') ? ev.cls : 'GEEN';
    if (typeof ev.session !== 'string' || !/^[A-Za-z0-9]{10}$/.test(ev.session)) return false;
    wire();
    mem.push({ type: ev.type, product: ev.product, version: String(ev.version || '').slice(0, 60), class: cls, session: ev.session, eid: newEid(), data, _t: Date.now() });
    if (mem.length > MAX_Q) mem = mem.slice(-MAX_Q);
    save();
    return true;
  }
  function rand(n, alphabet) {
    const a = new Uint8Array(n); g.crypto.getRandomValues(a);
    let s = ''; for (let i = 0; i < n; i++) s += alphabet[a[i] % alphabet.length]; // 32 divides 256 evenly; for the session id the small bias of 62 does not matter
    return s;
  }
  const newSession = () => rand(10, 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789');
  // Class codes carry the teacher's sharing choice (privacy fix 15 Nov 2026), so a pupil device that only gets the typed code knows it:
  // a "Nee" code is five digits (2 to 9); any code with four or more digits counts as "Nee", so one mistyped digit still sends nothing.
  // A "Ja" code is as before (5 characters from ALPH, the backend's CODE_RE) but never has four or more digits (about 1.6% of random codes
  // are drawn again). The backend sees only Ja codes; a Nee code never leaves the teacher screen except in the teacher's own feedback.
  const digits = c => (String(c || '').match(/[2-9]/g) || []).length;
  const noLogCode = c => CODE_RE.test(c || '') && digits(c) >= 4;
  const newClassCode = () => { let c; do c = rand(5, ALPH); while (digits(c) >= 4); return c; };
  const newNoLogCode = () => rand(5, '23456789');
  g.E18Log = { on: () => !!endpoint(), endpoint, send, flush, pending, last: () => lastOk, newSession, newClassCode, newNoLogCode, noLogCode, validCode: c => CODE_RE.test(c || ''), WISHES: WISHES.slice(), _clean: clean };
  if (endpoint() && load().length) wire(); // events left from an earlier page load: send them again
})(typeof window !== 'undefined' ? window : globalThis);

/* QR code: byte mode, error correction level M, versions 1 to 40. Copied from Escape 18 d32 src/teacher.js (written from ISO/IEC 18004). */
(function (g) {
  'use strict';
  const ECC = [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28]; // per block, level M
  const BLOCKS = [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49];
  const mul = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; };
  function divisor(n) { const r = Array(n - 1).fill(0).concat(1); let root = 1; for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) { r[j] = mul(r[j], root); if (j + 1 < n) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; }
  function remainder(data, div) { const r = div.map(() => 0); for (const b of data) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= mul(c, f); }); } return r; }
  const rawBits = v => { let r = (16 * v + 128) * v + 64; if (v >= 2) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; };
  const dataBytes = v => Math.floor(rawBits(v) / 8) - ECC[v - 1] * BLOCKS[v - 1];
  const alignAt = (v, size) => { if (v === 1) return []; const n = Math.floor(v / 7) + 2, step = Math.floor((v * 8 + n * 3 + 5) / (n * 4 - 4)) * 2, r = [6]; for (let p = size - 7; r.length < n; p -= step) r.splice(1, 0, p); return r; };
  const MASKS = [(x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, x => x % 3 === 0, (x, y) => (x + y) % 3 === 0, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
    (x, y) => x * y % 2 + x * y % 3 === 0, (x, y) => (x * y % 2 + x * y % 3) % 2 === 0, (x, y) => ((x + y) % 2 + x * y % 3) % 2 === 0];
  function penalty(M) {
    const n = M.length, rows = M.map(r => r.map(b => (b ? 1 : 0)).join('')), lines = rows.concat(rows.map((_, x) => rows.map(r => r[x]).join('')));
    let p = 0, dark = 0;
    for (const s of lines) {
      for (const run of s.match(/0+|1+/g)) if (run.length >= 5) p += run.length - 2;
      const t = '0000' + s + '0000'; for (const pat of ['00001011101', '10111010000']) for (let i = t.indexOf(pat); i >= 0; i = t.indexOf(pat, i + 1)) p += 40;
    }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { if (M[y][x]) dark++; if (x < n - 1 && y < n - 1 && M[y][x] === M[y][x + 1] && M[y][x] === M[y + 1][x] && M[y][x] === M[y + 1][x + 1]) p += 3; }
    return p + (Math.ceil(Math.abs(dark * 20 - n * n * 10) / (n * n)) - 1) * 10;
  }
  function qr(text) {
    const bytes = Array.from(new TextEncoder().encode(String(text)));
    let v = 1; while (v <= 40 && 4 + (v < 10 ? 8 : 16) + bytes.length * 8 > dataBytes(v) * 8) v++;
    if (v > 40) return null;
    const cap = dataBytes(v) * 8, bits = [], put = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); };
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => put(b, 8)); put(0, Math.min(4, cap - bits.length)); put(0, (8 - bits.length % 8) % 8);
    for (let pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) put(pad, 8);
    const data = []; for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => a * 2 + b, 0));
    // Blocks with their error correction, then interleaved.
    const nb = BLOCKS[v - 1], ec = ECC[v - 1], raw = Math.floor(rawBits(v) / 8), short = nb - raw % nb, len = Math.floor(raw / nb), div = divisor(ec), blocks = [];
    for (let i = 0, k = 0; i < nb; i++) { const d = data.slice(k, k + len - ec + (i < short ? 0 : 1)); k += d.length; const e = remainder(d, div); if (i < short) d.push(0); blocks.push(d.concat(e)); }
    const cw = []; for (let i = 0; i < blocks[0].length; i++) blocks.forEach((b, j) => { if (i !== len - ec || j >= short) cw.push(b[i]); });
    // Function patterns: timing, finders, alignment, format and version information.
    const size = v * 4 + 17, M = [...Array(size)].map(() => Array(size).fill(false)), F = [...Array(size)].map(() => Array(size).fill(false));
    const set = (x, y, d) => { M[y][x] = d; F[y][x] = true; };
    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      const x = cx + dx, y = cy + dy, d = Math.max(Math.abs(dx), Math.abs(dy)); if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4); }
    const ap = alignAt(v, size), last = ap.length - 1;
    ap.forEach((ax, i) => ap.forEach((ay, j) => { if ((i === 0 && (j === 0 || j === last)) || (i === last && j === 0)) return;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
    const format = m => { let r = m; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537); const b = ((m << 10) | r) ^ 0x5412, bit = i => ((b >>> i) & 1) === 1; // level M = 00
      for (let i = 0; i <= 5; i++) set(8, i, bit(i)); set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i)); for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i)); set(8, size - 8, true); };
    format(0);
    if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1F25); const b = (v << 12) | r;
      for (let i = 0; i < 18; i++) { const d = ((b >>> i) & 1) === 1, a = size - 11 + i % 3, c = Math.floor(i / 3); set(a, c, d); set(c, a, d); } }
    // Data in the zigzag, two columns at a time from the bottom right.
    for (let right = size - 1, i = 0; right >= 1; right -= 2) { if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) for (let j = 0; j < 2; j++) { const x = right - j, y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
        if (!F[y][x] && i < cw.length * 8) { M[y][x] = ((cw[i >>> 3] >>> (7 - (i & 7))) & 1) === 1; i++; } } }
    // The mask with the lowest penalty.
    const flip = m => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!F[y][x] && MASKS[m](x, y)) M[y][x] = !M[y][x]; };
    let best = 0, low = Infinity;
    for (let m = 0; m < 8; m++) { flip(m); format(m); const p = penalty(M); if (p < low) { low = p; best = m; } flip(m); }
    flip(best); format(best);
    return M;
  }
  // SVG path of the dark modules (one rectangle per horizontal run), with a quiet zone of 4 modules.
  function qrPath(M, quiet = 4) {
    let d = '';
    M.forEach((row, y) => { for (let x = 0; x < row.length; x++) if (row[x]) { let w = 1; while (row[x + w]) w++; d += `M${x + quiet} ${y + quiet}h${w}v1h-${w}z`; x += w - 1; } });
    return d;
  }

  g.E18QR = { qr, qrPath };
})(typeof window !== 'undefined' ? window : globalThis);

/* Plan slip ("Mijn volgende stap"): size estimate shared by the engine and the build validator, so a slip that cannot fit one A4 is refused at build time
   and the teacher print puts as many slips on one A4 as fit cleanly (2 for a normal slip). The estimate is deliberately generous; tests/slip-e2e.js
   checks it against the real print layout. Heights are millimetres of an A4 portrait page with 14 mm margins (269 mm usable, 266 mm used). */
(function (g) {
  'use strict';
  const PAGE_MM = 266, MAX_PER_PAGE = 4, ROW_MM = 10.5, GAP_MM = 3.2, INLINE_MAX = 70, CHOICE_MM = 8.5, LABEL_INLINE = 24;
  const rows = (text, mmPerChar, widthMm) => Math.max(1, Math.ceil(String(text || '').length * mmPerChar / widthMm));
  // A hint goes on its own row under the field's first line when label and hint together are long (it would wrap beside the label);
  // a short hint (such as the choices to circle) stays on the label's row. The engine's print layout uses the same rule.
  const hintBelow = f => !!(f && f.hint) && String(f.label).length + String(f.hint).length > INLINE_MAX;
  // Optional circle rows (`choices`): the first row sits on the label's row when the label is short and the field has no hint and no writing line
  // (the label then takes a fixed column, so the next rows line up under the first); otherwise every row follows below the label.
  const choiceInline = f => !!f && Array.isArray(f.choices) && f.choices.length > 0 && !f.hint && (f.lines == null ? 1 : f.lines) === 0 && String(f.label).length <= LABEL_INLINE;
  const choiceRowText = c => c.filter(Boolean).join('    ');
  function heightMm(S) {
    let h = 9 + 9;                                                   // cell padding and the title (16 pt)
    if (S.intro) h += rows(S.intro, 2, 170) * 5 + 1.5;
    for (const f of S.fields) {                                      // labels 12 pt, hints 11 pt, writing lines 10.5 mm
      const lines = f.lines == null ? 1 : f.lines, below = hintBelow(f), inl = choiceInline(f), text = f.label + (f.hint && !below ? ' ' + f.hint : '') + (inl ? '    ' + choiceRowText(f.choices[0]) : '');
      h += GAP_MM + Math.max(ROW_MM, rows(text, 2.2, lines ? 140 : 170) * 5.4 + 1.5);
      if (below) h += rows(f.hint, 2.1, 170) * 5 + 1.2;
      if (Array.isArray(f.choices)) h += (f.choices.length - (inl ? 1 : 0)) * CHOICE_MM;  // optional circle rows: one row per scale, each choice in its own box
      h += Math.max(0, lines - 1) * ROW_MM;
    }
    if (S.footer) h += rows(S.footer, 2.1, 170) * 5 + 4;
    return Math.round(h * 10) / 10;
  }
  // How many slips fit one A4 (0 when even one does not).
  const perPage = S => Math.min(MAX_PER_PAGE, Math.floor(PAGE_MM / heightMm(S)));
  g.E18Slip = { heightMm, perPage, hintBelow, choiceInline, PAGE_MM };
  if (typeof module === 'object' && module.exports) module.exports = g.E18Slip;
})(typeof window !== 'undefined' ? window : globalThis);

/* Escape 18 topic escape engine. Renders one lesson from window.E18_LESSON (format: README.md) with the interface text from
   src/strings.js (window.E18I18N; nl default, en second). Pupil flow for pairs on one screen (start, start check, rooms with documents and
   questions, a digit per room, the lock, end check, debrief, if-then plan, optional tap feedback) and the teacher screen ("Voor de docent":
   forced sharing choice, class code, short link and QR, board timer, lesson plan, answer sheet, paper version, discussion prompts, feedback).
   Follows LOGGING_SPEC.md v3: also the Klasresultaten panel after the stop (backend-v2/CLIENT_SPEC.md section 2), the local reuse record
   (section 3), and the teacher kit: Klaar in 15 minuten, Probleem?, Projectiemodus and the Lesverslag (screen memory only, nothing sent). No framework and no network use except the logging module (src/log.js). Anything a pupil types (the if-then
   plan, the optional plan-slip inputs) stays in this page's memory and is never logged or stored. */
(function () {
  'use strict';
  const RAW = window.E18_LESSON, B = window.E18_BUILD || { version: 'dev' }, LOG = window.E18Log, QR = window.E18QR, I = window.E18I18N;
  const app = document.getElementById('app');
  const HINT_S = 30, PRODUCT = 'escape18-' + RAW.slug;
  // Route 18 v1.1 "nauwkeurigheid telt" (Olivier, 18 Dec 2026; docs/pilot-afwijkingen.md): only for a lesson with the field `accuracy`
  // ({ gold, silver, readSec }). B1 a star per question right first time (no hint) in the HUD and a rank (brons, zilver, goud) on accuracy,
  // never on time; B2 after one wrong answer the spot is marked only after "Toon waar het staat", which counts as a hint (`hint` in the answer
  // event, no new field); B3 after a wrong answer first readSec seconds of reading, then the pair chooses again; B10 the rank card when the lock
  // opens, then the button. `guideMin` (B9): the board's guide time per room. Without these fields nothing changes. E18_READ_MS and E18_OPEN_MS
  // shorten the waits for the test suite, like E18_GATE_MS.
  const ACC = RAW.accuracy && typeof RAW.accuracy === 'object' ? RAW.accuracy : null;
  const READ_S = ACC && ACC.readSec > 0 ? ACC.readSec : 10;
  const READ_MS = (typeof window.E18_READ_MS === 'number' && window.E18_READ_MS >= 0) ? window.E18_READ_MS : READ_S * 1000;
  const OPEN_MS_ACC = (typeof window.E18_OPEN_MS === 'number' && window.E18_OPEN_MS >= 0) ? window.E18_OPEN_MS : null; // null: as long as the scene
  const GUIDE = Number(RAW.guideMin) > 0 ? Number(RAW.guideMin) : 0;
  const params = new URLSearchParams(location.search);
  const urlCode = (params.get('klas') || '').trim().toUpperCase();
  // Teacher route (review 1 Dec 2026, R3): the teacher screen, the board and the answers only with #docent or #bord in the address, as in
  // every teacher document. Without it the pupil start screen has no "Voor de docent" button and render() never shows the teacher screen.
  const teacherRoute = () => location.hash === '#docent' || location.hash === '#bord';
  // Pupil logging (privacy fix 15 Nov 2026): only after the teacher chose Ja, so only under a Ja class code (from the link or typed).
  // Never with &log=0, never without a class code (the plain lesson URL: no teacher consent), never under a Nee code (five digits, see
  // src/log.js), and never in a tab whose teacher screen has not chosen Ja ("Naar het leerlingscherm"). The paper version sends nothing.
  let pupilMayLog = params.get('log') !== '0';
  // Route 18 v1.2 "Het kantoor van de decaan" (pilotafwijking 4): only with the lesson fields `prologue` and `accuracy`. Four cases (rooms) with
  // puzzles in four forms: `sort` (every item into a bucket, native radio groups), `spot` (tap the wrong lines of a document; the number of errors is
  // always given), `single` (a choice or a chat answer, optional `after` messages) and `multi`. A wrong answer shows how many parts were right and a
  // `consequence` line; the choices stay. A question with `bonus: true` is offered only to a pair ahead of the guide time (`guideAt`, minutes from
  // the start of the escape, minus `bonusLeadSec`) and never lowers the rank: the rank compares all stars with ceil(gold x the standard puzzles
  // made). Each case ends with a note (digit, drawing, line) and the cabinet asks the digits in the order of the planner (`kast.order`).
  // Events: the same types and fields as v1.1; `choice` is an id, a list of at most 20 ids (sort: item-bucket, spot: line ids) or a number.
  // ?speeltest=1 (play test): nothing is logged and the end screen shows a card for the supervisor (time per case, stars, hints, bonus).
  const V12 = !!(RAW.prologue && RAW.accuracy);
  const SPEELTEST = V12 && params.get('speeltest') === '1';
  if (SPEELTEST) pupilMayLog = false;
  // Escape time in minutes for the pupil's calm "time is up" notice: the teacher's timer choice when the link carries it (&tijd=), else the lesson's.
  const tijdParam = parseInt(params.get('tijd'), 10);
  const TIME_IN_LINK = tijdParam >= 5 && tijdParam <= 90;
  const LIMIT_MIN = TIME_IN_LINK ? tijdParam : (RAW.minutes || 30);
  const ESCAPE_VIEWS = ['intro', 'q', 'clue', 'lock', 'pro', 'call', 'brief', 'mis']; // cycli: brief and mis; // call: v1.3, a phone call inside a case
  // A lesson page offers only the languages its data has (Dutch always); the site index keeps its own switch.
  const LESSON_LANGS = I.LANGS.filter(x => x === 'nl' || I.hasLang(RAW, x));
  let lang = LESSON_LANGS.includes(params.get('lang')) ? params.get('lang') : 'nl';
  // Lesson audience (optional teacher.noun, e.g. ['student', 'studenten'] for mbo): that noun replaces "leerling(en)" in every interface text of the
  // page (pupil and teacher screen, prints, Lesverslag). In another language only when the lesson gives the noun in that language.
  function nounT(tt, lg) {
    const raw = (RAW.teacher || {}).noun, N = I.localise(raw, lg);
    if (!Array.isArray(N) || N.length < 2 || (lg !== 'nl' && !I.hasLang(raw, lg))) return tt;
    const [one, many] = N, re = lg === 'nl' ? /\b([Ll])eerling(en|scherm)?\b/g : /\b([Pp])upil(s)?\b/g;
    const fix = x => x.replace(re, (m, c, suf) => { const w = !suf ? one : suf === 'scherm' ? many + 'scherm' : many; return c === c.toUpperCase() ? w.charAt(0).toUpperCase() + w.slice(1) : w; });
    const deep = v => typeof v === 'string' ? fix(v) : Array.isArray(v) ? v.map(deep) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)])) : v;
    return (key, ...a) => deep(tt(key, ...a));
  }
  let t = nounT(I.t(lang), lang), L = I.localise(RAW, lang);
  function setLang(x) {
    lang = LESSON_LANGS.includes(x) ? x : 'nl'; t = nounT(I.t(lang), lang); if (V12) t = v12t(t); if (V13) t = v13t(t); if (CY) t = cyT11(cyT(t)); L = I.localise(RAW, lang);
    document.documentElement.lang = lang;
    try { const u = new URL(location.href); if (lang === 'nl') u.searchParams.delete('lang'); else u.searchParams.set('lang', lang); history.replaceState(null, '', u.href); } catch (e) { /* file:// in some browsers */ }
  }

  // v1.2: the rooms are cases ("zaken"), the questions puzzles and the lock the cabinet ("archiefkast"). Dutch only (the lesson has no other language).
  // v1.2 (review 18 Dec 2026, beloning): a star for right first time without a hint, half a star for right at the second try without the Hint button
  // ("Toon wat nog niet klopt" after the first answer does not cost it). The HUD, the rank card and the rank count points; the events do not change.
  const v12Pts = r => ((r && r.first) || 0) + ((r && r.jk) || 0) + ((r && r.half) || 0) / 2, // jk (v1.3): right after one wrong answer with the joker, a whole star
    v12BPts = r => ((r && r.bstars) || 0) + ((r && r.bhalf) || 0) / 2;
  const fmtPts = x => { const w = Math.floor(x + 1e-9), h = x - w > .25; return h ? (w ? w + '½' : '½') : String(w); };
  const srPts = x => { const w = Math.floor(x + 1e-9), h = x - w > .25; return h ? (w ? w + ' en een halve' : 'een halve') : String(w); };
  const v12Gold = () => Math.ceil((RAW.accuracy.gold || 0.75) * nStd() - 1e-9), v12Silver = () => Math.ceil((RAW.accuracy.silver || 0.5) * nStd() - 1e-9);
  const v12Bonus = r => !!r && (r.done || 0) > (r.std || 0), v12GoldAll = r => Math.ceil((RAW.accuracy.gold || 0.75) * (nStd() + (r.done || 0) - (r.std || 0)) - 1e-9);
  const V12S = {
    roomOf: (i, n) => `Zaak ${i} van ${n}`, roomN: i => 'Zaak ' + i, roomItem: (i, x) => `Zaak ${i}: ${x}`, qOf: (i, n) => `Puzzel ${i} van ${n}`,
    firstQ: 'Naar de eerste puzzel', nextQ: 'Volgende puzzel', toDigit: 'Zaak sluiten', allDone: 'Alle zaken gesloten', roomsList: 'De zaken',
    introAgain: 'Intro van deze zaak', nextRoom: 'Naar de volgende zaak', roomDone: 'Zaak gesloten!', toLock: 'Naar de archiefkast',
    lockTitle: 'Open de archiefkast', hudLock: 'De archiefkast', lockGroup: 'Code van de archiefkast', lockOpen: 'Open de kast', won: 'De kast is open!',
    lockItem: n => `De archiefkast, met ${n} cijfers`, eyebrowStart: (n, m) => `Escape 18 · ${n} zaken · ongeveer ${m} minuten`, digitsLabel: 'Briefjes voor de archiefkast',
    roomsDone: (k, n) => `Jullie sloten ${k} van de ${n} zaken.`, resumeAtRoom: (n, x) => `in zaak ${n}, ${x}`, resumeAtQ: (n, x, q) => `in zaak ${n}, ${x}, puzzel ${q}`,
    resumeAtLock: 'bij de archiefkast', swap: 'Wissel: wie las, klikt nu.', detailH: 'Achtergrond en bronnen bij deze zaak', discussH: 'Nabespreken per zaak',
    perRoomH: 'Per zaak: kern en antwoorden', recapH: 'Kijk terug: de puzzels van deze zaak', resFewRoom: 'Minder dan 3 tweetallen begonnen aan deze zaak.',
    projRoomsH: 'Zaken met richttijd', paperKeyH: 'Antwoorden per zaak', statFirstOf: (a, b) => `${a} van ${b} gemaakte puzzels`, paperDigit: () => 'Briefje van deze zaak',
    stopNotAll: 'De kast gaat pas open als jullie alle zaken gesloten hebben. Tik hieronder op de knop om verder te gaan.',
    accRules: s => ['Speel met z\'n tweeën op één scherm. Overleg bij elke puzzel.', `In één keer goed, zonder hint? Een ster. Bij de tweede poging goed, zonder hulp? Een halve ster. Goud vanaf ${v12Gold()} sterren van de ${nStd()} puzzels, zilver vanaf ${v12Silver()}.`,
      `Fout? Je ziet hoeveel er goed was. Lees eerst ${s} seconden, dan probeer je het opnieuw. Je keuzes blijven staan. Vast? Tik op Toon wat nog niet klopt. Dat telt als hint.`, 'Liggen jullie voor op schema? Dan krijg je een bonuspuzzel. Die kan je rang alleen hoger maken.',
      'Elke zaak geeft een briefje met een cijfer en opent een slot. Met de vier cijfers open je de archiefkast.'].concat(RAW.boss ? [V12S.bxRuleStart] : []),
    accProjRules: s => ['Speel met z\'n tweeën op één scherm.', 'In één keer goed, zonder hint? Een ster. Tweede poging goed, zonder hulp? Een halve.', `Fout? Eerst ${s} seconden lezen.`, 'Voor op schema? Een bonuspuzzel.', 'Wissel bij elke zaak: wie las, klikt nu.'],
    // MOET 2: with a bonus puzzle made, both thresholds show
    accOf: a => fmtPts(a), accStarsSub: r => v12Bonus(r) ? `sterren, ${fmtPts(v12BPts(r))} uit bonus · goud: ${v12Gold()} zonder bonus of ${v12GoldAll(r)} met` : `sterren · goud vanaf ${v12Gold()}`,
    accStarsSr: (a, b, r) => v12Bonus(r) ? `Sterren: ${srPts(a)}, waarvan ${srPts(v12BPts(r))} uit bonuspuzzels. Goud vanaf ${v12Gold()} sterren zonder bonus, of ${v12GoldAll(r)} met bonus.` : `Sterren: ${srPts(a)}. Goud vanaf ${v12Gold()} sterren.`,
    accHintCost: 'Een hint kost de ster van deze puzzel.', accRead: () => 'Lees eerst de regels en het document.', accReadGo: 'Probeer het nu opnieuw.',
    accRankKicker: 'Escape 18 · kast open', v12FirstLine: (a, b) => `${a} van ${b} in één keer goed`, accRankLine: (a, b) => `${fmtPts(a)} ${a === 1 ? 'ster' : 'sterren'} in ${b} puzzels`, accRankLineStop: (a, b) => `${fmtPts(a)} ${a === 1 ? 'ster' : 'sterren'} in ${b} gemaakte puzzels`,
    accRankKey: (g, z, r) => v12Bonus(r) ? `Goud vanaf ${g} sterren in de ${r.std} gewone puzzels, of ${Math.ceil((ACC.gold || 0.75) * r.done - 1e-9)} in alle ${r.done}. Zilver vanaf ${z}, of ${Math.ceil((ACC.silver || 0.5) * r.done - 1e-9)}. Jullie: ${fmtPts(v12Pts(r) - v12BPts(r))} in de gewone puzzels, ${fmtPts(v12Pts(r))} in alle.`
      : `Goud vanaf ${g} sterren, zilver vanaf ${z}. Een bonuspuzzel kan de rang alleen hoger maken.`, accRankSay: (k, a, b) => `Jullie rang is ${k}, met ${srPts(a)} sterren in ${b} puzzels.`,
    accStuck: s => ['Wijs op de knop Hint bij de puzzel. Een hint kost de ster van die puzzel.', `Fout? Het tweetal ziet hoeveel er goed was, krijgt een tip en leest eerst ${s} seconden. Daarna probeert het opnieuw. De keuzes blijven staan. Toon waar het staat en Toon wat nog niet klopt tellen als hint: dan geen halve ster.`,
      'Sorteren: laat de lezer per regel hardop zeggen welk vak het wordt en waarom.', 'Fouten aantikken: het aantal fouten staat in de opdracht. Laat het tweetal elke regel naast de regels of het document leggen.',
      'Weer fout? Dan leest het tweetal eerst de plek waar het staat. Na 8 seconden kan het het goede antwoord zien, met uitleg.', 'Zet de antwoorden niet op het bord. Ze staan op uw geprinte antwoordblad.'],
    accProjAfter: RAW.boss ? 'Archiefkast open' : 'Archiefkast, eindcheck, daarna Snel klaar?', accProjNote: () => 'Richttijd per zaak, gelijk aan de spelleiderskaart. Om 00:00 gaat elk tweetal via We stoppen naar de eindcheck. Met Esc gaat u terug naar het docentenscherm.',
    v12Task: 'Jouw opdracht:', v12SortNeed: 'Kies eerst voor elke regel een vak.', v12Of: (a, n) => `${a} van ${n} goed.`, v12Spot: n => `Tik de ${n} fouten aan.`, v12SpotPaper: n => `Omcirkel de ${n} fouten.`,
    paperIntro: 'Werk met z\'n tweeën. Lees de documenten, kruis het antwoord aan en schrijf bij elke zaak het cijfer van het briefje op. Je docent heeft de antwoorden.',
    v12SpotN: (a, n) => `${a} aangetikt, er zijn ${n} fouten.`, v12SpotNeed: 'Tik eerst minstens één regel aan.',
    v12SpotTally: (a, n, x) => `Je vond ${a} van de ${n} fouten.` + (x ? ` ${x} ${x === 1 ? 'tik was' : 'tikken waren'} geen fout.` : ''), v12Cons: 'Gevolg:',
    v12Sources: n => n === 1 ? 'Bron' : `Bronnen (${n})`, v12ShowWrong: 'Toon wat nog niet klopt', v12ShowCost: 'Telt als hint: geen halve ster.', v12NotYet: 'Klopt nog niet', v12NotErr2: 'Geen fout',
    v12HalfGot: 'Een halve ster erbij!', v12LocksSr: (k, n) => `Sloten van de archiefkast: ${k} van ${n} open`, v12SlotN: (k, n) => `${k} van ${n} open`, v12Open: 'open', v12Shut: 'dicht',
    v12Lezer: who => `Lezer: ${who}`, v12Swap: (a, b) => `Wissel: nu leest ${a} voor en klikt ${b}. Overleg voor je tikt.`, v12SideL: 'links', v12SideR: 'rechts',
    v12NextIntro: (i, n) => (i === n ? 'Laatste zaak! ' : '') + `Zaak ${i} van ${n}: 2 puzzels, dan gaat slot ${i} open.`, v12NextQ1: i => `Puzzel 1 van 2. Daarna nog 1, dan slot ${i}.`, v12NextQ2: i => `Puzzel 2 van 2. Daarna gaat slot ${i} open.`,
    v12NextDone1: i => `Goed zo. Nog 1 puzzel, dan gaat slot ${i} open.`, v12NextDone2: i => `Klaar! Tik op Zaak sluiten: slot ${i} gaat open.`, v12NextBonus: 'Bonuspuzzel: kans op een extra ster. Daarna verder.',
    v12NextNote: (i, n, x) => `Slot ${i} van ${n} is open. Volgende: zaak ${i + 1}, ${x}.`, v12NextNoteLast: 'Alle sloten zijn open. Nu nog de code van de archiefkast.', v12NextLock: 'Laatste stap: de code. Dan gaat de archiefkast open.',
    v12ProgSr: (k, n) => `${k} van ${n} zaken gesloten`,
    v12Example: 'Voorbeeld, al uitgewerkt:', v12RecallH: 'Weet je nog?', v12RecallSub: 'Eén vraag over de vorige zaak. Zonder te kijken. Geen ster en geen straf.', v12RecallOk: 'Goed onthouden!',
    v12RecallNo: 'Niet helemaal. Het goede antwoord:', v12RecallNext: i => `Eerst één vraag over zaak ${i - 1}. Daarna zaak ${i}.`,
    v12Bonus: 'Bonuspuzzel', v12BonusH: 'Bonuspuzzel', v12BonusText: 'Jullie liggen voor op schema. Doe een bonuspuzzel. In één keer goed? Dan een extra ster. Een fout kost jullie niets.',
    v12BonusGo: 'Doe de bonus', v12BonusSkip: 'Door zonder bonus', v12BonusBack: 'Terug naar het briefje', v12Right: 'Goed geplaatst', v12Wrong: x => `Hoort bij: ${x}`, v12Found: 'Fout gevonden', v12Missed: 'Deze fout zag je niet', v12NotErr: 'Klopt wel',
    v12Note: 'Briefje', v12Digit: d => `Cijfer ${d}`, v12Notes: 'Jullie briefjes, in de volgorde waarin jullie speelden', v12Kast: 'Op de kast plakt een briefje:',
    v12Roles1: 'Lezer (links) leest zacht voor. Klikker (rechts) tikt als jullie het eens zijn.',
    v12PlayH: 'Speeltest: kaart voor de begeleider', v12PlayNote: 'Er is niets verstuurd of bewaard. Schrijf deze getallen over op de begeleiderskaart.', v12PlayZaak: 'Zaak', v12PlayMin: 'Minuten',
    sheetCode: c => `Escape 18. Code van de archiefkast: <b>${c}</b>`, digitForLock: 'Cijfer op het briefje',
    // factcheck 18 Dec 2026 (section E): no rooms, room key or lock left next to cases and the cabinet
    checkStartLead: 'Beantwoord deze vragen samen, voordat jullie aan de zaken beginnen. Jullie zien nog niet wat goed is. Gok gerust.',
    allAnswersH: 'Alle antwoorden en de code van de archiefkast', stopTeacher: 'Lees de code van de kast niet voor, anders kan een volgende klas de kast openen zonder te spelen.',
    pStopLead: 'Goed gewerkt! Hebben jullie alle cijfers voor de kast? Typ ze dan hieronder.',
    resStart: (n, title) => `Begin bij zaak ${n}, ${title}: daar ging het minst vaak in één keer goed.`,
    resErr: 'De klasresultaten zijn nu niet te laden. Gebruik de vragen bij Nabespreken per zaak hieronder.',
    resNo: 'U koos Nee bij delen. Daarom zijn er geen klasresultaten. Gebruik de vragen bij Nabespreken per zaak hieronder.',
    vsHardHelp: 'Aantal leerlingen per zaak. Niet verplicht.', vsLLock: (o, r) => `Kast open: ${o == null ? 'minder dan 3' : o} van ${r} tweetallen bij de kast.`,
    vsLLockFew: 'Bij de kast: minder dan 3 tweetallen.', vsLRoom: (n, title, a, b) => b == null ? `Zaak ${n}, ${title}: minder dan 3 tweetallen begonnen.` : `Zaak ${n}, ${title}: ${a == null ? 'minder dan 3' : a} van ${b} tweetallen klaar.`, vsLHand: (n, title, k) => `Zaak ${n}, ${title}: ${k} ${k === 1 ? 'leerling' : 'leerlingen'}.`,
    classRes: 'Na de stop ziet de docent op het docentenscherm een samenvatting van de hele klas. Per zaak: hoeveel tweetallen klaar waren, welke vraag het lastigst was en welk fout antwoord het vaakst gekozen werd. Dat kan alleen als de docent Ja koos en als minstens 3 tweetallen meededen. Je ziet nooit welk tweetal wat antwoordde. Iedereen die de klascode kent, kan deze samenvatting tot 30 dagen na de les opvragen. Daarna is ze niet meer op te vragen. Er staat geen naam in en niets over één leerling.', lockCode: 'Code van de archiefkast:', paperKeyCode: 'Code van de archiefkast',
    v12PlayKast: 'Kast open na', v12PlayStars: 'Sterren', v12PlayHints: 'Hints', v12PlayBonus: 'Bonus gedaan', v12PlayWrong: 'Fout bij de kast',
    // eindbaas (19 Dec 2026): only with the lesson field boss
    bxRuleStart: 'Kast open? Na de eindcheck wacht de eindbaas: snelle vragen tegen de klok. Elke ster geeft 5 seconden extra.',
    bxCalc: (base, per, p, total, max) => `${base} seconden, plus ${per} per ster. Jullie hebben ${fmtPts(p)} ${p === 1 ? 'ster' : 'sterren'}: ${total} seconden${total >= max ? ' (meer kan niet)' : ''}.`,
    bxCapped: s => `De kast ging open toen de klastimer bijna op was. Jullie starten met ${s} seconden.`, bxShort: (s, a, b, c) => `De les is bijna om: jullie hebben ${s} seconden. Goed: ${a} seconden erbij. Fout: ${b} eraf, bij waar of niet waar ${c}.`, bxSkip: 'De klastimer is bijna op. De eindbaas slaan we nu over. Goed gedaan: de kast is open!',
    bxRules: (a, b, c, m, n) => [`Goed: ${a} seconden erbij en punten. De klok komt nooit boven jullie starttijd. Meer goed op rij? Meer punten per vraag.`, `Fout: ${b} seconden eraf, bij waar of niet waar ${c}. Gokken loont dus niet.`, 'Onderweg komt een nepmail langs. Tik de tekens van nep aan.', `Verslaan? Help minstens ${m} van de ${n} leerlingen voordat de tijd op is. Een hogere rang vraagt ook meer dan de helft goed.`, 'Pauze nodig? Tik op Pauze. De klok staat dan stil.'],
    bxStartH: 'Jullie starttijd', bxSec: 'seconden', bxRec: n => `Record op dit toestel: ${n} punten.`, bxNoRec: 'Nog geen record op dit toestel.', bxGo: 'Start de eindbaas', bxSkipBtn: 'Sla de eindbaas over', bxToEnd: 'Naar het eindscherm',
    bxHudL: 'Eindbaas: tijd, punten en reeks', bxQueue: (i, n) => `Leerling ${i} van ${n}`, bxPts: 'punten', bxCombo: (s, m) => `${s} op rij · ×${m}`, bxTimeSr: 'Tijd over:', bxWait: 'De klok wacht', bxPause: 'Pauze', bxResume: 'Verder', bxPaused: 'Pauze. De klok staat stil.',
    bxPausedNote: 'De vraag is weg tot jullie verder gaan.', bxTfK: 'Waar of niet waar?', bxTapK: 'Tik aan', bxSortK: 'Sorteer', bxMailK: 'Nepmail', bxTrue: 'Waar', bxFalse: 'Niet waar', bxTapN: n => `Tik er ${n} aan.`, bxOk: 'Klaar',
    bxNeedTap: 'Tik eerst iets aan.', bxNeedSort: 'Kies eerst voor elke regel een vak.', bxPrev: 'Vorige vraag:', bxMailTime: 'Klok van de mail', bxFound: (a, n) => `Gevonden: ${a} van ${n}.`, bxMailDone: 'Klaar met de mail',
    bxSign: 'Teken van nep', bxNoSign: 'Geen teken van nep', bxFrom: 'Van:', bxSubj: 'Onderwerp:', bxDate: 'Datum:', bxReviewAll: (n, s) => `Alle ${n} gevonden!` + (s ? ` Er komen ${s} seconden bij.` : ''), bxReviewSome: (a, n) => `Jullie vonden ${a} van de ${n} tekens.`,
    bxReviewLead: 'De klok staat stil. Lees de tekens, tik dan op Verder met de rij.', bxMissed: 'Deze zag je niet', bxSignsH: 'De tekens van nep', bxTodoH: 'Wat doe je?', bxNext: 'Verder met de rij',
    bxEndH: k => k === 'beaten' ? 'Eindbaas verslagen!' : k === 'queue' ? 'De rij is klaar.' : k === 'class' ? 'Tijd voor de nabespreking.' : k === 'stop' ? 'Gestopt.' : 'De tijd is op!',
    bxEndLead: (k, a, n, m) => k === 'beaten' ? `Jullie hielpen ${a} van de ${n} leerlingen in de rij. Genoeg om de eindbaas te verslaan!` : k === 'queue' ? `Jullie hielpen ${a} van de ${n} leerlingen. Verslaan lukt vanaf ${m}: lees elke vraag goed.` : `Jullie hielpen ${a} van de ${n} leerlingen in de rij.`,
    bxBonus: s => `Tijdbonus: ${s} seconden over, dus ${s} punten erbij.`, bxRankSr: 'Rang:', bxNextRank: (p, x, acc) => p > 0 ? `Nog ${p} punten tot ${x}.` + (acc ? '' : ' En meer dan de helft goed.') : `Voor ${x}: meer dan de helft goed.`, bxTopRank: 'Dit is de hoogste rang!',
    bxStats: (a, b, c) => `Goed: ${a} · Fout: ${b} · Langste reeks: ${c}`, bxNewRec: 'Nieuw record op dit toestel!', bxLearn: n => `Dit kun je nog leren (${n})`, bxAgain: 'Nog een keer',
    bxAgainNote: 'Verbeter jullie record. De vragen komen in een andere volgorde.', bxWinH: 'Eindbaas: het spreekuur', bxWinLine: (p, k, rec) => `${p} punten · ${k} · record op dit toestel: ${rec}.`,
    bxOpenLine: s => `Jullie eindbaastijd staat vast: ${s} seconden. Eerst de eindcheck. Neem de tijd: dat kost geen eindbaastijd.`, bxOpenSkip: 'De klastimer is bijna op: de eindbaas slaan jullie over. Neem rustig de tijd voor de eindcheck.', bxHud: s => `eindbaas ${s} s`, bxHudSr: s => `Starttijd van de eindbaas: ${s} seconden.`, bxBanner: (s, a, b, c) => `Eindbaas! De les is bijna om: jullie hebben ${s} seconden. Goed: ${a} seconden erbij. Fout: ${b} eraf, bij waar of niet waar ${c}.`, bxStop: 'Stoppen',
    bxSayOk: (s, n, m) => `Goed. ${s ? s + ' seconden erbij.' : 'De klok staat op jullie starttijd.'} ${n} op rij, punten keer ${m}.`, bxSayNo: (s, x) => `Niet goed. ${s} seconden eraf. ${x}`, bxSay30: 'Nog 30 seconden.', bxSay10: 'Nog 10 seconden.',
    bxSayFound: (x, a, n) => `Gevonden: ${x} Nu ${a} van ${n}.`, bxSayNot: (x, s) => `Geen teken van nep. ${s} seconden eraf. ${x}`,
    bxPlay: (a, b, p, g, f, w) => `Eindbaas: starttijd ${a} s, gespeeld ${b} s, ${p} punten, goed ${g}, fout ${f}${w ? ', verslagen' : ''}.`,
    // eindbaas forms (concept-afwijking 11, 20 Dec 2026): only with the boss field swipe or the item types line and slider
    bxSwipeK: 'Veeg: waar of niet waar?', bxSwipeHint: 'Klopt het? Veeg de kaart naar rechts. Klopt het niet? Veeg naar links. Of tik op een knop.', bxSwipeKeys: 'De pijltjes op je toetsenbord werken ook.',
    bxRuleForms: 'Onderweg komen ook een nepmail, een tijdlijn en een schuif langs. Bij elke vraag staat wat je doet.',
    bxLineK: 'Tijdlijn', bxLineTurn: x => `Aan de beurt: <b>${esc(x)}</b>. Tik op de goede datum.`, bxLinePick: 'Tik op een kaart om hem te verplaatsen.', bxLineAll: 'Alles staat op de tijdlijn. Klopt het? Tik op Klaar.',
    bxLineTray: 'Kaarten zonder plek', bxLineTrayEmpty: 'Alle kaarten staan op de tijdlijn.', bxLineL: 'Tijdlijn', bxLineHere: 'zet de kaart hier', bxLineMove: 'tik om te verplaatsen', bxNeedLine: 'Zet eerst elke kaart op de tijdlijn.',
    bxLineSay: (x, d) => `${x} staat nu bij ${d}.`, bxLineUp: x => `Aan de beurt: ${x}.`,
    bxSliderK: 'Schuif', bxSet: 'Zet vast', bxLess: 'Eén minder', bxMore: 'Eén meer', bxMine: 'Jullie', bxRightV: 'Goed',
    bxResOk: p => `Goed! +${p}`, bxResNear: p => `Bijna! +${p}`, bxResNo: 'Niet goed.', bxResStreak: (s, m, up) => up ? `${s} op rij: nu punten ×${m}!` : s >= 2 ? `${s} op rij.` : '',
    bxRuleCap: (a, d) => `Goed: ${a} seconden erbij en punten, tot de witte streep op de klok. Die streep zakt ${d} seconden per leerling. Meer goed op rij? Meer punten per vraag.`,
    bxRevNear: (a, b) => `Bijna: jullie zeiden ${a}, het is ${b}.`, bxRevOff: (a, b) => `Jullie zeiden ${a}, het is ${b}.`, bxSayNear: (p, x) => `Bijna. ${p} punten erbij. ${x}`
  };
  const v12t = tt => (k, ...a) => Object.prototype.hasOwnProperty.call(V12S, k) ? (typeof V12S[k] === 'function' ? V12S[k](...a) : V12S[k]) : tt(k, ...a);
  if (V12) t = v12t(t);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const now = () => Date.now();
  const mmss = s => { s = Math.max(0, Math.round(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const ss = { get(k) { try { return sessionStorage.getItem('e18-' + RAW.slug + '-' + k); } catch (e) { return null; } },
    set(k, v) { try { if (v == null) sessionStorage.removeItem('e18-' + RAW.slug + '-' + k); else sessionStorage.setItem('e18-' + RAW.slug + '-' + k, v); } catch (e) { /* private mode: memory only */ } } };
  // Teacher screen state (review 1 Dec 2026, R10): class code, Ja/Nee, session and timer. On the teacher route also in localStorage, 3 hours after the
  // last change, so a closed tab, a browser restart or the #docent link in a new tab brings the class back; Nieuwe klascode clears it. sessionStorage
  // as before (used when localStorage is blocked). A pupil tab (no teacher route) uses sessionStorage only, so it never picks up a teacher's choice.
  const TS_KEY = 'e18-tstate-' + RAW.slug, TS_TTL = 3 * 3600 * 1000;
  function tsRead() { // the stored fields; {} when none, expired or broken; null when localStorage is blocked
    let raw; try { raw = localStorage.getItem(TS_KEY); } catch (e) { return null; }
    try { const x = JSON.parse(raw || 'null'); if (x && x.v === 1 && x.d && typeof x.d === 'object' && !Array.isArray(x.d) && now() - x.at < TS_TTL && x.at <= now() + 60000) return x.d; } catch (e) { /* broken record */ }
    return {};
  }
  const tst = {
    get(k) { const d = teacherRoute() ? tsRead() : null; return d ? (typeof d[k] === 'string' ? d[k] : null) : ss.get(k); },
    set(k, v) { ss.set(k, v); if (!teacherRoute()) return; const d = tsRead(); if (!d) return; if (v == null) delete d[k]; else d[k] = String(v);
      try { if (Object.keys(d).length) localStorage.setItem(TS_KEY, JSON.stringify({ v: 1, at: now(), d })); else localStorage.removeItem(TS_KEY); } catch (e) { /* full or blocked: sessionStorage has it */ } } };
  const MONTHS = { nl: ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'],
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] };
  const fmtDate = iso => { const [y, m, d] = String(iso).split('-').map(Number); return `${d} ${(MONTHS[lang] || MONTHS.nl)[m - 1]} ${y}`; };
  const outdated = () => !!RAW.validUntil && new Date().toISOString().slice(0, 10) >= RAW.validUntil;

  // Dutch number display and parsing: 1.410 and 12,50.
  function fmtNum(n) {
    const neg = n < 0, a = Math.abs(n), int = Math.floor(a + 1e-9), dec = Math.round((a - int) * 100);
    return (neg ? '-' : '') + String(int).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + (dec ? ',' + String(dec).padStart(2, '0') : '');
  }
  const withUnit = (n, Q) => Q.unit === '€' ? '€ ' + fmtNum(n) : fmtNum(n) + (Q.unit ? ' ' + Q.unit : '');
  function parseNum(raw) {
    let s = String(raw || '').replace(/€|euro|\s/gi, '').replace(/[,.]-+$/, ''); // "€ 820,-" is 820 (examiner 19 Nov 2026)
    if (!s) return null;
    if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.');
    else if (s.includes(',')) s = s.replace(',', '.');
    else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
    return /^-?\d+(\.\d+)?$/.test(s) ? Number(s) : null;
  }

  // ----- state -----
  const S = { view: 'start', klas: LOG.validCode(urlCode) ? urlCode : '', klasTyped: null, klasErr: false, run: null, phase: 'start', resume: null };
  const shareStored = tst.get('share');
  const T = { code: tst.get('code') || '', share: shareStored === 'ja' ? true : shareStored === 'nee' ? false : null, session: tst.get('session') || '',
    dur: RAW.minutes || 30, left: (RAW.minutes || 30) * 60, running: false, endAt: 0, fb: '', fbErr: '', draft: {}, stopped: false,
    qs: { on: false, run: false, fin: false, t0: 0, acc: 0, done: new Set() }, vs: {}, pbOpen: new Set(), pProb: false, devGone: false, keyOk: false };
  if (T.code && !LOG.validCode(T.code)) T.code = '';
  // The teacher timer survives a reload (F5, a discarded Chromebook tab) and, on the teacher route, a closed tab for 3 hours (tst); endAt is absolute, so a running timer stays right.
  const saveT = () => tst.set('timer', JSON.stringify({ dur: T.dur, endAt: T.endAt, left: T.left, running: T.running, stopped: T.stopped }));
  try { const o = JSON.parse(tst.get('timer') || 'null');
    if (o && Number.isInteger(o.dur) && o.dur > 0 && o.dur <= 90 && Number.isFinite(o.left) && Number.isFinite(o.endAt)) {
      Object.assign(T, { dur: o.dur, left: Math.max(0, Math.min(o.dur * 60, o.left)), endAt: o.endAt, running: o.running === true, stopped: o.stopped === true });
      if (T.running) { T.left = Math.max(0, Math.round((T.endAt - now()) / 1000)); if (T.left <= 0) T.running = false; } } } catch (e) { /* bad record: default timer */ }
  // A class started under Nee before codes carried the choice: give it a Nee code, so a pupil who types the code on the board sends nothing.
  if (T.code && T.share !== true && !LOG.noLogCode(T.code)) { T.code = LOG.newNoLogCode(); tst.set('code', T.code); }
  const jaCode = c => LOG.validCode(c) && !LOG.noLogCode(c);
  const tabVeto = () => T.share === false || (S.fromTeacher && T.share !== true);
  const pupilLogs = klas => LOG.on() && pupilMayLog && !tabVeto() && jaCode(klas);
  // Start screen before the code is typed: shown as before unless this run cannot log; after the start: whether this run logs.
  const logActive = () => S.run ? pupilLogs(S.run.klas) : LOG.on() && pupilMayLog && !tabVeto() && (!S.klas || jaCode(S.klas));
  function plog(type, data) { if (!S.run || !pupilLogs(S.run.klas)) return; LOG.send({ type, product: PRODUCT, version: B.version, cls: S.run.klas, session: S.run.session, data }); }
  // The class sharing choice governs teacher_start and pupil events only; teacher feedback is the teacher's own choice (spec v2, last line).
  function tlog(type, data) {
    if ((T.share === false && type !== 'feedback') || !LOG.on()) return false;
    if (!T.session) { T.session = LOG.newSession(); tst.set('session', T.session); }
    return LOG.send({ type, product: PRODUCT, version: B.version, cls: T.code || 'GEEN', session: T.session, data });
  }
  const run = () => S.run, room = () => L.rooms[S.run.ri], ques = () => room().questions[S.run.qi];
  // v1.2: the cabinet's code is the digits in the order of the planner (kast.order), not in the order of play. Route 18 v1.2: 4379.
  const lockCode = () => V12 && L.kast && Array.isArray(L.kast.order) ? L.kast.order.map(id => (L.rooms.find(R => R.id === id) || { digit: '' }).digit).join('') : L.rooms.map(r => r.digit).join('');
  const elapsed = () => S.run && S.run.t0 ? Math.round((now() - S.run.t0) / 1000) : 0;
  const nQ = () => L.rooms.reduce((s, r) => s + r.questions.length, 0);
  const stdQs = R => R.questions.filter((Q, i) => !Q.bonus && !(i > 0 && v13Short(R))), nStd = () => L.rooms.reduce((s, R) => s + stdQs(R).length, 0), bonusIdx = R => R.questions.findIndex(Q => Q.bonus);
  // Check forms: A and B (parallel, equal length) or one list used for both phases (form A).
  const formQs = f => !L.check ? [] : L.check.A ? L.check[f] : L.check.questions;
  const hasB = () => !!(L.check && L.check.B);

  // ----- pupil progress (persona QA 7 Nov, M4): a reload, Back or a logo tap no longer loses the escape -----
  // One record per lesson in sessionStorage and in localStorage (60 minutes), every access in try/catch (private mode: memory only, as before).
  // Kept: the view, the room and question, the answer state of the open question, hints and time penalty, digits found, the start and end check,
  // the lock tries, the class code and the session id (so a restored pair logs on under the same session and is never counted twice).
  // Never kept: names (there are none), the if-then plan, the plan-slip inputs and the circling gate tap. The end screen is not kept here: a
  // finished run is cleared, so the next pair on the same device starts clean (v1.3 keeps its end screen in this tab only: endSave).
  const RUN_LS = 'e18-run-' + RAW.slug, RUN_TTL = 60 * 60 * 1000; // 60 minutes (review 1 Dec 2026, R9): a shared device is clean by the next lesson period
  const RUN_FP = RAW.rooms.map(R => R.id + ':' + R.questions.length + ':' + String(R.digit).length).join('|') + '/' + (RAW.check ? (RAW.check.A ? 'AB' : 'Q') : '-') + (RAW.v13 ? '/v13' + (RAW.v13.build || '') : '') + (RAW.cycli ? '/' + RAW.lessonVersion : '');
  const SAVE_VIEWS = ['check', 'intro', 'q', 'clue', 'lock', 'open', 'stop', 'pro', 'call', 'brief', 'mis'];
  let runSaved = '';
  function freshRun() {
    return { session: LOG.newSession(), klas: S.klas || 'GEEN', forms: ['A', hasB() ? 'B' : 'A'],
      t0: 0, pen: 0, hints: 0, first: 0, done: 0, stopAsk: false, ri: 0, qi: 0, q: null, clue: null, digits: [], lockTries: 0, lockErr: false,
      chk: { start: null, end: null }, chkDraft: {}, slipDraft: {}, chkErr: false, plan: null, planErr: false, fb: { fun: 0, learned: 0, wish: '', sent: false }, confDraft: {}, endSec: 0, roomT0: 0,
      bonus: {}, std: 0, bstars: 0, roomSec: [], lockLast: '' };
  }
  function runSnap() {
    const r = S.run; if (!r || !SAVE_VIEWS.includes(S.view)) return null;
    const x = JSON.parse(JSON.stringify(r)); ['slipDraft', 'plan', 'planErr', 'stopAsk'].forEach(k => delete x[k]);
    if (x.clue) delete x.clue.gate;
    return { view: S.view, phase: S.phase, lang, klas: S.klas, run: x };
  }
  function store(key, val) { // val null: remove
    try { if (val == null) sessionStorage.removeItem('e18-' + RAW.slug + '-run'); else sessionStorage.setItem('e18-' + RAW.slug + '-run', val); } catch (e) { /* blocked: memory only */ }
    try { if (val == null) localStorage.removeItem(key); else localStorage.setItem(key, val); } catch (e) { /* blocked or full */ }
  }
  function saveRun() {
    const d = runSnap(); if (!d) return;
    const json = JSON.stringify(d); if (json === runSaved) return; // unchanged: no write (a tap that changes nothing stores nothing)
    runSaved = json; store(RUN_LS, JSON.stringify({ v: 1, fp: RUN_FP, at: now(), d }));
  }
  function clearRun() { runSaved = ''; S.resume = null; store(RUN_LS, null); }
  function loadRun() {
    let seen = false;
    const read = get => { try { const v = get(); if (v != null) seen = true; return JSON.parse(v || 'null'); } catch (e) { return null; } };
    for (const x of [read(() => sessionStorage.getItem('e18-' + RAW.slug + '-run')), read(() => localStorage.getItem(RUN_LS))]) {
      if (!x || typeof x !== 'object' || x.v !== 1 || x.fp !== RUN_FP || !(now() - x.at < RUN_TTL && x.at <= now() + 60000)) continue;
      const d = x.d, r = d && d.run;
      if (LOG.validCode(urlCode) && (!d || d.klas !== urlCode)) continue; // R9: a link with another class code (the next class) is not this pair's run
      if (!r || typeof r !== 'object' || !SAVE_VIEWS.includes(d.view) || !/^[A-Za-z0-9]{10}$/.test(r.session || '')) continue;
      if (!(Number.isInteger(r.ri) && r.ri >= 0 && r.ri < RAW.rooms.length && Number.isInteger(r.qi) && r.qi >= 0 && r.qi < RAW.rooms[r.ri].questions.length)) continue;
      if ((d.view === 'q' && !r.q) || (d.view === 'clue' && !r.clue) || (d.view === 'check' && !RAW.check) || (d.view === 'call' && !((RAW.rooms[r.ri].v13 || {}).call && r.calls))) continue;
      if ((d.view === 'brief' || d.view === 'mis') && !(r.cy && Array.isArray(r.cyLock))) continue; // cycli
      return d;
    }
    if (seen) store(RUN_LS, null); // expired or broken: gone
    return null;
  }
  // Where the pair was, for the "Verder waar je was" card.
  function resumeWhere(d) {
    const r = d.run, R = L.rooms[r.ri];
    if (d.view === 'brief' || d.view === 'mis') return t('resumeAtRoom', r.ri + 1, R.title); // cycli
    if (d.view === 'check') return d.phase === 'start' ? t('resumeAtCheckStart') : t('resumeAtCheckEnd');
    if (d.view === 'lock' || d.view === 'open') return t('resumeAtLock');
    if (d.view === 'pro') return t('resumeAtRoom', 1, R.title);
    if (d.view === 'q') return t('resumeAtQ', r.ri + 1, R.title, r.qi + 1);
    return t('resumeAtRoom', r.ri + 1, R.title);
  }

  // ----- documents -----
  // Chat senders (stem G4 E2). A message that starts with a short name and a colon ("Milan: Mogen wij ...") names its own sender when that name is one
  // of two or more different names that start the other people's messages (a group chat), or a word of the chat name ("Sanne" in "Sanne (verzonnen)").
  // So "Rekening: ES00 ..." in a one-to-one chat stays text. Own messages ('me'): the chat's optional `selfName`, else the one name that starts every own
  // message, else the hidden "Jij". Returns { them: name => bool, self: name or '' }.
  // A name: one to four words, each with a capital, or a particle such as "van" or "de" ("Milan", "Mevrouw Duin", "Daan van Dijk"); "Gewoon een zin: ..." is no name.
  const SENDER = /^(\p{Lu}[\p{L}'-]*(?: (?:van|de|der|den|ter|ten|het|\p{Lu}[\p{L}'-]*)){0,3}): /u;
  const senderOf = x => { const m = SENDER.exec(String(x)); return m && m[1].length <= 30 ? m[1] : ''; };
  function chatSenders(D) {
    const ms = D.messages || [], names = new Set(ms.filter(m => m[1] !== 'me').map(m => senderOf(m[2])).filter(Boolean));
    const words = new Set(String(D.name || '').split(/[^\p{L}'-]+/u).filter(Boolean)), own = ms.filter(m => m[1] === 'me').map(m => senderOf(m[2]));
    return { them: n => !!n && (names.size >= 2 ? names.has(n) : n.split(' ').every(w => words.has(w))),
      self: D.selfName || (own.length && own[0] && own.every(n => n === own[0]) ? own[0] : '') };
  }
  // point: list of line ids of this document that the retry pointer marks (one or more).
  let markCls = 'point';
  function docHtml(key, D, point, plainPart) {
    const pts = [].concat(point || []);
    const at = (id, extra) => `class="ln${extra ? ' ' + extra : ''}${pts.includes(id) ? ' ' + markCls : ''}" id="ln-${key}-${esc(id)}" tabindex="-1"`;
    const plain = D.plain ? `<p class="esc-plain"><b>${t('hardWords')}</b>${plainPart ? markIn(D.plain, plainPart, 'ln-plain') : esc(D.plain)}</p>` : '';
    const note = D.note ? `<p class="esc-note">${esc(D.note)}</p>` : '';
    const kind = `<span class="doc-kind">${esc(D.kind || t('kind.' + D.type))}</span>`;
    if (D.type === 'letter') return `<article class="esc-letter" aria-label="${esc(t('letterFrom', D.from))}">${kind}<header><b>${esc(D.from)}</b><span>${esc(D.place || '')}</span></header>`
      + (D.greeting ? `<p>${esc(D.greeting)}</p>` : '') + D.lines.map(([id, x]) => `<p ${at(id)}>${esc(x)}</p>`).join('') + (D.sign ? `<p>${esc(D.sign)}</p>` : '') + note + plain + '</article>';
    if (D.type === 'table' && D.head) return `<section class="esc-doc esc-slip" aria-label="${esc(D.title)}">${kind}<div class="esc-slip-h"><h3>${esc(D.title)}</h3><span>${esc(D.from || '')}</span></div>`
      + `<div class="esc-tscroll" role="region" tabindex="0" aria-label="${esc(t('tableScroll', D.title))}"><table class="esc-grid${D.head.length >= 4 ? ' wide c' + Math.min(5, D.head.length) : ''}"><thead><tr>${D.head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>`
      + D.rows.map(r => { const [id, ...rest] = r, cells = rest.slice(0, D.head.length), flag = rest[D.head.length];
        return `<tr ${at(id, flag === 'total' ? 'total' : '')}>${cells.map((c, i) => i === 0 ? `<th scope="row">${esc(c)}</th>` : `<td data-h="${esc(D.head[i])}">${esc(c)}</td>`).join('')}</tr>`; }).join('') + `</tbody></table></div>${note}${plain}</section>`;
    if (D.type === 'table') return `<section class="esc-doc esc-slip" aria-label="${esc(D.title)}">${kind}<div class="esc-slip-h"><h3>${esc(D.title)}</h3><span>${esc(D.from || '')}</span></div><dl>`
      + D.rows.map(([id, k, v, flag]) => { const pr = /\s/.test(String(v)) && String(v).length > 24; return `<div ${at(id, (flag === 'total' ? 'total' : '') + (pr ? ' row-prose' : ''))}><dt>${esc(k)}</dt><dd${pr ? ' class="dd-prose"' : ''}>${esc(v)}</dd></div>`; }).join('') + `</dl>${note}${plain}</section>`;
    if (D.type === 'chat') { const G = chatSenders(D);
      // Sender label per bubble (stem G4 E2): the chat name is the title, once. In a group chat ("Milan: ...", two or more names) the bubble shows
      // its own sender, never the group name before it; own messages show the chat's optional `selfName` (e.g. 'Lina'), else the hidden "Jij".
      const from = n => `<b class="esc-from">${esc(n)}</b><span class="sr">: </span>`, cut = (x, n) => x.startsWith(n + ': ') ? x.slice(n.length + 2) : x;
      const label = (who, x) => {
        if (who === 'me') return G.self ? [from(G.self), cut(x, G.self)] : [`<span class="sr">${t('me')}: </span>`, x];
        const n = senderOf(x);
        return G.them(n) ? [from(n), cut(x, n)] : [`<span class="sr">${esc(D.name)}: </span>`, x];
      };
      return `<section class="esc-phone" aria-label="${esc(t('chatFrom', D.name))}">${kind}<div class="esc-phone-top"><span class="esc-avatar" aria-hidden="true">${esc((D.name || '?').trim()[0])}</span><div><b>${esc(D.name)}</b><span>${esc(D.sub || '')}</span></div></div><div class="esc-chat">`
      + D.messages.map(([id, who, x, time]) => { const [lab, body] = label(who, String(x)); return `<div ${at(id, 'esc-bubble' + (who === 'me' ? ' me' : ''))}>${lab}<span class="esc-btext">${esc(body)}</span>${time ? `<span class="esc-btime">${esc(time)}</span>` : ''}</div>`; }).join('') + `</div>${note}${plain}</section>`; }
    if (D.type === 'listing') return `<section class="esc-doc esc-web" aria-label="${esc(t('listingOf', D.title))}"><div class="esc-web-bar"><i></i><i></i><span>${esc(D.site)}</span></div><div class="esc-web-b">${kind}<h3>${esc(D.title)}</h3>`
      + (D.price ? `<p class="esc-web-price">${esc(D.price)}</p>` : '') + (D.facts && D.facts.length ? '<dl>' + D.facts.map(([id, k, v]) => `<div ${at(id)}><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('') + '</dl>' : '')
      + (D.lines || []).map(([id, x]) => `<p ${at(id)}>${esc(x)}</p>`).join('') + `${note}${plain}</div></section>`;
    if (D.type === 'contract') return `<section class="esc-doc esc-contract" aria-label="${esc(D.title)}">${kind}<h3>${esc(D.title)}</h3>${D.parties ? `<p class="esc-note">${esc(D.parties)}</p>` : ''}<ol>`
      + D.articles.map(([id, h, x]) => `<li ${at(id)}><b>${esc(h)}</b>${esc(x)}</li>`).join('') + `</ol>${note}${plain}</section>`;
    return '';
  }
  // Retry pointer: { doc, line }, { doc, lines: [...] }, { rule: id }, { rules: [...] }, { situ: 'text' }, { intro: 'text' }, { plain: 'text' } (a part of a document's "Moeilijke woorden") or a list of those.
  // Returns [{ doc, line, id }, ...] in the order given; doc is a document key or '@rules', '@situ', '@intro' (line = the quoted part).
  const pointsOf = P => !P ? [] : [].concat(P).flatMap(p => p.plain != null ? [{ doc: '@plain', line: p.plain, id: 'ln-plain' }] : p.situ != null ? [{ doc: '@situ', line: p.situ, id: 'ln-situ' }]
    : p.intro != null ? [{ doc: '@intro', line: p.intro, id: 'ln-intro' }]
    : (p.rules || p.rule != null) ? [].concat(p.rules || p.rule).map(line => ({ doc: '@rules', line, id: 'ln-rules-' + line }))
    : (p.lines || [p.line]).map(line => ({ doc: p.doc, line, id: `ln-${p.doc}-${line}` })));
  // The room's rule box ("Regels"): shown with the intro, every question, the digit screen and on paper; never a document.
  function ruleBox(R, point) {
    const RU = R.rules; if (!RU || !RU.lines || !RU.lines.length) return '';
    const pts = [].concat(point || []), many = RU.lines.length > 1, head = RU.title || (many ? t('rulesH') : t('ruleH'));
    return `<aside class="esc-rules-box" aria-label="${esc(head)}"><p class="esc-rules-h"><span class="esc-rules-ic" aria-hidden="true">!</span>${esc(head)}</p><ul>`
      + RU.lines.map(([id, x], i) => `<li class="ln${pts.includes(id) ? ' ' + markCls : ''}" id="ln-rules-${esc(id)}" tabindex="-1">${many ? `<b>${esc(t('ruleN', i + 1))}</b> ${esc(x)}` : esc(x.charAt(0).toUpperCase() + x.slice(1))}</li>`).join('') + '</ul></aside>';
  }
  // A situation or intro line with the pointed part marked "Kijk hier" (the whole line when the part is not found).
  function markIn(text, part, id) {
    const i = part ? String(text).indexOf(part) : -1, span = x => `<span class="ln ${markCls}" id="${id}" tabindex="-1">${esc(x)}</span>`;
    return i < 0 ? span(text) : esc(text.slice(0, i)) + span(part) + esc(text.slice(i + part.length));
  }
  function docKeys(R, keys, points) {
    const list = Array.isArray(keys) ? keys.filter(k => k !== 'rules') : Object.keys(R.docs || {}); // [] = no documents, left out = all
    (points || []).filter(p => p.doc[0] !== '@').forEach(p => { if (!list.includes(p.doc)) list.push(p.doc); });
    return list;
  }
  function docsOnly(R, keys, points) {
    const list = docKeys(R, keys, points), pts = (points || []).filter(p => p.doc[0] !== '@');
    const pp = (points || []).find(p => p.doc === '@plain');
    return list.map(k => docHtml(k, R.docs[k], pts.filter(p => p.doc === k).map(p => p.line), pp && R.docs[k].plain && R.docs[k].plain.includes(pp.line) ? pp.line : null)).join('');
  }
  const rulesFor = (R, points) => ruleBox(R, (points || []).filter(p => p.doc === '@rules').map(p => p.line));
  function docsFor(R, keys, points, withRules) { return (withRules ? rulesFor(R, points) : '') + docsOnly(R, keys, points); }
  // Room screens (intro and questions) at 1366 x 768 (engine backlog 7 Nov, G4 S3/S5): the documents start at the top of the right column, next to the
  // question. The rule box goes in the left column under the answers (or under the intro) whenever the screen has documents; without documents it
  // stays in the right column as before. Paper, the digit screen and the clue documents keep the rule box with the documents.
  const stageParts = (R, keys, points) => { const docs = docsOnly(R, keys, points), rules = rulesFor(R, points);
    return docs ? { docs, left: rules, n: docKeys(R, keys, points).length } : { docs: rules, left: '', n: 0 }; };
  // Multi-part answers (insurance gate G4 S7): parts are never glued with a capital. As text (the answer sheet table): short parts become "A en b en c",
  // where a following part starts in lower case unless its first word is a name or an abbreviation (a word this lesson also writes with a capital in the
  // middle of a sentence, or one with more capitals or a digit); parts that are sentences are joined with "; ". In HTML (feedback, "Kijk terug", the
  // teacher keys and the paper answers) every part is its own line (ansHtml), with a hidden "; " between the parts for screen readers and copied text.
  const MIDCAP = new WeakMap();
  const midCaps = () => { if (!MIDCAP.has(L)) { const set = new Set(), re = /[a-zà-ÿ0-9,;:)]\s+([A-ZÀ-Ý][^\s,.;:!?"')]*)/g, txt = JSON.stringify(L); let m; while ((m = re.exec(txt))) set.add(m[1]); MIDCAP.set(L, set); } return MIDCAP.get(L); };
  const isSentence = x => /[.!?]["')]?$/.test(String(x).trim());
  const lowerFirst = x => { const w = String(x).split(/\s/)[0]; return /^[A-ZÀ-Ý][a-zà-ÿ]/.test(w) && !/[A-ZÀ-Ý0-9]/.test(w.slice(1)) && !midCaps().has(w) ? x.charAt(0).toLowerCase() + x.slice(1) : x; };
  const joinParts = ps => ps.length < 2 ? (ps[0] || '') : ps.some(isSentence) ? ps.map((x, i) => i < ps.length - 1 ? String(x).replace(/\.$/, '') : x).join('; ') : ps.map((x, i) => i ? lowerFirst(x) : x).join(t('and'));
  // Answer order (quality review 19 Nov 2026): options appear in a shuffled order per pupil tab and question,
  // so the right answer is not always in the same place. Seeded, so a reload in the same tab keeps the order.
  // Q.keepOrder keeps the authored order. Answer ids, logging, answer keys and the paper version are unchanged.
  const ORD_SEED = (() => { let v = ''; try { v = sessionStorage.getItem('e18-ord') || ''; } catch (e) { /* storage off */ } if (!v) { v = Math.random().toString(36).slice(2, 10); try { sessionStorage.setItem('e18-ord', v); } catch (e) { /* storage off */ } } return v; })();
  const ordered = Q => {
    if (!Q || Q.keepOrder || !Array.isArray(Q.options) || Q.options.length < 2) return (Q && Q.options) || [];
    let h = 2166136261; for (const ch of ORD_SEED + ':' + Q.id) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; }
    const r = () => { h = (h + 0x6D2B79F5) >>> 0; let x = h; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
    const out = Q.options.slice(); for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out;
  };
  const answerParts = (Q, v) => { const tx = id => (Q.options.find(o => o[0] === id) || [id, id])[1]; return [].concat(v).map(tx); };
  const answerLabel = (Q, v) => {
    if (Q.type === 'number') return withUnit(v, Q);
    if (Q.type === 'sort') return Q.sheet || Q.items.map(([i, x]) => x + ': ' + bucketLabel(Q, Q.correct[i])).join('; ');
    if (Q.type === 'spot') return Q.sheet || Q.correct.map(id => Q.lines.find(l => l[0] === id)[1]).join('; ');
    return Array.isArray(v) ? joinParts(answerParts(Q, v)) : answerParts(Q, v)[0];
  };
  // The right answer as HTML: the lesson's own sheet text, or one line per part when there are two or more.
  const ansHtml = (Q, v) => { if (v === undefined && Q.sheet) return esc(Q.sheet); const val = v === undefined ? Q.correct : v;
    if (Q.type === 'sort' || Q.type === 'spot') return `<span class="esc-parts">${(Q.type === 'sort' ? Q.items.map(([i, x]) => x + ': ' + bucketLabel(Q, Q.correct[i])) : Q.correct.map(id => Q.lines.find(l => l[0] === id)[1])).map(x => `<span class="esc-part">${esc(x)}</span>`).join('<span class="sr">; </span>')}</span>`;
    if (Q.type === 'number' || !Array.isArray(val) || val.length < 2) return esc(answerLabel(Q, val));
    return `<span class="esc-parts">${answerParts(Q, val).map(x => `<span class="esc-part">${esc(x)}</span>`).join('<span class="sr">; </span>')}</span>`; };

  // ===== Route 18 v1.3 begin (concept-afwijking 12, 20 Dec 2026) =====
  // Route 18 v1.3, only with the lesson field `v13` next to the v1.2 fields; without it nothing below runs. What it adds (pilotafwijkingen, concept 12):
  // three can-do goals (start screen, prologue, case notes, end screen to tick), the class clock and the guide time on the pupil screen, a light
  // pacing line, "Tijd!" at 00:00 (the same lock event as We stoppen), short synthesized sounds (WebAudio, no files; off by default, a pair turns them on with Geluid, the board
  // has its own switch, off), documents as tabs, Controleer that stays in view, a worked example and the stakes in every case intro, a level per
  // puzzle, Weet je nog? for every pair (a short one for a pair behind the guide time), rules folded in a recall-first puzzle, a scam moment in case 2
  // for every pair, a reveal at the open cabinet and an end screen in three steps (what you achieved with the feedback, the debrief, your plan card).
  // Nothing of it is sent: no new event, no new event field. Goals, the scam taps, the transfer and the plan card live in this page's memory (the
  // run, kept in session and local storage as before and cleared at the end check; the end screen in this tab's sessionStorage only, endSave);
  // the sound choice is one flag in localStorage ("e18-geluid").
  const V13 = V12 && !!(RAW.v13 && typeof RAW.v13 === 'object'), X13 = V13 ? RAW.v13 : {};
  const V13S = {
    // header chip, rank card (review 20 Dec 2026: the chip read at 12 px; the rank key needed a second read)
    accStarsSub: r => v12Bonus(r) ? `sterren · goud: ${v12Gold()}, met bonus ${v12GoldAll(r)}` : `sterren · goud vanaf ${v12Gold()}`,
    accRankKey: (g, z, r) => `Goud: 3 sterren op elke 4 puzzels. Zilver: 2 op elke 4.${v12Bonus(r) ? ' Een bonuspuzzel telt alleen mee als dat jullie hoger brengt.' : ''} Jullie: ${fmtPts(v12Pts(r))} ${v12Pts(r) === 1 ? 'ster' : 'sterren'} in ${r.done} puzzels.`,
    accRules: s => ['Samen op één scherm. De bestuurder tikt, de checker vraagt: waarom?', 'In één keer goed: een ster. Bij de tweede keer goed: een halve ster.',
      'Kies bij elke puzzel zeker of gok. Zeker én goed is een voltreffer.', `Fout? Lees eerst ${s} seconden. Jullie hebben één joker.`, 'Vier sloten open? Dan de code van de archiefkast' + (RAW.boss ? ', en later de eindbaas.' : '.')],
    accProjRules: s => ['Bestuurder tikt. Checker vraagt: waarom?', 'Zeker of gok? Zeker én goed is een voltreffer.', `Fout? Eerst ${s} seconden lezen.`, 'Eén joker per tweetal.', 'Wissel bij elke zaak.'],
    // fixed roles (23 Dec 2026): the reader of v1.2 is the checker, the other pupil the driver; they swap every case
    v12Lezer: who => `Checker: ${who}`, v12Roles1: 'Links is de checker: leest voor en vraagt waarom. Rechts is de bestuurder: tikt als jullie het eens zijn.', v12Swap: (a, b) => `Wissel! Nu is ${a} de checker en ${b} de bestuurder.`,
    toDigit: 'Zaak sluiten', v12NextIntro: (i, n) => (i === n ? 'Laatste zaak! ' : '') + (stdQs(L.rooms[i - 1]).length < 2 ? `Zaak ${i} van ${n}, kort: 1 puzzel, dan gaat slot ${i} open.` : `Zaak ${i} van ${n}: 2 puzzels, dan gaat slot ${i} open.`),
    v12NextQ1: i => stdQs(L.rooms[i - 1]).length < 2 ? `Eén puzzel. Daarna gaat slot ${i} open.` : `Puzzel 1 van 2. Daarna nog 1, dan slot ${i}.`, v12NextDone2: i => `Zeg het hardop, dan gaat slot ${i} open.`,
    v13NextCall: 'Een telefoontje tussendoor. Geen ster, geen straf.', v13ShortL: 'Jullie krijgen de korte versie van deze zaak: één puzzel. Zo halen jullie alle vier de sloten.',
    v13ConfQ: 'Hoe zeker zijn jullie?', v13Zeker: 'Zeker', v13Gok: 'Gok', v13Volt: 'Voltreffer: zeker én goed!', v13VoltOff: 'Eén voltreffer eraf.', v13ZmAll: 'Je was zeker, maar dit klopte niet. Lees de uitleg goed: juist zo\'n fout onthoud je.',
    v13GokOk: 'Goed gegokt. Lees even waarom het klopt.', v13ZNudge: 'Jullie waren zeker. Toch klopt er iets niet.', v13GNudge: 'Een gok mag mis zijn.',
    v13Joker: 'Zet de joker in', v13JokerSub: 'Eén per les. Nu goed? Dan toch een hele ster.', v13JokerOn: 'Joker ingezet. Gebruik gerust de hint. Nu goed? Dan toch een hele ster.', v13JokerChip: '1 joker', v13JokerGot: 'Joker! Toch een hele ster.',
    v13FirstH: 'Raak!', v13FirstT: 'De eerste puzzel is opgelost.',
    v13WhyH: i => `Waarom? Zeg het hardop. Dan gaat slot ${i} open.`, v13WhyT: (a, b) => `De checker (${a}) vraagt: waarom? De bestuurder (${b}) maakt de zin af:`, v13WhyGo: i => `Gezegd! Open slot ${i}`, v13WhyWait: 'Eerst hardop zeggen ...', v13WhyM: 'Zo kun je het zeggen:',
    v13CallK: z => `Telefoon! Terug naar zaak ${z}`, v13CallH: x => `${x} belt`, v13CallOk: 'Goed geholpen!', v13CallNo: 'Niet helemaal.', v13CallNext: 'Ophangen en verder',
    v13VeegN: (k, n) => `Kaart ${k} van ${n}`, v13VeegHint: 'Veeg de kaart, of tik op een knop.', v13VeegRev: 'Klopt het zo? Je kunt nog wisselen.', v13LineAll: 'Alles staat op de tijdlijn. Klopt het? Kies zeker of gok.',
    v13SpN: (i, n) => `${i} van ${n}`, v13SpScore: (a, n) => `${a} goed, ${n} spoedzaken`, v13SpOk: 'Goed!', v13SpVolt: 'Voltreffer: zeker én goed!', v13SpNo: 'Niet goed.', v13SpZNo: 'Je was zeker, maar dit klopt niet.', v13SpNext: 'Volgende spoedzaak', v13SpLast: 'Klaar',
    v13SpEnd: (a, n) => `${a} van de ${n} spoedzaken goed`, v13SpAll: 'Mevrouw Bakker kan jullie wel aannemen. Nu de eindcheck.', v13SpSome: 'Knap: dit waren de moeilijkste. Nu de eindcheck.', v13SpLate: 'Tijd! De klastimer staat op 00:00. Nu de eindcheck. Neem rustig de tijd.',
    v13Dbl: 'Eindsprint: dubbele punten!', v13DblRule: (s, n) => `Eindsprint: in de laatste ${s} seconden en bij de laatste ${n} leerlingen tellen punten dubbel.`,
    v13KlasH: 'Jullie klaspunten', v13KlasSub: (v, h) => `${v} ${v === 1 ? 'voltreffer' : 'voltreffers'} + ${h} geholpen ${h === 1 ? 'leerling' : 'leerlingen'} bij de eindbaas`, v13KlasSay: 'Roep dit getal als je docent de Papierberg opent. Elk punt is een klap.',
    v13Cal: (z, zg, g, gg) => `Zeker: ${z} keer, ${zg} goed. Gok: ${g} keer, ${gg} goed.`, v13CalOk: 'Jullie weten goed wat jullie weten.', v13CalNo: 'Vaker zeker dan goed: let op bij het nabespreken.',
    // Doe het nu
    v13DoLead: 'Ieder regelt nu zijn eigen eerste stap. Eén tikt, de ander kijkt mee. Na 4 minuten wisselen jullie.', v13WhoL: 'Voor wie?', v13Who: ['Leerling links', 'Leerling rechts'], v13Subs: ['Jouw datum', 'Zoek het echt op', 'Jouw plan', 'In je agenda'], v13SubEdit: 'Wijzig',
    v13ToLook: 'Verder: zoek het op', v13TrAgain: 'Kies iets anders', v13NewTab: 'opent in een nieuw tabblad', v13LookQ: 'Hoe ging het?', v13LookNeed: 'Kies eerst hoe het ging.', v13LookGo: 'Verder: mijn plan',
    v13PlanDay: 'Welke dag?', v13PlanTime: 'Hoe laat?', v13PlanPlace: 'Waar doe je het?', v13PlanObst: 'Wat kan er misgaan? Kies je oplossing.', v13PlanNeed2: 'Kies een stap, een dag, een tijd en een plek.',
    v13IcsBtn: 'Zet in mijn agenda', v13IcsNote: 'Je krijgt een agendabestand met twee meldingen per afspraak: jouw stap en, als hij nog komt, jouw aanmelddatum. Het wordt op dit apparaat gemaakt.', v13IcsOk: 'Gemaakt. Open mijn-stap.ics om het in je agenda te zetten.',
    v13QrL: 'QR-code met jouw stap voor je agenda', v13QrT: 'Of scan met je telefoon. Lukt dat niet? Typ de dag in je agenda.', v13Al1: 'Morgen:', v13Al2: 'Over een uur:', v13Dead: 'Laatste dag om me aan te melden voor een opleiding',
    v13SwapT: x => `Klaar! Nu ${x}.`, v13SwapB: x => `Wissel: nu ${x}`, v13AllDone: 'Allebei klaar. Hand omhoog als je docent erom vraagt: elke stap is een klap voor de Papierberg.',
    // the board
    v13TabsBoard: 'Kies wat er op het bord staat', v13KinTab: 'Klasintro', v13TimerTab: 'Klastimer', v13BergTab: 'Papierberg', v13DoTab: 'Doe het nu', v13KinPrev: 'Vorige', v13KinNext: 'Volgende', v13KinPause: 'Pauze', v13KinPlay: 'Verder', v13KinEnd: 'Naar de klastimer', v13KinN: (i, n) => `Beeld ${i} van ${n}`,
    v13StripT: 'Bij elke gong: hoeveel tweetallen hebben dit slot open?', v13Slot: i => `Slot ${i}`, v13Van: n => `van ${n}`, v13Pairs: 'Tweetallen', v13Less: 'één minder', v13More: 'één meer', v13Hp: (a, b) => `nog ${a} van ${b}`, v13HpNul: 'weg!', v13HpSr: (a, b) => `Papierberg: nog ${a} van ${b} papieren`,
    v13BergH: 'De klas tegen de Papierberg', v13BergT: 'Elk tweetal roept zijn klaspunten. Elk punt is een klap.', v13BergWon: 'De Papierberg is weg!', v13BergWonT: 'Dat deed de hele klas samen.', v13BergP: 'Klaspunten van een tweetal', v13BergGo: 'Klap!', v13BergC: (a, n) => `${a} van ${n} tweetallen geteld`,
    v13BergHd: 'De laatste klap: handen met een datum en een tijd', v13BergHgo: 'Tel de handen', v13BergUndo: 'Laatste getal terug', v13BergNew: 'Opnieuw beginnen',
    v13DoOne: 'Links op het scherm, rechts zoekt mee.', v13DoTwo: 'Wissel! Nu rechts op het scherm.', v13DoEnd: 'Tijd! Handen omhoog.', v13DoStart: 'Start 8 minuten', v13DoList: ['Jouw eigen aanmelddatum', 'Zoek een echte open dag of meeloopdag', 'Kies een dag, een tijd en een plek', 'Zet het in je agenda'], v13DoQ: 'Straks: hand omhoog als je stap een datum en een tijd heeft.',
    weStopAsk: 'Zegt je docent dat jullie moeten stoppen?',
    // the teacher screen (review 20 Dec 2026: "kamer" was left where pupils see "zaak")
    qsH: 'Klaar in 10 minuten', qsLead: 'Vier stappen. Een klok houdt de voorbereidingstijd bij. U ziet die terug in het lesverslag op dit scherm.',
    qsSteps: [['plan', 'Lees de spelleiderskaart', 'Eén A4, voor en achter: wat u per minuut zegt en doet, en de vier stellingen voor de nabespreking. Ongeveer 4 minuten.'],
      ['print', 'Print het printpakket', 'Eén bestand: de spelleiderskaart, de antwoorden en de strookjes Mijn volgende stap (4 per A4). Lees de code van de kast niet voor en zet de antwoorden niet op het bord.'],
      ['link', 'Test de link', 'Open het leerlingscherm in een nieuw tabblad. Ziet u het startscherm van de les? Dan werkt de link. Deze test verstuurt niets.'],
      ['board', 'Start de les en zet het bord in Projectiemodus', 'Kies Ja of Nee bij de vraag over delen en tik op Start de les. Zet dan het bord in Projectiemodus: groot, met de klascode, de QR-code en de timer.']],
    // pupil strings of v1.3
    v13GoalsH: 'Na deze les kun je:', v13GoalsPro: 'Jullie doelen', v13GoalGot: n => `Doel ${n} gehaald`, v13GoalPart: n => `Doel ${n}: half gehaald`,
    v13ClockSr: 'Klastijd over:', v13Guide: (i, x) => `zaak ${i} klaar bij ${x}`, v13Pace: 'Jullie lopen iets achter. Overleg kort, kies en ga door. Vast? Tik op Hint.',
    v13Warn: 'Nog 1 minuut! Rond deze puzzel af. Om 00:00 gaan jullie naar de eindcheck.', v13Stakes: 'Wat staat er op het spel?', v13ExH: 'Voorbeeld, al uitgewerkt', v13Lvl: ['opwarmer', 'pittig', 'expert'], v13LvlSr: 'Moeilijkheid:',
    v13Klopt: 'Klopt', v13KloptNiet: 'Klopt niet', v13KloptQ: 'Klopt dit?', v13KloptA: 'het klopt', v13KloptNietA: 'het klopt niet',
    v13TabsL: 'Documenten', v13RulesFold: 'Regels nodig? Probeer het eerst zonder. Tik hier om ze te zien.',
    v13SndL: 'Geluid', v13SndOn: 'aan', v13SndOff: 'uit', v13SndBoard: 'Geluid op het bord', v13SndTipOn: 'Tik om het geluid aan te zetten', v13SndTipOff: 'Tik om het geluid uit te zetten',
    v13TimeH: 'Tijd! De klastimer staat op 00:00.', v13TimeLead: (k, n) => `Jullie sloten ${k} van de ${n} zaken.`, v13TimeNext: 'Nu de eindcheck: dezelfde soort vragen als aan het begin. Neem rustig de tijd.',
    v13MailL: 'De mail', v13Found: (a, n) => `Gevonden: ${a} van ${n} tekens van nep.`, v13Sign: 'Teken van nep.', v13NoSign: 'Geen teken van nep.', v13Missed: 'Deze zag je niet.',
    v13ScamDone: 'Klaar met de mail', v13Todo: 'Wat doe je?',
    v13StepsL: 'Eindscherm', v13Step: (i, n) => `Stap ${i} van ${n}`, v13StepNames: ['Wat jullie bereikten', 'Nabespreken', 'Doe het nu'], v13Next: x => `Verder: ${x}`, v13Prev: 'Terug',
    v13TickH: 'Kun je het nu? Vink aan wat je kunt.', v13Practiced: n => `geoefend in zaak ${n}`, v13Part: n => `deels geoefend, in zaak ${n}`, v13NotPracticed: 'niet aan toegekomen: kijk bij de nabespreking',
    v13ChkLine: (a, b, c, d) => `Startcheck: ${a} van ${b} goed. Eindcheck: ${c} van ${d} goed.`, v13ChkMore: 'Per vraag bekijken',
    v13Local: 'Wat je hier kiest en typt, wordt niet verstuurd. Het blijft alleen in dit tabblad, en hooguit een uur.',
    v13TrCheck: 'Controleer', v13TrNeed: 'Kies eerst bij elke vraag iets.', v13TrOk: 'Goed!', v13TrNo: 'Niet helemaal.', v13TrYour: x => `Jouw datum: uiterlijk ${x}.`, v13TrWeekend: 'Dat is in het weekend: meld je liever een paar dagen eerder aan.', v13TrToday: 'Dat is vandaag!',
    v13PlanH: 'Mijn stap', v13PlanStep: 'Wat ga je doen?', v13PlanWhen: 'Wanneer?', v13PlanWhenHelp: 'Weet je de datum nog niet? Kies de dag waarop je hem opzoekt.', v13PlanWhere: 'Bij welke opleiding?', v13PlanWhereHelp: 'Mag leeg blijven.',
    v13PlanMake: 'Maak mijn plankaart', v13PlanNeed: 'Kies een stap en een datum.', v13PlanPast: 'Die dag is al voorbij. Kies vandaag of een dag later.', v13PlanCardH: 'Mijn plan na Route 18', v13PlanPrint: 'Print of bewaar als pdf', v13PlanAgain: 'Plan aanpassen',
    v13PlanHome: 'Thuis: laat deze kaart zien en vraag: wie gaat er met me mee?', v13PlanSlip: 'Schrijf je stap ook op je papieren strookje Mijn volgende stap.',
    v13QsCard: 'Open de spelleiderskaart (pdf)', v13QsPack: 'Open het printpakket (pdf)',
    v13TakeH: 'Alle acties uit de zaken', v13SlipH: 'Wat staat er op je strookje?', v13FastH: 'Snel klaar?', v13FbH: 'Wat vonden jullie ervan?'
  };
  // The teacher's help texts that still said "kamer" or "het slot" (review 20 Dec 2026, F2): the same text with zaak, zaken and the archiefkast.
  const V13FIX = { probs: 1, paperNote: 1, paperBtn: 1 };
  const v13Zaak = v => typeof v === 'string' ? v.replace(/\bKamers\b/g, 'Zaken').replace(/\bkamers\b/g, 'zaken').replace(/\bKamer\b/g, 'Zaak').replace(/\bkamer\b/g, 'zaak').replace(/\bHet slot\b/g, 'De archiefkast').replace(/\bhet slot\b/g, 'de archiefkast')
    : Array.isArray(v) ? v.map(x => Array.isArray(x) && x[0] === 'lock' ? ['lock', 'De archiefkast gaat niet open', ['De code volgt de jaarplanner op de kast, niet de volgorde van de zaken. Laat het tweetal de tekeningen op de briefjes naast de planner leggen.', 'Na drie foute codes laat de kast de code zien.']] : v13Zaak(x)) : v;
  const v13t = tt => (k, ...a) => Object.prototype.hasOwnProperty.call(V13S, k) ? (typeof V13S[k] === 'function' ? V13S[k](...a) : V13S[k]) : V13FIX[k] ? v13Zaak(tt(k, ...a)) : tt(k, ...a);
  if (V13) { t = v13t(t); document.documentElement.classList.add('v13'); }

  // ----- class clock, guide time, pacing line, Tijd! at 00:00 -----
  // The clock is the pair's own: 24 minutes (the lesson minutes, or &tijd= from the teacher's link) from the end of the start check, as the boss
  // already counts (classEndAt). The guide time per case is the board's ("klaar bij 15:00"). Nothing is sent; at 00:00 the escape goes to the
  // "Tijd!" screen, whose button is the one of We stoppen (stopExit: the same lock event {opened: false, sec} as when the teacher says stop).
  const v13Left = () => Math.max(0, LIMIT_MIN * 60 - elapsed());
  const v13GuideLeft = i => { const g = L.guideAt && L.guideAt[i]; return g == null ? null : Math.max(0, LIMIT_MIN * 60 - g * 60); };
  const v13Behind = () => { const r = S.run, g = r && L.guideAt && L.guideAt[r.ri]; return !!(r && r.t0 && g != null && (S.view === 'intro' || S.view === 'q') && elapsed() > g * 60 + (X13.paceSec || 60)); };
  function v13Clock() {
    if (CY) return ''; // cycli: the mission clock in the header, not the class clock
    const r = run(), left = v13Left(), at = S.view === 'lock' || S.view === 'spoed' ? null : v13GuideLeft(r.ri);
    return `<span class="v13-clock${left <= 120 ? ' low' : ''}" id="v13clock"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg><span class="sr">${esc(t('v13ClockSr'))} </span><b id="v13left" role="timer">${mmss(left)}</b>${at != null ? `<small id="v13guide">${esc(t('v13Guide', r.ri + 1, mmss(at)))}</small>` : ''}</span>`;
  }
  // The pacing line and the one-minute line are two parts, each at most once on the screen (v13Tick adds a part only when its own id is absent:
  // the pace line after a warning that is already there no longer brings a second "Nog 1 minuut!").
  const v13PaceLine = () => v13Behind() ? `<p class="v13-pace" id="v13pace" role="status">${esc(t('v13Pace'))}</p>` : '';
  const v13WarnLine = () => S.run && S.run.v13warn && v13Left() > 0 ? `<p class="v13-pace v13-warn" id="v13warn" role="status">${esc(t('v13Warn'))}</p>` : '';
  const v13Pace = () => v13PaceLine() + v13WarnLine();
  function v13TimeView() {
    const r = run(), k = r.digits.filter(x => x != null).length, n = L.rooms.length;
    return hud() + `<section class="card esc-stopv v13-time" aria-labelledby="stoph"><p class="v13-time-big" aria-hidden="true">00:00</p><h2 tabindex="-1" id="stoph">${esc(t('v13TimeH'))}</h2><p class="esc-cluetext">${esc(t('v13TimeLead', k, n))}</p><p>${esc(t('v13TimeNext'))}</p><div class="row"><button class="btn esc-go big" data-act="p-skip" id="pskip">${t('pStopSkip')}</button></div></section>`;
  }

  // ----- sound: short synthesized effects (WebAudio, no files) -----
  const V13SND = 'e18-geluid', TUNES = { right: [[784, 0, .09], [1047, .07, .18]], wrong: [[247, 0, .16, 'triangle'], [196, .11, .22, 'triangle']], unlock: [[587, 0, .07], [880, .06, .16]],
    open: [[523, 0, .12], [659, .1, .12], [784, .2, .12], [1047, .3, .4]], win: [[523, 0, .11], [659, .11, .11], [784, .22, .11], [1047, .33, .22], [784, .55, .09], [1047, .64, .5]],
    end: [[392, 0, .14], [523, .14, .3]], time: [[880, 0, .2], [698, .22, .2], [523, .44, .45]], gong: [[440, 0, .7], [659, 0, .7]],
    first: [[523, 0, .1], [659, .09, .1], [784, .18, .1], [1047, .27, .16], [1319, .4, .45]], ring: [[1175, 0, .07], [1480, .08, .07], [1175, .16, .07], [1480, .24, .1], [1175, .5, .07], [1480, .58, .07], [1175, .66, .07], [1480, .74, .1]], tick: [[660, 0, .05]],
    sprint: [[587, 0, .09], [587, .12, .09], [880, .24, .3]], hit: [[150, 0, .2, 'triangle'], [95, .05, .28, 'triangle'], [900, 0, .04, 'square']], ping: [[1319, 0, .12], [1760, .11, .35]], whoosh: [[330, 0, .16, 'triangle'], [494, .1, .24, 'triangle']] };
  // Off by default (control room, 20 Dec 2026: 30 laptops at once is too loud). A pair turns it on with Geluid; that choice is the one flag "e18-geluid" = 1.
  let v13SndOn = (() => { try { return localStorage.getItem(V13SND) === '1'; } catch (e) { return false; } })(), v13Ac = null, v13BoardSnd = true; // the board: on by default with one clear switch (23 Dec 2026), the laptops stay off
  function v13Audio() { if (v13Ac) return v13Ac; const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; try { v13Ac = new A(); } catch (e) { v13Ac = null; } return v13Ac; }
  function v13Snd(k) {
    if (!V13) return; const board = S.view === 'proj';
    if (board ? !v13BoardSnd : !v13SndOn) return;
    const ac = v13Audio(), N = TUNES[k]; if (!ac || !N) return;
    try { if (ac.state === 'suspended') ac.resume(); const t0 = ac.currentTime + .02;
      N.forEach(([f, at, d, type]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(.0001, t0 + at); g.gain.exponentialRampToValueAtTime(.11, t0 + at + .015); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + d);
        o.connect(g); g.connect(ac.destination); o.start(t0 + at); o.stop(t0 + at + d + .05); }); } catch (e) { /* no sound on this device: the screen says it all */ }
  }
  // The pupil's switch sits next to Leeshulp (one tab stop, 44 px); a name that does not change and aria-pressed for on or off.
  function v13SndBtn() {
    if (!V13 || document.getElementById('v13snd')) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'v13snd'; b.className = 'v13-snd';
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="w" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/><path class="x" d="M16 9l6 6M22 9l-6 6"/></svg><span>${esc(t('v13SndL'))}</span><small aria-hidden="true"></small>`;
    const upd = () => { b.setAttribute('aria-pressed', String(v13SndOn)); b.querySelector('small').textContent = v13SndOn ? t('v13SndOn') : t('v13SndOff'); b.title = v13SndOn ? t('v13SndTipOff') : t('v13SndTipOn'); };
    b.addEventListener('click', () => { v13SndOn = !v13SndOn; try { localStorage.setItem(V13SND, v13SndOn ? '1' : '0'); } catch (e) { /* the choice holds for this page */ } upd(); if (v13SndOn) v13Snd('right'); });
    upd(); const bar = document.querySelector('.e18-ra');
    if (bar) bar.insertBefore(b, bar.firstChild); else { const d = document.createElement('div'); d.className = 'e18-ra'; d.appendChild(b); document.body.insertBefore(d, document.body.firstChild); }
  }
  if (V13) document.addEventListener('DOMContentLoaded', v13SndBtn);
  // Sound after a tap or a submit: compare the state before (capture) with the state after the lesson's own handler (document, bubble).
  let v13Pre = null, v13BossPh = '', v13BoardMark = -1, v13BossSeen = null;
  const v13State = () => { const r = S.run, q = r && r.q; return { v: S.view, qs: q ? q.state : '', qt: q ? q.tries : 0, qr: !!(q && q.right), rc: r ? r.rcq : null, ri: r ? r.ri : 0,
    d: r ? r.digits.filter(x => x != null).length : 0, lt: r ? r.lockTries : 0, br: BS ? BS.right || 0 : 0, bw: BS ? BS.wrong || 0 : 0 }; };
  function v13Sfx(a, b) {
    if (b.v === 'open' && a.v !== 'open') return v13Snd('open');
    if (b.d > a.d) return v13Snd('unlock');
    if (b.br > a.br || b.bw > a.bw) { v13BossSeen = [b.br, b.bw]; return v13Snd(b.br > a.br ? 'right' : 'wrong'); }
    if (a.v === 'q' && b.v === 'q' && b.qt > a.qt) return v13Snd(b.qs === 'done' && b.qr ? (S.run.q && S.run.q.cel ? 'first' : 'right') : 'wrong');
    if (a.rc === 'ask' && b.rc && b.rc !== 'ask') { const R = L.rooms[b.ri]; return v13Snd(R && R.recall && v13RecallOk(R.recall, b.rc) ? 'right' : 'wrong'); }
    if (a.v === 'lock' && b.v === 'lock' && b.lt > a.lt) return v13Snd('wrong');
  }
  ['click', 'submit'].forEach(ev => { document.addEventListener(ev, () => { v13Pre = V13 && S.run ? v13State() : null; }, true);
    document.addEventListener(ev, () => { const a = v13Pre; v13Pre = null; if (a && S.run) v13Sfx(a, v13State()); }); });

  function v13Tick() {
    if (!V13) return;
    const r = S.run; v13BoardTick();
    if (S.view === 'q' && r && r.q && r.q.state === 'done') { const b = document.getElementById('v13whygo'); if (b && b.disabled && v13WhyReady(r.q)) { b.disabled = false; b.textContent = t('v13WhyGo', r.ri + 1); } }
    if (r && S.view === 'spoed') { const l = v13Left(), e = document.getElementById('v13left'); if (e && e.textContent !== mmss(l)) e.textContent = mmss(l); if (l <= 0) { v13Snd('time'); v13SpoedEnd(true); return; } }
    if (BS && S.view === 'boss' && BS.phase === 'play') v13Sprint();
    if (r && r.t0 && ESCAPE_VIEWS.includes(S.view) && !CY) { // cycli: the mission clock, not the class clock
      const left = v13Left(), el = document.getElementById('v13left');
      if (el && el.textContent !== mmss(left)) { el.textContent = mmss(left); const c = el.closest('.v13-clock'); if (c) c.classList.toggle('low', left <= 120); }
      if (left <= 60 && left > 0 && !r.v13warn) { r.v13warn = true; v13Snd('gong'); const n = document.getElementById('v13pace') || document.getElementById('v12next'); if (n && !document.getElementById('v13warn')) n.insertAdjacentHTML('afterend', v13WarnLine()); }
      if (left <= 0 && !r.timeOut) { r.timeOut = true; r.stopAsk = false; r.prevView = S.view; r.lockErr = false; r.lockVals = null; S.view = 'stop'; render('#stoph'); v13Snd('time'); return; }
      if (v13Behind() && !document.getElementById('v13pace')) { const n = document.getElementById('v12next'); if (n) n.insertAdjacentHTML('afterend', v13PaceLine()); }
    }
    // the board: a soft gong at each guide time and a close at 00:00, with "Geluid op het bord" on (the default)
    if (S.view === 'proj' && (T.running || T.left <= 0)) { const marks = (L.guideAt || []).map(g => g * 60).concat(T.dur * 60), gone = T.dur * 60 - T.left, k = marks.filter(x => gone >= x).length;
      if (v13BoardMark >= 0 && k > v13BoardMark && v13BoardSnd) v13Snd(k >= marks.length ? 'time' : 'gong'); v13BoardMark = k; } else v13BoardMark = -1;
    // a boss answer by a swipe or an arrow key (no click): the same sound, from here
    if (BS) { const br = BS.right || 0, bw = BS.wrong || 0, o = v13BossSeen; if (o && (br > o[0] || bw > o[1]) && br >= o[0] && bw >= o[1]) v13Snd(br > o[0] ? 'right' : 'wrong'); v13BossSeen = [br, bw]; }
    // the boss: a fanfare when it is beaten, a short close otherwise (the boss may end by its own clock, so here and not on a tap)
    const ph = BS ? BS.phase : ''; if (v13BossPh === 'play' && ph === 'end' && S.view === 'boss') v13Snd(BS.last && BS.last.beaten ? 'win' : 'end'); v13BossPh = ph;
  }
  if (V13) setInterval(v13Tick, 250);

  // ----- documents as tabs, rules folded in a recall-first puzzle -----
  const v13Id = k => 'v13-' + String(k).replace(/[^a-z0-9_-]/gi, '');
  const v13DocName = (k, D) => D.tab || (D.type === 'chat' ? 'Chat met ' + D.name : D.title || D.place || D.from || k);
  function v13Tabs(R, list, pts, cur) {
    const pd = pts.filter(p => p.doc[0] !== '@'), pp = pts.find(p => p.doc === '@plain');
    const on = pd.length && list.includes(pd[0].doc) ? pd[0].doc : list.includes(cur) ? cur : list[0];
    return `<div class="v13-tabs"><div class="v13-tablist" role="tablist" aria-label="${esc(t('v13TabsL'))}">` + list.map(k => `<button type="button" role="tab" class="v13-tab" id="${v13Id(k)}-t" aria-controls="${v13Id(k)}-p" aria-selected="${k === on}" tabindex="${k === on ? 0 : -1}" data-v13tab="${esc(k)}">${esc(v13DocName(k, R.docs[k]))}</button>`).join('') + '</div>'
      + list.map(k => `<div class="v13-panel" role="tabpanel" id="${v13Id(k)}-p" aria-labelledby="${v13Id(k)}-t" tabindex="0"${k === on ? '' : ' hidden'}>${docHtml(k, R.docs[k], pd.filter(p => p.doc === k).map(p => p.line), pp && R.docs[k].plain && R.docs[k].plain.includes(pp.line) ? pp.line : null)}</div>`).join('') + '</div>';
  }
  function v13Stage(R, Q, pts, rulesTop, P) {
    const r = run(), q = Q ? r.q : null, list = docKeys(R, Q ? Q.docs : null, pts);
    if (Q && !rulesTop && !list.length && v12Kind(Q) && !Q.recallFirst) { const ru = rulesFor(R, pts); if (ru) return { docs: '', left: ru, n: 0 }; } // a phone: the rules before the answers, not after them
    if (list.length < 2 && !(Q && Q.recallFirst)) return P;
    let rules = rulesFor(R, pts);
    if (rules && Q && Q.recallFirst) { const open = q && (q.state === 'retry' || q.state === 'gate') && pts.some(p => p.doc === '@rules'); rules = `<details class="v13-rfold"${open ? ' open' : ''}><summary>${esc(t('v13RulesFold'))}</summary>${rules}</details>`; }
    const cur = Q ? q.tab : (String(r.v13tab || '').split(':')[0] === String(r.ri) ? String(r.v13tab).slice(String(r.ri).length + 1) : '');
    const docs = list.length >= 2 ? v13Tabs(R, list, pts, cur) : docsOnly(R, Q ? Q.docs : null, pts);
    if (rulesTop) return { docs: rules + docs, left: '', n: list.length };
    return docs ? { docs, left: rules, n: list.length } : { docs: rules, left: '', n: 0 };
  }
  function v13TabGo(b, focus) {
    const box = b.closest('.v13-tabs'); if (!box) return;
    box.querySelectorAll('[role="tab"]').forEach(x => { const on = x === b; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; const p = document.getElementById(x.getAttribute('aria-controls')); if (p) p.hidden = !on; });
    if (focus) b.focus();
    const r = S.run; if (r) { if (S.view === 'q' && r.q) r.q.tab = b.dataset.v13tab; else r.v13tab = r.ri + ':' + b.dataset.v13tab; saveRun(); }
  }
  document.addEventListener('click', e => { const b = V13 && e.target.closest && e.target.closest('[data-v13tab]'); if (b) v13TabGo(b, false); });
  document.addEventListener('keydown', e => {
    const b = V13 && e.target.closest && e.target.closest('[data-v13tab]'); if (!b || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const all = [...b.parentNode.querySelectorAll('[data-v13tab]')], i = all.indexOf(b), j = e.key === 'Home' ? 0 : e.key === 'End' ? all.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length;
    e.preventDefault(); v13TabGo(all[j], true);
  });
  // "Toon waar het staat" to a line in a closed tab or folded rules: open it first (capture, before the lesson's own handler scrolls to it)
  document.addEventListener('click', e => {
    const b = V13 && e.target.closest && e.target.closest('[data-act="show-line"]'); if (!b) return; const el = document.getElementById(b.dataset.id); if (!el) return;
    const p = el.closest('.v13-panel'); if (p && p.hidden) { const tb = document.getElementById(p.getAttribute('aria-labelledby')); if (tb) v13TabGo(tb, false); }
    const f = el.closest('details.v13-rfold'); if (f) f.open = true;
  }, true);

  // ----- goals, stakes, worked example, level -----
  const v13GoalDone = (g, r) => !!r && (g.rooms || []).length > 0 && g.rooms.every(id => { const i = L.rooms.findIndex(R => R.id === id); return i >= 0 && r.digits[i] != null && !(r.cyLock && r.cyLock[i] === 'half'); });
  function v13Goals(where) {
    const G = X13.goals || []; if (!G.length) return '';
    return `<div class="v13-goals v13-goals-${where}" id="v13goals"><p class="v13-goals-h">${esc(where === 'pro' ? t('v13GoalsPro') : t('v13GoalsH'))}</p><ol>${G.map(g => `<li>${esc(g.text)}</li>`).join('')}</ol></div>`;
  }
  function v13NoteGoal(R) { // the goal this case completes (or half of it)
    const r = run(), G = X13.goals || [], out = [];
    G.forEach((g, n) => { if (!(g.rooms || []).includes(R.id)) return; const done = v13GoalDone(g, r);
      out.push(`<p class="v13-goalgot${done ? '' : ' half'}${r.fx === 'note' ? ' pop' : ''}" id="v13goalgot"><span class="v13-tick" aria-hidden="true">${done ? '✓' : '½'}</span><span><b>${esc(t(done ? 'v13GoalGot' : 'v13GoalPart', n + 1))}</b> ${esc(g.text)}</span></p>`); });
    return out.join('');
  }
  function v13Intro(R) {
    const X = R.v13 || {};
    return (X.stakes ? `<p class="v13-stakes"><b>${esc(t('v13Stakes'))}</b> ${esc(X.stakes)}</p>` : '')
      + (X.example && X.example.length ? `<div class="v13-ex" id="v13ex"><p class="v13-ex-h">${esc(t('v13ExH'))}</p><ol>${X.example.map((x, i) => `<li${i === X.example.length - 1 ? ' class="so"' : ''}>${esc(x)}</li>`).join('')}</ol></div>` : '');
  }
  const v13Level = Q => { const n = Math.max(1, Math.min(3, Q.level || (Q.bonus ? 3 : 1))); return ` <span class="v13-lvl l${n}"><span class="sr">${esc(t('v13LvlSr'))} </span><span aria-hidden="true">${'●'.repeat(n)}${'○'.repeat(3 - n)}</span> ${esc(t('v13Lvl')[n - 1])}</span>`; };
  // Weet je nog? for every pair (v1.2 skipped it for a pair behind). A pair more than recallLagSec behind the guide time of the previous case gets the
  // short form: one statement (rc.short {s, ok}) and Klopt or Klopt niet, still without the rules in view. Never sent, as in v1.2.
  const v13RecallShort = rc => { const r = run(), i = r.ri, g = L.guideAt && L.guideAt[i - 1];
    if (r.rcShortRi !== i) { r.rcShortRi = i; r.rcShort = !!(rc.short && g != null && v12Lead() > g * 60 + Number(RAW.recallLagSec == null ? 30 : RAW.recallLagSec)); }
    return r.rcShort && rc.short ? rc.short : null; };
  const v13RecallOpts = rc => v13RecallShort(rc) ? [['ja', t('v13Klopt')], ['nee', t('v13KloptNiet')]] : rc.options;
  const v13RecallQ = rc => { const sh = v13RecallShort(rc); return sh ? t('v13KloptQ') + ' ' + sh.s : rc.q; };
  const v13RecallOk = (rc, v) => { const sh = V13 && run().rcShortRi === run().ri && run().rcShort && rc.short; return sh ? v === (sh.ok ? 'ja' : 'nee') : v === rc.correct; };
  const v13RecallRight = rc => { const sh = V13 && run().rcShort && rc.short; return sh ? (sh.ok ? t('v13KloptA') : t('v13KloptNietA')) : (rc.options.find(o => o[0] === rc.correct) || [, ''])[1]; };

  // ----- the scam moment (case 2, every pair): tap the signs of a fake mail; no star, no penalty, nothing sent -----
  const v13ScamOf = R => (V13 && R && R.v13 && R.v13.scam) || null;
  const v13ScamOpen = R => !!v13ScamOf(R) && !(run().sc && run().sc.done);
  function v13ScamCard(R) {
    const M = v13ScamOf(R); if (!M) return ''; const r = run(), sc = r.sc || (r.sc = { found: [], no: [], done: false }), n = M.parts.filter(p => p[2]).length;
    const part = ([id, x, sign, why, kind]) => { const f = sc.found.includes(id), no = sc.no.includes(id), miss = sc.done && sign && !f;
      return `<button type="button" class="v13-mp${kind ? ' ' + esc(kind) : ''}${f ? ' sign' : ''}${no ? ' nosign' : ''}${miss ? ' missed' : ''}" data-v13scam="${esc(id)}" aria-pressed="${f || no}"${sc.done || f || no ? ' aria-disabled="true"' : ''}><span class="v13-mpt">${esc(x)}</span>${f || no || miss ? `<span class="v13-why">${esc((f ? t('v13Sign') : no ? t('v13NoSign') : t('v13Missed')) + ' ' + why)}</span>` : ''}</button>`; };
    const src = (M.sources || []).map(srcLink).filter(Boolean).join('; ');
    return `<section class="card v13-scam" id="v13scam" aria-labelledby="v13scamh"><h2 class="h3" id="v13scamh" tabindex="-1">${esc(M.title)}</h2><p>${esc(M.lead)}</p><p class="v13-task"><b>${esc(M.task)}</b></p>
      <div class="v13-mail" role="group" aria-label="${esc(t('v13MailL'))}"><p class="v13-stamp">${esc(M.stamp)}</p>${M.parts.map(part).join('')}</div><p class="v13-mailn" id="v13mailn" role="status">${esc(t('v13Found', sc.found.length, n))}</p>
      ${sc.done ? `<div class="v13-todo" id="v13todo" tabindex="-1"><p><b>${esc(t('v13Todo'))}</b> ${esc(M.todo)}</p>${src ? `<details class="esc-src v12-src"><summary>${t('v12Sources', (M.sources || []).length)}</summary><p>${src}</p></details>` : ''}</div>`
      : `<div class="row"><button type="button" class="btn ghost" data-v13scamdone="1" id="v13scamdone">${esc(t('v13ScamDone'))}</button></div>`}</section>`;
  }
  document.addEventListener('click', e => {
    if (!V13 || !S.run || S.view !== 'clue') return; const R = room(), M = v13ScamOf(R); if (!M) return; const r = run(), sc = r.sc || (r.sc = { found: [], no: [], done: false });
    const b = e.target.closest && e.target.closest('[data-v13scam]'), d = e.target.closest && e.target.closest('[data-v13scamdone]');
    if (b && !sc.done) { const id = b.dataset.v13scam, P = M.parts.find(p => p[0] === id); if (!P || sc.found.includes(id) || sc.no.includes(id)) return;
      (P[2] ? sc.found : sc.no).push(id); v13Snd(P[2] ? 'right' : 'wrong');
      if (sc.found.length >= M.parts.filter(p => p[2]).length) { sc.done = true; render('#v13todo', true); } else render(`[data-v13scam="${CSS.escape(id)}"]`, true); }
    else if (d && !sc.done) { sc.done = true; render('#v13todo', true); }
  });

  // ----- the reveal at the open cabinet: what the pair saved, case by case (only the cases it closed) -----
  function v13Reveal(r) {
    const X = X13.reveal; if (!X || !Array.isArray(X.lines)) return '';
    const lines = X.lines.map((x, i) => r.digits[i] != null ? x : null).filter(Boolean); if (!lines.length) return '';
    return `<section class="v13-reveal" id="v13reveal" aria-labelledby="v13revh"><p class="v13-reveal-h" id="v13revh">${esc(X.title)}</p><ul>${lines.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${X.twist ? `<p class="v13-twist">${esc(X.twist)}</p>` : ''}</section>`;
  }

  // ----- end screen in three steps -----
  // In the order of the lesson, the same on the pupil screen, the teacher screen and the spelleiderskaart (grade 20 Dec 2026, MUST 4 and 5):
  // 1 what you achieved (rank, goals to tick, the checks in one line, the boss) with the feedback taps on the same screen, so a pair can rate the
  // lesson without a click; 2 the debrief at minute 33 (the four statements, Snel klaar?); 3 your plan in the last minutes (one rule on your own
  // situation, then a step with a date: a card to print or keep). A reload on the end screen comes back to the same step with the ticks, the plan
  // and the feedback (MUST 6): kept in this tab only (sessionStorage, at most RUN_TTL, as the boss), never sent; a new start or Opnieuw clears it.
  const v13Date = iso => { const [y, m, d] = String(iso).split('-').map(Number); return v13Ymd(y, [m, d]).txt; };
  const v13Ymd = (y, md) => { const [m, d] = md; const dt = new Date(y, m - 1, d); return { dt, txt: `${['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'][dt.getDay()]} ${d} ${MONTHS.nl[m - 1]} ${y}`, we: dt.getDay() === 0 || dt.getDay() === 6 }; };
  const v13Today = () => { const d = new Date(now()); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
  const v13Iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const v13Fill = (s, o) => String(s || '').replace(/\{(\w+)\}/g, (m, k) => o[k] != null ? o[k] : m);
  // MUST 2: the registration date of the pupil's own route in the chosen exam year, against today on this device. The dates count "tot en met",
  // so a date is past from the day after. next: the same day a year later (the next date that counts for a numerus fixus); alt: the date of the
  // other bachelors in the same year (for a pupil past the fixus date). The texts for a past date are in the lesson data (v13.transfer.past).
  function v13Reg(tr) {
    const X = X13.transfer || {}, K = X.key || {}, D = X.dates || [], want = D.find(d => d[0] === K[tr.route]); if (!want || !tr.year) return null;
    const y = Number(tr.year), td = v13Today(), when = v13Ymd(y, want[2]), b = D.find(d => d[0] === K.bach), alt = b && tr.route === 'fix' ? v13Ymd(y, b[2]) : null;
    return { when, past: when.dt < td, today: +when.dt === +td, next: v13Ymd(y + 1, want[2]), alt: alt && !(alt.dt < td) ? alt : null };
  }
  function v13Fb(r) {
    if (!logActive()) return '';
    const row = (k, lab, lo, hi) => `<fieldset><legend>${lab}</legend><div class="taps" role="group">${[1, 2, 3, 4, 5].map(v => `<button class="tap" data-act="tap" data-k="${k}" data-v="${v}" aria-pressed="${r.fb[k] === v}" aria-label="${t('ofFive', v)}${v === 1 ? ', ' + lo : v === 5 ? ', ' + hi : ''}">${v}</button>`).join('')}</div>${CY ? `<small class="note cy-scale"><span>${lo}</span><span>${hi}</span></small>` : `<small class="note">1 = ${lo}, 5 = ${hi}</small>`}</fieldset>`;
    const wish = `<fieldset class="wish"><legend>${t('wishQ')} <small>${t('wishOpt')}</small></legend><div class="wish-opts" role="group">${wishList().map(w => `<button class="tap wish-tap" data-act="wish" data-v="${w}" aria-pressed="${r.fb.wish === w}">${esc(t('wishes')[w])}</button>`).join('')}</div></fieldset>`;
    return r.fb.sent ? `<section class="card esc-wide v13-fb" id="pfb" tabindex="-1"><p id="pfbmsg">${pfbMsg()}</p></section>`
      : `<section class="card esc-wide v13-fb" aria-labelledby="v13fbh"><h2 class="h3" id="v13fbh">${t('pfbTitle')}</h2><div class="v13-fbrow">${row('fun', t('fun'), t('funLo'), t('funHi'))}${row('learned', t('learned'), t('learnedLo'), t('learnedHi'))}</div>${CY ? `<details class="cy-more" id="cymore"${r.fb.hard || r.fb.wish ? ' open' : ''}><summary>${esc(CYS.moreQ)}</summary>` : ''}<fieldset class="wish" id="hardq"><legend>${t('hardQ')} <small>${t('hardOpt')}</small></legend><div class="wish-opts" role="group">${HARDS.map(w => `<button class="tap wish-tap" data-act="hard" data-v="${w}" aria-pressed="${r.fb.hard === w}">${esc(t('hards')[w])}</button>`).join('')}</div></fieldset>${wish}${CY ? '</details>' : ''}
          <div class="row"><button class="btn" data-act="send-pfb" ${r.fb.fun && r.fb.learned ? '' : 'disabled'}>${t('send')}</button></div><p class="note">${t('pfbNote')}</p></section>`;
  }
  function v13Step1(r) {
    const A = r.chk.start, Z = r.chk.end, skipped = r.stopped === 'skip', rk = rankOf(r.first, r.done);
    const rows = res => res ? formQs(res.form).filter(Q => !Q.control).map(Q => `<tr><th scope="row">${esc(Q.prompt)}</th><td data-h="${esc(t('colRight'))}">${esc(chkAns(Q))}</td><td data-h="${esc(t('colResult'))}">${res.ans[Q.id] === Q.correct ? t('ok') : t('wrong')}</td></tr>`).join('') : '';
    const xr = res => { const Q = res && formQs(res.form).find(x => x.control); return Q ? res.ans[Q.id] === Q.correct : null; }, xa = xr(A), xz = xr(Z), hi = x => !!x && x.score >= Math.ceil(0.75 * x.max);
    const strook = L.check && A && Z ? `<p class="note" id="strook"><b>${t('strookH')}:</b> ${esc(t('strookLine', hi(A), hi(Z), xa, xz))}</p>` : '';
    // the checks in one card: the line, the class count line, and per question (with the control question) folded
    const chk = L.check && A && Z ? `<section class="card esc-wide v13-chk"><p id="v13chk">${esc(t('v13ChkLine', A.score, A.max, Z.score, Z.max))}</p>${strook}<details><summary>${esc(t('v13ChkMore'))}</summary>${xa != null || xz != null ? `<p id="xline">${esc(t('ctlLine', xa, xz))}</p>` : ''}<table class="esc-chk-t"><thead><tr><th scope="col">${t('colQ')}</th><th scope="col">${t('colRight')}</th><th scope="col">${t('colResult')}</th></tr></thead><tbody>
      <tr><th colspan="3" scope="colgroup">${t('colBefore')}</th></tr>${rows(A)}<tr><th colspan="3" scope="colgroup">${t('colAfter')}</th></tr>${rows(Z)}</tbody></table></details></section>` : '';
    const head = `<h1 class="esc-won" tabindex="-1" id="v13endh">${skipped ? t('roomsDone', L.rooms.filter((x, i) => r.digits[i] != null).length, L.rooms.length) : t('won')}</h1>${skipped ? `<p class="lead" id="stopnote">${t('wonStopNote')}</p>` : ''}`;
    return `<div class="v13-cols"><div class="v13-col"><div class="r18-vault r18-hero v13-hero r18-${rk || 'goud'}">${rk ? '<i class="r18-glow"></i>' : ''}${head}${rankCard(r, false)}</div>
      <p class="v13-statline" id="statfirst">${esc(t('v12FirstLine', r.first, r.done))} · ${esc(t('statHints'))}: ${r.hints}</p>${v13Klas(r)}${bossWinCard()}</div><div class="v13-col">${v13Fb(r)}${chk}</div></div>`;
  }
  // The goals to tick stand with the debrief (23 Dec 2026: step 1 got the class points and must stay within 1.5 screens).
  function v13GoalCard(r) { const G = X13.goals || [], tk = r.v13tick || {}; if (!G.length) return '';
    return `<section class="card esc-wide v13-tickcard" aria-labelledby="v13tickh"><h2 class="h3" id="v13tickh">${esc(t('v13TickH'))}</h2><ul class="v13-ticks">${G.map((g, i) => { const done = v13GoalDone(g, r), ix = (g.rooms || []).map(id => L.rooms.findIndex(R => R.id === id)), got = ix.filter(k => k >= 0 && r.digits[k] != null).map(k => k + 1).join(' en ');
      return `<li><label class="v13-tk"><input type="checkbox" data-v13tick="${esc(g.id || String(i))}"${tk[g.id || String(i)] ? ' checked' : ''}><span><b>${esc(g.text)}</b><small class="${done ? 'ok' : ''}">${esc(done ? t('v13Practiced', got) : got ? t('v13Part', got) : t('v13NotPracticed'))}</small></span></label></li>`; }).join('')}</ul></section>`; }
  function v13Step2(r) {
    const talk = L.debrief && L.debrief.length ? `<section class="card esc-wide"><h2 class="h3">${t('talkTitle')}</h2><ul class="esc-talk">${L.debrief.map(p => `<li>${esc(p)}</li>`).join('')}</ul></section>` : '';
    const fast = L.fast && L.fast.q ? `<details class="card esc-wide esc-quick" id="quick"><summary>${t('quickH')}</summary><p>${esc(L.fast.q)}</p><p class="note">${t('quickNote')}</p></details>` : '';
    return `<h1 class="esc-won v13-steph" tabindex="-1" id="v13endh">${esc(t('v13StepNames')[1])}</h1><div class="v13-cols"><div class="v13-col">${talk}</div><div class="v13-col">${CY ? v13Reveal(r) : ''}${v13GoalCard(r)}<p class="note" id="buddy">${t('buddy')}</p>${fast}</div></div>`;
  }
  function v13Win() {
    const r = run(), st = Math.max(1, Math.min(3, r.v13end || 1)), N = t('v13StepNames');
    const steps = `<ol class="v13-steps" aria-label="${esc(t('v13StepsL'))}">${N.map((x, i) => `<li class="${i + 1 === st ? 'on' : i + 1 < st ? 'past' : ''}"${i + 1 === st ? ' aria-current="step"' : ''}><span aria-hidden="true">${i + 1}</span> ${CY && i + 1 !== st ? `<span class="sr">${esc(x)}</span>` : esc(x)}</li>`).join('')}</ol>`;
    const nav = `<div class="row v13-nav">${st > 1 ? `<button type="button" class="btn ghost" data-v13end="${st - 1}">${esc(t('v13Prev'))}</button>` : ''}${st < 3 ? `<button type="button" class="btn esc-go" data-v13end="${st + 1}" id="v13next">${esc(t('v13Next', N[st].toLowerCase()))}</button>` : ''}</div>`;
    return `<header class="top">${brand()}</header><section class="esc-win v13-win v13-st${st}">${steps}${st === 1 ? (CY ? cyStep1(r) : v13Step1(r)) : st === 2 ? v13Step2(r) : CY && DOE ? cyDoeView(r) : v13Step3(r)}${nav}</section>`;
  }
  // MUST 6: the end screen in this tab only. Kept: the run as the boss keeps it (no plan drafts), the end step, ticks, transfer, plan card and
  // feedback taps (and whether they were sent, so nothing goes twice), and the boss result for its card. Read back only on a reload or Back.
  const END_LS = 'e18-endrun-' + RAW.slug;
  let endSaved = '';
  function endStore(val) { try { if (val == null) sessionStorage.removeItem(END_LS); else sessionStorage.setItem(END_LS, val); } catch (e) { /* blocked: memory only */ } }
  function endClear() { endSaved = ''; endStore(null); }
  function endSave() {
    if (!V13 || S.view !== 'win' || !S.run) return;
    const x = JSON.parse(JSON.stringify(S.run)); ['slipDraft', 'plan', 'planErr', 'stopAsk'].forEach(k => delete x[k]); if (x.clue) delete x.clue.gate;
    const b = BS && BS.last ? { last: BS.last, best: BS.best, bestRank: BS.bestRank } : null;
    const json = JSON.stringify({ lang, klas: S.klas, run: x, bs: b }); if (json === endSaved) return;
    endSaved = json; endStore(JSON.stringify({ v: 1, fp: RUN_FP, at: now(), d: JSON.parse(json) }));
  }
  function endLoad() {
    if (!V13) return null; let x = null, seen = false;
    try { const v = sessionStorage.getItem(END_LS); if (v != null) seen = true; x = JSON.parse(v || 'null'); } catch (e) { x = null; }
    const d = x && typeof x === 'object' ? x.d : null, r = d && d.run;
    if (x && x.v === 1 && x.fp === RUN_FP && now() - x.at < RUN_TTL && x.at <= now() + 60000 && r && typeof r === 'object' && /^[A-Za-z0-9]{10}$/.test(r.session || '') && r.chk && r.fb && !(LOG.validCode(urlCode) && d.klas !== urlCode)) return d;
    if (seen) endStore(null);
    return null;
  }
  function endRestore(d) {
    setLang(d.lang); S.klas = d.klas || ''; S.resume = null; S.phase = 'end';
    S.run = Object.assign(freshRun(), d.run, { slipDraft: {}, plan: null, planErr: false, stopAsk: false });
    if (d.bs && d.bs.last && typeof d.bs.last === 'object') BS = Object.assign({ phase: 'end' }, d.bs, { rec: bossRecRead() });
    S.view = 'win'; endSaved = ''; render('#v13endh');
  }
  document.addEventListener('click', e => {
    if (!V13 || S.view !== 'win' || !S.run) return; const r = run();
    const s = e.target.closest && e.target.closest('[data-v13end]'); if (s) { r.v13end = Number(s.dataset.v13end) || 1; render('#v13endh'); return; }
  });
  document.addEventListener('change', e => { const x = e.target; if (!V13 || S.view !== 'win' || !S.run || !x || !x.dataset || !x.dataset.v13tick) return; const r = run(); r.v13tick = Object.assign({}, r.v13tick, { [x.dataset.v13tick]: x.checked }); endSave(); });
  // ----- after every render: sticky Controleer, the board's sound switch -----
  function v13After(v) {
    app.querySelectorAll('[data-act="sort-ok"], [data-act="spot-ok"], [data-act="multi-ok"], [data-act="single-ok"]').forEach(b => { const row = b.closest('.row'); if (!row || row.classList.contains('v13-stick')) return; row.classList.add('v13-stick');
      // Hint next to Controleer: one row less to scroll past, and the hint stays in reach (the cost line stays under the answers)
      const h = row.parentElement && row.parentElement.querySelector(':scope > .row > [data-act="hint"]'); if (h && h.parentElement !== row) { const old = h.parentElement; row.appendChild(h); if (!old.children.length) old.remove(); } });
    // cards with long labels (case 2): the puzzle side gets more room than the document, so a label takes fewer lines
    app.querySelectorAll('.esc-stage.esc-qv:not(.nodocs)').forEach(x => x.classList.toggle('v13-wide', !!x.querySelector('.v12-cards')));
    if (v === 'teacher') {
      const add = (id, href, label) => { const li = document.getElementById('qs-' + id), row = li && li.closest('li') && li.closest('li').querySelector('.row'); if (row && !row.querySelector('[data-v13qs]')) row.insertAdjacentHTML('afterbegin', `<a class="btn ghost small" href="${href}" target="_blank" rel="noopener" data-v13qs="${id}">${esc(label)}</a>`); };
      add('plan', CY ? 'docent-a4.pdf' : '../pilotpakket/route-18-spelleiderskaart.pdf', CY ? CYS.tBoardA4 : t('v13QsCard')); add('print', CY ? '../pilotpakket/route-18-strookje.pdf' : '../pilotpakket/route-18-printpakket.pdf', CY ? CYS.qsStrook : t('v13QsPack'));
    }
    if (v === 'proj') v13ProjAfter();
  }
  document.addEventListener('click', e => { const a = V13 && S.view === 'teacher' && e.target.closest && e.target.closest('a[data-v13qs]'); if (!a) return; const id = a.dataset.v13qs; qsTick(id);
    const c = document.getElementById('qs-' + id); if (c) { c.checked = true; c.closest('li').classList.add('done'); }
    const st = document.getElementById('qsstatus'); if (st) { const n = t('qsSteps').filter(x => T.qs.done.has(x[0])).length; st.textContent = T.qs.fin ? t('qsFin', qsMin()) : t('qsStatus', n, t('qsSteps').length); } });
  document.addEventListener('click', e => { const b = V13 && e.target.closest && e.target.closest('#v13bsnd'); if (!b) return; v13BoardSnd = !v13BoardSnd; b.setAttribute('aria-pressed', String(v13BoardSnd)); b.querySelector('small').textContent = v13BoardSnd ? t('v13SndOn') : t('v13SndOff'); if (v13BoardSnd) v13Snd('gong'); });
  // ===== Route 18 v1.3, second round (23 Dec 2026, concept-afwijking 12): learning, fun and action =====
  // Levers from the research report of 23 Dec 2026: zeker or gok on every first answer with "Je was zeker, maar ..." after a confident error, "Waarom?"
  // said out loud before a slot opens, a phone call about an earlier case inside case 3 and 4, swipe cards and the time line inside the cases, fixed
  // roles (bestuurder, checker), one joker per pair, a shorter case for a pair behind the guide time and five expert cases for a pair that is early, a
  // loud first success, a sprint with double points in the eindbaas, the whole class against one meter on the board, a class intro on the board, and
  // "Doe het nu": the pupil's own date, a real open day and a step with date, time and place in the pupil's own calendar (a file made on the device).
  // Still nothing new is sent: no event, no field. Everything a pair does here lives in the run (as before) or in the end screen of this tab; the
  // board's class meter lives with the teacher's timer on the teacher's computer (numbers of pairs and points, never a name).
  const WHY_MS = typeof window.E18_WHY_MS === 'number' && window.E18_WHY_MS >= 0 ? window.E18_WHY_MS : 4000;
  const v13Cf = r => r.cf || (r.cf = { z: 0, zg: 0, g: 0, gg: 0, v: 0 }); // zeker, zeker and right, gok, gok and right, voltreffers
  function v13Short(R) { const r = S.run; return !!(V13 && r && r.short && R && r.short[R.id]); } // this pair plays the short form of this case (one puzzle)
  function v13EnterRoom(i) { const r = run(), g = i > 0 && L.guideAt ? L.guideAt[i - 1] : null;
    if (g != null && v12Lead() > g * 60 + Number(X13.shortLagSec || 60)) r.short = Object.assign({}, r.short, { [L.rooms[i].id]: true }); }

  // ----- zeker or gok -----
  const v13Ask = q => V13 && !!q && q.state === 'ask';
  const v13Conf = (act, lock) => `<div class="row v13-conf" role="group" aria-labelledby="v13confq"><span class="v13-confq" id="v13confq">${esc(t('v13ConfQ'))}</span><button class="btn esc-go" data-act="${act}" data-conf="z" ${lock ? 'disabled' : ''}>${esc(t('v13Zeker'))}</button><button class="btn esc-go v13-gok" data-act="${act}" data-conf="g" ${lock ? 'disabled' : ''}>${esc(t('v13Gok'))}</button></div>`;
  function v13Pick(v) { const q = run().q; if (!v13Ask(q)) return; q.sel = v; render(`[data-act="pick"][data-v="${CSS.escape(String(v))}"]`, true); const c = app.querySelector('.v13-conf'); if (c && c.getBoundingClientRect().bottom > innerHeight) c.scrollIntoView({ block: 'end' }); }
  function v13Answered(Q, q) { // after the state of the answer is set, before the render
    const r = run(), c = v13Cf(r), ok = q.state === 'done' && q.right;
    if (q.tries === 1 && q.conf === 'z') { c.z++; if (ok) { c.zg++; if (!q.hint) { c.v++; q.volt = 1; } } else if (c.v > 0) { c.v--; q.volt = -1; } }
    else if (q.tries === 1 && q.conf === 'g') { c.g++; if (ok) c.gg++; }
    if (ok && !r.cel) { r.cel = true; q.cel = true; }
  }
  function v13Zm(Q, q) { // the line for this confident error; the general one when the lesson has none
    const M = Q.zm || {}, f = [].concat(q.first == null ? [] : q.first).map(String); let k = '';
    if (Q.type === 'sort') k = f.map(x => { const i = x.lastIndexOf('-'); return [x.slice(0, i), x.slice(i + 1)]; }).filter(([i, b]) => Q.correct[i] !== b).map(([i, b]) => i + ':' + b).find(x => M[x]) || '';
    else k = f.filter(x => !(Array.isArray(Q.correct) ? Q.correct : [Q.correct]).includes(x)).find(x => M[x]) || '';
    return M[k] || t('v13ZmAll');
  }
  const BOLT = '<svg class="v13-bolt" viewBox="0 0 24 24" aria-hidden="true"><path d="M13.5 2L5 13.5h5.6L9.5 22 19 9.8h-6z"/></svg>';
  function v13FbExtra(Q, q) {
    return (q.cel ? `<p class="v13-cel"><b>${esc(t('v13FirstH'))}</b> ${esc(t('v13FirstT'))}</p>` : '') + (q.volt === 1 ? `<p class="v13-volt" id="v13volt">${BOLT}${esc(t('v13Volt'))}</p>` : '')
      + (q.conf === 'z' && (q.tries > 1 || !q.right) ? `<p class="v13-zm" id="v13zm">${esc(v13Zm(Q, q))}</p>` : '') + (q.conf === 'g' && q.right && q.tries === 1 ? `<p class="v13-zm ok" id="v13zm">${esc(t('v13GokOk'))}</p>` : '');
  }
  const v13Nudge = q => (q.conf ? `<p class="v13-znudge">${esc(t(q.conf === 'z' ? 'v13ZNudge' : 'v13GNudge'))}${q.volt === -1 ? ' ' + esc(t('v13VoltOff')) : ''}</p>` : '')
    + (q.joker ? `<p class="v13-jk on" id="v13jk" tabindex="-1">${esc(t('v13JokerOn'))}</p>` : !run().jokerUsed ? `<div class="v13-jk"><button class="btn small" data-act="joker" id="jokerbtn">${JOKER}${esc(t('v13Joker'))}</button><small>${esc(t('v13JokerSub'))}</small></div>` : '');
  const JOKER = '<svg class="v13-jkc" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M12 7.4l1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.5z"/></svg>';
  const v13JokerChip = r => r.jokerUsed ? '' : `<span class="v13-jchip">${JOKER}${esc(t('v13JokerChip'))}</span>`;

  // ----- the first success of the pair: a full screen moment that never blocks a tap -----
  function v13First() {
    if (RM()) return; const o = document.createElement('div'); o.className = 'v13-first'; o.setAttribute('aria-hidden', 'true');
    o.innerHTML = `<b>${esc(t('v13FirstH'))}</b><span>${esc(t('v13FirstT'))}</span>`; document.body.appendChild(o);
    const Z = Math.random, C = ['#f2b43c', '#3db3a9', '#ffffff', '#5fcf8f', '#e4574f'];
    for (let i = 0; i < 34; i++) { const e = document.createElement('i'), a = Z() * 7, v = 160 + Z() * 360, x = Math.cos(a) * v, y = Math.sin(a) * v * .7 - 80, z = 7 + Z() * 8; e.style.background = C[i % 5]; e.style.width = z + 'px'; e.style.height = z * 1.6 + 'px'; o.appendChild(e);
      e.animate([{ transform: 'none', opacity: 1, easing: 'cubic-bezier(.1,.8,.3,1)' }, { transform: `translate(${x}px,${y}px) rotate(${Z() * 360}deg)`, opacity: 1, offset: .4, easing: 'cubic-bezier(.5,0,1,1)' }, { transform: `translate(${x * 1.25}px,${y + 300}px) rotate(${Z() * 800}deg)`, opacity: 0 }], { duration: 1300 + Z() * 400, fill: 'forwards' }); }
    setTimeout(() => o.remove(), 1750);
  }

  // ----- "Waarom?" out loud before the slot opens -----
  const v13WhyOf = R => { const X = (V13 && R && R.v13) || {}; return (v13Short(R) && X.whyShort) || X.why || null; };
  const v13WhyReady = q => v13Behind() || now() - (q.whyAt || 0) >= WHY_MS;
  function v13Why(R) {
    const W = v13WhyOf(R), r = run(), q = r.q, rd = v12Reader(r.ri); if (!W) return ''; if (!q.whyAt || q.whyAt > now()) q.whyAt = now(); const ok = v13WhyReady(q);
    return `<div class="v13-wy" id="v13wy"><p class="v13-wy-h"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H10l-5 4v-4H4z"/></svg>${esc(t('v13WhyH', r.ri + 1))}</p><p>${esc(t('v13WhyT', rd[0], rd[1]))}</p><p class="v13-wy-s">${esc(W.start)}</p>
      <div class="row"><button class="btn esc-go" data-act="next-q" id="v13whygo" ${ok ? '' : 'disabled'}>${esc(ok ? t('v13WhyGo', r.ri + 1) : t('v13WhyWait'))}</button></div></div>`;
  }
  const v13Said = R => { const W = v13WhyOf(R); return W ? `<p class="v13-said" id="v13said"><b>${esc(t('v13WhyM'))}</b> ${esc(W.model)}</p>` : ''; };

  // ----- a phone call inside case 3 and 4: one question about an earlier case (no star, no penalty, nothing sent) -----
  const v13CallOf = R => (V13 && R && R.v13 && R.v13.call) || null;
  function v13CallDue() { const r = run(), R = room(), C = v13CallOf(R); return !!C && !v13Short(R) && C.after === r.qi && !(r.calls && r.calls[R.id]); }
  function v13CallGo() { const r = run(); r.calls = Object.assign({}, r.calls, { [room().id]: 'ask' }); S.view = 'call'; r.fx = 'q'; render('#callh'); v13Snd('ring'); }
  function viewCall() {
    const r = run(), R = room(), C = v13CallOf(R), a = (r.calls || {})[R.id], ok = a === C.correct, done = a && a !== 'ask', src = (C.sources || []).map(srcLink).filter(Boolean).join('; '), fx = r.fx === 'q' ? ' v12-enter' : ''; r.fx = '';
    return hud() + `<div class="esc-stage nodocs${fx}"><section class="esc-a card v13-call"><div class="v13-callh"><span class="v13-ph${done ? '' : ' ring'}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6.6 3l3 4.2-1.9 2.2c1.2 2.7 3.2 4.7 5.9 5.9l2.2-1.9 4.2 3-1 4c-9 .9-17.3-7.4-16.4-16.4z"/></svg></span><div><p class="eyebrow">${esc(t('v13CallK', C.zaak))}</p><h2 tabindex="-1" id="callh">${esc(t('v13CallH', C.who))}</h2><p class="note">${esc(C.sub || '')}</p></div></div>
      <p class="v13-say">${esc(C.say)}</p><div class="esc-cards" role="group" aria-label="${t('answers')}">${ordered({ id: 'call-' + R.id, options: C.options }).map(([id, x]) => `<button class="esc-card${done && id === C.correct ? ' v13-good' : ''}${done && id === a && !ok ? ' tried' : ''}" data-act="call" data-v="${esc(id)}" ${done ? 'disabled' : ''}><span class="esc-card-t">${esc(x)}</span></button>`).join('')}</div>
      ${done ? `<div class="v12-recall-fb${ok ? ' ok' : ''}" id="callfb" tabindex="-1"><p><b>${esc(ok ? t('v13CallOk') : t('v13CallNo'))}</b> ${esc(C.fix)}</p></div>${src ? `<details class="esc-src v12-src"><summary>${t('v12Sources', C.sources.length)}</summary><p>${src}</p></details>` : ''}<div class="row"><button class="btn esc-go" data-act="call-next" id="callnext">${esc(t('v13CallNext'))}</button></div>` : ''}</section></div>`;
  }

  // ----- swipe cards and the time line inside the cases (the forms of the eindbaas; the answer keeps the shape of a sort) -----
  const v13LineO = () => ({ p: 'zl', act: 'zl', T: { turn: x => t('bxLineTurn', x), pickOne: t('bxLinePick'), all: t('v13LineAll'), tray: t('bxLineTray'), trayEmpty: t('bxLineTrayEmpty'), line: t('bxLineL'), here: t('bxLineHere'), move: t('bxLineMove') } });
  const v13LineQ = Q => ({ rows: Q.items.map(x => [x[0], x[1]]), buckets: Q.buckets, correct: Q.correct, end: Q.end || '' });
  const v13VeegOn = () => { const q = S.view === 'q' && run() && run().q; return !!q && v13Ask(q) && ques().layout === 'veeg' && ques().items.some(([i]) => !(q.sorted || {})[i]); };
  function v13Form(Q, q, lock) { // the view of a sort puzzle as swipe cards or as a time line, for the first answer; '' for the rows with radio buttons
    if (!V13 || Q.type !== 'sort' || !v13Ask(q)) return '';
    if (Q.layout === 'veeg') { const s = q.sorted || {}, left = Q.items.filter(([i]) => !s[i]), n = Q.items.length; if (!left.length) return ''; const [id, x] = left[0], k = n - left.length + 1, [A, Z] = Q.buckets;
      return `<div class="v13-veeg" data-veeg="${esc(id)}"><p class="v13-veegn"><span class="v13-dots" aria-hidden="true">${Q.items.map((y, i) => `<i class="${i < k - 1 ? 'on' : i === k - 1 ? 'now' : ''}"></i>`).join('')}</span>${esc(t('v13VeegN', k, n))}</p>${VORM.swipeHtml({ id: 'v13card', act: 'veeg', left: [A[0], A[1], '←'], right: [Z[0], Z[1], '→'],
        hint: k === 1 ? t('v13VeegHint') : '', hintWide: t('bxSwipeKeys'), head: `<h3 class="v13-veegt" id="v13cardh" tabindex="-1">${esc(x)}</h3>` })}</div>`; }
    if (Q.layout === 'lijn') { const X = v13LineQ(Q), st = q.ln = VORM.lineState(X, q.ln); q.sorted = st.put;
      return `${VORM.lineHtml(X, st, v13LineO())}${q.sortErr ? `<p class="err" role="alert" id="sorterr">${t('bxNeedLine')}</p>` : ''}${v13Conf('sort-ok', lock)}`; }
    return '';
  }
  function v13Swipe(v, card) {
    const r = run(), q = r.q, Q = ques(); if (!v13VeegOn()) return; const el = app.querySelector('[data-veeg]'); if (!el || !Q.buckets.some(b => b[0] === v)) return;
    VORM.swipeFly(card || document.getElementById('v13card'), v, null); q.sorted = Object.assign({}, q.sorted, { [el.dataset.veeg]: v }); q.sortErr = false; v13Snd('tick');
    render(v13VeegOn() ? '#v13cardh' : '#v13rev', true); inView(v13VeegOn() ? '.v13-veeg' : '#v13rev');
  }
  function v13Line(kind, v) {
    const q = run().q, Q = ques(); if (!v13Ask(q) || Q.layout !== 'lijn') return; const X = v13LineQ(Q), st = q.ln = VORM.lineState(X, q.ln), mv = VORM.lineAct(X, st, kind, v); q.sorted = st.put; if (!mv) return;
    const er = document.getElementById('sorterr'); if (er) er.remove(); q.sortErr = false; VORM.lineUpdate(X, st, v13LineO(), mv); if (kind === 'put') v13Snd('tick');
    const f = document.getElementById(kind === 'put' ? 'zls-' + v : 'zlc-' + v); if (f) f.focus({ preventScroll: true }); saveRun();
  }

  // ----- five expert cases for a pair that opened the cabinet early (before the end check; skipped when little time is left) -----
  const v13SpoedOn = r => !!(V13 && X13.spoed && (X13.spoed.items || []).length && r && r.kastSec != null && !r.spoed && v13Left() >= Number(X13.spoed.minLeftSec || 240));
  function v13SpoedGo() { const r = run(); clearTimeout(openTimer); openTimer = 0; r.spoed = { i: 0, sel: '', a: [] }; S.view = 'spoed'; render('#spoedh'); }
  function v13SpoedEnd(late) { const r = run(); if (late) r.spoedLate = true; S.view = 'open'; openNext(); }
  function viewSpoed() {
    const r = run(), X = X13.spoed, sp = r.spoed, n = X.items.length, it = X.items[sp.i], A = sp.a[sp.i], good = sp.a.filter(x => x.ok).length;
    const top = `<header class="top">${brand()}</header><section class="card v13-spoed" id="spoed"><div class="v13-sph"><p class="eyebrow">${esc(X.h)}${it ? ' · ' + esc(t('v13SpN', sp.i + 1, n)) : ''}</p><p class="v13-sps" aria-label="${esc(t('v13SpScore', good, n))}">${X.items.map((x, i) => `<i class="${sp.a[i] ? (sp.a[i].ok ? 'ok' : 'no') : i === sp.i ? 'now' : ''}"></i>`).join('')}</p>${v13Clock()}</div>`;
    if (!it) return top + `<h1 id="spoedh" tabindex="-1">${esc(t('v13SpEnd', good, n))}</h1><p class="lead">${esc(t(good === n ? 'v13SpAll' : 'v13SpSome'))}</p><div class="row"><button class="btn esc-go big" data-act="spoed-end" id="spoedend">${esc(X.skip)}</button></div></section>`;
    const src = (it.sources || []).map(srcLink).filter(Boolean).join('; ');
    return top + `${sp.i === 0 && !A ? `<p>${esc(X.lead)}</p>` : ''}<p class="esc-situ">${esc(it.situ)}</p><h1 class="esc-prompt" id="spoedh" tabindex="-1">${esc(it.q)}</h1>
      <div class="esc-cards" role="group" aria-label="${t('answers')}">${ordered(it).map(([id, x]) => `<button class="esc-card${A && id === it.correct ? ' v13-good' : ''}${A && id === A.v && !A.ok ? ' tried' : ''}${!A && sp.sel === id ? ' sel' : ''}" data-act="spoed-pick" data-v="${esc(id)}" aria-pressed="${A ? A.v === id : sp.sel === id}" ${A ? 'disabled' : ''}><span class="esc-card-t">${esc(x)}</span></button>`).join('')}</div>
      ${A ? `<div class="v12-recall-fb${A.ok ? ' ok' : ''}" id="spoedfb" tabindex="-1"><p><b>${esc(t(A.ok ? (A.c === 'z' ? 'v13SpVolt' : 'v13SpOk') : (A.c === 'z' ? 'v13SpZNo' : 'v13SpNo')))}</b> ${esc(it.why)}</p></div>${src ? `<details class="esc-src v12-src"><summary>${t('v12Sources', it.sources.length)}</summary><p>${src}</p></details>` : ''}<div class="row"><button class="btn esc-go" data-act="spoed-next" id="spoednext">${esc(sp.i + 1 < n ? t('v13SpNext') : t('v13SpLast'))}</button></div>`
        : sp.sel ? v13Conf('spoed-ok', false) : ''}</section>`;
  }
  function v13SpoedOk(c) { const r = run(), sp = r.spoed, it = X13.spoed.items[sp.i]; if (!it || !sp.sel || sp.a[sp.i]) return; const ok = sp.sel === it.correct, k = v13Cf(r); sp.a[sp.i] = { v: sp.sel, c, ok };
    if (c === 'z') { k.z++; if (ok) { k.zg++; k.v++; } else k.v = Math.max(0, k.v - 1); } else { k.g++; if (ok) k.gg++; } v13Snd(ok ? 'right' : 'wrong'); render('#spoedfb', true); inView('#spoedfb'); }

  app.addEventListener('click', e => { // before the lesson's own click handler (added later): which button closed the first answer
    const b = V13 && e.target.closest && e.target.closest('[data-act]'); if (!b || b.disabled || !S.run) return; const a = b.dataset.act, v = b.dataset.v, r = run();
    if (b.dataset.conf && S.view === 'q' && v13Ask(r.q)) r.q.conf = b.dataset.conf === 'z' ? 'z' : 'g';
    if (a === 'single-ok' && S.view === 'q' && v13Ask(r.q) && r.q.sel) answer(r.q.sel);
    else if (a === 'veeg') v13Swipe(v);
    else if (a === 'zl-pick' || a === 'zl-put') v13Line(a === 'zl-put' ? 'put' : 'pick', v);
    else if (a === 'joker' && S.view === 'q' && r.q && r.q.state === 'retry' && !r.jokerUsed) { r.jokerUsed = true; r.q.joker = true; v13Snd('unlock'); render('#v13jk', true); }
    else if (a === 'call' && S.view === 'call' && (r.calls || {})[room().id] === 'ask') { r.calls[room().id] = v; v13Snd(v === v13CallOf(room()).correct ? 'right' : 'wrong'); render('#callfb', true); inView('#callfb'); }
    else if (a === 'call-next' && S.view === 'call') { S.view = 'q'; showQ(r.qi + 1); }
    else if (a === 'spoed-go' && S.view === 'open') v13SpoedGo();
    else if (a === 'spoed-pick' && S.view === 'spoed' && !r.spoed.a[r.spoed.i]) { r.spoed.sel = v; render(`[data-act="spoed-pick"][data-v="${CSS.escape(v)}"]`, true); }
    else if (a === 'spoed-ok' && S.view === 'spoed') v13SpoedOk(b.dataset.conf);
    else if (a === 'spoed-next' && S.view === 'spoed') { r.spoed.i++; r.spoed.sel = ''; render('#spoedh'); }
    else if (a === 'spoed-end' && S.view === 'spoed') v13SpoedEnd(false);
  });

  // ----- eindbaas: the sprint (double points in the last seconds and for the last pupils of the queue) -----
  const v13Dbl = () => !!(V13 && BOSS && Number(BOSS.doubleSec) > 0 && BS && BS.phase === 'play' && !BS.mail && (bossLeft() <= BOSS.doubleSec * 1000 || (BS.seq && BS.i >= BS.seq.length - Number(BOSS.doubleLast || 0))));
  function v13Sprint() { const on = v13Dbl(), h = document.querySelector('.bx-hud'), p = document.getElementById('v13dbl'); if (h) h.classList.toggle('v13-sprint', on); if (p) p.hidden = !on;
    if (on && !BS.said.dbl) { BS.said.dbl = true; v13Snd('sprint'); bossSay(t('v13Dbl')); } const s = Math.ceil(bossLeft() / 1000); if (on && !BS.paused && s <= 10 && s > 0 && BS.tk !== s) { BS.tk = s; v13Snd('tick'); } }

  // ----- the pair's points for the class meter, and how well "zeker" fitted -----
  function v13Klas(r) {
    const c = r.cf || { z: 0, zg: 0, g: 0, gg: 0, v: 0 }, h = r.helped || 0, n = c.v + h, k = c.z >= 3 ? (c.zg / c.z >= .75 ? 'v13CalOk' : c.zg / c.z < .6 ? 'v13CalNo' : '') : '';
    return `<section class="card esc-wide v13-klas" id="v13klas" aria-labelledby="v13klash"><h2 class="h3" id="v13klash">${esc(t('v13KlasH'))}</h2><p class="v13-klasn"><b>${n}</b><span>${esc(t('v13KlasSub', c.v, h))}</span></p><p>${esc(t('v13KlasSay'))}</p>${c.z + c.g ? `<p class="note" id="v13cal">${esc(t('v13Cal', c.z, c.zg, c.g, c.gg))}${k ? ' ' + esc(t(k)) : ''}</p>` : ''}</section>`;
  }

  // ----- Doe het nu (step 3 of the end screen): per pupil four small steps, one open at a time -----
  const v13P = r => { if (!Array.isArray(r.v13p)) r.v13p = [{ sub: 1 }, { sub: 1 }]; return r.v13p; };
  const v13Me = r => v13P(r)[r.v13w ? 1 : 0];
  const v13IcsE = s => String(s == null ? '' : s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const v13Fold = x => { const E = new TextEncoder(), out = []; let cur = '', max = 74; for (const ch of x) { if (E.encode(cur + ch).length > max) { out.push(cur); cur = ch; max = 73; } else cur += ch; } out.push(cur); return out.join('\r\n '); };
  const v13Ymdt = (iso, time) => iso.replace(/-/g, '') + 'T' + time.replace(':', '') + '00';
  const v13Day = d => v13Iso(d).replace(/-/g, '');
  const v13End1 = (iso, time) => { const [y, m, d] = iso.split('-').map(Number), [h, i] = time.split(':').map(Number), e = new Date(y, m - 1, d, h + 1, i); return v13Day(e) + 'T' + String(e.getHours()).padStart(2, '0') + String(e.getMinutes()).padStart(2, '0') + '00'; };
  const v13StepTxt = pl => { const s = ((X13.plan || {}).steps || []).find(x => x[0] === pl.step); return s ? s[1] : ''; };
  // The calendar file: the step (with date, time and place; reminders a day and an hour before) and, when it is still ahead, the pupil's own last
  // registration day (whole day; reminders two weeks and two days before, at four in the afternoon). Local time without a zone, made on this device.
  function v13Ics(me) {
    const pl = me.plan, g = me.tr && me.tr.done ? v13Reg(me.tr) : null, st = new Date(now()).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''), uid = LOG.newSession().toLowerCase(), D = X13.doe || {}, ob = (D.obst || []).find(o => o[0] === pl.obst);
    const al = (tr, x) => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + v13IcsE(x), 'TRIGGER:' + tr, 'END:VALARM'], sum = v13StepTxt(pl) + (pl.where ? ': ' + pl.where : '');
    let L1 = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Escape 18//Route 18//NL', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'BEGIN:VEVENT', `UID:stap-${uid}@escape18`, 'DTSTAMP:' + st, 'DTSTART:' + v13Ymdt(pl.when, pl.time), 'DTEND:' + v13End1(pl.when, pl.time), 'SUMMARY:' + v13IcsE(sum)]
      .concat(pl.place ? ['LOCATION:' + v13IcsE(pl.place)] : [], ob ? ['DESCRIPTION:' + v13IcsE(ob[1])] : [], al('-P1D', t('v13Al1') + ' ' + sum), al('-PT1H', t('v13Al2') + ' ' + sum), ['END:VEVENT']);
    if (g && !g.past) { const e = new Date(g.when.dt.getFullYear(), g.when.dt.getMonth(), g.when.dt.getDate() + 1), x = t('v13Dead'); L1 = L1.concat(['BEGIN:VEVENT', `UID:datum-${uid}@escape18`, 'DTSTAMP:' + st, 'DTSTART;VALUE=DATE:' + v13Day(g.when.dt), 'DTEND;VALUE=DATE:' + v13Day(e), 'SUMMARY:' + v13IcsE(x), 'DESCRIPTION:' + v13IcsE(String(((X13.transfer || {}).why || {})[me.tr.route] || '').replace(/ Dat is regel \d van zaak \d\./, '') + (g.when.we ? ' ' + t('v13TrWeekend') : ''))], al('-P13DT8H', x), al('-P1DT8H', x), ['END:VEVENT']); }
    return L1.concat(['END:VCALENDAR']).map(v13Fold).join('\r\n') + '\r\n';
  }
  function v13IcsGo() { const me = v13Me(run()); if (!me.plan || !me.plan.made) return; const u = URL.createObjectURL(new Blob([v13Ics(me)], { type: 'text/calendar;charset=utf-8' })), a = document.createElement('a'); a.href = u; a.download = 'mijn-stap.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
    me.ics = true; v13Snd('unlock'); const s = document.getElementById('v13icsok'); if (s) s.textContent = t('v13IcsOk'); endSave(); }
  function v13Qr(me) { const pl = me.plan, x = ['BEGIN:VEVENT', 'SUMMARY:' + v13IcsE(v13StepTxt(pl) + (pl.where ? ': ' + pl.where : '')), 'DTSTART:' + v13Ymdt(pl.when, pl.time), 'DTEND:' + v13End1(pl.when, pl.time)].concat(pl.place ? ['LOCATION:' + v13IcsE(pl.place)] : [], ['END:VEVENT']).join('\n'), M = QR ? QR.qr(x) : null, n = M ? M.length + 8 : 0;
    return M ? `<div class="v13-qr"><svg viewBox="0 0 ${n} ${n}" role="img" aria-label="${esc(t('v13QrL'))}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${QR.qrPath(M)}" fill="#000"/></svg><p class="note">${esc(t('v13QrT'))}</p></div>` : ''; }
  function v13Step3(r) {
    const X = X13.transfer || {}, D = X13.doe || {}, P = X.past || {}, me = v13Me(r), tr = me.tr || {}, pl = me.plan || {}, g = tr.done ? v13Reg(tr) : null, sub = Math.max(1, Math.min(4, me.sub || 1)), who = r.v13w ? 1 : 0, both = v13P(r).map(p => !!(p.plan && p.plan.made));
    const radios = (name, opts, cur) => `<div class="opts">${opts.map(([v, x]) => `<label class="opt"><input type="radio" name="${name}" value="${esc(v)}"${String(cur) === String(v) ? ' checked' : ''}><span>${esc(x)}</span></label>`).join('')}</div>`;
    const past = g && g.past, ok = tr.done && tr.date === (X.key || {})[tr.route];
    const mine = !g ? '' : !past ? `<p class="v13-yourdate" id="v13your"><b>${esc(t('v13TrYour', g.when.txt))}</b>${g.today ? ' ' + esc(t('v13TrToday')) : g.when.we ? ' ' + esc(t('v13TrWeekend')) : ''}</p>`
      : `<p class="v13-yourdate v13-past" id="v13your"><b>${esc(v13Fill(P.h, { d: g.when.txt }))}</b> ${esc(v13Fill(P[tr.route], { n: g.next.txt }))}${g.alt && P.alt ? ' ' + esc(v13Fill(P.alt, { m: g.alt.txt })) : ''}</p>`;
    const body = {
      1: () => tr.done && !tr.err ? `<div class="esc-fb ${ok ? 'ok' : 'no'} v13-trfb" id="v13trfb" tabindex="-1"><p><b>${esc(ok ? t('v13TrOk') : t('v13TrNo'))}</b> ${esc((X.why || {})[tr.route] || '')}</p>${mine}</div><div class="row"><button type="button" class="btn esc-go" data-v13sub="2" id="v13tolook">${esc(t('v13ToLook'))}</button><button type="button" class="btn ghost" data-v13tragain="1">${esc(t('v13TrAgain'))}</button></div>`
        : `<form data-v13form="tr" novalidate><fieldset><legend>${esc(X.qRoute || '')}</legend>${radios('v13route', X.routes || [], tr.route)}</fieldset><fieldset><legend>${esc(X.qYear || '')}</legend>${radios('v13year', (X.years || []).map(y => [String(y), String(y)]), tr.year)}</fieldset><fieldset><legend>${esc(X.qDate || '')}</legend>${radios('v13date', (X.dates || []).map(d => [d[0], d[1]]), tr.date)}</fieldset>
        ${tr.err ? `<p class="err" role="alert" id="v13trerr">${esc(t('v13TrNeed'))}</p>` : ''}<div class="row"><button class="btn esc-go" type="submit">${esc(t('v13TrCheck'))}</button></div></form>`,
      2: () => `<p>${esc((D.look || {})[tr.route || 'bach'] || '')}</p><ul class="v13-links">${((D.links || {})[tr.route || 'bach'] || []).map(([x, u]) => `<li><a class="btn" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(x)}<span class="sr"> (${esc(t('v13NewTab'))})</span></a><small>${esc(u.replace(/^https:\/\/(www\.)?/, '').replace(/\/$/, ''))}</small></li>`).join('')}</ul><p class="note">${esc(D.deadline || '')}</p>
        <form data-v13form="look" novalidate><fieldset><legend>${esc(t('v13LookQ'))}</legend>${radios('v13found', D.found || [], me.found)}</fieldset>${me.lookErr ? `<p class="err" role="alert" id="v13lookerr">${esc(t('v13LookNeed'))}</p>` : ''}<div class="row"><button class="btn esc-go" type="submit">${esc(t('v13LookGo'))}</button></div></form>`,
      3: () => `${me.found && (D.after || {})[me.found] ? `<p class="v13-after">${esc(D.after[me.found])}</p>` : ''}<form data-v13form="plan" novalidate><fieldset><legend>${esc(t('v13PlanStep'))}</legend>${radios('v13step', (X13.plan || {}).steps || [], pl.step || (D.pre || {})[me.found])}</fieldset>
        <label class="field" for="v13where">${esc(t('v13PlanWhere'))} <small>${esc(t('v13PlanWhereHelp'))}</small><input type="text" id="v13where" name="v13where" maxlength="60" autocomplete="off" spellcheck="false" value="${esc(pl.where || '')}"></label>
        <div class="v13-dt"><label class="field" for="v13when">${esc(t('v13PlanDay'))}<input type="date" id="v13when" name="v13when" min="${v13Iso(v13Today())}" max="2030-12-31" value="${esc(pl.when || '')}" autocomplete="off"></label><label class="field" for="v13time">${esc(t('v13PlanTime'))}<input type="time" id="v13time" name="v13time" value="${esc(pl.time || '16:00')}" autocomplete="off"></label></div>
        <fieldset><legend>${esc(t('v13PlanPlace'))}</legend>${radios('v13place', (D.places || []).map(x => [x, x]), pl.place)}</fieldset><fieldset><legend>${esc(t('v13PlanObst'))}</legend>${radios('v13obst', D.obst || [], pl.obst)}</fieldset>
        ${pl.err ? `<p class="err" role="alert" id="v13planerr">${esc(t(pl.err === 'past' ? 'v13PlanPast' : 'v13PlanNeed2'))}</p>` : ''}<div class="row"><button class="btn esc-go" type="submit">${esc(t('v13PlanMake'))}</button></div></form>`,
      4: () => { const cx = g ? `<p class="v13-card-x" id="v13cardx">${esc(X.cardDate || 'Mijn aanmelddatum')}: ${esc(past ? v13Fill((X.cardPast || {})[tr.route] || '{d}', { d: g.when.txt, n: g.next.txt }) : g.when.txt)}</p>` : '', ob = (D.obst || []).find(o => o[0] === pl.obst);
        return `<div class="v13-out"><div class="print-me"><div class="plan-out v13-card" id="v13card" tabindex="-1"><p class="v13-card-k"><span class="mark" aria-hidden="true">18</span>${esc(t('v13PlanCardH'))}</p><p class="v13-card-a"><b>${esc(v13StepTxt(pl))}</b>${pl.where ? ' · ' + esc(pl.where) : ''}</p><p class="v13-card-d">${esc(v13Date(pl.when))}, ${esc(pl.time)} uur${pl.place ? ', ' + esc(pl.place) : ''}</p>${ob ? `<p>${esc(ob[1])}</p>` : ''}${cx}<p class="v13-card-h">${esc(t('v13PlanHome'))}</p></div></div>${v13Qr(me)}</div>
          <div class="row"><button class="btn esc-go big" type="button" data-v13ics="1" id="v13ics">${esc(t('v13IcsBtn'))}</button><button class="btn ghost" data-act="print-plan">${esc(t('v13PlanPrint'))}</button><button class="btn ghost" type="button" data-v13plan="again">${esc(t('v13PlanAgain'))}</button></div><p class="note" id="v13icsok" role="status">${esc(t(me.ics ? 'v13IcsOk' : 'v13IcsNote'))}</p><p class="note">${esc(t('v13PlanSlip'))}</p>`; } };
    const sum = { 1: g ? (past ? v13Fill(P.h, { d: g.when.txt }) : t('v13TrYour', g.when.txt)) : '', 2: ((D.found || []).find(x => x[0] === me.found) || [, ''])[1], 3: pl.made ? `${v13StepTxt(pl)}, ${v13Date(pl.when)}` : '', 4: '' };
    const list = t('v13Subs').map((x, i) => { const k = i + 1, st = k === sub ? 'on' : k < sub ? 'past' : 'next';
      return `<li class="card esc-wide v13-sub ${st}${k === 1 ? ' v13-tr' : k === 3 ? ' v13-plan' : ''}"><div class="v13-subh"><span class="v13-subn" aria-hidden="true">${st === 'past' ? '✓' : k}</span><h2 class="h3" id="v13sub${k}h" tabindex="-1">${esc(x)}</h2>${st === 'past' ? `<span class="v13-subs">${esc(sum[k] || '')}</span><button type="button" class="btn ghost small" data-v13sub="${k}" aria-label="${esc(t('v13SubEdit') + ': ' + x)}">${esc(t('v13SubEdit'))}</button>` : ''}</div>${st === 'on' ? body[k]() : ''}</li>`; }).join('');
    const tabs = `<div class="v13-who" role="group" aria-label="${esc(t('v13WhoL'))}">${[0, 1].map(i => `<button type="button" class="btn ghost" data-v13who="${i}" aria-pressed="${who === i}">${both[i] ? '<span aria-hidden="true">✓ </span>' : ''}${esc(t('v13Who')[i])}</button>`).join('')}</div>`;
    const swap = sub === 4 && !both[1 - who] ? `<div class="v13-swapbox"><p>${esc(t('v13SwapT', t('v13Who')[1 - who].toLowerCase()))}</p><button type="button" class="btn esc-go" data-v13who="${1 - who}" id="v13swap">${esc(t('v13SwapB', t('v13Who')[1 - who].toLowerCase()))}</button></div>` : both[0] && both[1] ? `<p class="v13-alldone" id="v13alldone">${esc(t('v13AllDone'))}</p>` : '';
    const take = `<details class="card esc-wide esc-take v13-take"><summary>${esc(t('v13TakeH'))}</summary><ul>${L.rooms.filter(R => remText(R)).map(R => `<li>${esc(remText(R))}</li>`).join('')}</ul></details>`;
    return `<h1 class="esc-won v13-steph" tabindex="-1" id="v13endh">${esc(t('v13StepNames')[2])}</h1><p class="lead v13-dolead">${esc(t('v13DoLead'))}</p>${tabs}<ol class="v13-do">${list}</ol>${swap}<p class="note v13-local">${esc(t('v13Local'))}</p>${take}${logActive() ? '' : `<div class="row"><button class="btn ghost" data-act="restart">${t('restart')}</button></div>`}${SPEELTEST ? playCard(r) : ''}`;
  }
  document.addEventListener('click', e => {
    if (!V13 || S.view !== 'win' || !S.run) return; const r = run(), q = s => e.target.closest && e.target.closest(s); let x;
    if ((x = q('[data-v13who]'))) { r.v13w = Number(x.dataset.v13who) ? 1 : 0; render(`#v13sub${v13Me(r).sub || 1}h`, true); inView('.v13-who'); }
    else if ((x = q('[data-v13sub]'))) { v13Me(r).sub = Number(x.dataset.v13sub) || 1; render(`#v13sub${v13Me(r).sub}h`, true); inView(`#v13sub${v13Me(r).sub}h`); }
    else if (q('[data-v13tragain]')) { const me = v13Me(r); me.tr = Object.assign({}, me.tr, { done: false }); render('[name="v13route"]', true); }
    else if (q('[data-v13plan]')) { const me = v13Me(r); me.plan = Object.assign({}, me.plan, { made: false }); me.sub = 3; render('#v13sub3h', true); }
    else if (q('[data-v13ics]')) v13IcsGo();
  });
  document.addEventListener('submit', e => {
    const f = V13 && S.view === 'win' && S.run && e.target.closest && e.target.closest('form[data-v13form]'); if (!f) return; e.preventDefault(); const r = run(), me = v13Me(r), val = n => { const x = f.querySelector(`[name="${n}"]:checked`); return x ? x.value : ''; }, txt = n => String((f.querySelector('#' + n) || {}).value || '');
    if (f.dataset.v13form === 'tr') { const tr = { route: val('v13route'), year: val('v13year'), date: val('v13date') }; if (!tr.route || !tr.year || !tr.date) { me.tr = Object.assign(tr, { err: true }); render('#v13trerr', true); return; }
      const X = X13.transfer || {}; me.tr = Object.assign(tr, { done: true }); me.sub = 1; v13Snd(tr.date === (X.key || {})[tr.route] ? 'right' : 'wrong'); render('#v13trfb', true); inView('#v13trfb'); }
    else if (f.dataset.v13form === 'look') { const v = val('v13found'); me.lookErr = !v; if (!v) { render('#v13lookerr', true); return; } me.found = v; me.sub = 3; if (v !== 'later') v13Snd('unlock'); render('#v13sub3h', true); inView('#v13sub3h'); }
    else { const pl = { step: val('v13step'), when: txt('v13when'), time: txt('v13time'), where: txt('v13where').replace(/\s+/g, ' ').trim().slice(0, 60), place: val('v13place'), obst: val('v13obst') };
      if (!pl.step || !/^\d{4}-\d{2}-\d{2}$/.test(pl.when) || !/^\d{2}:\d{2}/.test(pl.time) || !pl.place) { me.plan = Object.assign(pl, { err: true }); render('#v13planerr', true); inView('#v13planerr'); return; }
      pl.time = pl.time.slice(0, 5); if (pl.when < v13Iso(v13Today())) { me.plan = Object.assign(pl, { err: 'past' }); render('#v13planerr', true); inView('#v13planerr'); return; } // never a plan with a past date
      me.plan = Object.assign(pl, { made: true }); me.sub = 4; v13Snd('unlock'); render('#v13card', true); inView('#v13card'); }
  });

  // ----- the board (Projectiemodus): Klasintro, the class timer, the Papierberg and Doe het nu -----
  // The class meter needs no backend and holds no pupil data: the teacher counts hands per slot and types the points a pair calls out. The state (number
  // of pairs, hands per slot, a list of points, hands with a date) is kept with the timer on this computer for at most 3 hours (tst), never sent.
  const BRD = { mode: 'timer', sc: 0, at: 0, play: false, left: 0, dEnd: 0, dRun: false, dLeft: 0, dSw: false };
  const v13Berg = () => { let b = null; try { b = JSON.parse(tst.get('berg') || 'null'); } catch (e) { b = null; } const N = (x, hi) => Math.max(0, Math.min(hi, Math.round(Number(x) || 0)));
    return { n: N(b && b.n != null ? b.n : 12, 20) || 1, s: L.rooms.map((x, i) => N(b && b.s && b.s[i], 20)), p: (b && Array.isArray(b.p) ? b.p : []).slice(0, 40).map(x => N(x, 60)), h: N(b && b.h, 40) }; };
  const v13BergSet = b => tst.set('berg', JSON.stringify(b));
  const v13BergSum = b => { const B = X13.berg || {}, max = b.n * Number(B.perPair || 22), hit = b.s.reduce((a, x) => a + x, 0) * Number(B.slot || 2) + b.p.reduce((a, x) => a + x, 0) + b.h * Number(B.hand || 1); return { max, left: Math.max(0, max - hit), hit }; };
  function v13Monster(k) { // the paper mountain: fewer sheets as the class hits it (k: 1 is whole, 0 is gone); an own drawing
    const n = k <= 0 ? 1 : Math.max(2, Math.ceil(k * 15)), top = 396 - n * 22, W = i => 262 - i * 5 + (i * 37 % 26), sheet = i => { const w = W(i), x = 200 - w / 2 + (i * 53 % 22) - 11, y = 392 - i * 22, a = ((i * 29) % 9) - 4; return `<g transform="rotate(${a} 200 ${y})"><rect class="ps" x="${x.toFixed(0)}" y="${y - 20}" width="${w.toFixed(0)}" height="24" rx="3"/><path class="pl" d="M${(x + 14).toFixed(0)} ${y - 12}h${(w * .45).toFixed(0)}M${(x + 14).toFixed(0)} ${y - 5}h${(w * .3).toFixed(0)}"/></g>`; };
    const fy = Math.min(300, top + 74), mood = k <= 0 ? 'x' : k < .35 ? 'bang' : k < .7 ? 'moe' : 'boos';
    const eyes = mood === 'boos' ? '<path class="ln" d="M-52 -26l34 12M52 -26l-34 12"/><circle r="9" cx="-32" cy="-4"/><circle r="9" cx="32" cy="-4"/>' : mood === 'moe' ? '<path class="ln" d="M-50 -16h32M50 -16h-32"/><circle r="9" cx="-32" cy="-2"/><circle r="9" cx="32" cy="-2"/>' : '<circle class="w" r="17" cx="-32" cy="-4"/><circle class="w" r="17" cx="32" cy="-4"/><circle r="6" cx="-32" cy="0"/><circle r="6" cx="32" cy="0"/>';
    const mouth = mood === 'boos' ? '<path class="ln" d="M-34 34l11-12 11 12 12-12 12 12 11-12 11 12"/>' : mood === 'moe' ? '<path class="ln" d="M-26 30h52"/>' : '<ellipse cx="0" cy="30" rx="12" ry="15"/>';
    return `<svg class="v13-mon m-${mood}" viewBox="0 0 400 410" role="img" aria-label="${esc((X13.berg || {}).name || '')}"><ellipse class="sh" cx="200" cy="398" rx="168" ry="10"/>${Array.from({ length: n }, (x, i) => sheet(i)).join('')}${k <= 0 ? '<path class="okk" d="M168 340l24 26 46-54"/>' : `<g transform="translate(200 ${fy})"><rect class="fp" x="-86" y="-62" width="172" height="124" rx="8"/><path class="st" d="M40 -56l40 6-6 24-40-6z"/><g class="face">${eyes}${mouth}</g></g>`}</svg>`;
  }
  const v13Bar = (b, id) => { const m = v13BergSum(b); return `<div class="v13-hp" role="img" aria-label="${esc(t('v13HpSr', m.left, m.max))}"><i id="${id}"></i><b>${esc(m.left ? t('v13Hp', m.left, m.max) : t('v13HpNul'))}</b></div>`; };
  const v13Cnt = (id, lab, v, sub) => `<div class="v13-cnt"><span class="v13-cntl">${esc(lab)}</span><button type="button" class="btn ghost small" data-v13b="${id}" data-d="-1" aria-label="${esc(lab)}: ${esc(t('v13Less'))}">−</button><b>${v}</b><button type="button" class="btn ghost small" data-v13b="${id}" data-d="1" aria-label="${esc(lab)}: ${esc(t('v13More'))}">+</button>${sub ? `<small>${esc(sub)}</small>` : ''}</div>`;
  function v13Strip(b) { return `<section class="v13-strip" id="v13strip" aria-label="${esc((X13.berg || {}).name || '')}"><div class="v13-stripm">${v13Monster(v13BergSum(b).left / v13BergSum(b).max)}</div><div class="v13-strips"><p class="v13-striph"><b>${esc((X13.berg || {}).name || '')}</b> ${esc(t('v13StripT'))}</p>${v13Bar(b, 'v13hpi')}<div class="v13-cnts">${b.s.map((x, i) => v13Cnt('s' + i, t('v13Slot', i + 1), x, t('v13Van', b.n))).join('')}${v13Cnt('n', t('v13Pairs'), b.n, '')}</div></div></section>`; }
  const v13Art = k => { const m = { ping: '<rect x="20" y="24" width="160" height="92" rx="18"/><path d="M52 116l-14 30 42-30z"/><path class="d" d="M46 56h104M46 80h70"/><circle class="r" cx="176" cy="28" r="17"/><path class="wh" d="M176 19v10M176 34v1"/>', vraag: '<rect x="30" y="28" width="140" height="124" rx="12"/><path class="d" d="M30 60h140M64 16v24M136 16v24"/><path class="r2" d="M82 90c0-22 36-22 36 0 0 14-18 14-18 28M100 134v1"/>', kast: '<rect x="44" y="14" width="112" height="148" rx="8"/><path class="d" d="M44 52h112M44 88h112M44 124h112"/><circle class="r" cx="100" cy="33" r="7"/><circle class="r" cx="100" cy="70" r="7"/><circle class="r" cx="100" cy="106" r="7"/><circle class="r" cx="100" cy="143" r="7"/>', rol: '<circle cx="62" cy="54" r="26"/><path d="M20 148c0-52 84-52 84 0z"/><circle class="a" cx="142" cy="54" r="26"/><path class="a" d="M100 148c0-52 84-52 84 0z"/>', zeker: '<rect x="14" y="52" width="82" height="66" rx="16"/><rect class="a" x="106" y="52" width="82" height="66" rx="16"/><path class="wh" d="M38 86l14 14 24-28"/><path class="dk" d="M136 76c0-16 24-16 24 0 0 9-12 9-12 18M148 104v1"/>', stap: '<rect x="30" y="28" width="140" height="124" rx="12"/><path class="d" d="M30 60h140M64 16v24M136 16v24"/><path class="g" d="M70 106l22 22 42-46"/>', start: '<rect x="28" y="30" width="144" height="94" rx="10"/><path d="M10 138h180l-10 14H20z"/><path class="g" d="M86 56l36 21-36 21z"/>' }; return k === 'berg' ? v13Monster(1) : `<svg class="v13-art" viewBox="0 0 200 170" aria-hidden="true">${m[k] || ''}</svg>`; };
  function v13IntroHtml() { const X = X13.intro || [], s = X[BRD.sc]; if (!s) return ''; const last = BRD.sc === X.length - 1;
    return `<section class="v13-board v13-kin k-${esc(s.k)}" id="v13kin"><div class="v13-kina">${v13Art(s.k)}</div><div class="v13-kint"><h2 id="v13kinh" tabindex="-1">${esc(s.big)}</h2><p>${esc(s.sub)}</p></div><div class="v13-kinf"><span class="v13-dots" role="img" aria-label="${esc(t('v13KinN', BRD.sc + 1, X.length))}">${X.map((x, i) => `<i class="${i < BRD.sc ? 'on' : i === BRD.sc ? 'now' : ''}"></i>`).join('')}</span><div class="row"><button type="button" class="btn ghost" data-v13k="prev" ${BRD.sc ? '' : 'disabled'}>${esc(t('v13KinPrev'))}</button><button type="button" class="btn ghost" data-v13k="play" id="v13kinplay">${esc(t(BRD.play ? 'v13KinPause' : 'v13KinPlay'))}</button><button type="button" class="btn" data-v13k="${last ? 'stop' : 'next'}">${esc(t(last ? 'v13KinEnd' : 'v13KinNext'))}</button></div></div></section>`; }
  function v13BergHtml() { const b = v13Berg(), m = v13BergSum(b), won = !m.left;
    return `<section class="v13-board v13-berg${won ? ' won' : ''}" id="v13berg"><div class="v13-bergm" id="v13bergm">${v13Monster(m.left / m.max)}<b class="v13-hit" id="v13hit" aria-hidden="true"></b></div><div class="v13-bergs"><h2 id="v13bergh" tabindex="-1">${esc(won ? t('v13BergWon') : t('v13BergH'))}</h2>${v13Bar(b, 'v13hpb')}<p class="v13-bergt" id="v13bergt" role="status">${esc(won ? t('v13BergWonT') : t('v13BergT'))}</p>
      <form data-v13bf="p" novalidate><label for="v13bp">${esc(t('v13BergP'))}</label><div class="row"><input id="v13bp" inputmode="numeric" autocomplete="off" maxlength="2"><button class="btn" type="submit">${esc(t('v13BergGo'))}</button><span class="note">${esc(t('v13BergC', b.p.length, b.n))}</span></div></form>
      <form data-v13bf="h" novalidate><label for="v13bh">${esc(t('v13BergHd'))}</label><div class="row"><input id="v13bh" inputmode="numeric" autocomplete="off" maxlength="2" value="${b.h || ''}"><button class="btn" type="submit">${esc(t('v13BergHgo'))}</button></div></form>
      <div class="v13-cnts">${b.s.map((x, i) => v13Cnt('s' + i, t('v13Slot', i + 1), x, t('v13Van', b.n))).join('')}${v13Cnt('n', t('v13Pairs'), b.n, '')}</div><div class="row"><button type="button" class="btn ghost small" data-v13k="undo" ${b.p.length ? '' : 'disabled'}>${esc(t('v13BergUndo'))}</button><button type="button" class="btn ghost small" data-v13k="reset">${esc(t('v13BergNew'))}</button></div></div></section>`; }
  const v13DoLeft = () => BRD.dRun ? Math.max(0, Math.round((BRD.dEnd - now()) / 1000)) : BRD.dLeft;
  function v13DoHtml() { const D = X13.doe || {}, l = v13DoLeft();
    return `<section class="v13-board v13-dob" id="v13dob"><div><p class="t-clock" id="v13dclock" role="timer">${mmss(l)}</p><p class="v13-dow" id="v13dow" role="status">${esc(l <= 0 ? t('v13DoEnd') : t(l <= Number(D.swapMin || 4) * 60 ? 'v13DoTwo' : 'v13DoOne'))}</p><div class="row"><button type="button" class="btn" data-v13k="dorun" id="v13dorun">${esc(t(BRD.dRun ? 'v13KinPause' : 'v13DoStart'))}</button><button type="button" class="btn ghost" data-v13k="doreset">${t('reset')}</button></div></div><div><h2 id="v13dobh" tabindex="-1">${esc(t('v13StepNames')[2])}</h2><ol class="v13-dol">${t('v13DoList').map(x => `<li>${esc(x)}</li>`).join('')}</ol><p class="v13-doq">${esc(t('v13DoQ'))}</p></div></section>`; }
  function v13ProjAfter() { // after a render of the board: the four views, the class meter and the sound switch
    const head = app.querySelector('.p-head .row'), main = app.querySelector('.p-main'); if (!head || !main || document.getElementById('v13btabs')) return;
    main.closest('.p-view').classList.add('v13-pv', 'v13-m-' + BRD.mode); if (T.stopped && BRD.mode === 'intro') BRD.mode = 'timer';
    head.closest('.p-head').insertAdjacentHTML('afterend', `<div class="v13-btabs" id="v13btabs" role="group" aria-label="${esc(t('v13TabsBoard'))}">${[['intro', 'v13KinTab'], ['timer', 'v13TimerTab'], ['berg', 'v13BergTab'], ['doe', 'v13DoTab']].map(([k, x]) => `<button type="button" class="btn ghost" data-v13m="${k}" aria-pressed="${BRD.mode === k}">${esc(t(x))}</button>`).join('')}<button type="button" class="btn ghost v13-bsnd" id="v13bsnd" aria-pressed="${v13BoardSnd}">${esc(t('v13SndBoard'))}<small aria-hidden="true">${esc(v13BoardSnd ? t('v13SndOn') : t('v13SndOff'))}</small></button></div>`);
    if (BRD.mode === 'timer') main.insertAdjacentHTML('afterend', v13Strip(v13Berg())); else { main.hidden = true; main.insertAdjacentHTML('afterend', BRD.mode === 'intro' ? v13IntroHtml() : BRD.mode === 'berg' ? v13BergHtml() : v13DoHtml()); }
    v13HpPaint();
  }
  function v13HpPaint() { const m = v13BergSum(v13Berg()), k = Math.max(0, Math.min(1, m.left / m.max)); ['v13hpi', 'v13hpb'].forEach(id => { const e = document.getElementById(id); if (e) { e.style.transform = `scaleX(${k.toFixed(4)})`; e.classList.toggle('low', k < .35); } }); }
  function v13Mode(k, focus) { BRD.mode = k; if (k === 'intro') { BRD.sc = 0; BRD.play = true; BRD.at = now(); } else BRD.play = false; if (k === 'doe' && !BRD.dRun && !BRD.dLeft) BRD.dLeft = Number((X13.doe || {}).min || 8) * 60; render(focus || `[data-v13m="${k}"]`); if (k === 'intro') v13Snd('ping'); }
  function v13Scene(i, play) { const X = X13.intro || []; if (i >= X.length) { BRD.play = false; v13Mode('timer'); return; } BRD.sc = Math.max(0, i); BRD.at = now(); if (play != null) BRD.play = play; const o = document.getElementById('v13kin'); if (o) o.outerHTML = v13IntroHtml(); v13Snd({ ping: 'ping', berg: 'hit', start: 'open' }[X[BRD.sc].k] || 'whoosh'); }
  function v13Hit(n, focus) { // the class hits the mountain: the bar and the drawing change, a number flies off
    const b = v13Berg(), m = v13BergSum(b), was = document.getElementById('v13berg'); if (!was) { render(focus); return; }
    was.outerHTML = v13BergHtml(); v13HpPaint(); const el = document.getElementById('v13hit'), box = document.getElementById('v13bergm'), won = !m.left;
    if (n > 0) { v13Snd(won ? 'win' : 'hit'); if (!RM()) { if (el) { el.textContent = '−' + n; el.classList.add('go'); } if (box) { box.classList.add('bam'); if (won) { const C = ['#f2b43c', '#3db3a9', '#fff', '#5fcf8f'], Z = Math.random; for (let i = 0; i < 50; i++) { const e = document.createElement('i'), a = Z() * 7, v = 140 + Z() * 320; e.className = 'v13-conf-p'; e.style.background = C[i % 4]; box.appendChild(e); e.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v}px) rotate(${Z() * 600}deg)`, opacity: 0 }], { duration: 1200 + Z() * 900, easing: 'cubic-bezier(.1,.7,.3,1)', fill: 'forwards' }); } } } } }
    const f = focus && app.querySelector(focus); if (f) f.focus({ preventScroll: true });
  }
  document.addEventListener('click', e => {
    if (!V13 || S.view !== 'proj' || !e.target.closest) return; let x;
    if ((x = e.target.closest('[data-v13m]'))) { v13Mode(x.dataset.v13m); return; }
    if ((x = e.target.closest('[data-v13b]'))) { const b = v13Berg(), k = x.dataset.v13b, d = Number(x.dataset.d) || 0; if (k === 'n') b.n = Math.max(1, Math.min(20, b.n + d)); else { const i = Number(k.slice(1)); b.s[i] = Math.max(0, Math.min(b.n, b.s[i] + d)); } v13BergSet(b);
      const sel = `[data-v13b="${k}"][data-d="${x.dataset.d}"]`; if (BRD.mode === 'berg') v13Hit(k !== 'n' && d > 0 ? Number((X13.berg || {}).slot || 2) : 0, sel); else { const s = document.getElementById('v13strip'); if (s) s.outerHTML = v13Strip(b); v13HpPaint(); if (k !== 'n' && d > 0) v13Snd('hit'); const f = app.querySelector(sel); if (f) f.focus({ preventScroll: true }); } return; }
    if (!(x = e.target.closest('[data-v13k]'))) return; const k = x.dataset.v13k, b = v13Berg();
    if (k === 'next') v13Scene(BRD.sc + 1); else if (k === 'prev') v13Scene(BRD.sc - 1); else if (k === 'stop') v13Mode('timer');
    else if (k === 'play') { BRD.play = !BRD.play; BRD.at = now(); x.textContent = t(BRD.play ? 'v13KinPause' : 'v13KinPlay'); }
    else if (k === 'undo') { b.p.pop(); v13BergSet(b); v13Hit(0, '#v13bp'); } else if (k === 'reset') { v13BergSet({ n: b.n, s: [], p: [], h: 0 }); v13Hit(0, '#v13bp'); }
    else if (k === 'dorun') { if (BRD.dRun) { BRD.dLeft = v13DoLeft(); BRD.dRun = false; } else { if (!BRD.dLeft) BRD.dLeft = Number((X13.doe || {}).min || 8) * 60; BRD.dEnd = now() + BRD.dLeft * 1000; BRD.dRun = true; BRD.dSw = BRD.dLeft <= Number((X13.doe || {}).swapMin || 4) * 60; v13Snd('gong'); } render('#v13dorun', true); }
    else if (k === 'doreset') { BRD.dRun = false; BRD.dLeft = Number((X13.doe || {}).min || 8) * 60; BRD.dSw = false; render('#v13dorun', true); }
  });
  document.addEventListener('submit', e => { const f = V13 && S.view === 'proj' && e.target.closest && e.target.closest('form[data-v13bf]'); if (!f) return; e.preventDefault(); const b = v13Berg(), i = f.querySelector('input'), v = String(i.value).trim(); if (!/^\d{1,2}$/.test(v)) { i.select(); return; } const n = Number(v);
    if (f.dataset.v13bf === 'p') { if (b.p.length >= 40) return; b.p.push(Math.min(60, n)); v13BergSet(b); v13Hit(n, '#v13bp'); } else { const was = b.h; b.h = Math.min(40, n); v13BergSet(b); v13Hit(Math.max(0, b.h - was) * Number((X13.berg || {}).hand || 1), '#v13bh'); } });
  function v13BoardTick() { // the class intro moves on by itself; the clock of Doe het nu with a gong at the swap and at the end
    if (S.view !== 'proj') return;
    if (BRD.mode === 'intro' && BRD.play) { const s = (X13.intro || [])[BRD.sc]; if (s && now() - BRD.at >= (s.sec || 8) * 1000) v13Scene(BRD.sc + 1); }
    if (BRD.dRun) { const l = v13DoLeft(), D = X13.doe || {}, c = document.getElementById('v13dclock'), w = document.getElementById('v13dow'); if (c && c.textContent !== mmss(l)) c.textContent = mmss(l);
      if (!BRD.dSw && l <= Number(D.swapMin || 4) * 60) { BRD.dSw = true; v13Snd('gong'); if (w) { w.textContent = t('v13DoTwo'); w.classList.add('pop'); } }
      if (l <= 0) { BRD.dRun = false; BRD.dLeft = 0; v13Snd('time'); if (w) w.textContent = t('v13DoEnd'); const g = document.getElementById('v13dorun'); if (g) g.textContent = t('v13DoStart'); } }
  }
  // ===== Route 18 v1.3 end =====
  // ===== Route 18 cycli begin (structuurproef "Gok, kijk, doe", concept-afwijking 13, 20 Dec 2026) =====
  // Only with the lesson field `cycli` (route-18-cycli.json, made by tools/structuur-proef/maak_lesdata.py); without it nothing below runs.
  // Per case the pair first looks at the board (a briefing of about 2 minutes with one class guess, "Gok eerst"), then plays the mission here:
  // Weet je nog? (cases 2 to 4, not sent, as in v1.2), two tasks in the reusable forms (Veeg, Tijdlijn and Schuif from src/vormen; plus Kies, Tik
  // and Chat), the note with the digit, Turbo for fast pairs and Terugkijken (the briefing's summary card; it costs the star, like a hint).
  // A mission clock per case (cycli.missions[i].sec): at 0:00 the digit comes anyway (the lock goes half open) and the screen says to look at the
  // board, so nobody falls more than one mission behind. Fixes of 20 Dec 2026 (grade 73.4, MUSTs): a start code from the board opens each mission
  // and sets its clock to the board's (cyCode, offline); a hard stop to the end check 60 s after mission 4, the boss ends with the board's end screen;
  // the fake mail is the last step of mission 2 for every pair (no star, nothing sent); a coach round after the Turbo. Events keep the shapes of the existing puzzle types: answer {room, q, choice, first, tries,
  // hint, sec, right} and room {room, sec}; Veeg, Kies and Tijdlijn send a sort's choice (item-bucket ids), Tik a spot's (line ids), Chat a single's
  // (an option id), Schuif a number. No new event, no new field. The version in the events is this page's own build. The board (bord.html) has no
  // connection with the laptops. Progress is part of the run (saveRun), so a reload comes back to the same mission with the same clock.
  const CY = V13 && !!(RAW.cycli && Array.isArray(RAW.cycli.missions) && RAW.cycli.missions.length === RAW.rooms.length), XC = CY ? RAW.cycli : { missions: [] };
  // The board after mission 4 (cycli.after): the cabinet 2 minutes, then the end check, the boss to bossEndSec. Only the start code of mission 4 starts that
  // clock (fix 23 Dec 2026, grade 75.1 bug 1: before, a pair without it was cut 23:30 after its own start check, so a late class lost mission 4). Without
  // that code: the plan of the cases that are left (caseSec each) plus lateSec, counted from the end of the last mission on this laptop.
  const CY_AFTER = Object.assign({ kastSec: 119, kastHalfSec: 119, kastGraceSec: 30, bossEndSec: 440, caseSec: 310, lateSec: 600 }, XC.after || {});
  const CY_BOSS_FLOOR = 45; // seconds of boss that every pair gets on its first play
  const CY_SLOT = 15; // seconds per start code on the board
  const CY_WAIT = 15; // seconds the field waits after three wrong start codes
  const CYQ = (() => { const n = Number(params.get('missie')); return Number.isFinite(n) && n >= 5 && n <= 900 ? n : 0; })(); // tests only: every mission n seconds
  const CYS = {
    zaakN: (i, n) => `Zaak ${i} van ${n}`, watchH: 'Kijk naar het bord',
    briefDate: 'Het is dinsdag 12 januari 2027. Jullie zijn vandaag de decaan.',
    start: i => `Start missie ${i}`, startNote: i => `Druk pas als het bord zegt: open zaak ${i}.`,
    codeL: 'Startcode van het bord', codeNote: 'De code komt na de uitleg.', lateL: 'Staat op het bord al Eindcheck? Tik dan onderaan op We stoppen.',
    codeBad: 'Deze code werkt niet. Kijk goed naar het bord en typ de code die daar nu staat. Klopt je klascode wel?', codeWait: 'Drie keer een foute code. Kijk goed naar het bord.', codeWaitN: n => `Je kunt het opnieuw proberen over ${n} seconden.`, codeAgain: 'Je kunt weer een code typen.',
    skipQ: (a, m) => { const n = Array.from({ length: m - a }, (x, i) => a + 1 + i); return `Je slaat missie ${n.length === 1 ? n[0] : n.slice(0, -1).join(', ') + ' en ' + n[n.length - 1]} over. Zeker?`; }, skipNote: 'Het cijfer van die missies krijg je toch. Klopt het niet? Vergelijk eerst je klascode met het bord.', skipYes: 'Ja, sla over', skipNo: 'Nee, typ de code opnieuw',
    klasIs: 'Klascode op deze laptop', klasEdit: 'Verkeerd? Pas de klascode aan', klasL: 'Klascode van het bord', klasSave: 'Bewaar klascode', klasBack: 'Terug', klasErr: 'Deze klascode klopt niet. Een klascode heeft 5 tekens: letters en cijfers. Kijk op het bord.', klasNone: 'Nog geen klascode. Typ de klascode van het bord.',
    klasNote: 'De startcode hoort bij de klascode. Staat de klascode hier anders dan op het bord, dan werkt de startcode niet. Je voortgang blijft staan.', klasHelp: 'Staat op het bord. 5 tekens.', klasTwice: k => `Kijk nog een keer op het bord. Staat daar ook ${k}? Tik dan weer op de knop.`, klasStartErr: 'Typ de klascode van het bord. Een klascode heeft 5 tekens: letters en cijfers.', klasSaved: k => `Klascode is nu ${k}.`,
    tKlasL: 'Klascode van de laptops', tKlasGo: 'Toon de codes', tKlasErr: 'Deze klascode klopt niet. Een klascode heeft 5 tekens: letters en cijfers.', tCodesFor: k => `Startcodes voor klascode ${k} als het bord niet werkt (lees de code voor als de missie begint):`,
    codeShort: 'Typ de drie cijfers van het bord.', codePlay: c => `Speeltest zonder bord: de startcode is ${c}.`, codeSkip: (a, m) => `Deze code hoort bij missie ${m + 1}. ` + (m - a === 1 ? `Zaak ${a + 1} is voorbij: het cijfer krijg je toch.` : m - a === 2 ? `Zaak ${a + 1} en ${m} zijn voorbij: de cijfers krijg je toch.` : `Zaak ${a + 1} tot en met ${m} zijn voorbij: de cijfers krijg je toch.`),
    freeK: 'Extra · nepmail', extraOk: '5 seconden extra voor de eindbaas!', extraVol: 'Goed.', extraNo: 'Geen extra seconden. Wel weer een regel.',
    eyebrow: 'Escape 18 · 4 zaken · samen met het bord, één lesuur', roles: ['Links tikt. Rechts vraagt: waarom?', 'Wissel! Rechts tikt. Links vraagt: waarom?'],
    slotsDone: k => k === 0 ? 'Vier zaken gespeeld!' : k === 4 ? 'Alle vier de sloten open!' : `Jullie openden ${k} van de 4 sloten.`, slotsLead: k => k === 0 ? 'Jullie speelden alle vier de zaken.' : k === 4 ? 'Jullie openden alle vier de sloten.' : `Jullie openden ${k} van de 4 sloten.`, stopNote: 'De tijd was om. Alle cijfers voor de kast hebben jullie.', again: 'Er is nog tijd. Verbeter jullie ronde.',
    zOk: 'Je was zeker, en het klopt.', zNo: 'Je was zeker, maar dit klopte niet. Juist zo\'n fout onthoud je.', gOk: 'Goed gegokt. Lees even waarom het klopt.', gNo: 'Een gok mag mis zijn. Lees waarom.', rcLater: 'Nog tijd? Weet je nog?',
    spoedK: 'Extra zaak: twee regels', tweedeQ: 'Er is nog tijd. Speel ook puzzel ', tweedeGo: 'Ja, doen', genK: 'Nieuwe leerling',
    timeH: 'Tijd! Kijk naar het bord: de eindcheck.', timeNext: 'Nu de eindcheck: dezelfde soort vragen als aan het begin. Neem rustig de tijd.',
    moreQ: 'Meer vragen (mag)',
    tCodes: 'Startcodes als het bord niet werkt (lees de code voor als de missie begint):', tCodesNone: 'Startcodes: start eerst de les, dan staan ze hier.',
    rules: ['Kijk eerst naar het bord en gok mee. Dan speel je de missie, met z\'n tweeën.', 'In één keer goed? Een ster. Elke ster is 5 seconden extra voor de eindbaas.', 'Elke missie opent een slot en geeft een cijfer. Vier cijfers openen de kast.'],
    stepsL: 'Stappen van de missie', recallS: 'Weet je nog?', turboS: 'Turbo', now: ' (nu)',
    clockSr: 'Tijd voor de missie: ', peek: 'Terugkijken', peekCost: 'kost je ster', peekKort: 'Steun',
    peekClose: 'Terug naar de missie', peekUsed: 'Terugkijken gebruikt: geen ster voor deze opdracht.', leesL: 'Kort', leesTip: 'Weinig tekst: aan of uit', zeg: 'Lees voor', zegStop: 'Stop',
    ok: '✓ Goed.', no: 'Nog niet.', firstRight: (a, n) => `${a} van de ${n} in één keer.`, swipeHint: 'Veeg of tik.',
    kiesHint: 'Tik, of toets 1, 2 of 3.', pos: (i, n) => `Kaart ${i} van ${n}`, redo: (i, n) => `Nog een keer: kaart ${i} van ${n}`,
    lineT: { turn: x => `Waar hoort <b>${esc(x)}</b>? Tik op een plek op de lijn.`, pickOne: 'Tik op een kaart om hem te kiezen.', all: 'Alle kaarten liggen. Klopt het? Tik op Controleer.',
      tray: 'Kaarten zonder plek', trayEmpty: 'Alle kaarten liggen op de lijn.', line: 'De lijn', here: 'leg de kaart hier', move: 'tik om te verplaatsen' },
    check: 'Controleer', needAll: 'Leg eerst alle kaarten op de lijn.', needPick: 'Tik eerst iets aan.',
    lineWrong: n => `${n} ${n === 1 ? 'kaart ligt' : 'kaarten liggen'} niet goed. Lees waarom en leg ${n === 1 ? 'hem' : 'ze'} opnieuw.`,
    lineShown: 'Zo is het wel goed. Lees waarom bij de kaarten die fout lagen.',
    tikN: (a, n) => `Aangetikt: ${a}. Zoek er ${n}.`, tikWrong: n => `Nog niet goed. Er zijn er precies ${n}. Kijk nog een keer.`, tikShown: 'Zo is het goed. Lees waarom.',
    keyWord: { app: 'Fabel', mail: 'Teken van nep', notitie: 'Fout', flyer: 'Fout' }, noKeyWord: { mail: 'Geen teken van nep' },
    chatPick: 'Kies wat jullie terugsturen.', chatWrong: 'Kies nog een keer.', chatShown: 'Dit antwoord helpt wel.', chatWith: x => `Chat met ${x}`, you: 'Jullie',
    sliderLess: 'Een dag eerder', sliderMore: 'Een dag later', mine: 'jullie', right: 'goed', sliderNear: 'Bijna! Reken nog een keer.', sliderOff: 'Niet goed. Reken nog een keer.',
    star: s => s === 1 ? '★ Een ster!' : s === 0.5 ? '★ Een halve ster.' : 'Geen ster, wel door.',
    next: 'Verder', toStep: i => `Door naar stap ${i}`, toOpen: 'Door: open het slot',
    clueK: 'Briefje voor de kast', clueDo: 'Schrijf het cijfer op voor de kast.', clueSr: (d, x) => `Briefje voor de kast: cijfer ${d}. ${x}`,
    openH: i => `Slot ${i} is open!`, halfH: 'Tijd! Kijk naar het bord.', halfLead: 'Je slot gaat half open. Het cijfer krijg je toch:', digitLine: 'Cijfer voor de kast:', 
    timeOpen: i => `Tijd! Slot ${i} was al open. Kijk naar het bord.`, remember: 'Dit neem je mee',
    turboK: 'Extra zaak',
    wait: i => `Kijk naar het bord zodra briefing ${i} begint.`, waitKast: 'Alle vier de cijfers? Open meteen de archiefkast.', toNext: i => `Naar zaak ${i}`, toKast: 'Naar de archiefkast',
    recallSub: 'Uit de vorige zaak. Telt niet mee voor je sterren.', recallQ: 'Klopt dit?', recallOk: 'Goed onthouden!', recallNo: 'Niet helemaal.',
    lockSr: (k, n) => `Sloten van de archiefkast: ${k} van ${n} open`, lk: { open: 'open', half: 'half open', now: 'dicht, nu bezig', '': 'dicht' }, starsSr: ' sterren',
    tBoardH: 'Klasbord voor deze les (gok, kijk, doe)',
    tBoardText: 'Open het klasbord op de computer van het digibord. Het bord speelt het intro, de vier briefings met de gok, de klok van elke missie, de sloten, de kast en de nabespreking. Het bord en de laptops zijn los van elkaar: er gaat niets heen en weer.',
    tBoardBtn: 'Open het klasbord', tBoardA4: 'De A4 voor deze les (pdf)', tBoardScript: 'Voorleesscript van de vier briefings',
    tBoardNote: 'Geen geluid op het bord? De les werkt hetzelfde: u leest de zinnen voor. Valt het bord uit? Lees dan voor uit het voorleesscript en noem de startcodes hieronder.',
    tClockH: 'De klok staat op het klasbord', tClockText: ['U hoeft hier geen klok te starten. Het klasbord houdt de tijd bij, van 0:00 tot 45:00.', 'De laptops stoppen vanzelf: elke missie, de archiefkast en de eindbaas. Niemand hoeft op We stoppen te tikken.', 'Loopt de klas achter? Het klasbord haalt zelf in en zegt wat u kunt overslaan.'],
    tResBtn: 'Toon het klasresultaat (na de les)', tResUndo: 'Verberg het klasresultaat', tResNote: 'Alleen als u Ja koos bij delen.', tTyped: 'De laptops lopen gelijk met het klasbord en stoppen vanzelf.', tStopH: 'Het klasresultaat', tStopSteps: ['Klaar met de les? Dan staat hieronder wat de klas invulde.'],
    qsStrook: 'Open de strookjes (pdf)', probs: { join: ['Laat ze de QR-code op het bord scannen, of de link precies overtypen.', 'Wordt de klascode geweigerd? Vergelijk hem teken voor teken met het bord. Zonder klascode werken de startcodes niet.', 'Werkt de link op een laptop niet? Laat dat tweetal meedoen met een ander tweetal: met z\'n vieren op een scherm.'],
      timer: ['De klok staat op het klasbord. Herladen kan: het bord onthoudt waar u was.', 'Is het bord helemaal weg? Lees voor uit het voorleesscript. De startcodes staan bovenaan dit scherm.'] },
    qsPlan: ['plan', 'Lees de A4 Gok, kijk, doe', 'Eén A4: wat u per minuut doet en welke toets op het klasbord. Ongeveer 3 minuten.'],
    qsBoard: ['board', 'Start de les en open het klasbord', 'Kies Ja of Nee bij de vraag over delen en tik op Start de les. Open dan het klasbord: het toont de klascode en bij elke missie de startcode.'],
    qsPrint: ['print', 'Print de strookjes', 'Mijn volgende stap, 4 per A4: één per leerling. Leg ze vooraf bij de laptops.']
  };
  const cyT = t13 => (k, ...a) => k === 'klasHelp' ? CYS.klasHelp : k === 'klasErr' ? CYS.klasStartErr : k === 'accRules' ? CYS.rules : k === 'v13TimeH' ? CYS.timeH : k === 'v13TimeNext' ? CYS.timeNext : k === 'eyebrowStart' ? CYS.eyebrow : k === 'roomsDone' ? CYS.slotsDone(cyOpenN()) : k === 'v13TimeLead' ? CYS.slotsLead(cyOpenN()) : k === 'wonStopNote' ? CYS.stopNote : k === 'bxAgainNote' ? CYS.again : k === 'typedNote' ? CYS.tTyped : k === 'stopH' ? CYS.tStopH : k === 'stopBoard' ? CYS.tStopSteps : k === 'probs' ? t13(k, ...a).map(x => CYS.probs[x[0]] ? [x[0], x[1], CYS.probs[x[0]]] : x) : k === 'qsSteps' ? t13(k, ...a).map(x => x[0] === 'plan' ? CYS.qsPlan : x[0] === 'board' ? CYS.qsBoard : x[0] === 'print' ? CYS.qsPrint : x) : t13(k, ...a); // also after setLang (a reload, the end screen): see the hook in maak_motor.py
  if (CY) { t = cyT(t); document.documentElement.classList.add('cy'); }
  const cyOpenN = () => ((S.run && S.run.cyLock) || []).filter(x => x === 'open').length; // the locks a pair opened itself (a half lock gave its digit when the time was up)
  const cyM = i => XC.missions[i == null ? run().ri : i], cyRoom = i => L.rooms[i == null ? run().ri : i];
  const cyStep = () => { const c = run().cy, M = cyM(); return c.ph === 'turbo' ? M.turbo : c.ph === 'free' ? M.free : M.steps[c.k]; };
  // ----- the start code (MUST 1): offline, nothing sent. The board shows it when a mission starts; it comes from the class code (the seed: on the board
  // and on every laptop), the mission number and the 15-second slot of the board's mission clock, and every slot of a mission has its own code. The
  // laptop finds the slot of a typed code and starts its mission clock at the board's time left (within 15 s). A code of a later mission opens that
  // mission; the missions in between are over (their digit comes, no event). bord.js has the same cyCode; test/run-bord.mjs compares the two.
  const cySeed = () => { const k = String((S.run && S.run.klas) || S.klas || T.code || '').toUpperCase(); return /^[A-Z0-9]{5}$/.test(k) && k !== 'GEEN' ? k : ''; };
  // MUST 3 (grade 74.5) and version 1.1: a typo of one digit AND a swap of two digits (145 for 154) never give another valid code. The code words are the
  // numbers abc with a from 1 to 9 and a + 2b + 3c = r modulo 11 (as in an ISBN: every weight and every difference of weights is no multiple of 11), 81 or
  // 82 of them. Bug 8 (grade 75.1): r comes from the class code (cyRest), so two class codes with one other character or two swapped ones share no code word at
  // all, unless the two characters have the same rest (3 of the 31, never two that look alike). Every class code also orders its words by its own
  // hash; mission n takes 20 slots. bord.js has the same functions (run-bord.mjs compares them).
  const CY_CAP = 20; // slots (of 15 s) per mission: the board uses at most 15 of them (225 s)
  const cyHash = str => { let h = 2166136261; for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h; };
  const cyWordsMemo = {};
  const CY_ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ65243897'; // the 32 characters of a class code; the digits in this order, so S and 5, G and 6, Z and 2, B and 8 never have the same rest modulo 11
  const cySum = k => [...String(k || '')].reduce((s, ch, i) => s + (i + 1) * CY_ALPH.indexOf(ch), 0), cyRest = seed => ((cySum(seed) % 11) + 11) % 11;
  function cyWords(seed) { if (cyWordsMemo[seed]) return cyWordsMemo[seed]; const w = [], r = cyRest(seed); for (let a = 1; a <= 9; a++) for (let b = 0; b <= 9; b++) for (let c = 0; c <= 9; c++) if ((a + 2 * b + 3 * c) % 11 === r) w.push(a * 100 + b * 10 + c);
    return (cyWordsMemo[seed] = w.map(x => [cyHash(`e18|${seed}|${x}`), x]).sort((p, q) => p[0] - q[0] || p[1] - q[1]).map(x => x[1])); }
  function cyCode(seed, n, slot) { const W = cyWords(seed), k = ((slot % CY_CAP) + CY_CAP) % CY_CAP; return W[((n - 1) * CY_CAP + k) % W.length]; }
  // Bug 8, first line of defence: a class code made on the teacher screen of this lesson checks itself (cySum is 5 modulo 31, a prime). Typed on a laptop with
  // one wrong character or two swapped ones, the sum is off and the laptop asks to look at the board once more. A class code from elsewhere has no
  // such sum: then the pair gets the same question once and goes on with a second tap. A link or a QR code is never asked. bord.js has cyKlasOk too.
  const cyKlasOk = k => ((cySum(k) % 31) + 31) % 31 === 5;
  const cyMakeKlas = f => { let k = f(); for (let i = 0; i < 4000 && !cyKlasOk(k); i++) k = f(); return k; };
  const cySecOf = m => CYQ || XC.missions[m].sec || 240;
  function cyFind(code) { const r = run(), seed = cySeed(), c = Number(code);
    for (let m = r.ri; m < XC.missions.length; m++) { const max = Math.min(CY_CAP - 1, Math.ceil(cySecOf(m) / CY_SLOT) + 3); for (let k = 0; k <= max; k++) if (cyCode(seed, m + 1, k) === c) return { m, slot: k }; }
    return null; }
  // MUST 3: the end of the escape and of the boss follow the board after mission 4 (its clock comes from the start code). A pair that left for the end check
  // without that code (We stoppen, because the board was there) counts from that moment, as if the time of the cabinet was over.
  const cyBossEnd = () => { const r = S.run; return !r || !r.t0 ? now() + 600000 : r.cyM4End ? r.cyM4End + CY_AFTER.bossEndSec * 1000 : (r.cyLeft || now()) + (CY_AFTER.bossEndSec - CY_AFTER.kastSec) * 1000; };
  // The end of the plan without a start code of mission 4: the cases left after the last mission of this laptop (or after the start check), and the cabinet
  const cyPlanEnd = () => { const r = S.run, N = XC.missions.length; let i = N - 1, ends = r.cyEnds || []; while (i >= 0 && !ends[i]) i--; return (i >= 0 ? ends[i] : r.t0) + ((N - 1 - i) * CY_AFTER.caseSec + CY_AFTER.kastSec) * 1000; };
  const cyCutAt = () => { const r = S.run; if (!r || !r.t0) return 0; const last = (r.cyLock || [])[XC.missions.length - 1]; // a pair that did not finish mission 4 goes sooner
    const grace = S.view === 'lock' && last === 'open' ? CY_AFTER.kastGraceSec : 0; // typing the code of the cabinet: a little longer
    return r.cyM4End ? r.cyM4End + (last === 'half' ? CY_AFTER.kastHalfSec : CY_AFTER.kastSec + grace) * 1000 : cyPlanEnd() + CY_AFTER.lateSec * 1000; };
  const cyS = id => { const c = run().cy; return c.st[id] || (c.st[id] = {}); };
  const cyBoardHref = () => 'bord.html' + (T.code && LOG.validCode(T.code) ? '?klas=' + encodeURIComponent(T.code) : '');
  function cyLive(x) { let el = document.getElementById('cylive'); if (!el) { el = document.createElement('p'); el.id = 'cylive'; el.className = 'sr'; el.setAttribute('aria-live', 'polite'); document.body.appendChild(el); } el.textContent = ''; setTimeout(() => { el.textContent = x; }, 60); }
  function cyTone(f, d) { if (!v13SndOn) return; const ac = v13Audio(); if (!ac) return; try { if (ac.state === 'suspended') ac.resume(); const t0 = ac.currentTime + .01, o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; o.type = 'square';
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(.05, t0 + .005); g.gain.exponentialRampToValueAtTime(.0001, t0 + d); o.connect(g); g.connect(ac.destination); o.start(t0); o.stop(t0 + d + .02); } catch (e) { /* no sound here */ } }

  // ----- flow: start check -> brief 1 -> mission 1 -> ... -> mission 4 -> the cabinet (v1.2) -> end check -> boss -> end screen (v1.3) -----
  function cyAfterStart() { const r = run(); r.t0 = now(); r.cyStartSec = r.checkAt ? Math.round((r.t0 - r.checkAt) / 1000) : 0; r.cyLock = L.rooms.map(() => null); cyToBrief(0); }
  // The short form (cycli.kort): a pair whose start check took long, or whose last lock went half open, plays one task (the one with the digit), so its lock opens too.
  function cyShortNow(i) { const K = XC.kort, r = run(); if (!K) return false; if (i === 0) return (r.cyStartSec || 0) > K.slowStartSec; const p = (r.cyRes || [])[i - 1]; return !p || p.half || !!(p.short && p.left < K.backSec); }
  const cyRes = half => { const r = run(), c = r.cy; r.cyRes = r.cyRes || []; if (!r.cyRes[r.ri]) r.cyRes[r.ri] = { half, short: !!c.short, left: Math.max(0, Math.round((c.endAt - now()) / 1000)) }; };
  function cyToBrief(i, banner) {
    const r = run(); r.ri = i; r.qi = 0; r.q = null; r.cy = { m: i, ph: 'watch', k: 0, st: {}, endAt: 0, t0: 0, timeUp: false, peek: false, peeked: {}, pts: 0, turbo: '', rc: null, last: null, banner: banner || '' };
    S.view = 'brief'; render('#cyh2');
  }
  function cyStart(code) {
    let r = run(), c = r.cy; if (!c || c.ph !== 'watch' || c.skipAsk) return;
    const x = String(code || '').replace(/\D/g, ''); if (c.codeWait && now() < c.codeWait) return render('#cycode', true);
    if (c.codeWait) { c.codeWait = 0; c.codeMsg = ''; } // the 15 seconds are over (cyUnlock runs every 250 ms; this is the same check)
    if (x.length !== 3) { c.codeMsg = CYS.codeShort; return render('#cycodeerr', true); }
    const hit = cyFind(x);
    if (!hit) { c.codeErr = (c.codeErr || 0) + 1; c.codeMsg = c.codeErr >= 3 ? CYS.codeWait : CYS.codeBad; if (c.codeErr >= 3) { c.codeWait = now() + CY_WAIT * 1000; c.codeErr = 0; } v13Snd('wrong'); return render('#cycodeerr', true); }
    if (hit.m > r.ri) { c.skipAsk = { m: hit.m, slot: hit.slot, at: now() }; c.codeMsg = ''; c.codeErr = 0; return render('#cyskip', true); } // MUST 3: never skip silently
    cyBegin(hit, 0);
  }
  // The pair confirmed a code of a later mission ("Je slaat missie X over. Zeker?"), or went back.
  function cySkip(yes) {
    const r = run(), c = r.cy; if (!c || !c.skipAsk) return; const a = c.skipAsk; c.skipAsk = null;
    if (!yes || !(a.m > r.ri)) { c.codeMsg = ''; return render('#cycode', true); }
    cyBegin({ m: a.m, slot: a.slot }, now() - (a.at || now()));
  }
  // MUST 1: the 15 seconds of the lock are over: the field and the button come back (also after a reload: the end time is part of the run)
  let cyWaitTimer = 0;
  function cyUnlock() {
    cyWaitTimer = 0; const r = S.run, c = r && r.cy; if (!c || !c.codeWait) return; if (now() < c.codeWait) return cyArmWait();
    c.codeWait = 0; c.codeMsg = ''; saveRun(); if (S.view !== 'brief') return;
    const inp = document.getElementById('cycode'), btn = document.getElementById('cystart'); if (inp) inp.disabled = false; if (btn) btn.disabled = false; // no render: a pupil who is changing the class code keeps what was typed
    ['cywait', 'cycodeerr'].forEach(id => { const e = document.getElementById(id); if (e) e.remove(); }); if (inp && (!document.activeElement || document.activeElement === document.body)) inp.focus({ preventScroll: true }); cyLive(CYS.codeAgain);
  }
  function cyArmWait() { clearTimeout(cyWaitTimer); cyWaitTimer = 0; const c = S.run && S.run.cy; if (!c || !c.codeWait) return; cyWaitTimer = setTimeout(cyUnlock, Math.max(0, c.codeWait - now()) + 20); }
  function cyBegin(hit, elapsed) {
    let r = run(), c = r.cy; elapsed = Math.max(0, Math.min(120000, elapsed || 0));
    if (hit.m > r.ri) { const a = r.ri; for (let k = a; k < hit.m; k++) { if (r.digits[k] == null) r.digits[k] = L.rooms[k].digit; r.cyLock[k] = r.cyLock[k] || 'half'; (r.cyRes = r.cyRes || [])[k] = { half: true, short: false, left: 0 }; } cyToBrief(hit.m, CYS.codeSkip(a, hit.m)); r = run(); c = r.cy; }
    const M = cyM();
    c.t0 = now(); c.endAt = c.t0 + (CYQ || Math.max(CY_SLOT, cySecOf(r.ri) - hit.slot * CY_SLOT - CY_SLOT / 2)) * 1000 - (CYQ ? 0 : elapsed); /* CYQ: tests only */ c.slot = hit.slot; r.roomT0 = c.t0 - elapsed; c.short = cyShortNow(r.ri); const rec = !c.short && !!M.recall; c.ph = rec ? 'recall' : 'step'; c.k = c.short ? M.shortStep || 0 : 0; if (c.short) c.banner = (c.banner ? c.banner + ' ' : '') + t('v13ShortL'); c.codeMsg = ''; c.codeErr = 0; c.codeWait = 0; c.skipAsk = null;
    (r.cyEnds = r.cyEnds || [])[r.ri] = c.endAt; if (r.ri === XC.missions.length - 1) r.cyM4End = c.endAt;
    if (!rec) cyInit(M.steps[c.k]); S.view = 'mis'; v13Snd(rec && M.recall.call ? 'ring' : 'unlock'); render(c.banner ? '#cybanner' : '#cyq');
  }
  // MUST 2: the class code on this laptop. The pair can change it on the screen where the start code is typed; the run (session, digits, locks, clocks) stays.
  function cyKlasSave(v) {
    const r = run(), c = r.cy; if (!c) return; v = String(v || '').trim().toUpperCase();
    if (!LOG.validCode(v)) { c.klasErr = true; c.klasAsk = ''; c.klasTyped = v; return render('#cyklasin', true); }
    if (!cyKlasOk(v) && v !== cySeed() && c.klasAsk !== v) { c.klasErr = false; c.klasAsk = v; c.klasTyped = v; return render('#cyklastwice', true); } c.klasAsk = '';
    const other = v !== cySeed(); r.klas = v; S.klas = v; c.klasEdit = false; c.klasErr = false; c.klasTyped = ''; c.klasSaved = v;
    if (other) { c.codeMsg = ''; c.codeErr = 0; c.codeWait = 0; c.skipAsk = null; } // saving the same class code changes nothing: the 15 seconds, the count and the skip question stay
    try { const u = new URL(location.href); if (u.searchParams.has('klas')) { u.searchParams.set('klas', v); history.replaceState(null, '', u.pathname + u.search + u.hash); } } catch (e) { /* no history here */ } // a reload keeps this run
    saveRun(); render(c.skipAsk ? '#cyskip' : '#cycode', true); cyLive(CYS.klasSaved(v));
  }
  function cyInit(St) {
    const s = cyS(St.id); if (s.t0) return s;
    s.t0 = now(); s.tries = 0; s.done = false; s.fb = null;
    if (St.kind === 'veeg' || St.kind === 'kies') { s.queue = St.cards.map(x => x.id).filter(x => !run().cy.short || !St.shortCards || St.shortCards.includes(x)); s.ids = s.queue.slice(); s.i = 0; s.first = {}; s.pick = {}; s.fixed = {}; s.redo = false; }
    else if (St.kind === 'lijn') { s.line = VORM.lineState(St, null); s.wrong = []; s.km = cyKort(); s.queue = St.rows.map(x => x[0]); s.ids = s.queue.slice(); s.i = 0; s.first = {}; s.pick = {}; s.fixed = {}; s.redo = false; } // km (version 1.2): one card at a time in Kort, from the first answer on; the event is that of the time line
    else if (St.kind === 'tik') s.on = [];
    else if (St.kind === 'chat') s.tried = [];
    else if (St.kind === 'schuif') s.v = VORM.sliderStart(St);
    return s;
  }
  // A task is over: its star (first try 1, second try a half, never after Terugkijken), the counts the rank and the boss read, and one answer event.
  function cyDone(St, s, right) {
    const r = run(), c = r.cy, bonus = c.ph === 'turbo', hint = !!c.peeked[St.id], paid = c.peeked[St.id] === true, tries = Math.max(1, s.tries || 1); // peeked: true costs the star; 'vrij' (Kort, or stuck: version 1.2) does not, but the event still says that the pair looked
    s.done = true; s.right = !!right; s.sec = Math.round((now() - s.t0) / 1000);
    if (St.free) { s.star = null; return; } // MUST 5: the fake mail for every pair, as in v1.3: no star, no count, nothing sent
    const star = right && !paid ? (tries === 1 ? 1 : tries === 2 ? 0.5 : 0) : 0; s.star = star;
    r.done = (r.done || 0) + 1; if (!bonus) r.std = (r.std || 0) + 1;
    if (star === 1) { r.first = (r.first || 0) + 1; if (bonus) r.bstars = (r.bstars || 0) + 1; } else if (star === 0.5) { r.half = (r.half || 0) + 1; if (bonus) r.bhalf = (r.bhalf || 0) + 1; }
    c.pts = (c.pts || 0) + star;
    plog('answer', Object.assign({ room: cyRoom().id, q: St.id }, s.firstChoice !== undefined ? { choice: s.firstChoice } : {}, { first: !!right && tries === 1, tries: Math.min(20, tries), hint, sec: Math.min(86400, s.sec), right: !!right }));
  }
  function cyAfter(St, s) { // after a task: its result goes on top of the next screen
    const r = run(), c = r.cy, M = cyM(); c.banner = ''; c.vast = ''; c.last = { extra: s.extra || '', ok: s.right, text: s.fb && s.fb.text ? s.fb.text : '', star: s.star };
    if (c.ph === 'free' || c.ph === 'turbo') { if (c.ph === 'turbo') c.turbo = 'done'; c.last = { ok: s.right, text: '', ex: cyExWin(!!s.right && s.tries === 1, c.ph === 'turbo') }; c.ph = c.timeUp ? 'half' : 'open'; return render('#cyh2'); }
    if (c.tweede) { c.tweede = 'done'; c.ph = 'open'; return render('#cyh2'); }
    if (c.k === M.clueAfter) { cyDigit(); c.ph = 'clue'; return render('#cyclue'); }
    cyNext();
  }
  function cyNext() { const c = run().cy, M = cyM(); if (!c.short && c.k + 1 < M.steps.length) { c.k++; c.ph = 'step'; cyInit(M.steps[c.k]); return render('#cyq'); }
    cyOpen(); }
  function cyOpen() { const r = run(), c = r.cy; c.ph = 'open'; cyAnim = now(); r.cyLock[r.ri] = 'open'; cyRes(false); cyDigit(); r.roomSec[r.ri] = Math.round((now() - r.roomT0) / 1000); v13Snd('open'); render('#cyh2'); }
  function cyDigit() { const r = run(), i = r.ri, R = cyRoom(); if (r.digits[i] != null) return; r.digits[i] = R.digit; r.roomSec[i] = Math.round((now() - r.roomT0) / 1000); plog('room', { room: R.id, sec: r.roomSec[i] }); LOG.flush(); v13Snd('unlock'); }
  function cyTimeUp() {
    const r = run(), c = r.cy; if (!c || c.timeUp || S.view !== 'mis') return; c.timeUp = true; c.peek = false;
    // The pair answered the last task, or holds the note of its only task, and only had to tap on: the lock is open (23 Dec 2026, second round)
    const N = cyM().steps.length, ready = c.ph === 'step' ? c.k + 1 >= N && cyS(cyStep().id).done : c.ph === 'clue' && (c.short || c.k + 1 >= N); if (ready) { cyDigit(); r.cyLock[r.ri] = 'open'; cyRes(false); c.ph = 'open'; c.last = null; }
    if (r.cyLock[r.ri] === 'open') { if (c.ph !== 'open') c.last = null; c.ph = 'open'; } else { cyDigit(); r.cyLock[r.ri] = 'half'; cyRes(true); c.ph = 'half'; }
    c.vast = ''; // after the time no task any more
    v13Snd('time'); render('#cyh2'); cyLive(CYS.halfH);
  }
  function cyToNext() { const r = run(); if (r.ri < L.rooms.length - 1) return cyToBrief(r.ri + 1); r.cy = null; S.view = 'lock'; r.lockVals = null; r.lockErr = false; render('#d0'); }

  // ----- answers -----
  function cyPick(v, cardEl) { // one card of Veeg or Kies
    const c = run().cy, St = cyStep(); if (!St) return; const s = cyS(St.id); if (s.done || !cyEen(St, s)) return;
    const id = s.queue[s.i], card = cyDeck(St).find(x => x.id === id); if (!card) return; const ok = v === card.good;
    if (St.kind === 'veeg') VORM.swipeFly(cardEl || document.getElementById('cycard'), v, ok);
    if (!s.redo) { s.first[id] = ok; s.pick[id] = v; } else if (ok) s.fixed[id] = true;
    if (St.kind === 'lijn' && ok) s.line.put[id] = v; if (!ok) cyMis(St, s); else if (St.id === cySpijtId) { const r = run(); r.cyTerug = Object.assign({}, r.cyTerug, { [id]: true }); }
    s.fb = { ok, text: ok ? card.why : cyWaarom(St, id, v, card) }; v13Snd(ok ? 'right' : 'wrong'); cyLive((ok ? CYS.ok : CYS.no) + ' ' + s.fb.text);
    s.i++;
    if (s.i >= s.queue.length) {
      const deck0 = cyDeck(St), wrong = deck0.filter(x => s.first[x.id] === false).map(x => x.id);
      if (!s.redo && wrong.length) { s.redo = true; s.queue = wrong; s.i = 0; }
      else { s.tries = s.redo ? 2 : 1; s.firstChoice = s.ids.map(x => x + '-' + s.pick[x]).sort(); const deck = deck0.filter(x => s.ids.includes(x.id)), right = deck.every(x => s.first[x.id] || s.fixed[x.id]);
        const n1 = deck.filter(x => s.first[x.id]).length; s.fb = { ok: right, text: ((n1 === deck.length ? '' : CYS.firstRight(n1, deck.length)) + (ok ? '' : ' ' + s.fb.text)).trim() }; cyDone(St, s, right); return cyAfter(St, s); }
    }
    render('#cyc', true);
  }
  function cyRecall(v, cardEl) {
    const c = run().cy, M = cyM(); if (c.ph !== 'recall' || c.rc) return; const ok = (v === 'ja') === !!M.recall.ok;
    VORM.swipeFly(cardEl || document.getElementById('cycard'), v, ok); c.rc = v; v13Snd(ok ? 'right' : 'wrong'); render('#cyfb', true);
  }
  // Zeker of gok (v1.3): in every mission (cycli.missions[i].conf, since the second round of 23 Dec 2026; before in mission 3 only) the first answer of a
  // task with Controleer closes with Zeker or Gok in its place, and the feedback says how well that fitted. The same two buttons every time, so there is no
  // rule to read. Not on swipe cards and not on the fake mail. No points for it and not in the events.
  const cyCf = () => !!cyM().conf && !(cyStep() || {}).free;
  function cyConf(St, s, right, conf) { s.extra = ''; if (!cyCf() || s.tries !== 1 || !conf) return; s.extra = `<p class="v13-zm${right ? ' ok' : ''}" id="cyzg">${esc(conf === 'z' ? (right ? CYS.zOk : CYS.zNo) : right ? CYS.gOk : CYS.gNo)}</p>`; }
  const cyGo = (act, s, off) => s.tries || !cyCf() ? `<button type="button" class="btn esc-go" data-cy="${act}"${off ? ' disabled' : ''}>${CYS.check}</button>`
    : `<span class="v13-confq${cyKort() ? ' sr' : ''}" id="v13confq">${esc(t('v13ConfQ'))}</span><button type="button" class="btn esc-go" data-cy="${act}" data-conf="z"${off ? ' disabled' : ''}>${esc(t('v13Zeker'))}</button><button type="button" class="btn esc-go v13-gok" data-cy="${act}" data-conf="g"${off ? ' disabled' : ''}>${esc(t('v13Gok'))}</button>`;
  function cyLineCheck(conf) {
    const St = cyStep(), s = cyS(St.id); if (s.done) return; const ck = VORM.lineCheck(St, s.line);
    if (!ck.all) { s.err = CYS.needAll; return render('#cyerr', true); }
    s.err = ''; s.tries++; if (s.tries === 1) s.firstChoice = St.rows.map(([id]) => id + '-' + s.line.put[id]).sort();
    cyConf(St, s, ck.ok, conf); if (ck.ok) { s.fb = { ok: true, text: '' }; v13Snd('right'); cyDone(St, s, true); return cyAfter(St, s); }
    v13Snd('wrong'); s.wrong = ck.wrong; cyMis(St, s);
    if (s.tries >= 2) { St.rows.forEach(([id]) => { s.line.put[id] = St.correct[id]; }); s.line.pick = ''; s.shown = true; s.fb = { ok: false, text: CYS.lineShown }; cyDone(St, s, false); return render('#cyfb', true); }
    s.fb = { ok: false, text: CYS.lineWrong(ck.wrong.length) }; ck.wrong.forEach(w => { delete s.line.put[w]; }); s.line.pick = ck.wrong[0]; render('#cyfb', true);
  }
  function cyTikCheck(conf) {
    const St = cyStep(), s = cyS(St.id); if (s.done) return; if (!s.on.length) { s.err = CYS.needPick; return render('#cyerr', true); }
    s.err = ''; s.tries++; const pick = s.on.slice().sort(); if (s.tries === 1) s.firstChoice = pick;
    const right = pick.length === St.correct.length && St.correct.every(x => pick.includes(x));
    cyConf(St, s, right, conf); if (right) { s.fb = { ok: true, text: '' }; v13Snd('right'); cyDone(St, s, true); return St.after ? render('#cyfb', true) : cyAfter(St, s); }
    v13Snd('wrong'); cyMis(St, s);
    if (s.tries >= 2) { s.shown = true; s.fb = { ok: false, text: CYS.tikShown }; cyDone(St, s, false); return render('#cyfb', true); }
    s.fb = { ok: false, text: CYS.tikWrong(St.correct.length) }; render('#cyfb', true);
  }
  function cyChat(v, conf) {
    const St = cyStep(), s = cyS(St.id); if (s.done || s.tried.includes(v)) return; if (cyCf() && !s.tries && !conf) { s.sel = v; return render(`[data-cy="chat"][data-v="${CSS.escape(v)}"]`, true); } // the first answer: pick, then Zeker or Gok
    s.tries++; cyConf(St, s, v === St.correct, conf); if (s.tries === 1) s.firstChoice = v;
    if (v === St.correct) { s.fb = { ok: true, text: '' }; v13Snd('right'); cyDone(St, s, true); return render('#cyfb', true); }
    v13Snd('wrong'); s.tried.push(v); cyMis(St, s);
    if (s.tries >= 2) { s.shown = true; s.fb = { ok: false, text: (St.why[v] || '') + ' ' + CYS.chatShown }; cyDone(St, s, false); return render('#cyfb', true); }
    s.fb = { ok: false, text: (St.why[v] || '') + ' ' + CYS.chatWrong }; render('#cyfb', true);
  }
  const CYSO = () => ({ p: 'cys', act: 'cy-s', label: 'cyqq', T: { less: CYS.sliderLess, more: CYS.sliderMore, mine: CYS.mine, right: CYS.right } });
  function cySlide(v) { const St = cyStep(), s = cyS(St.id); if (s.done) return; s.v = VORM.sliderShow(St, v, CYSO()); }
  function cySliderCheck(conf) {
    const St = cyStep(), s = cyS(St.id); if (s.done) return; s.tries++; if (s.tries === 1) s.firstChoice = s.v;
    const g = VORM.sliderGrade(St, s.v);
    cyConf(St, s, g === 'exact', conf); if (g === 'exact') { s.fb = { ok: true, text: St.why }; v13Snd('right'); cyDone(St, s, true); return render('#cyfb', true); }
    v13Snd('wrong'); cyMis(St, s);
    if (s.tries >= 2) { s.shown = true; s.fb = { ok: false, text: St.why }; cyDone(St, s, false); return render('#cyfb', true); }
    s.fb = { ok: false, text: g === 'near' ? CYS.sliderNear : CYS.sliderOff }; render('#cyfb', true);
  }
  function cyPeek(open, vrij) { // the cards of the board, one at a time (version 1.2: Even samen kijken, motor/v12.js); vrij: Kort, or a pair that is stuck
    const r = run(), c = r.cy; if (!c) return;
    if (open) { const St = c.ph === 'step' ? cyStep() : null; if (!St) return; if (!c.peeked[St.id] && !cyS(St.id).done) { c.peeked[St.id] = vrij ? 'vrij' : true; if (!vrij) r.hints = (r.hints || 0) + 1; } c.peek = true; c.pv = !!vrij; c.pn = 1; c.pi = cyKijkVan(St); render('#cypeekh', true); }
    else { c.peek = false; c.vast = ''; cyTap(); render('#cypeek', true); }
  }

  // ----- views -----
  let cyAnim = 0; // C3: the moment a lock opened; the first render of that screen plays the lock (shackle, sparks, 0.9 s), a later one does not
  const cyFb = (fb, s) => (fb && (fb.text || fb.ok != null) ? `<p class="cy-fb ${fb.ok ? 'ok' : 'no'}" id="cyfb" tabindex="-1"><b>${fb.ok ? CYS.ok : CYS.no}</b> ${esc(fb.text || '')}</p>` : '') + (s && s.extra ? s.extra : '');
  function cyHead() {
    const r = run(), c = r.cy, n = L.rooms.length, R = cyRoom(), k = (r.cyLock || []).filter(Boolean).length, mis = S.view === 'mis';
    const locks = L.rooms.map((x, i) => { const st = (r.cyLock || [])[i] || (i === r.ri && mis && c && !c.timeUp ? 'now' : ''); return `<li class="cy-lk ${st}"><span class="sr">${esc(CYS.lk[st])}</span>${st === 'open' || st === 'half' ? LOCK_O : LOCK_C}</li>`; }).join('');
    const left = c && c.endAt ? Math.max(0, Math.ceil((c.endAt - now()) / 1000)) : 0, clock = mis && c && !c.timeUp && c.ph !== 'open' && c.ph !== 'half' ? `<p class="cy-clock${left <= 30 ? ' low' : ''}" id="cyclockw"><span class="sr">${CYS.clockSr}</span><b id="cyclock" role="timer" aria-live="off">${mmssS(left * 1000)}</b></p>` : '';
    const St = mis && c && !c.timeUp && c.ph === 'step' ? cyStep() : null, vast = !!St && c.vast === St.id, kort = cyKort();
    return `<header class="cy-top${kort ? ' kort' : ''}"><div class="cy-tl"><p class="cy-k">${esc(CYS.zaakN(r.ri + 1, n))}</p><h1 id="cyh" tabindex="-1">${esc(R.title)}</h1></div>
      <ol class="cy-locks" aria-label="${esc(CYS.lockSr(k, n))}">${locks}</ol>${cyGeredHtml()}${clock}
      ${St ? `<button type="button" class="btn cy-kijkb" data-cy="kijk" id="cykijk"${vast ? '' : ' hidden'}>${esc(KV.titel)} <small>${esc(KV.gratis)}</small></button>` : ''}</header>`; // on a phone too: only what the pair must see all the time (locks, counter, clock); the buttons stand under the task (cyTools)
  }
  function cyStepper() {
    const c = run().cy, M = cyM(), it = (M.recall && c.ph === 'recall' ? [['?', M.recall.call ? 'Telefoon' : CYS.recallS, 'recall']] : []).concat(M.steps.map((x, i) => [String(i + 1), x.short || x.title, 's' + i]).filter((x, i) => !c.short || i === M.shortStep || (c.tweede && i === c.k)));
    const cur = c.ph === 'recall' ? 'recall' : c.ph === 'step' ? 's' + c.k : c.ph === 'clue' ? 's' + c.k : '';
    const idx = it.findIndex(x => x[2] === cur), past = i => idx >= 0 && i < idx;
    return `<ol class="cy-steps" aria-label="${CYS.stepsL}">${it.map(([k, x, id], i) => `<li class="${i === idx ? 'now' : past(i) ? 'done' : ''}"><b aria-hidden="true">${esc(k)}</b> <span class="${i === idx ? '' : 'sr'}">${esc(x)}</span>${i === idx ? `<span class="sr">${CYS.now}</span>` : ''}</li>`).join('')}</ol>`;
  }
  function cyBriefView() {
    const r = run(), c = r.cy, i = r.ri, M = cyM(), kort = cyKort();
    return cyHead() + `<section class="card cy-watch">${c && c.banner ? `<p class="cy-banner" id="cybanner" role="status" tabindex="-1">${esc(c.banner)}</p>` : ''}
      <h2 id="cyh2" class="cy-look" tabindex="-1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>${CYS.watchH}</h2>
      ${cyCodeForm(i)}<div class="cy-tools">${cyLeesBtn()}</div><p class="cy-roles">${esc(CYS.roles[i % 2])}</p>${!kort && i === 0 ? `<p class="cy-cue">${esc(CYS.briefDate)}</p>` : ''}</section>`;
  }
  function cyKlasBlock() { // MUST 2: which class code this laptop holds, and a way to change it without losing the run
    const r = run(), c = r.cy, k = cySeed(), edit = c.klasEdit || !k;
    if (!edit) return `<p class="cy-klas" id="cyklas">${esc(CYS.klasIs)}: <b class="t-url" id="cyklasv">${esc(k)}</b> <button type="button" class="btn ghost small" data-cy="klas-edit" id="cyklasedit">${esc(CYS.klasEdit)}</button></p>${c.klasSaved ? `<p class="note" id="cyklassaved" role="status">${esc(CYS.klasSaved(c.klasSaved))}</p>` : ''}`;
    return `<form class="cy-klasf" data-cyform="klas" novalidate><label for="cyklasin" class="cy-codel">${esc(CYS.klasL)}</label><p class="note" id="cyklasnote">${esc(k ? CYS.klasNote : CYS.klasNone)}</p>
      <div class="row"><input id="cyklasin" name="cyklasin" class="code" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(c.klasTyped != null && c.klasTyped !== '' ? c.klasTyped : k)}" aria-describedby="cyklasnote${c.klasErr ? ' cyklaserr' : ''}"${c.klasErr ? ' aria-invalid="true"' : ''}>
      <button type="submit" class="btn esc-go" id="cyklassave">${esc(CYS.klasSave)}</button>${k ? `<button type="button" class="btn ghost" data-cy="klas-back" id="cyklasback">${esc(CYS.klasBack)}</button>` : ''}</div>${c.klasErr ? `<p class="err" role="alert" id="cyklaserr">${esc(CYS.klasErr)}</p>` : ''}${c.klasAsk ? `<p class="err cy-twice" role="alert" id="cyklastwice" tabindex="-1">${esc(CYS.klasTwice(c.klasAsk))}</p>` : ''}</form>`;
  }
  function cySkipBlock() { // MUST 3: a code of a later mission asks first
    const r = run(), a = r.cy.skipAsk;
    return `<div class="cy-skip" id="cyskip" tabindex="-1" role="group" aria-labelledby="cyskipq"><p class="cy-skipq" id="cyskipq"><b>${esc(CYS.skipQ(r.ri, a.m))}</b></p><p class="note">${esc(CYS.skipNote)}</p>
      <div class="row"><button type="button" class="btn esc-go" data-cy="skip-no" id="cyskipno">${esc(CYS.skipNo)}</button><button type="button" class="btn ghost" data-cy="skip-yes" id="cyskipyes">${esc(CYS.skipYes)}</button></div></div>`;
  }
  const cyWaitLeft = c => c && c.codeWait ? Math.max(0, Math.ceil((c.codeWait - now()) / 1000)) : 0;
  function cyCodeForm(i) {
    const c = run().cy; if (c && c.codeWait && c.codeWait - now() > CY_WAIT * 1000) c.codeWait = now() + CY_WAIT * 1000; // a clock that jumped back never makes the wait longer than 15 s
    const wait = c && c.codeWait && now() < c.codeWait, msg = wait ? CYS.codeWait : c && c.codeMsg;
    if (c && c.skipAsk) return cySkipBlock() + cyKlasBlock();
    const klas = cyKlasBlock(), first = c && (c.klasEdit || !cySeed()); // the class code comes first only while the pair is changing it
    return (first ? klas : '') + `<form class="cy-code" data-cyform="code" novalidate><label for="cycode" class="cy-codel">${esc(CYS.codeL)}</label><div class="row"><input id="cycode" name="cycode" class="cy-codein" inputmode="numeric" pattern="[0-9]*" maxlength="3" autocomplete="off" spellcheck="false" aria-describedby="cycodenote"${wait ? ' disabled' : ''}>
      <button type="submit" class="btn esc-go big" id="cystart"${wait ? ' disabled' : ''}>${esc(CYS.start(i + 1))}</button></div>${msg ? `<p class="err" role="alert" id="cycodeerr">${esc(msg)}</p>` : ''}${wait ? `<p class="note cy-waitn" id="cywait">${esc(CYS.codeWaitN('\u0001')).replace('\u0001', `<b id="cywaitn">${cyWaitLeft(c)}</b>`)}</p>` : ''}<p class="note${cyKort() ? ' sr' : ''}" id="cycodenote">${esc(CYS.codeNote)}</p>
      <p class="cy-late" id="cylate" role="status" hidden>${esc(CYS.lateL)}</p>${SPEELTEST ? `<p class="note" id="cycodeplay">${esc(CYS.codePlay(cyCode(cySeed(), i + 1, 0)))}</p>` : ''}</form>${first ? '' : klas}`;
  }
  const cyCardHead = card => `<p class="cy-who">${card.tag ? `<span class="cy-tag">${esc(card.tag)}</span> ` : ''}<span class="cy-av" aria-hidden="true">${esc(card.who[0])}</span> <b>${esc(card.who)}</b>${card.pre ? ' ' + esc(card.pre) : ''}${card.chip ? ` <span class="cy-chip">${esc(card.chip)}</span>` : ''}</p>${card.sub ? `<p class="cy-sub">${esc(card.sub)}</p>` : ''}
    <h3 class="cy-main" id="cyc" tabindex="-1">${esc(card.main)}</h3>${(card.facts || []).map(([k, v]) => `<p class="cy-fact">${esc(k)}: <span class="cy-chip c2">${esc(v)}</span></p>`).join('')}`;
  function cyVeegBody(St, s) { // also the time line in Kort: the same rows and dates, one card at a time
    const id = s.queue[s.i], card = cyDeck(St).find(x => x.id === id), K = cyK(St); if (!card) return '';
    const pos = s.redo ? CYS.redo(s.i + 1, s.queue.length) : CYS.pos(s.i + 1, s.ids.length), n = s.redo ? s.queue.length : s.ids.length;
    const pts = St.points && !K ? `<ol class="cy-points" aria-label="De drie punten">${St.points.map((p, j) => `<li><b aria-hidden="true">${j + 1}</b> ${esc(p)}</li>`).join('')}</ol>` : '';
    const head = (K ? cyKortKaart(K, card) : cyCardHead(card)) + cyBon(St, K, card), B = cyBak(St);
    const deck = St.kind === 'veeg' ? VORM.swipeHtml({ id: 'cycard', head, act: 'cy-veeg', left: [St.left[0], St.left[1], '←'], right: [St.right[0], St.right[1], '→'], hint: K ? '' : CYS.swipeHint })
      : `<div class="vf cy-kies"><div class="vf-deck"><span class="vf-under vf-u2" aria-hidden="true"></span><span class="vf-under vf-u1" aria-hidden="true"></span><div class="vf-card" id="cycard">${head}</div></div>${K ? '' : `<p class="vf-hint">${esc(CYS.kiesHint)}</p>`}
        <div class="cy-3 n${B.length}" role="group" aria-label="${esc(K ? K.doe : St.lead)}">${B.map(([v, x], j) => `<button type="button" class="btn esc-go cy-kb" data-act="cy-kies" data-v="${esc(v)}">${K ? '' : `<span class="cy-kn" aria-hidden="true">${j + 1}</span> `}${esc(x)}</button>`).join('')}</div></div>`;
    return `${cyKop(St, K)}${pts}${cyTerugFb(St, s) || cyFb(s.fb, s)}${cySteun(St, s)}<p class="cy-pos" id="cypos"${K ? ` aria-label="${esc(pos)}"` : ''}>${K ? '<i class="cy-dots" aria-hidden="true">' + Array.from({ length: n }, (x, j) => `<i class="${j < s.i ? 'done' : j === s.i ? 'now' : ''}"></i>`).join('') + '</i>' : esc(pos)}</p>${deck}`;
  }
  const cyNextBtn = () => `<button type="button" class="btn esc-go" data-cy="after" id="cyafter">${CYS.next}</button>`;
  function cyLijnBody(St, s) {
    s.line = VORM.lineState(St, s.line);
    const whys = (s.wrong || []).map(w => `<li><b>${esc((St.rows.find(x => x[0] === w) || [w, w])[1])}:</b> ${esc(St.why[w])}</li>`).join('');
    return `<h2 class="cy-h2" id="cyq" tabindex="-1">${esc(St.title)}</h2>${St.situ ? `<p class="cy-mail">${esc(St.situ)}</p>` : ''}${cyFb(s.fb, s)}${cySteun(St, s)}${whys ? `<ul class="cy-whys">${whys}</ul>` : ''}
      ${VORM.lineHtml(St, s.line, { p: 'cyl', act: 'cy-l', T: CYS.lineT })}${s.err ? `<p class="err" role="alert" id="cyerr">${esc(s.err)}</p>` : ''}<div class="row cy-stick">${s.done ? cyNextBtn() : cyGo('line-ok', s)}</div>`;
  }
  function cyTikBody(St, s) {
    const K = cyK(St), H = St.head || {}, show = s.done, kw = CYS.keyWord[H.kind] || 'Fout', nkw = CYS.noKeyWord[H.kind] || '';
    const line = ([id, who, x], j) => { const on = s.on.includes(id), key = St.correct.includes(id), why = show && St.why && St.why[id] && (key || on || nkw) ? (key ? kw : nkw || 'Klopt') + ': ' + St.why[id] : '';
      return `<li><button type="button" class="cy-line${on ? ' on' : ''}${show && key ? ' key' : ''}${show && on && !key ? ' bad' : ''}" data-cy="tik" data-v="${esc(id)}" aria-pressed="${on}"${show ? ' aria-disabled="true"' : ''}>${St.numbered ? `<span class="cy-ln" aria-hidden="true">${j + 1}</span><span class="sr">Regel ${j + 1}: </span>` : ''}${who ? `<b>${esc(who)}</b> ` : ''}<span class="cy-lt">${esc(K && K.knop && K.knop[id] || x)}</span>${on && !show ? `<span class="cy-mk" aria-hidden="true">${esc(kw.toLowerCase())}?</span>` : ''}${why ? `<small class="cy-why">${esc(why)}</small>` : ''}</button></li>`; };
    return `${cyKop(St, K)}${cyFb(s.fb, s)}${cySteun(St, s)}
      <div class="cy-doc cy-${esc(H.kind || 'notitie')}" role="group" aria-label="${esc(H.title || '')}">${K ? '' : `<p class="cy-doch">${esc(H.title || '')}</p>`}${St.stamp ? `<p class="v13-stamp">${esc(St.stamp)}</p>` : ''}<ul>${St.lines.map(line).join('')}</ul></div>
      ${show ? '' : `<p class="cy-n${K ? ' sr' : ''}" id="cytikn" role="status">${esc(CYS.tikN(s.on.length, St.correct.length))}</p>`}${show && St.after ? `<div class="v13-todo"><p><b>${esc(t('v13Todo'))}</b> ${esc(St.after)}</p></div>` : ''}${s.err ? `<p class="err" role="alert" id="cyerr">${esc(s.err)}</p>` : ''}
      <div class="row cy-stick">${show ? cyNextBtn() : cyGo('tik-ok', s)}</div>`;
  }
  function cyChatBody(St, s) {
    const K = cyK(St), txt = v => K && K.knop && K.knop[v] || (St.options.find(o => o[0] === v) || [v, ''])[1];
    const after = s.done ? `<p class="cy-bub me"><b>${CYS.you}</b> ${esc(txt(St.correct))}</p>` + (K && K.na ? [['them', St.name, K.na]] : St.after || []).map(([who, nm, x]) => `<p class="cy-bub ${who === 'me' ? 'me' : 'them'}"><b>${esc(nm)}</b> ${esc(x)}</p>`).join('') : '';
    const opts = s.done ? '' : `<p class="cy-pickq${K ? ' sr' : ''}" id="cypickq">${CYS.chatPick}</p><div class="cy-opts" role="group" aria-labelledby="cypickq">${St.options.map(([v, x]) => `<button type="button" class="cy-opt" data-cy="chat" data-v="${esc(v)}"${s.tried.includes(v) ? ' disabled' : ''}${s.tries || !cyCf() ? '' : ` aria-pressed="${s.sel === v}"`}>${esc(txt(v))}</button>`).join('')}</div>${s.tries || !cyCf() ? '' : `<div class="row cy-stick">${cyGo('chat-ok', s, !s.sel)}</div>`}`;
    return `${cyKop(Object.assign({}, St, { lead: '' }), K)}<div class="cy-chat" role="group" aria-label="${esc(CYS.chatWith(St.name))}">${K ? '' : `<p class="cy-chath"><span class="cy-av" aria-hidden="true">${esc(St.name[0])}</span> <b>${esc(St.name)}</b> <small>${esc(St.sub || '')}</small></p>`}${(K && K.kaart ? [K.kaart] : St.msgs).map(x => `<p class="cy-bub them" data-w>${esc(x)}</p>`).join('')}${after}</div>
      ${cyFb(s.fb, s)}${s.done ? '' : cySteun(St, s)}${opts}${s.done ? `<div class="row cy-stick">${cyNextBtn()}</div>` : ''}`;
  }
  function cySchuifBody(St, s) {
    const K = cyK(St);
    return `<h2 class="cy-h2" id="cyq" tabindex="-1">${esc(K ? K.titel : St.title)}</h2>${K ? '' : `<p class="cy-mail">${esc(St.situ)}</p>`}<p class="cy-sq" id="cyqq"><b>${esc(K ? K.doe : St.q)}</b></p>${cyFb(s.fb, s)}
      ${VORM.sliderHtml(St, s.v, CYSO())}${s.done ? VORM.sliderReveal(St, s.v, CYSO()) : ''}<div class="row">${s.done ? cyNextBtn() : cyGo('slider-ok', s)}</div>`;
  }
  function cyTask(St) { const s = cyInit(St); return cyEen(St, s) && !s.done ? cyVeegBody(St, s) : St.kind === 'lijn' ? cyLijnBody(St, s) : St.kind === 'tik' ? cyTikBody(St, s) : St.kind === 'chat' ? cyChatBody(St, s) : cySchuifBody(St, s); }
  const cyLast = c => c.last ? `<p class="cy-fb ${c.last.ok ? 'ok' : 'no'}" id="cyfb" tabindex="-1"><b>${c.last.ok ? CYS.ok : CYS.no}</b> ${esc(c.last.text || '')} <span class="cy-star">${esc(c.last.ex != null ? (c.last.ex === 'ja' ? CYS.extraOk : c.last.ex === 'vol' ? CYS.extraVol : CYS.extraNo) : CYS.star(c.last.star))}</span></p>${c.last.extra || ''}` : '';
  function cyRecallBody() {
    const c = run().cy, M = cyM(), R = M.recall; if (R.call) return cyCallBody(c);
    if (c.rc) { const ok = (c.rc === 'ja') === !!R.ok; return `<h2 class="cy-h2" id="cyq" tabindex="-1">${CYS.recallS}</h2><p class="cy-rcs">${esc(R.s)}</p><div class="cy-fb ${ok ? 'ok' : 'no'}" id="cyfb" tabindex="-1"><p><b>${ok ? CYS.recallOk : CYS.recallNo}</b> ${esc(R.ok ? t('v13Klopt') : t('v13KloptNiet'))}. ${esc(R.fix)}</p></div>
      <div class="row"><button type="button" class="btn esc-go" data-cy="rc-next" id="cyrcnext">${esc(CYS.toStep(1))}</button></div>`; }
    return `<h2 class="cy-h2" id="cyq" tabindex="-1">${CYS.recallS}</h2>${cyKort() ? '' : `<p class="cy-lead">${CYS.recallSub}</p>`}${VORM.swipeHtml({ id: 'cycard', head: `<p class="cy-who">${CYS.recallQ}</p><h3 class="cy-main" id="cyc" tabindex="-1" data-w>${esc(R.s)}</h3>`, act: 'cy-rc', left: ['nee', t('v13KloptNiet'), '✗'], right: ['ja', t('v13Klopt'), '✓'], hint: cyKort() ? '' : CYS.swipeHint })}`;
  }
  // The phone calls of v1.3 (v13.call of the case): one question about an earlier case. No star, no penalty, nothing sent.
  function cyCall(v) { const c = run().cy; if (c.ph !== 'recall' || c.rc) return; c.rc = v; v13Snd(v === cyRoom().v13.call.correct ? 'right' : 'wrong'); render('#cyfb', true); }
  function cyCallBody(c) {
    const C = cyRoom().v13.call, a = c.rc, ok = a === C.correct;
    return `<div class="v13-callh"><span class="v13-ph${a ? '' : ' ring'}" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6.6 3l3 4.2-1.9 2.2c1.2 2.7 3.2 4.7 5.9 5.9l2.2-1.9 4.2 3-1 4c-9 .9-17.3-7.4-16.4-16.4z"/></svg></span><div>${cyKort() ? '' : `<p class="eyebrow">${esc(t('v13CallK', C.zaak))}</p>`}<h2 class="cy-h2" tabindex="-1" id="cyq" data-w>${esc(t('v13CallH', C.who))}</h2>${cyKort() ? '' : `<p class="note">${esc(C.sub || '')}</p>`}</div></div>
      <p class="v13-say" data-w>${esc(C.say)}</p><div class="cy-opts" role="group" aria-label="${t('answers')}">${ordered({ id: 'call-' + cyRoom().id, options: C.options }).map(([id, x]) => `<button type="button" class="cy-opt${a && id === C.correct ? ' v13-good' : ''}" data-cy="call" data-v="${esc(id)}"${a ? ' disabled' : ''}>${esc(x)}</button>`).join('')}</div>
      ${a ? `<div class="cy-fb ${ok ? 'ok' : 'no'}" id="cyfb" tabindex="-1"><p><b>${esc(ok ? t('v13CallOk') : t('v13CallNo'))}</b> ${esc(C.fix)}</p></div><div class="row"><button type="button" class="btn esc-go" data-cy="rc-next" id="cyrcnext">${esc(t('v13CallNext'))}</button></div>` : ''}`;
  }
  // Spoedzaken (v13.spoed): for a pair with time after the Turbo, one or two per mission, each with two rules from different cases. Not in the events.
  const cySpoedNext = c => { const X = (X13.spoed || {}).items || [], id = (cyM().spoed || []).find(x => !(c.sp || {})[x]); return id ? X.find(x => x.id === id) : null; };
  function cySpoed(a, v, conf) {
    const r = run(), c = r.cy; if (c.ph !== 'spoed') return; const it = X13.spoed.items.find(x => x.id === c.spi);
    if (a === 'spoed-pick' && !c.spa) { const ok = v === it.correct; c.spsel = v; c.spa = { ok, ex: cyExWin(ok) }; c.sp = Object.assign({}, c.sp, { [it.id]: ok ? 'ok' : 'no' }); v13Snd(ok ? 'right' : 'wrong'); return render('#cyfb', true); }
    if (a === 'spoed-next' && c.spa) { c.ph = 'open'; return render('#cyh2'); }
  }
  function cySpoedBody() {
    const c = run().cy, it = X13.spoed.items.find(x => x.id === c.spi), A = c.spa; if (!it) return '';
    return `<h2 class="cy-h2" id="cyq" tabindex="-1">${esc(it.q)}</h2><p class="cy-mail">${esc(it.situ)}</p><div class="cy-opts" role="group" aria-label="${t('answers')}">${ordered(it).map(([id, x]) => `<button type="button" class="cy-opt${A && id === it.correct ? ' v13-good' : ''}" data-cy="spoed-pick" data-v="${esc(id)}"${A ? ' disabled' : ''}>${esc(x)}</button>`).join('')}</div>
      ${A ? `<div class="cy-fb ${A.ok ? 'ok' : 'no'}" id="cyfb" tabindex="-1"><p><b>${esc(A.ok ? CYS.ok : CYS.no)}</b> ${esc(A.ok ? it.why : cyWaarom(it, '', c.spsel, it))}${A.ex === 'ja' ? ` <span class="cy-star">${esc(CYS.extraOk)}</span>` : ''}</p></div><div class="row"><button type="button" class="btn esc-go" data-cy="spoed-next" id="cyspnext">${esc(CYS.next)}</button></div>` : ''}`;
  }
  function cyClueBody() {
    const c = run().cy, M = cyM(), R = cyRoom(), more = !c.short && c.k + 1 < M.steps.length;
    return cyLast(c) + `<div class="v12-note cy-note stamp" id="cyclue" tabindex="-1" role="img" aria-label="${esc(CYS.clueSr(R.digit, M.clue))}">${icon(R.icon)}<b class="v12-dg" aria-hidden="true">${esc(R.digit)}</b><p aria-hidden="true"><small>${CYS.clueK}</small><br>${esc(M.clue)}</p></div>
      <p class="cy-do">${CYS.clueDo}</p><div class="row"><button type="button" class="btn esc-go" data-cy="clue-next" id="cygo">${esc(more ? CYS.toStep(c.k + 2) : CYS.toOpen)}</button></div>`;
  }
  function cyOpenBody(half) {
    const r = run(), c = r.cy, R = cyRoom(), M = cyM(), i = r.ri, last = i === L.rooms.length - 1, remText2 = R.remember || '';
    const h = half ? CYS.halfH : c.timeUp ? CYS.timeOpen(i + 1) : CYS.openH(i + 1);
    const later = !half && c.short && !c.timeUp ? cyLaterHtml(c) : '', more = !half && !c.timeUp ? cyVoorHtml(c) : '';
    return (c.ph === 'open' ? cyLast(c) : '') + `<div class="cy-lockbig ${half ? 'half' : 'open'}${!half && now() - cyAnim < 900 ? ' anim' : ''}" aria-hidden="true">${LOCK_O}${half ? '' : '<i></i>'.repeat(8)}</div><h2 id="cyh2" tabindex="-1">${esc(h)}</h2>
      <p class="cy-big">${half ? esc(CYS.halfLead) : esc(CYS.digitLine)} <b class="cy-digit">${esc(R.digit)}</b></p>
      ${half ? '' : cyRedHtml(c)}${remText2 && !(more && (cyKort() || c.exn)) ? `<div class="cy-keep"><p class="cy-k">${CYS.remember}</p><p>${esc(remText2)}</p></div>` : ''}${later}${more}
      <p class="cy-wait">${esc(last ? CYS.waitKast : CYS.wait(i + 2))}</p><div class="row"><button type="button" class="btn ${more ? 'ghost' : 'esc-go'}" data-cy="next" id="cynext">${esc(last ? CYS.toKast : CYS.toNext(i + 2))}</button></div>`;
  }
  // B2: a pair in the short form skips Weet je nog? at the start of the mission. It comes back here, on the open lock, while the pair waits for the board:
  // so it never costs time of the mission. One tap, then the rule. No star, nothing sent.
  function cyLaterHtml(c) {
    const M = cyM(), R = M.recall; if (!R) return ''; const C = R.call ? cyRoom().v13.call : null, good = C ? C.correct : R.ok ? 'ja' : 'nee', opts = C ? ordered({ id: 'call-' + cyRoom().id, options: C.options }) : [['ja', t('v13Klopt')], ['nee', t('v13KloptNiet')]], a = c.rc;
    return `<section class="cy-turbo cy-later" id="cylater"><p><b>${esc(CYS.rcLater)}</b> ${esc(C ? `${C.who} vraagt: ${C.say}` : R.s)}</p><div class="cy-opts" role="group" aria-label="${t('answers')}">${opts.map(([v, x]) => `<button type="button" class="cy-opt${a && v === good ? ' v13-good' : ''}" data-cy="later" data-v="${esc(v)}"${a ? ' disabled' : ''}>${esc(x)}</button>`).join('')}</div>
      ${a ? `<div class="cy-fb ${a === good ? 'ok' : 'no'}" id="cylaterfb" tabindex="-1"><p><b>${esc(a === good ? CYS.recallOk : CYS.recallNo)}</b> ${esc(C ? C.fix : R.fix)}</p></div>` : ''}</section>`;
  }
  function cyMisView() {
    const r = run(), c = r.cy; if (!c) return '';
    const body = c.ph === 'recall' ? cyRecallBody() : c.ph === 'step' ? ((c.k > 0 || (cyM().recall && c.rc)) && !(cyS(cyStep().id).fb) ? cyLast(c) : '') + cyTask(cyStep()) : c.ph === 'clue' ? cyClueBody() : c.ph === 'spoed' ? cyExKop(c, CYS.spoedK) + cySpoedBody() : c.ph === 'extra' ? cyGenHtml(c) : c.ph === 'open' ? cyOpenBody(false) : c.ph === 'half' ? cyOpenBody(true)
      : c.ph === 'turbo' ? cyExKop(c, CYS.turboK) + cyTask(cyStep()) : c.ph === 'free' ? cyExKop(c, CYS.freeK) + cyTask(cyStep()) : '';
    return cyHead() + `<section class="card cy-mis cy-ph-${c.ph}">${c.banner ? `<p class="cy-banner" id="cybanner" role="status" tabindex="-1">${esc(c.banner)}</p>` : ''}${['half', 'open', 'free', 'turbo', 'spoed', 'extra'].includes(c.ph) || cyKort() ? '' : cyStepper()}${body}${cyTools(c)}</section>${c.peek ? cyKijkHtml() : ''}`;
  }
  function cyTeacherCard() {
    return `<section class="t-card cy-tcard" id="cybord"><h2>${esc(CYS.tBoardH)}</h2><p>${esc(CYS.tBoardText)}</p><div class="row"><a class="btn esc-go" href="${esc(cyBoardHref())}" target="_blank" rel="noopener" id="cybordlink">${esc(CYS.tBoardBtn)}</a>
      <a class="btn ghost" href="docent-a4.pdf" target="_blank" rel="noopener">${esc(CYS.tBoardA4)}</a><a class="btn ghost" href="voorleesscript.html" target="_blank" rel="noopener">${esc(CYS.tBoardScript)}</a></div><p class="note">${esc(CYS.tBoardNote)}</p>
      ${cyTeacherCodes()}</section>`;
  }
  // MUST 2: the fallback start codes for any valid class code (the class code of this lesson, or one typed here, e.g. when a pair's laptop holds another one)
  let cyTK = { v: '', err: false };
  function cyTeacherCodes() {
    const own = T.code && LOG.validCode(T.code) ? String(T.code).toUpperCase() : '', typed = cyTK.v && !cyTK.err ? cyTK.v : '', k = typed || own;
    const list = k ? `${esc(CYS.tCodesFor(k))} ${XC.missions.map((M, i) => `missie ${i + 1}: <b>${cyCode(k, i + 1, 0)}</b>`).join(' · ')}` : esc(CYS.tCodesNone);
    return `<p class="note" id="cycodes">${list}</p><form class="cy-tk" data-cyform="tcodes" novalidate><label for="cytklas" class="note">${esc(CYS.tKlasL)}</label> <input id="cytklas" name="cytklas" class="code" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(cyTK.v || own)}"${cyTK.err ? ' aria-invalid="true" aria-describedby="cytklaserr"' : ''}>
      <button type="submit" class="btn ghost small" id="cytkgo">${esc(CYS.tKlasGo)}</button>${cyTK.err ? `<p class="err" role="alert" id="cytklaserr">${esc(CYS.tKlasErr)}</p>` : ''}</form>`;
  }
  function cyWaitTick() { // MUST 1: the visible countdown of the lock, and the unlock at its end
    const c = S.run && S.run.cy; if (!c || !c.codeWait || S.view !== 'brief') return; if (now() >= c.codeWait) return cyUnlock();
    const el = document.getElementById('cywaitn'), n = String(cyWaitLeft(c)); if (el && el.textContent !== n) el.textContent = n;
  }
  function cyPost(v) { // after a render: the slider and its reveal need their positions (CSSOM; no inline style attributes under the CSP)
    if (v === 'check' && S.phase === 'end' && S.run && !S.run.cyLeft) S.run.cyLeft = now(); // see cyBossEnd
    cyPost12(v); if (v === 'brief') cyArmWait();
    if (v === 'mis') { VORM.sliderPlace(app); if (S.run && S.run.cy && S.run.cy.peek) app.querySelectorAll('.cy-top,.cy-mis').forEach(x => { x.inert = true; }); }
  }

  // ----- input: taps, keys, the swipe and the drag (the drag handlers are the boss's, see VORM.swipeInit and VORM.lineInit) -----
  document.addEventListener('click', e => {
    if (!CY || !S.run || (S.view !== 'brief' && S.view !== 'mis')) return; const b = e.target.closest && e.target.closest('[data-cy],[data-act^="cy-"]'); if (!b) return;
    if (b.getAttribute('aria-disabled') === 'true' || b.disabled) return;
    const a = b.dataset.cy || b.dataset.act, v = b.dataset.v, c = run().cy; if (!c) return;
    if (S.view === 'brief') { // the start code screen: change the class code, confirm or cancel a skip
      if (a === 'klas-edit') { c.klasEdit = true; c.klasSaved = ''; c.klasErr = false; c.klasTyped = ''; return render('#cyklasin', true); }
      if (a === 'klas-back') { c.klasEdit = false; c.klasErr = false; c.klasAsk = ''; c.klasTyped = ''; return render('#cycode', true); }
      if (a === 'skip-yes') return cySkip(true);
      if (a === 'skip-no') return cySkip(false);
      return;
    }
    if (S.view !== 'mis') return;
    if (a === 'peek') return cyPeek(true, cyKort());
    if (a === 'peek-close') return cyPeek(false);
    if (a === 'cy-rc') return cyRecall(v);
    if (a === 'later' && c.ph === 'open' && !c.rc) { const R = cyM().recall; c.rc = v; v13Snd(v === (R.call ? cyRoom().v13.call.correct : R.ok ? 'ja' : 'nee') ? 'right' : 'wrong'); return render('#cylaterfb', true); }
    if (a === 'rc-next' && c.ph === 'recall') { c.ph = 'step'; c.k = 0; c.last = null; cyInit(cyM().steps[0]); return render('#cyq'); }
    if (a === 'cy-veeg' || a === 'cy-kies') return cyPick(v);
    if (a === 'cy-l-pick' || a === 'cy-l-put') { const St = cyStep(), s = cyS(St.id); if (s.done) return; const mv = VORM.lineAct(St, s.line, a === 'cy-l-put' ? 'put' : 'pick', v); if (!mv) return;
      VORM.lineUpdate(St, s.line, { p: 'cyl', act: 'cy-l', T: CYS.lineT }, mv); if (mv.to) { cyTone(1300, .04); cyLive(`${(St.rows.find(x => x[0] === mv.row) || [, ''])[1]}: ${(St.buckets.find(x => x[0] === mv.to) || [, ''])[1]}`); }
      const nx = s.line.pick ? document.getElementById('cylc-' + s.line.pick) : app.querySelector('[data-cy="line-ok"]'); if (nx && mv.to) nx.focus(); saveRun(); return; }
    if (a === 'line-ok') return cyLineCheck(b.dataset.conf);
    if (a === 'tik') { const St = cyStep(), s = cyS(St.id); if (s.done) return; s.on = s.on.includes(v) ? s.on.filter(x => x !== v) : s.on.concat(v); s.err = ''; cyTone(s.on.includes(v) ? 1100 : 700, .05); return render(`[data-cy="tik"][data-v="${CSS.escape(v)}"]`, true); }
    if (a === 'tik-ok') return cyTikCheck(b.dataset.conf);
    if (a === 'chat') return cyChat(v); if (a === 'chat-ok') return cyStep() && cyS(cyStep().id).sel ? cyChat(cyS(cyStep().id).sel, b.dataset.conf) : undefined;
    if (a === 'call') return cyCall(v); if (a.startsWith('spoed')) return cySpoed(a, v, b.dataset.conf);
    if (a === 'cy-s-step') { const St = cyStep(), s = cyS(St.id); return cySlide(VORM.sliderStep(St, s.v, Number(v) || 0)); }
    if (a === 'slider-ok') return cySliderCheck(b.dataset.conf);
    if (a === 'after') { const St = cyStep(), s = cyS(St.id); if (s.done) return cyAfter(St, s); return; }
    if (a === 'clue-next' && c.ph === 'clue') { c.last = null; return cyNext(); }
    if (a === 'next' && (c.ph === 'open' || c.ph === 'half')) return cyToNext();
  });
  document.addEventListener('submit', e => { const f = e.target.closest && e.target.closest('form[data-cyform]'); if (!f || !CY) return; const k = f.dataset.cyform;
    if (k === 'tcodes') { e.preventDefault(); const v = String((f.querySelector('#cytklas') || {}).value || '').trim().toUpperCase(); cyTK = { v, err: !LOG.validCode(v) }; return render('#cytklas', true); }
    if (S.view !== 'brief' || !S.run) return; e.preventDefault();
    if (k === 'code') cyStart((f.querySelector('#cycode') || {}).value); else if (k === 'klas') cyKlasSave((f.querySelector('#cyklasin') || {}).value); });
  app.addEventListener('input', e => { const x = e.target; if (!CY || S.view !== 'mis' || !x || x.id !== 'cysrange') return; cySlide(Number(x.value)); });
  document.addEventListener('keydown', e => {
    if (!CY || S.view !== 'mis' || !S.run || !run().cy) return; const c = run().cy;
    if (c.peek) { if (e.key === 'Escape') { e.preventDefault(); cyPeek(false); } return; }
    if (e.target && e.target.closest && e.target.closest('input,textarea,select')) return;
    const St = c.ph === 'step' || c.ph === 'turbo' ? cyStep() : null, een = St && cyEen(St, cyS(St.id)) && !cyS(St.id).done;
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && (c.ph === 'recall' && !c.rc || (St && St.kind === 'veeg' && !cyS(St.id).done))) {
      e.preventDefault(); const L0 = c.ph === 'recall' ? ['nee', 'ja'] : [St.left[0], St.right[0]]; const v = e.key === 'ArrowLeft' ? L0[0] : L0[1]; return c.ph === 'recall' ? cyRecall(v) : cyPick(v); }
    if (een && St.kind !== 'veeg' && /^[1-9]$/.test(e.key)) { const B = St.buckets[Number(e.key) - 1]; if (B) { e.preventDefault(); cyPick(B[0]); } }
  });
  function cySwipe(v, card) { const c = run() && run().cy; if (!c) return; if (c.ph === 'recall') return cyRecall(v, card); return cyPick(v, card); }
  function cyLineDrop(row, bucket) { const St = cyStep(), s = cyS(St.id); if (!St || St.kind !== 'lijn' || s.done) return; s.line.pick = row; const mv = VORM.lineAct(St, s.line, 'put', bucket); if (mv) { VORM.lineUpdate(St, s.line, { p: 'cyl', act: 'cy-l', T: CYS.lineT }, mv); cyTone(1300, .04); saveRun(); } }
  // the mission clock: the text only (no render, so a tap or focus is never lost); a tick in the last 10 seconds; at 0:00 the time-up screen
  let cyLastSec = -1;
  function cyCut() { // MUST 3: when the board starts the end check, every pair still before the cabinet goes there (Tijd!, the lock event of We stoppen)
    const r = S.run; if (!CY || !r || !r.t0 || r.timeOut || r.kastSec != null || !['brief', 'mis', 'lock'].includes(S.view)) return;
    const at = cyCutAt(); if (!at || now() < at) return;
    if (r.cy) r.cy.peek = false; r.timeOut = true; r.stopAsk = false; r.prevView = S.view; r.lockErr = false; r.lockVals = null; r.cyLeft = now(); S.view = 'stop'; render('#stoph'); v13Snd('time');
  }
  function cyTick() {
    cyCut(); cyWaitTick(); { const e = document.getElementById('cylate'); if (e && e.hidden && S.view === 'brief' && S.run && S.run.t0 && !S.run.cyM4End && now() > cyPlanEnd()) e.hidden = false; } // the board may be at the end check already: say what to tap
    if (!CY || S.view !== 'mis' || !S.run || !run().cy) return; const c = run().cy; if (!c.endAt || c.timeUp || c.ph === 'open' || c.ph === 'half') { if (c.endAt && !c.timeUp && now() >= c.endAt) cyTimeUp(); return; }
    const left = Math.max(0, Math.ceil((c.endAt - now()) / 1000)), el = document.getElementById('cyclock');
    cyVastTick(c); if (el && el.textContent !== mmssS(left * 1000)) { el.textContent = mmssS(left * 1000); const w = document.getElementById('cyclockw'); if (w) w.classList.toggle('low', left <= 30); }
    if (left <= 10 && left > 0 && left !== cyLastSec) cyTone(left <= 3 ? 1400 : 1000, .05); cyLastSec = left;
    if (left <= 0) cyTimeUp();
  }
  if (CY) setInterval(cyTick, 250);
  window.E18_CYCLI = CY ? Object.freeze({ state: () => S.run && JSON.parse(JSON.stringify({ view: S.view, ri: S.run.ri, cy: S.run.cy, digits: S.run.digits, lock: S.run.cyLock, first: S.run.first, half: S.run.half, done: S.run.done, std: S.run.std, bstars: S.run.bstars, hints: S.run.hints, lees: S.run.lees, extraSec: S.run.cyX || 0, m4End: S.run.cyM4End || 0, cutAt: cyCutAt(), bossEnd: cyBossEnd() })), missions: XC.missions, code: (n, slot, seed) => cyCode(seed == null ? cySeed() : seed, n, slot || 0), find: c => cyFind(c), seed: () => cySeed() }) : undefined; // tests and screenshots only; nothing is sent
  // ===== Route 18 cycli end =====
  // ===== Route 18 cycli v1.1 begin (concept-afwijking 13, versie 1.1, 23 Dec 2026): only with the lesson fields named below =====
  // ----- Doe het nu (cycli.doe): step 3 of the end screen in this lesson. Version 1.3 has the same idea in 8 minutes (four forms per pupil, v13Step3); here
  // the lesson has 4 minutes for the pair, so each pupil answers with single taps: route (also tussenjaar and weet ik nog niet, which v1.3 lacks), numerus
  // fixus, exam year, the own last day from memory, one action on an official site, then Gedaan or a day. The dates and the past-date rules (v13Reg), the
  // calendar helpers (v13IcsE, v13Fold, v13Day), the QR code and the card are those of v1.3. Nothing is sent or logged: the answers are in run.doe, in
  // this tab only (endSave).
  const DOE = CY && XC.doe && Array.isArray(XC.doe.routes) ? XC.doe : null;
  const DOES = {
    again: 'Opnieuw kiezen', chips: 'Gekozen', year: y => `examen in ${y}`, fix: { ja: 'numerus fixus', nee: 'geen numerus fixus', weet: 'numerus fixus: weet ik niet' },
    lastDay: d => d, ok: 'Goed!', no: 'Niet helemaal.', calAgain: 'Maak het bestand opnieuw', calDone: 'Gemaakt. Open mijn-stap.ics: dan staat het in je agenda.',
    calHelp: 'Een bestand zonder je naam, met een melding vooraf.', qr: 'Liever op je telefoon? Toon de QR-code',
    done: 'Gedaan!', found: 'Dag gevonden', later: 'Ik doe het later', pick: 'Welke dag?', other: 'Of kies zelf een dag', dayL: 'Dag', timeL: 'Hoe laat? (mag leeg)', placeL: 'Waar? (mag leeg)', put: 'Op mijn kaart', need: 'Kies de dag die je vond.', cardN: 'Kaart van leerling 1', dayText: 'Kijk op de site of je je vooraf moet aanmelden.', today: 'vandaag',
    late: d => `Let op: dat is na jouw laatste dag (${d}).`, past: 'Die dag is al voorbij. Kies vandaag of later.', cardH: 'Mijn stap', cardDone: 'gedaan in de les', cardOn: d => `op ${d}`, cardLast: d => `Aanmelden: uiterlijk ${d}`, cardFirst: d => `Eerste aanmelddatum: ${d}`, home: 'Laat deze kaart thuis zien.', homeGo: 'Laat deze kaart thuis zien. Wie gaat er mee?',
    next: 'Nu je maatje', edit: 'Aanpassen', slip: 'Geen tijd meer? Schrijf je stap en je dag op je papieren strookje.', slip2: 'Schrijf je stap en je dag ook op je papieren strookje.', newTab: ' (opent in een nieuw tabblad)', calBtn: 'Zet in mijn agenda', result: 'Uitslag', helped: n => `${n === 1 ? 'leerling' : 'leerlingen'} geholpen bij de eindbaas`
  };
  const doeSt = () => { const r = run(); return r.doe || (r.doe = { n: 0, a: [{}, {}] }); }, doeA = () => { const d = doeSt(); return d.a[d.n] || (d.a[d.n] = {}); };
  const doeStudy = a => a.route === 'hbo' || a.route === 'uni', doeStep = a => DOE.steps[doeStudy(a) && a.fix === 'ja' ? 'fix' : doeStudy(a) && a.fix === 'weet' ? 'weet' : a.route];
  const doeStep_ = a => a.route && doeStep(a).go; // a step that ends in a day: open day, day along, trial day
  const doeAsk = a => !a.route ? 'route' : doeStudy(a) && !a.fix ? 'fix' : !a.year ? 'year' : (a.route === 'mbo' || (doeStudy(a) && a.fix !== 'weet')) && !a.date ? 'date' : '';
  // The own date: { tr (mbo, fix or bach), when, past, today, cal (the day for the calendar, never past, or null), kind }
  function doeInfo(a) {
    const X = X13.transfer || {}, D = X.dates || [], K = X.key || {}, y = Number(a.year), td = v13Today(); if (!y) return null;
    const key = a.route === 'mbo' ? 'mbo' : doeStudy(a) ? (a.fix === 'nee' ? 'bach' : 'fix') : '';
    if (key) { const g = v13Reg({ route: key, year: y }); if (!g) return null;
      if (a.fix === 'weet' && doeStudy(a) && g.past && g.alt) return { tr: 'bach', when: g.alt, past: false, today: +g.alt.dt === +td, cal: g.alt, kind: 'softPast' };
      return { tr: key, when: g.when, past: g.past, today: g.today, cal: !g.past ? g.when : key === 'fix' ? g.next : null, g, kind: a.fix === 'weet' && doeStudy(a) ? 'soft' : 'own' }; }
    const Y = y + (a.route === 'gap' ? 1 : 0), of = k => Object.keys(K).find(x => K[x] === k), all = D.map(d => ({ tr: of(d[0]), w: v13Ymd(Y, d[2]) })).sort((p, q) => p.w.dt - q.w.dt), f = all.find(x => !(x.w.dt < td)) || { tr: all[0].tr, w: v13Ymd(Y + 1, D.find(d => K[all[0].tr] === d[0])[2]) };
    return { tr: f.tr, when: f.w, past: false, today: +f.w.dt === +td, cal: f.w, kind: a.route };
  }
  const doeDay = dt => v13Ymd(dt.getFullYear(), [dt.getMonth() + 1, dt.getDate()]), doeIsoDay = iso => { const [y, m, d] = String(iso).split('-').map(Number); return v13Ymd(y, [m, d]); };
  // ----- the calendar file: the own last day (never one that is past; two weeks and two days before at four in the afternoon) and the day of the step (the
  // day before and the day itself at four). All-day events, no name, no class code; a reminder that would already be past is left out. -----
  function doeEvents(a) {
    const s = doeStep(a), f = doeInfo(a), td = v13Today(), out = []; if (f && f.cal && !(f.cal.dt < td)) { const open = f.kind === 'gap' || f.kind === 'nog';
      out.push({ dt: f.cal.dt, title: (open ? DOE.calOpen : DOE.cal)[f.tr], text: DOE.why[f.tr] + ' Controleer de dag bij de opleiding.', al: [['-P13DT8H', 13], ['-P1DT8H', 1]] }); }
    if (a.state === 'gedaan' && s.go && a.day) { const d = doeIsoDay(a.day).dt; // the day the pupil found: with a time a normal appointment of an hour, else a whole day
      if (!(d < td)) out.push({ dt: d, time: a.time || '', place: a.place || '', title: s.go, text: DOES.dayText + ' ' + doeUrl(s), al: a.time ? [['-P7D', 6], ['-P1D', 0], ['-PT2H', -1]] : [['-P6DT8H', 6], ['-PT8H', 0]] }); }
    if (a.state === 'dag' && a.when) { const d = doeIsoDay(a.when).dt; if (!(d < td)) out.push({ dt: d, title: 'Mijn stap: ' + s.card, text: s.do + ' ' + doeUrl(s), al: [['-PT8H', 0], ['PT16H', -1]] }); }
    return out;
  }
  const doeWhen = x => x.time ? ['DTSTART:' + v13Ymdt(v13Iso(x.dt), x.time), 'DTEND:' + v13End1(v13Iso(x.dt), x.time)] : ['DTSTART;VALUE=DATE:' + v13Day(x.dt), 'DTEND;VALUE=DATE:' + v13Day(new Date(x.dt.getFullYear(), x.dt.getMonth(), x.dt.getDate() + 1))];
  function cyIcs(a) {
    const ev = doeEvents(a); if (!ev.length) return null; const uid = a.uid || (a.uid = LOG.newSession().toLowerCase()), st = new Date(now()).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''), td = v13Today();
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Escape 18//Route 18//NL', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'].concat(...ev.map((x, i) => { const left = Math.round((x.dt - td) / 864e5);
      return ['BEGIN:VEVENT', `UID:${uid}-${i}@escape18`, 'DTSTAMP:' + st, ...doeWhen(x), 'SUMMARY:' + v13IcsE(x.title), ...(x.place ? ['LOCATION:' + v13IcsE(x.place)] : []), 'DESCRIPTION:' + v13IcsE(x.text), 'TRANSP:TRANSPARENT']
        .concat(...x.al.filter(([, d]) => left > d + 1 || (d < 0 && left > 0)).map(([tr]) => ['BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + v13IcsE(x.title), 'TRIGGER:' + tr, 'END:VALARM']), ['END:VEVENT']); }), ['END:VCALENDAR']).map(v13Fold).join('\r\n') + '\r\n';
  }
  function doeSave() {
    const a = doeA(), ics = cyIcs(a); if (!ics) return; const u = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' })), x = document.createElement('a');
    x.href = u; x.download = 'mijn-stap.ics'; x.hidden = true; document.body.appendChild(x); x.click(); x.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); a.cal = true; v13Snd('unlock'); render('#cydcal', true); cyLive(DOES.calDone);
  }
  function doeQr(a) { const x = doeEvents(a).slice(-1)[0]; if (!x || !QR) return ''; const M = QR.qr(['BEGIN:VEVENT', 'SUMMARY:' + v13IcsE(x.title), ...doeWhen(x), ...(x.place ? ['LOCATION:' + v13IcsE(x.place)] : []), 'END:VEVENT'].join('\n')), n = M ? M.length + 8 : 0;
    return M ? `<details class="cy-more" id="cydqr"><summary>${esc(DOES.qr)}</summary><div class="v13-qr"><svg viewBox="0 0 ${n} ${n}" role="img" aria-label="${esc(t('v13QrL'))}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${QR.qrPath(M)}" fill="#000"/></svg></div></details>` : ''; }
  // ----- the view -----
  const doeUrl = s => String(s.url || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  function doeCard(a, who) {
    const s = doeStep(a), f = doeInfo(a), R = DOE.routes.find(x => x[0] === a.route) || [, ''], open = f && (f.kind === 'gap' || f.kind === 'nog');
    return `<div class="plan-out v13-card cy-doecard" id="cydcard${who}" tabindex="-1"><p class="v13-card-k"><span class="mark" aria-hidden="true">18</span>${esc(DOES.cardH)} · ${esc(R[1])}</p><p class="v13-card-a"><b>${esc(a.state !== 'gedaan' ? s.card : s.go && a.day ? s.go : s.done)}</b></p>
      <p class="v13-card-d">${a.state !== 'gedaan' ? esc(DOES.cardOn(doeIsoDay(a.when).txt)) : s.go && a.day ? esc(doeIsoDay(a.day).txt + (a.time ? ', ' + a.time.replace(':', '.') + ' uur' : '')) : `✓ ${esc(DOES.cardDone)}`}</p>${a.state === 'gedaan' && s.go && a.day && a.place ? `<p class="v13-card-d cy-place">${esc(a.place)}</p>` : ''}${f && f.cal ? `<p class="v13-card-x">${esc((open ? DOES.cardFirst : DOES.cardLast)(f.cal.txt))}${open ? ` (${esc(DOE.short[f.tr])})` : ''}</p>` : ''}<p class="v13-card-x cy-url">${esc(doeUrl(s))}</p><p class="v13-card-h">${esc(s.go ? DOES.homeGo : DOES.home)}</p></div>`;
  }
  function doeDate(a) {
    const f = doeInfo(a), P = (X13.transfer || {}).past || {}, K = (X13.transfer || {}).key || {}; if (!f) return '';
    const hint = f.today ? ' ' + t('v13TrToday') : f.when.we && !f.past ? ' ' + t('v13TrWeekend') : '', big = `<p class="cy-doeday"><b>${esc(f.when.txt)}</b>${esc(hint)}</p>`;
    if (f.kind !== 'own') return `<div class="cy-doedate" id="cyddate" tabindex="-1"><p>${esc({ soft: DOE.softH, softPast: DOE.softPast, gap: DOE.gapH, nog: DOE.nogH }[f.kind])}</p>${big}${f.kind === 'gap' || f.kind === 'nog' ? `<p>${esc(DOE.why[f.tr])}</p>` : ''}</div>`;
    const ok = a.date === K[f.tr], fb = `<p><b>${esc(ok ? DOES.ok : DOES.no)}</b> ${esc(DOE.why[f.tr])}</p>`;
    return `<div class="cy-doedate ${ok && !f.past ? 'ok' : 'no'}" id="cyddate" tabindex="-1">${fb}${!f.past ? `<p class="cy-doeday"><b>${esc(DOES.lastDay(f.when.txt))}</b>${esc(hint)}</p>`
      : `<p class="cy-doeday"><b>${esc(v13Fill(P.h, { d: f.when.txt }))}</b></p><p>${esc(v13Fill(P[f.tr], { n: f.g.next.txt }))}${f.g.alt && P.alt ? ' ' + esc(v13Fill(P.alt, { m: f.g.alt.txt })) : ''}</p>`}</div>`;
  }
  const doeOpts = (k, opts, cur, small) => `<div class="cy-doeopts${small ? ' small' : ''}">${opts.map(([v, x]) => `<button type="button" class="cy-opt" data-doe="${k}" data-v="${esc(v)}"${cur == null ? '' : ` aria-pressed="${String(cur) === String(v)}"`}>${esc(x)}</button>`).join('')}</div>`;
  function doePicks(a) { // three quick days, none after the own last day
    const td = v13Today(), f = doeInfo(a), last = f && f.kind === 'own' && !f.past ? f.when.dt : null, add = n => new Date(td.getFullYear(), td.getMonth(), td.getDate() + n), sat = (6 - td.getDay() + 7) % 7 || 7;
    return [0, sat, sat === 7 ? 3 : 7].map(add).filter(d => !last || d <= last).map(d => [v13Iso(d), +d === +td ? DOES.today : doeDay(d).txt.replace(/ \d{4}$/, '')]);
  }
  function doeBody(a) {
    const X = X13.transfer || {}, q = doeAsk(a);
    if (q) return `<h2 class="cy-doeq" id="cydq" tabindex="-1">${esc({ route: DOE.qRoute, fix: DOE.qFix, year: DOE.qYear, date: DOE.qDate }[q])}</h2>${q === 'fix' ? `<p class="cy-sub">${esc(DOE.fixHelp)}</p>` : ''}${doeOpts(q, q === 'route' ? DOE.routes : q === 'fix' ? DOE.fix : q === 'year' ? (X.years || []).map(y => [String(y), String(y)]) : (X.dates || []).map(d => [d[0], d[1]]))}`;
    const s = doeStep(a);
    const days = a.state === 'dag' ? `<div class="cy-doepick"><p id="cydpick" tabindex="-1"><b>${esc(DOES.pick)}</b></p>${doeOpts('when', doePicks(a), a.when || '', true)}<label class="cy-doeown" for="cydwhen">${esc(DOES.other)} <input type="date" id="cydwhen" min="${v13Iso(v13Today())}" max="2030-12-31" value="${esc(a.when || '')}" autocomplete="off"></label>${a.err ? `<p class="err" role="alert" id="cyderr" tabindex="-1">${esc(DOES.past)}</p>` : ''}</div>` : '';
    const found = s.go && a.state === 'gedaan' ? `<form class="cy-doepick cy-found" data-doeform="day" novalidate><p id="cydpick" tabindex="-1"><b>${esc(DOES.pick)}</b></p><label class="cy-doeown" for="cydday">${esc(DOES.dayL)} <input type="date" id="cydday" min="${v13Iso(v13Today())}" max="2030-12-31" value="${esc(a.day || '')}" autocomplete="off"></label>
      <label class="cy-doeown" for="cydtime">${esc(DOES.timeL)} <input type="time" id="cydtime" value="${esc(a.time || '')}" autocomplete="off"></label><label class="cy-doeown" for="cydplace">${esc(DOES.placeL)} <input type="text" id="cydplace" maxlength="60" autocomplete="off" spellcheck="false" value="${esc(a.place || '')}"></label>${a.err ? `<p class="err" role="alert" id="cyderr" tabindex="-1">${esc(a.err === 'past' ? DOES.past : DOES.need)}</p>` : ''}<div class="row"><button type="submit" class="btn esc-go" id="cydput">${esc(DOES.put)}</button></div></form>` : '';
    return `<ol class="cy-doe"><li><h2>${esc(DOE.calH)}</h2>${doeDate(a)}</li>
      <li><h2>${esc(DOE.doH)}</h2><p class="cy-doedo">${esc(s.do)}</p><p class="cy-url"><a class="btn" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" id="cydurl">${esc(doeUrl(s))}<span class="sr">${esc(DOES.newTab)}</span></a></p></li>
      <li><h2>${esc(DOE.okH)}</h2>${doeOpts('state', [['gedaan', s.go ? DOES.found : DOES.done], ['dag', DOES.later]], a.state || '')}${days}${found}</li></ol>`;
  }
  function cyDoeView(r) {
    const d = doeSt(), a = doeA(), q = doeAsk(a), made = a.made && !q, chips = [a.route ? (DOE.routes.find(x => x[0] === a.route) || [, ''])[1] : '', a.fix && doeStudy(a) ? DOES.fix[a.fix] : '', a.year ? DOES.year(a.year) : ''].filter(Boolean);
    const other = d.a.map((x, i) => x && x.made && i !== d.n ? made ? doeCard(x, i + 1) : `<details class="cy-more"><summary>${esc(DOES.cardN)}</summary>${doeCard(x, i + 1)}</details>` : '').join(''); // the card of the other pupil: folded while this one works, open again next to the own card
    const f = made ? doeInfo(a) : null, day = a.state === 'dag' ? a.when : doeStep_(a) && a.day, late = made && day && f && f.kind === 'own' && !f.past && day > v13Iso(f.when.dt);
    const nx = d.n === 0 && !(d.a[1] || {}).made, ev = made && doeEvents(a).length;
    const main = made ? `${late ? `<p class="cy-doelate" id="cydlate"><b>${esc(DOES.late(f.when.txt))}</b></p>` : ''}${ev ? `<div class="row"><button type="button" class="btn${a.cal ? ' ghost' : ' esc-go'}" data-doe="cal" id="cydcal">${esc(a.cal ? DOES.calAgain : DOES.calBtn)}</button>${nx ? `<button type="button" class="btn${a.cal ? ' esc-go' : ''}" data-doe="next" id="cydnext">${esc(DOES.next)}</button>` : ''}</div><p class="note" id="cydcaln">${a.cal ? '✓ ' + esc(DOES.calDone) : esc(DOES.calHelp)}</p>${doeQr(a)}` : nx ? `<div class="row"><button type="button" class="btn esc-go" data-doe="next" id="cydnext">${esc(DOES.next)}</button></div>` : ''}
      <div class="row"><button class="btn ghost small" data-act="print-plan">${esc(t('v13PlanPrint'))}</button><button type="button" class="btn ghost small" data-doe="edit">${esc(DOES.edit)}</button></div>`
      : `${chips.length && !q ? `<p class="cy-doechips"><span class="sr">${esc(DOES.chips)}: </span>${chips.map(x => `<span>${esc(x)}</span>`).join('')}<button type="button" class="btn ghost small" data-doe="again">${esc(DOES.again)}</button></p>` : ''}${doeBody(a)}`;
    const take = `<details class="card esc-wide esc-take v13-take"><summary>${esc(t('v13TakeH'))}</summary><ul>${L.rooms.filter(R => remText(R)).map(R => `<li>${esc(remText(R))}</li>`).join('')}</ul></details>`;
    return `<h1 class="esc-won v13-steph" tabindex="-1" id="v13endh">${esc(DOE.h)}</h1>${cyEindHtml()}<p class="cy-doewho"><b id="cydwho">${esc(DOE.who[d.n])}</b> ${!made ? esc(DOE.lead[d.n]) : ''}</p>
      <section class="card esc-wide print-me cy-doebox" aria-labelledby="v13endh">${made ? doeCard(a, d.n + 1) + main + other : main + other}</section><p class="note" id="cydslip">${esc(made ? DOES.slip2 : DOES.slip)}</p><p class="note v13-local">${esc(t('v13Local'))}</p>${take}${logActive() ? '' : `<div class="row"><button class="btn ghost" data-act="restart">${t('restart')}</button></div>`}${SPEELTEST ? playCard(r) : ''}`;
  }
  function doeMade() { const a = doeA(), id = '#cydcard' + (doeSt().n + 1); a.err = ''; a.cal = false; a.made = true; v13Snd('unlock'); render(id, true); inView(id); } // one tap on Gedaan or on a day finishes the step
  document.addEventListener('click', e => {
    if (!DOE || S.view !== 'win' || !S.run) return; const b = e.target.closest && e.target.closest('[data-doe]'); if (!b) return; const k = b.dataset.doe, v = b.dataset.v, d = doeSt(), a = doeA();
    if (k === 'cal') return doeSave();
    if (k === 'again') { d.a[d.n] = {}; // also the exam year
       return render('#cydq', true); }
    if (k === 'next') { d.n = 1; if (!d.a[1].year && d.a[0].year) d.a[1].year = d.a[0].year; /* the same class, so the same exam year; Opnieuw kiezen changes it */ render('#v13endh'); return inView('#cydwho'); }
    if (k === 'edit') { a.made = false; return render('#cyddate', true); }
    if (k === 'state') { a.state = v; a.err = ''; if (v === 'gedaan' && !doeStep_(a)) return doeMade(); render('#cydpick', true); return inView('.cy-doepick'); }
    if (k === 'when') { a.when = v; return doeMade(); }
    if (['route', 'fix', 'year', 'date'].includes(k)) { a[k] = v; if (k === 'date') v13Snd(v === ((X13.transfer || {}).key || {})[(doeInfo(a) || {}).tr] ? 'right' : 'wrong'); const q = doeAsk(a); render(q ? '#cydq' : '#cyddate', true); return inView(q ? '#cydq' : '#cyddate'); }
  });
  document.addEventListener('change', e => { const x = e.target; if (!DOE || S.view !== 'win' || !S.run || !x || x.id !== 'cydwhen') return; const a = doeA(), v = String(x.value || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
    if (v < v13Iso(v13Today())) { a.when = ''; a.err = 'past'; return render('#cyderr', true); } a.when = v; doeMade(); });
  // Bug 6: the day the pupil found (date; time and place may stay empty). Only in this tab, on the card and in the calendar file.
  document.addEventListener('submit', e => { const f = e.target.closest && e.target.closest('form[data-doeform]'); if (!f || !DOE || S.view !== 'win' || !S.run) return; e.preventDefault(); const a = doeA(), g = q => String((f.querySelector(q) || {}).value || '').trim();
    const v = g('#cydday'), tm = g('#cydtime'); a.time = /^\d{2}:\d{2}$/.test(tm) ? tm : ''; a.place = g('#cydplace').replace(/\s+/g, ' ').slice(0, 60); a.day = /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : '';
    if (!a.day || a.day < v13Iso(v13Today())) { a.err = a.day ? 'past' : 'need'; a.day = ''; return render('#cyderr', true); } doeMade(); });
  // ----- step 1 of the end screen, short: the feedback and the class points in one look, the result of the pair folded under it. Every pair, also the slowest,
  // has sent its feedback before the class minute at 35:00 (time model of run-les.mjs). The parts are those of v1.3. -----
  function cyStep1(r) {
    const h = r.helped || 0;
    const full = v13Step1(r), box = document.createElement('div'); box.innerHTML = full; const take = q => { const e = box.querySelector(q); if (!e) return ''; e.remove(); return e.outerHTML; };
    const fb = take('.v13-fb'); take('#v13klas'); take('h1'); take('#stopnote');
    const klas = `<section class="card esc-wide v13-klas" id="cyhelp"><p class="v13-klasn"><b>${h}</b><span>${esc(DOES.helped(h))}</span></p></section>`;
    return `<h1 class="esc-won v13-steph" tabindex="-1" id="v13endh">${esc(r.stopped === 'skip' ? t('roomsDone') : t('won'))}</h1><div class="v13-cols"><div class="v13-col">${fb || ''}</div><div class="v13-col">${klas}<details class="card esc-wide cy-uitslag" id="cyuitslag"><summary>${esc(DOES.result)}</summary>${box.innerHTML}</details></div></div>`;
  }
  // ----- the sprint of the boss (v1.3: v13Dbl): in this lesson a wrong answer in the sprint also costs what a right one would give, so a guess never pays:
  // true or false by chance is right half the time, and then the points cancel out while the clock still loses 15 seconds. The score never goes below 0. -----
  function cyLose() { BS.streak++; const m = bossMult(); BS.streak--; const x = v13Dbl() ? Math.min(BS.score, (BOSS.points || 10) * m * 2) : 0; BS.score -= x; BS.lost = x; } // m: the bonus that a right answer would have had now
  // The rules of the boss in short lines (the engine has more; a slow pair needs a minute and a half to read them)
  const CYB = { bxRuleCap: a => `Goed: ${a} seconden erbij en punten.`, bxRules: (a, b, c) => ['', `Fout: ${b} of ${c} seconden eraf. Gokken loont niet.`, ''], bxRuleForms: 'Onderweg: een nepmail, een tijdlijn en een schuif.', bxCalc: (b, p, x, tot) => `${tot} seconden: ${b}, plus ${p} per ster${run().cyX ? `, plus ${run().cyX} voor extra zaken` : ''}.`, bxNoRec: '', bxSkip: () => BS && BS.plays ? 'De tijd is om. Jullie score blijft staan.' : 'De tijd is om. Door naar het eindscherm.', bxOpenLine: () => 'Eerst de eindcheck. Daarna de eindbaas.', v13ShortL: 'Nu eerst één puzzel.', pfbTitle: 'Jullie mening', v12Kast: 'Op de kast:',
    v13DblRule: s => `Eindsprint, de laatste ${s} seconden: goed telt dubbel. Fout? Dan gaan die punten eraf.` };
  const cyT11 = t1 => (k, ...a) => Object.prototype.hasOwnProperty.call(CYB, k) ? (typeof CYB[k] === 'function' ? CYB[k](...a) : CYB[k]) : t1(k, ...a);
  if (CY) t = cyT11(t);
  // B5 and C6: the queue of the boss. A pair that played mission 4 short gets the short questions first (eight and more in the time it has); every pair
  // meets the two-rule question (cycli.eindbaas.regel2) among its first three on the first play. The pools, the balance and the seed are those of v1.3.
  function cyOrder() { const E = XC.eindbaas, x = (run().cyRes || [])[XC.missions.length - 1]; if (E) BOSS.order = !x || x.half || x.short ? E.kort : E.std; }
  function cySeq(q) { const E = XC.eindbaas, it = E && BOSS.items.find(x => x.id === E.regel2); if (!CY || !it || (BS && BS.plays)) return q; let at = q.findIndex(x => x.id === it.id);
    if (at < 0) { at = q.findIndex(x => x.type === it.type && x.answer === it.answer); if (at < 0) return q; q[at] = it; }
    if (at > 2) { const j = [1, 2, 0].find(i => q[i] && q[i].type === it.type); if (j != null) { const k = q[j]; q[j] = q[at]; q[at] = k; } } return q; }
  // C3: the teacher's one button for sound on the laptops stands on the board (Klaarzetten). It puts geluid=1 in the QR code and the link: then the sounds of
  // this page start on. The pair can still switch them off with Geluid. Without it: off, as before.
  if (CY && params.get('geluid') === '1') v13SndOn = true;
  // ----- the teacher screen (bug 4): no second class timer and no text that says the screens do not stop by themselves -----
  function cyTimerBlock() {
    return `<section class="t-card cy-tclock" id="cytclock" aria-labelledby="cytclockh"><h2 id="cytclockh">${esc(CYS.tClockH)}</h2>${CYS.tClockText.map(x => `<p>${esc(x)}</p>`).join('')}
      ${T.code && T.share === true ? `<div class="row"><button class="btn ghost" data-act="t-stop" id="tstop" aria-pressed="${T.stopped}">${esc(T.stopped ? CYS.tResUndo : CYS.tResBtn)}</button></div>` : ''}</section>`;
  }
  if (CY) window.E18_CYCLI11 = Object.freeze({ doe: () => JSON.parse(JSON.stringify((S.run && S.run.doe) || null)), info: a => { const f = DOE && doeInfo(a); return f && { tr: f.tr, kind: f.kind, past: f.past, when: f.when.txt, cal: f.cal ? v13Iso(f.cal.dt) : null }; }, ics: a => DOE ? cyIcs(Object.assign({}, a)) : null, klasOk: k => cyKlasOk(k), makeKlas: nee => cyMakeKlas(nee ? LOG.newNoLogCode : LOG.newClassCode), snd: () => v13SndOn, seq: () => BS && BS.seq ? BS.seq.map(x => [x.type, x.id || '']) : null, dbl: () => v13Dbl(), helped: () => { const e = document.querySelector('#cyhelp b'); return e ? Number(e.textContent) : null; } }); // tests only; nothing is sent
  // ===== Route 18 cycli v1.1 end =====
  // ===== Route 18 cycli v1.2 begin (concept-afwijking 13, versie 1.2, 23 Dec 2026): only with the lesson fields named below; nothing new is sent =====
  // ----- K4: Kort or Gewoon (cycli.kort.keuze and .taken). The pair chooses on the start screen, before the start check; the checks never change. Kort shows the same
  // task, cards, options and ids with fewer words (at most 20 before the first tap); a time line comes one card at a time. run().lees holds the choice; not sent. -----
  const KT = (CY && XC.kort) || {}, KV = KT.vast || { sec: 40 }, KTK = KT.taken || {}, KZ = KT.keuze || {};
  const cyKort = () => !!(S.run && S.run.lees === 'kort'), cyK = St => (cyKort() && St && KTK[St.id]) || null;
  const cyDeck = St => St.kind === 'lijn' ? St.rows.map(([id, x]) => ({ id, who: '', main: x, good: St.correct[id], why: St.why[id] })) : St.cards || [];
  const cyBak = St => St.kind === 'veeg' ? [St.left, St.right] : St.buckets || [];
  const cyEen = (St, s) => St.kind === 'veeg' || St.kind === 'kies' || (St.kind === 'lijn' && !!s.km); // one card at a time
  function cyKeuze() { // the two buttons start the lesson; Enter in the field of the class code asks for a choice first (the hidden first button)
    const b = (k, X, x) => `<button type="submit" class="cy-kz${S.lees === k ? ' on' : ''}" data-lees="${k}" id="cy${k}"><b>${esc(X[0])}</b><span>${esc(X[1])}${x}</span></button>`;
    return `<div class="cy-keuze" role="group" aria-labelledby="cykeuzeh"><button type="submit" class="sr" tabindex="-1" aria-hidden="true" data-lees=""></button><h2 class="h3" id="cykeuzeh" tabindex="-1">${esc(KZ.vraag)}</h2>
      <div class="cy-kz2">${b('kort', KZ.kort, `<span class="cy-zegt">, ${esc(KZ.kort[2])}</span>`)}${b('gewoon', KZ.gewoon, '')}</div><p class="note">${esc(KZ.zin)}</p>${S.leesErr ? `<p class="err" role="alert" id="cykeuzeerr">${esc(KZ.fout)}</p>` : ''}</div>`;
  }
  document.addEventListener('submit', e => { const f = e.target.closest && e.target.closest('form[data-form="start"]'); if (!f || !CY) return; const v = (e.submitter && e.submitter.dataset.lees) || S.lees || '';
    if (v) { S.lees = v; S.leesErr = false; return; } e.preventDefault(); e.stopPropagation(); const k = f.querySelector('#klas'); if (k) S.klasTyped = k.value; S.leesErr = true; render('#cykeuzeh', true); }, true);
  const cyKop = (St, K) => `<h2 class="cy-h2" id="cyq" tabindex="-1" data-w>${esc(K ? K.titel : St.title)}</h2>${K ? `<p class="cy-doe1" data-w>${esc(K.doe)}</p>` : St.lead ? `<p class="cy-lead">${esc(St.lead)}</p>` : ''}`;
  // A card in Kort: a diploma and a goal with an arrow, or one short line per sentence. The whole sentence is there for the voice and for a screen reader.
  function cyKortKaart(K, card) {
    const z = String((K.kaart || {})[card.id] || card.main), f = card.chip && (card.facts || [])[0];
    if (f) return `<div class="cy-kk"><h3 class="sr" id="cyc" tabindex="-1" data-w>${esc(z)}</h3><p class="cy-who" aria-hidden="true"><span class="cy-av">${esc(card.who[0])}</span> <b>${esc(card.who)}</b></p><p class="cy-pijl" aria-hidden="true"><span class="cy-chip">${esc(card.chip)}</span><svg viewBox="0 0 48 24"><path d="M2 12h40M32 3l11 9-11 9"/></svg><span class="cy-chip c2">${esc(f[1].replace('hbo-bachelor', 'hbo'))}</span></p><p class="cy-kw" aria-hidden="true">${esc(card.main.replace(/^wil naar /, ''))}</p></div>`;
    const q = z.match(/^([^:']+): '(.+)'$/), L1 = q ? [q[1] + ':', ...cyZinnen(q[2])] : cyZinnen(z);
    return `<h3 class="cy-main cy-km${L1.length > 1 ? ' multi' : ''}" id="cyc" tabindex="-1" data-w>${L1.map((x, i) => `<span${q && !i ? ' class="wie"' : ''}>${esc(x)}</span>`).join(' ')}</h3>`;
  }
  const cyZinnen = x => String(x).match(/[^.?!]+[.?!]+(?=\s|$)|[^.?!]+$/g).map(y => y.trim()).filter(Boolean);
  // ----- help: support words after the first mistake, and "Even samen kijken" (one card at a time) for a pair that is stuck: no tap for 40 seconds, or two
  // mistakes in one task. In Kort the same cards are always free (Steun); in Gewoon looking before you are stuck costs the star (Terugkijken). -----
  function cyMis(St, s) { s.miss = (s.miss || 0) + 1; const c = run().cy; if (s.miss >= 2 && c.ph === 'step' && !c.peeked[St.id]) c.vast = St.id; }
  function cySteun(St, s) {
    const K = KTK[St.id]; if (!K || !s.miss || s.done || run().cy.ph !== 'step') return ''; const per = s.redo && K.steunBij && K.steunBij[s.queue[s.i]], L1 = per ? [per] : !cyKort() && K.steunGewoon ? K.steunGewoon : K.steun || [];
    return L1.length ? `<ul class="cy-steun" id="cysteun">${L1.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  }
  const cyKaarten = St => { const R = (cyM().sum || { rows: [] }).rows, K = KTK[St.id] || {}; return (K.kijk || R.map((x, i) => i)).map(x => typeof x === 'number' ? R[x] : x).filter(Boolean); };
  function cyKijkVan(St) { const K = KTK[St.id] || {}, s = cyS(St.id); return K.bij && s.queue ? K.bij[s.queue[s.i]] || 0 : 0; }
  function cyKijkHtml() {
    const c = run().cy, St = cyStep(), A = St ? cyKaarten(St) : [], i = Math.min(c.pi || 0, A.length - 1), X = A[i]; if (!X) return '';
    const seen = c.pn || 1, last = seen >= A.length;
    return `<div class="cy-dlg" id="cydlg"><div class="cy-dlgbox cy-kijk" role="dialog" aria-modal="true" aria-labelledby="cypeekh"><h2 id="cypeekh" tabindex="-1">${esc(KV.titel)}</h2><p class="cy-kijkz"><span class="cy-dots" aria-hidden="true">${A.map((x, j) => `<i class="${j === i ? 'now' : ''}"></i>`).join('')}</span> ${esc(KV.zin)}${c.pv ? '' : ' ' + CYS.peekUsed}</p>
      <div class="cy-kijkk" id="cykijkk" tabindex="-1" data-w2><b>${esc(X[0])}</b><p>${X[1].map(x => `<span class="cy-tg">${esc(x)}</span>`).join(' ')}</p>${X[2] ? `<p class="cy-kijkn">${esc(X[2])}</p>` : ''}</div>
      <div class="row">${cyZeg(true)}${last ? '' : `<button type="button" class="btn" data-cy="kijk-next" id="cykijkn">${esc(KV.knop)}</button>`}<button type="button" class="btn esc-go" data-cy="peek-close" id="cypeekx">${CYS.peekClose}</button></div></div></div>`;
  }
  let cyLastTap = 0; const cyTap = () => { cyLastTap = now(); };
  ['pointerdown', 'keydown', 'input'].forEach(k => document.addEventListener(k, cyTap, true));
  function cyVastTick(c) { // from cyTick, 4 times a second: shows the button in the header without a render, so the focus stays where it is
    if (c.ph !== 'step' || c.peek || c.vast) return; const St = cyStep(), s = cyS(St.id); if (s.done || c.peeked[St.id] || now() - Math.max(cyLastTap, s.t0 || 0) < KV.sec * 1000) return;
    c.vast = St.id; const b = document.getElementById('cykijk'), p = document.getElementById('cypeek'); if (b) { b.hidden = false; if (document.activeElement === p) b.focus({ preventScroll: true }); } if (p) p.hidden = true; cyLive(KV.titel); saveRun();
  }
  // ----- the voice: only a Dutch voice that lives on this device (localService); without one every button and the words about it are gone (html.cy-stem) -----
  const cyStem = (() => {
    const Y = window.speechSynthesis; let v = null, on = false;
    const pick = () => { try { v = Y ? Y.getVoices().find(x => /^nl/i.test(x.lang) && x.localService) || null : null; } catch (e) { v = null; } document.documentElement.classList.toggle('cy-stem', !!v); };
    const label = () => document.querySelectorAll('.cy-zeg span').forEach(b => { b.textContent = on ? CYS.zegStop : CYS.zeg; });
    const stop = () => { if (!on) return; on = false; try { Y.cancel(); } catch (e) { /* no voice */ } label(); };
    const say = x => { if (!Y || !v) return; if (on) return stop(); const A = String(x).match(/[^.?!]+[.?!]*/g) || []; if (!A.length) return; try { Y.cancel(); on = true; label();
      A.forEach((p, i) => { const u = new SpeechSynthesisUtterance(p.trim()); u.voice = v; u.lang = v.lang; u.rate = .9; if (i === A.length - 1) { u.onend = stop; u.onerror = stop; } Y.speak(u); }); } catch (e) { on = false; label(); } };
    if (CY && Y) { pick(); try { if (Y.addEventListener) Y.addEventListener('voiceschanged', pick); else Y.onvoiceschanged = pick; } catch (e) { /* no voices here */ } setTimeout(pick, 1500); window.addEventListener('pagehide', stop); }
    return { say, stop, on: () => on, has: () => !!v };
  })();
  const cyZeg = K => K ? `<button type="button" class="cy-zeg" data-cy="zeg"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="w" d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg><span>${CYS.zeg}</span></button>` : '';
  // the row under a task: read aloud (Kort), the help button and the switch Kort
  const cyLeesBtn = () => `<button type="button" class="btn ghost small cy-lees" data-cy="lees" id="cylees" aria-pressed="${cyKort()}" title="${esc(CYS.leesTip)}">${CYS.leesL}</button>`;
  function cyTools(c) {
    const St = c.ph === 'step' && !c.timeUp ? cyStep() : null, vast = St && c.vast === St.id, open = (St && !cyS(St.id).done) || (c.ph === 'recall' && !c.rc) || ((c.ph === 'turbo' || c.ph === 'free') && !cyS(cyStep().id).done);
    return `<div class="cy-tools">${open ? cyZeg(cyKort()) : ''}${St ? `<button type="button" class="btn ghost small cy-peekb" data-cy="peek" id="cypeek"${vast ? ' hidden' : ''}>${cyKort() ? CYS.peekKort : `${CYS.peek} <small>${CYS.peekCost}</small>`}</button>` : ''}${cyLeesBtn()}</div>`;
  }
  function cyZegTekst() { // the card in the dialog, else the task and its answers
    const D = document.querySelector('#cydlg [data-w2]'), dot = x => /[.?!:]$/.test(x) ? x : x + '.', cl = e => dot(e.textContent.replace(/\s+/g, ' ').trim());
    if (D) return [...D.querySelectorAll('b,.cy-tg,.cy-kijkn')].map(cl).join(' ');
    const M = app.querySelector('.cy-mis'); if (!M) return ''; const o = [...M.querySelectorAll('.cy-opt:not([disabled]),.cy-lt')].map((e, i) => `${i + 1}: ${cl(e)}`), v = [...M.querySelectorAll('.cy-kb')].map(cl);
    return [...M.querySelectorAll('[data-w]')].map(cl).concat(o, v).join(' ');
  }
  // ----- "Jullie liggen voor" (cycli.extra): one reward for a pair with time left after its lock. One row of extra work (the fake mail of mission 2, the Turbo, the
  // two-rule cases, then pupils that the page makes), no rules in view, and always the same prize: 5 seconds more for the boss for each one that is right
  // at once, at most 15 per mission. Replaces the separate blocks of 1.1. The Turbo sends its answer as before (its star is the 5 seconds); the rest sends nothing. -----
  const EX = CY && XC.extra ? XC.extra : null, GEN = EX ? EX.gen : null;
  function cyExWin(ok, star) { const r = run(), c = r.cy; c.exn = (c.exn || 0) + 1; if (!ok) return 'nee'; if ((c.exs || 0) >= EX.cap && !star) return 'vol'; c.exs = (c.exs || 0) + EX.sec; if (!star) r.cyX = (r.cyX || 0) + EX.sec; return 'ja'; }
  const cyExNext = c => { const M = cyM(), F = M.free; return c.short ? 'gen' : F && !(c.st[F.id] && c.st[F.id].done) ? 'free' : M.turbo && c.turbo !== 'done' ? 'turbo' : cySpoedNext(c) ? 'spoed' : 'gen'; };
  function cyVoorHtml(c) {
    if (!EX || (c.endAt && c.endAt - now() < EX.minSec * 1000)) return ''; const M = cyM();
    if (c.short && c.tweede !== 'done') { const k = M.steps.findIndex((x, i) => i !== M.shortStep); if (k >= 0 && c.endAt - now() >= 60000) return `<section class="cy-turbo cy-voor" id="cyvoor"><p><b>${esc(CYS.tweedeQ)}${k + 1}.</b></p><button type="button" class="btn esc-go" data-cy="tweede" id="cytweede">${esc(CYS.tweedeGo)}</button></section>`; }
    if (c.short && !c.rc && M.recall) return '';
    return `<section class="cy-turbo cy-voor" id="cyvoor"><p>${c.exn ? `${cyExN(c)}${(c.exs || 0) >= EX.cap ? ` ${esc(EX.vol)}` : ''}<small>${esc(EX.maatje)}</small>` : `<b>${esc(EX.titel)}</b> ${esc(EX.zin)}`}</p><button type="button" class="btn esc-go" data-cy="extra" id="cyextra">${esc(c.exn ? EX.nog : EX.knop)}</button></section>`;
  }
  const cyExN = c => `<b class="cy-exn" id="cyexn">+${c.exs || 0} s</b> <span class="cy-exl">voor de eindbaas</span>`, cyExKop = (c, x) => `<p class="cy-turbok"><span>${esc(x)}</span>${cyExN(c)}</p>`;
  function cyExtra() {
    const c = run().cy, k = cyExNext(c); if (c.ph !== 'open' || c.timeUp) return; c.last = null; c.ph = k === 'gen' ? 'extra' : k;
    if (k === 'free' || k === 'turbo') cyInit(cyStep()); else if (k === 'spoed') { c.spi = cySpoedNext(c).id; c.spsel = ''; c.spa = null; } else c.gen = { it: genMake(), hold: false, last: null };
    render('#cyq');
  }
  // the pupils of the last kind: after case 1 and 2 only the rule about diplomas (two buttons), later diploma and date (five); every answer is about as often right
  function genMake(prev) {
    const X = GEN, kort = run().ri < 2, K = X.kort, pick = a => a[Math.floor(Math.random() * a.length)], A = kort ? K.answers : X.answers, G = kort ? X.goals.filter(g => K.goals.includes(g[0])) : X.goals, want = pick(A)[0]; let it = null;
    for (let i = 0; i < 400; i++) { const dip = pick(X.dips), g = pick(G), dt = pick(X.dates), D = ((X13.transfer || {}).dates || []).find(x => x[0] === g[2]); if (X.skip.some(([a, b]) => a === dip[0] && b === g[0]) || !D) continue;
      const fits = g[3].includes(dip[0]), late = dt[1][0] > D[2][0] || (dt[1][0] === D[2][0] && dt[1][1] > D[2][1]), a = !fits ? 'om' : kort ? 'ja' : late ? 'laat' : g[2], who = pick(X.names);
      it = { a, who, dip: dip[0], q: `${who} ${dip[1]}. ${who} kiest ${kort ? K.text[g[0]] : g[1]}. ${kort ? K.q : `Vandaag is het ${dt[0]}.`}`, why: a === 'om' ? X.why.om[dip[0]] || '' : kort ? K.why[dip[0]] : X.why[g[2]], kort };
      if (a === want && (!prev || who !== prev.who)) break; }
    return it;
  }
  function genAns(v) { const c = run().cy, w = c.gen; if (c.ph !== 'extra' || !w || w.hold) return; const ok = w.it.a === v, ex = cyExWin(ok); w.last = { ok, why: w.it.why, v, ex }; v13Snd(ok ? 'right' : 'wrong'); if (ok) w.it = genMake(w.it); else w.hold = true; render(ok ? '#cyq' : '#cygennext', true); if (!ok) inView('#cygennext'); }
  function cyGenHtml(c) {
    const w = c.gen, it = w.it, A = it.kort ? GEN.kort.answers : GEN.answers, fb = w.last ? `<div class="cy-fb ${w.last.ok ? 'ok' : 'no'}" id="cyfb" role="status"><p><b>${esc(w.last.ok ? CYS.ok : CYS.no)}</b> ${esc(w.last.why)}${w.last.ex === 'ja' ? ` <span class="cy-star">${esc(CYS.extraOk)}</span>` : ''}</p></div>` : '';
    return `${cyExKop(c, CYS.genK)}${w.last && w.last.ok ? fb : ''}<h2 class="cy-h2 cy-genq" id="cyq" tabindex="-1">${esc(it.q)}</h2><div class="cy-opts" role="group" aria-label="${t('answers')}">${A.map(([v, x]) => `<button type="button" class="cy-opt${w.hold && v === it.a ? ' v13-good' : ''}" data-cy="gen" data-v="${esc(v)}"${w.hold ? ' disabled' : ''}>${esc(x)}</button>`).join('')}</div>
      ${w.hold ? fb : ''}<div class="row">${w.hold ? `<button type="button" class="btn esc-go" data-cy="gen-next" id="cygennext">${esc(CYS.next)}</button>` : ''}<button type="button" class="btn ghost" data-cy="gen-stop" id="cygenstop">${esc(EX.stop)}</button></div>${it.kort ? '' : `<p class="note">${esc(GEN.note)}</p>`}`;
  }
  // ----- taps of this block (the others are in cycli.js) -----
  document.addEventListener('click', e => {
    if (!CY || !S.run || (S.view !== 'brief' && S.view !== 'mis')) return; const b = e.target.closest && e.target.closest('[data-cy]'), c = run().cy; if (!b || b.disabled || !c) return; const a = b.dataset.cy, v = b.dataset.v;
    if (a === 'lees') { const r = run(); r.lees = cyKort() ? 'gewoon' : 'kort'; S.lees = r.lees; Object.entries(c.st || {}).forEach(([id, s]) => { if ('km' in s && !s.done && !s.tries && !Object.keys(s.first).length && !Object.keys((s.line || {}).put || {}).length) s.km = cyKort(); }); return render('#cylees', true); }
    if (S.view !== 'mis') return;
    if (a === 'zeg') return cyStem.say(cyZegTekst());
    if (a === 'kijk') return cyPeek(true, true);
    if (a === 'kijk-next') { const n = cyKaarten(cyStep()).length; c.pi = ((c.pi || 0) + 1) % n; c.pn = (c.pn || 1) + 1; return render('#cykijkk', true); }
    if (a === 'extra') return cyExtra();
    if (a === 'tweede' && c.ph === 'open' && c.short && !c.timeUp) { const M = cyM(); c.k = M.steps.findIndex((x, i) => i !== M.shortStep); c.tweede = 'nu'; c.ph = 'step'; c.last = null; cyInit(M.steps[c.k]); return render('#cyq'); }
    if (a === 'gen') return genAns(v);
    if (a === 'gen-next' && c.ph === 'extra' && c.gen.hold) { c.gen = { it: genMake(c.gen.it), hold: false, last: null }; return render('#cyq', true); }
    if (a === 'gen-stop' && c.ph === 'extra') { c.ph = 'open'; return render('#cyh2'); }
  });
  function cyPost12(v) { cyStem.stop(); if (v === 'brief' || v === 'mis') cyRol(); } // after every render: a new screen never keeps reading the old one
  // ----- K2: the counter Gered (cycli.gered) and De spijtbalie (mission 4, cycli.spijt). The counter is worked out from what the pair did, never added up: a lock of
  // mission 1 to 3 that the pair opened itself, and in mission 4 every student it sent back to the right day. A half lock or a skipped mission is nothing. -----
  const GE = (CY && XC.gered) || null, SP = (CY && XC.spijt) || null, cySpijtId = SP ? XC.missions[3].steps[0].id : '', cyEuro = n => '€ ' + String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');
  function cyGered() { const r = S.run, o = { euro: 0, jaar: 0, n: 0 }; if (!GE || !r) return o; o.n = Object.keys(r.cyTerug || {}).length;
    GE.zaken.forEach((z, i) => { const k = z.perKaart ? o.n : (r.cyLock || [])[i] === 'open' ? 1 : 0; o.euro += z.euro * k; o.jaar += z.jaar * k; }); return o; }
  const cyWat = g => [g.euro ? cyEuro(g.euro) : '', g.jaar ? `${g.jaar} jaar` : ''].filter(Boolean).join(' en ');
  const cyGeredHtml = () => { if (!GE) return ''; const g = cyGered(); return `<p class="cy-gered" id="cygered"><small>${esc(GE.teller)}</small><b id="cyge">${cyEuro(g.euro)}</b><b id="cygj">${g.jaar} jaar</b></p>`; };
  // the moment on the open lock: one price tag with what this case saved
  function cyRedHtml(c) {
    const i = run().ri, z = GE && GE.zaken[i]; if (!z || run().cyLock[i] !== 'open') return ''; let op = z.op, wie = z.wie;
    if (z.perKaart) { const n = cyGered().n, s = c.st[cySpijtId], m = s && s.ids ? s.ids.length : n; if (!n) return ''; op = v13Fill(op, { euro: cyEuro(z.euro * n), jaar: z.jaar * n }); wie = v13Fill(wie, { n, m }); }
    return `<div class="cy-red" id="cyred"><p class="cy-kaartje">${esc(op)}</p><p>${esc(wie)}</p></div>`;
  }
  const cyBon = (St, K, card) => SP && St.id === cySpijtId && !K ? `<p class="cy-bon"><span>${esc(SP.wanneer)}. Rekening van ${esc(card.who)}:</span> <b>${esc(SP.rekening)}</b></p>` : '';
  const cyTerugFb = (St, s) => SP && St.id === cySpijtId && s.fb && s.fb.ok ? `<p class="cy-fb ok cy-terug" id="cyfb" tabindex="-1"><b class="cy-toen">${esc(SP.toen)}</b> ${esc(s.fb.text)}</p>` : '';
  function cyRol() { // the counter rolls from what the screen showed last to what it is now
    const r = S.run, e = document.getElementById('cyge'), j = document.getElementById('cygj'); if (!r || !e || !GE) return; const g = cyGered(), was = r.cyToon || { euro: 0, jaar: 0 }; if (was.euro === g.euro && was.jaar === g.jaar) return; r.cyToon = { euro: g.euro, jaar: g.jaar };
    const P0 = document.getElementById('cygered'); if (RM()) return; P0.classList.add('pop'); if (was.euro === g.euro) return; const t0 = performance.now(), van = was.euro; e.textContent = cyEuro(van);
    const step = x => { const k = Math.min(1, Math.max(0, (x - t0) / 700)); if (!e.isConnected) return; e.textContent = cyEuro(van + (g.euro - van) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); setTimeout(() => { if (e.isConnected) e.textContent = cyEuro(g.euro); }, 900);
  }
  // the end line above the own step: what the pair saved, then the pupil
  const cyEindHtml = () => { if (!GE) return ''; const w = cyWat(cyGered()); return `<p class="cy-eind" id="cyeind">${esc(w ? v13Fill(GE.eind, { wat: w }) : GE.eindNul)}</p>`; };
  const cyWaarom = (St, id, v, card) => card.why;
  if (CY) window.E18_CYCLI12 = Object.freeze({ kort: () => cyKort(), stem: () => cyStem.has(), zegt: () => cyZegTekst(), extra: () => S.run && S.run.cy && S.run.cy.gen ? S.run.cy.gen.it.a : null, extraSec: () => (S.run && S.run.cyX) || 0, gered: () => cyGered(), bossStart: () => S.run ? bossBase(S.run) : 0 }); // tests only; nothing is sent
  // ===== Route 18 cycli v1.2 end =====
  // ----- shared pieces -----
  const brand = () => `<a class="brand" href="../${lang === 'nl' ? '' : '?lang=' + lang}"><span class="mark" aria-hidden="true">18</span><span><b>Escape 18</b><small>${esc(L.title)}</small></span></a>`;
  const langSwitch = () => LESSON_LANGS.length < 2 ? '' : `<div class="langs" role="group" aria-label="${t('langLabel')}"><span class="lab" aria-hidden="true">${t('langLabel')}</span>${LESSON_LANGS.map(x => `<button data-act="lang" data-v="${x}" lang="${x}" aria-pressed="${x === lang}">${esc(I.TABLE[x].langName)}</button>`).join('')}</div>`;
  const privacyHref = () => '../privacy.html' + (lang === 'nl' ? '' : '?lang=' + lang);
  // Pupil header (MoneyWays test, 11 Nov 2026): calm progress only, "Kamer 2 van 4" and the digits found. No running clock, no hint penalty in seconds and
  // no bar under the header (the room bar under the clock read as a countdown on the screen where pairs read the documents). Time-keeping is the
  // teacher's (board timer). Hints are still counted and logged as before (r.hints, r.pen, `sec` in the logs is real time without penalties).
  function hud() {
    const r = run(), R = room(), n = L.rooms.length, atLock = S.view === 'lock';
    const hideD = r.lockTries < 3; // E18-P1 (R5 1a): a tick per room, no digits in the bar until three wrong codes; the pair writes the digits down
    const slots = L.rooms.map((x, i) => `<li class="${r.digits[i] != null ? 'set' : ''}">${r.digits[i] != null ? (hideD ? `<span class="sr">${t('gotDigit')}</span><span aria-hidden="true">✓</span>` : esc(r.digits[i])) : `<span class="sr">${t('notYet')}</span>?`}</li>`).join('');
    const sv = V12 ? v12Pts(r) : r.first;
    const stars = ACC ? `<p class="esc-stars" id="hudstars"><span aria-hidden="true"><b>${starTxt} <span class="r18-hn">${esc(t('accOf', sv, r.done))}</span></b><small>${esc(t('accStarsSub', r))}</small>${BOSS ? `<small class="bx-hudline" id="hudboss">${esc(t('bxHud', bossBase(r)))}</small>` : ''}</span><span class="sr">${esc(t('accStarsSr', sv, r.done, r))}${BOSS ? ' ' + esc(t('bxHudSr', bossBase(r))) : ''}</span></p>` : '';
    if (V12) { // the cabinet's four locks open one by one, a caption says how far; and a line with where the pair is and what comes next
      const k = r.digits.filter(x => x != null).length;
      const locks = L.rooms.map((x, i) => { const o = r.digits[i] != null; return `<li class="${o ? 'set' : ''}${o && S.view === 'clue' && i === r.ri && r.fx === 'note' ? ' just' : ''}"><span class="sr">${o ? t('v12Open') : t('v12Shut')}</span>${o ? LOCK_O : LOCK_C}</li>`; }).join('');
      return `<header class="esc-hud acc"><div class="esc-hud-t"><p class="esc-kicker">${atLock ? t('allDone') : t('roomOf', r.ri + 1, n) + (R.where ? ' · ' + esc(R.where) : '')}</p><h1 class="esc-h1" tabindex="-1">${esc(atLock ? t('hudLock') : R.title)}</h1></div>${stars}
      <div class="v12-lockbox"><ol class="esc-slots v12-locks" aria-label="${esc(t('v12LocksSr', k, n))}">${locks}</ol><small class="v12-slotn" aria-hidden="true">${esc(t('v12SlotN', k, n))}</small></div></header>${v12NextLine()}${r.timeUp && S.view !== 'stop' ? timeUpHtml() : ''}`;
    }
    return `<header class="esc-hud${ACC ? ' acc' : ''}"><div class="esc-hud-t"><p class="esc-kicker">${atLock ? t('allDone') : t('roomOf', r.ri + 1, n) + (R.where ? ' · ' + esc(R.where) : '')}</p><h1 class="esc-h1" tabindex="-1">${esc(atLock ? t('hudLock') : R.title)}</h1></div>${stars}
      <ol class="esc-slots" aria-label="${t('digitsLabel')}">${slots}</ol></header>${r.timeUp && S.view !== 'stop' ? timeUpHtml() : ''}`;
  }
  // B1 rank on accuracy: goud from ACC.gold, zilver from ACC.silver (shares of the questions done); none when fewer than half the questions were done.
  // v1.2: the rank on accuracy, per number of puzzles made: goud from ceil(gold x made) stars, zilver from ceil(silver x made). It is the best of the
  // standard puzzles alone and all puzzles made (bonus too), so a bonus puzzle can only raise the rank; none below half of the standard puzzles.
  const v12Rank = () => { const r = S.run || {}, m = r.std || 0, all = r.done || 0, p = v12Pts(r), bp = v12BPts(r); if (m < Math.ceil(nStd() / 2)) return null;
    const lv = (x, n) => x >= Math.ceil((ACC.gold || 0.75) * n - 1e-9) ? 2 : x >= Math.ceil((ACC.silver || 0.5) * n - 1e-9) ? 1 : 0;
    return ['brons', 'zilver', 'goud'][Math.max(lv(p - bp, m), lv(p, all))]; }; // points: a star 1, a half star 0.5
  const rankOf = (first, done) => { if (ACC && V12) return v12Rank(); if (!ACC || !done || done < Math.ceil(nQ() / 2)) return null; const p = first / done;
    return p >= (ACC.gold || 0.9) - 1e-9 ? 'goud' : p >= (ACC.silver || 0.75) - 1e-9 ? 'zilver' : 'brons'; };
  // Score of the route at the kast (19 Dec 2026), the input for a later round after the kast (fast questions, start time from this score): points
  // (a star 1, a half star 0.5), puzzles made, rank and seconds left of the lesson minutes. Kept in the run (r.score) and readable in the page as
  // window.E18_ROUTE_SCORE. Nothing is sent: no new event and no new event field.
  const routeScore = r => ({ pts: V12 ? v12Pts(r) : (r.first || 0), made: r.done || 0, first: r.first || 0, half: V12 ? (r.half || 0) : 0, rank: rankOf(r.first, r.done),
    leftSec: Math.max(0, LIMIT_MIN * 60 - (r.endSec || 0)) });
  const rankMin = f => Math.ceil(f * (V12 ? ((S.run && S.run.std) || nStd()) : nQ()) - 1e-9);
  // The rank card (B1, B10): lesson title, rank and stars. Made to be shown or photographed: no names, no class code, no school and never the lock code.
  // fx (18 Dec 2026): an SVG medal, coloured per rank by CSS variables.
  const STAR = 'M12 2.4l2.85 5.95 6.55.85-4.8 4.55 1.2 6.5L12 17.1l-5.8 3.15 1.2-6.5-4.8-4.55 6.55-.85z', starSvg = `<svg viewBox="0 0 24 24"><path d="${STAR}"/></svg>`, starTxt = `<span class="r18-st"><i>★</i>${starSvg}</span>`;
  const halfTxt = `<span class="r18-st half"><i>½</i>${starSvg + starSvg}</span>`, BURST = '<span class="v12-burst" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span>';
  function medalSvg() {
    const P = (a, d, s = -1) => (60 + s * d * Math.sin(a / 57.3)).toFixed(1) + ' ' + (92 + d * Math.cos(a / 57.3)).toFixed(1), st = 'M' + Array.from({ length: 10 }, (_, i) => P(180 + 36 * i, i % 2 ? 7.4 : 17.5, 1)).join('L') + 'Z';
    let lv = '<circle class="rg" cx="60" cy="92" r="38.5"/>';
    for (const s of [-1, 1]) { lv += `<path class="rg" d="M${P(24, 33, s)}A33 33 0 0 ${s < 0 ? 1 : 0} ${P(140, 33, s)}"/>`;
      for (let k = 0; k < 6; k++) { const a = 28 + 21 * k, l = k % 2 ? 38 : -38; lv += `<path class="lf" transform="translate(${P(a, 33, s)})rotate(${s < 0 ? a - 180 + l : -a - l})" d="M0 0c2.4-2.3 5.9-2.3 8.4 0-2.5 2.3-6 2.3-8.4 0z"/>`; } }
    return `<svg viewBox="0 0 120 150"><linearGradient id="r18a" x2="1" y2="1"><stop class="m1"/><stop class="m2" offset=".4"/><stop class="m4" offset="1"/></linearGradient><linearGradient id="r18b" x2="1" y2="1"><stop class="m4"/><stop class="m2" offset="1"/></linearGradient>`
      + `<radialGradient id="r18c" cx=".36" cy=".3" r=".85"><stop class="m1"/><stop class="m2" offset=".45"/><stop class="m3" offset="1"/></radialGradient><linearGradient id="r18d" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="0"/><stop stop-color="#fff" offset=".55"/></linearGradient><mask id="r18e"><path d="M0 0h120v80H0z" fill="url(#r18d)"/></mask>`
      + `<g mask="url(#r18e)"><path d="M94 0H68L46 52l22 8z" fill="#02524e"/><path d="M84 0h-7L56 50l6 3z" fill="#d99a26"/><path d="M26 0h26l22 52-22 8z" fill="#036b66"/><path d="M36 0h7l21 50-6 3z" fill="#f2b43c"/></g><rect x="52" y="34" width="16" height="9" rx="3" fill="url(#r18a)"/>`
      + `<g transform="translate(60 92)"><circle r="52" fill="url(#r18a)"/><circle r="45" fill="url(#r18b)"/><circle r="41.5" fill="url(#r18c)"/></g>${lv}<path class="st" transform="translate(1.2 1.8)" d="${st}"/><path class="sh" transform="translate(-.9 -1.1)" d="${st}"/><path fill="url(#r18a)" d="${st}"/></svg>`;
  }
  function rankCard(r, anim) {
    const rk = rankOf(r.first, r.done); if (!rk) return '';
    const half = V12 ? (r.half || 0) : 0, pts = V12 ? v12Pts(r) : r.first;
    const stars = Array.from({ length: r.done }, (_, i) => i < r.first + (r.jk || 0) ? `<i class="on">${starSvg + starSvg}</i>` : i < r.first + (r.jk || 0) + half ? `<i class="on half">${starSvg + starSvg}</i>` : `<i>${starSvg}</i>`).join('');
    return `<section class="esc-rank r18-${rk}${anim ? ' anim' : ''}" id="rankcard" aria-labelledby="rankh"><p class="esc-rank-top"><span class="mark" aria-hidden="true">18</span>${esc(r.stopped ? 'Escape 18' : t('accRankKicker'))}</p>
      <h2 class="esc-rank-title" id="rankh">${esc(L.title)}</h2><div class="r18-award" aria-hidden="true"><i class="r18-rays"></i><div class="r18-medal">${medalSvg()}<b><i></i></b></div></div><p class="r18-rk" id="rankname"><span class="sr">${t('accRankH')}: </span>${esc(t('accRank')[rk])}</p>
      <p class="esc-rank-line" id="rankline"><span class="r18-cnt" aria-hidden="true"></span><span class="r18-n">${V12 ? fmtPts(pts) : r.first}</span>${esc(t(r.stopped ? 'accRankLineStop' : 'accRankLine', pts, r.done).slice(String(V12 ? fmtPts(pts) : r.first).length))}</p><p class="esc-rank-stars" aria-hidden="true">${stars}</p>
      ${r.stopped ? '' : `<p class="esc-rank-key">${esc(t('accRankKey', rankMin(ACC.gold || 0.9), rankMin(ACC.silver || 0.75), r))}</p>`}</section>`;
  }
  const timeUpHtml = () => `<div class="esc-timeup" role="status" id="timeup"><p><b>${t('timeUp')}</b> ${t('timeUpText')}</p><button class="btn" data-act="we-stop">${t('weStop')}</button></div>`;
  // Always under the escape views: the teacher may stop the escape before the escape time is up.
  // Early in the escape (real time since the first room, not shown, before the escape time minus 5 minutes) the bar first asks "Weet je het zeker?", so a hasty pair does not stop at minute 2.
  const stopEarly = () => !run().timeUp && elapsed() < (LIMIT_MIN - 5) * 60;
  const stopBar = () => run().stopAsk
    ? `<div class="esc-stopbar esc-stopask" role="group" aria-labelledby="westopq"><p id="westopq">${t('weStopSure')}</p><button class="btn small" data-act="we-stop-yes" id="westopyes">${t('weStopYes')}</button><button class="btn ghost small" data-act="we-stop-no" id="westopno">${t('weStopNo')}</button></div>`
    : `<div class="esc-stopbar"><p>${t('weStopAsk')}</p><button class="btn ghost small" data-act="we-stop" data-bar="1" id="westop">${t('weStop')}</button></div>`;

  // ----- pupil views -----
  // Start screen (stem G4 E6): Start is in the first screen at 1366 x 768 and 360 x 740. From 701 px "Zo werkt het" and the start card sit side by side;
  // on a phone the start card comes right under the title and lead, then "Zo werkt het", then the rooms (CSS order; the DOM order stays the same).
  function viewStart() {
    const consent = `<p class="consent">${t('consentChoice')}${logActive() ? ' ' + t('consent') : ''} <a href="${privacyHref()}">${t('privacyMore')}</a></p>`;
    const klas = S.klas && S.klasTyped == null ? `<p>${t('klasIs')}: <b class="t-url">${esc(S.klas)}</b></p>`
      : `<label class="field" for="klas">${t('klasLabel')} <small>${t('klasHelp')}</small><input id="klas" name="klas" class="code" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(S.klasTyped || '')}" ${S.klasErr ? 'aria-invalid="true" aria-describedby="klaserr"' : ''}></label>${S.klasErr ? `<p class="err" id="klaserr" role="alert">${t('klasErr')}</p>` : ''}${CY && S.klasAsk && !S.klasErr ? `<p class="err cy-twice" id="klastwice" role="alert" tabindex="-1">${esc(CYS.klasTwice(S.klasAsk))}</p>` : ''}`;
    const map = L.rooms.map((R, i) => `<li><span class="esc-mapn" aria-hidden="true">${i + 1}</span><span>${esc(R.title)}</span></li>`).join('');
    const nt = lang !== 'nl' && !I.hasLang(RAW, lang) ? `<p class="note" lang="${lang}">${t('notTranslated')}</p>` : '';
    const resume = S.resume ? `<section class="card esc-resume" id="resume" aria-labelledby="resumeh"><h2 class="h3" id="resumeh" tabindex="-1">${t('resumeH')}</h2><p>${esc(t('resumeText', resumeWhere(S.resume)))}</p>
      <div class="row"><button class="btn esc-go" data-act="resume" id="resumego">${t('resumeGo')}</button><button class="btn ghost" data-act="resume-no" id="resumeno">${t('resumeNo')}</button></div></section>` : '';
    return `<header class="top">${brand()}<div class="row">${langSwitch()}${teacherRoute() ? `<button class="btn ghost small" data-act="teacher">${t('forTeacher')}</button>` : ''}</div></header>${nt}${resume}
      <section class="esc-intro"><div class="esc-intro-l"><p class="eyebrow">${t('eyebrowStart', L.rooms.length, esc(L.minutes))}</p><h1 class="esc-title${String(L.title).length > 28 ? ' long' : ''}" tabindex="-1">${esc(L.title)}</h1><p class="esc-lead">${esc(L.lead)}</p></div>
      <ol class="esc-map" aria-label="${t('roomsList')}">${map}<li><span class="esc-mapn" aria-hidden="true">#</span><span>${t('lockItem', lockCode().length)}</span></li></ol></section>
      <div class="esc-startrow"><section class="card esc-rules">${V13 ? v13Goals('start') : ''}<h2 class="h3">${t('howTitle')}</h2><ul>${(ACC ? t('accRules', READ_S) : t('rules')).concat(L.rulesExtra || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul><p class="esc-fic">${esc(L.fictional)}</p></section>
      <form class="card esc-startf" data-form="start" novalidate>${klas}${CY ? cyKeuze() : ''}${consent}${CY ? '' : `<div class="row"><button class="btn esc-go big" type="submit">${t('start')}</button></div>`}</form></div>${teacherRoute() ? '' : `<p class="esc-thint" id="thint">${t('teacherHint')}</p>`}`;
  }

  function viewCheck(phase) {
    const r = run(), form = phase === 'start' ? r.forms[0] : r.forms[1];
    let qs = formQs(form); if (phase === 'end' && !hasB()) qs = qs.slice().reverse();
    const mine = r.chkDraft || {}, conf = r.confDraft || {};
    // End check only: an optional "Hoe zeker zijn jullie?" per question (1 gok, 2 een beetje, 3 heel zeker), logged as items[].conf.
    const confRow = Q => phase !== 'end' ? '' : `<fieldset class="conf"><legend>${t('confQ')} <small>${t('confOpt')}</small></legend><div class="conf-opts">`
      + t('confs').map((x, i) => `<label class="opt conf-opt"><input type="radio" name="k-${esc(Q.id)}" value="${i + 1}" ${conf[Q.id] === i + 1 ? 'checked' : ''}><span>${esc(x)}</span></label>`).join('') + '</div></fieldset>';
    const body = qs.map((Q, i) => `<fieldset class="card"><legend>${i + 1}. ${esc(Q.prompt)}</legend><p class="opts-hint">${t('radioHint')}</p><div class="opts">`
      + ordered(Q).map(([id, x]) => `<label class="opt"><input type="radio" name="c-${esc(Q.id)}" value="${esc(id)}" ${mine[Q.id] === id ? 'checked' : ''}><span>${esc(x)}</span></label>`).join('') + `</div>${confRow(Q)}</fieldset>`).join('');
    return `<header class="top">${brand()}</header>
      <section class="esc-a"><p class="eyebrow">${phase === 'start' ? t('checkStart') : t('checkEnd')}</p><h1 class="t2" tabindex="-1">${phase === 'start' ? t('checkStartH') : t('checkEndH')}</h1>
      <p class="lead">${phase === 'start' ? t('checkStartLead') : t(hasB() ? 'checkEndLeadB' : 'checkEndLead')}</p>${V13 && phase === 'end' && r.spoedLate ? `<p class="v13-pace v13-warn" id="spoedlate">${esc(t('v13SpLate'))}</p>` : ''}${V12 && phase === 'start' && L.startLine ? `<p class="v12-startline" id="startline">${esc(L.startLine)}</p>` : ''}</section>
      <form data-form="check" data-phase="${phase}" data-f="${form}" class="esc-b" novalidate>${body}${r.chkErr ? `<p class="err" role="alert" id="chkerr" tabindex="-1">${t('chkErr')}</p>` : ''}<div class="row"><button class="btn esc-go" type="submit">${t('done')}</button></div></form>`;
  }

  // Weet je nog? (W9, afwijking 4 A14): R.recall {q, options, correct, fix}; run().rcq 'ask' or the id tapped; never sent
  const v12RecallOn = i => !!(V12 && i > 0 && L.rooms[i] && L.rooms[i].recall && L.guideAt && L.guideAt[i - 1] != null
    && (V13 || RAW.recallLagSec == null || v12Lead() <= L.guideAt[i - 1] * 60 + Number(RAW.recallLagSec)));
  function v12RecallAsk(R) {
    const rc = R.recall, fx = run().fx === 'intro' ? ' v12-enter' : '', prog = v12Prog(run().ri); run().fx = '';
    return hud() + `<div class="esc-stage nodocs${fx}"><section class="esc-a card v12-recall"><p class="eyebrow">${t('roomN', run().ri + 1)}</p>${prog}<h2 tabindex="-1" id="rt">${t('v12RecallH')}</h2><p class="v12-recall-sub">${t('v12RecallSub')}</p>
      <p class="v12-recall-q" id="rcq">${esc(V13 ? v13RecallQ(rc) : rc.q)}</p><div class="esc-cards v12-recall-o" role="group" aria-labelledby="rcq">${(V13 ? v13RecallOpts(rc) : rc.options).map(([id, x]) => `<button class="esc-card" data-act="recall" data-v="${esc(id)}"><span class="esc-card-t">${esc(x)}</span></button>`).join('')}</div></section></div>`;
  }
  function v12RecallDone(R) {
    const rc = R.recall, a = run().rcq; if (!rc || !a || a === 'ask') return '';
    const ok = V13 ? v13RecallOk(rc, a) : a === rc.correct, right = V13 ? v13RecallRight(rc) : (rc.options.find(o => o[0] === rc.correct) || [, ''])[1];
    return `<div class="v12-recall-fb${ok ? ' ok' : ''}" id="rcfb" tabindex="-1"><p><b>${t('v12RecallH')}</b> ${ok ? t('v12RecallOk') : `${t('v12RecallNo')} ${esc(right)}.`}</p><p>${esc(rc.fix)}</p></div>`;
  }
  function viewRoomIntro() {
    const R = room(); let P = stageParts(R, null, null); if (V13) P = v13Stage(R, null, [], false, P);
    if (V12 && run().rcq === 'ask' && R.recall) return v12RecallAsk(R);
    const fx = V12 && run().fx === 'intro' ? ' v12-enter' : '', rd = V12 ? v12Reader(run().ri) : null;
    const html = hud() + `<div class="esc-stage${P.docs ? '' : ' nodocs'}${fx}"><section class="esc-a card">${V12 && R.recall ? v12RecallDone(R) : ''}<p class="eyebrow">${t('roomN', run().ri + 1)}</p>${V12 ? v12Prog(run().ri) : ''}<h2 tabindex="-1" id="rt">${esc(R.title)}</h2><p class="esc-cluetext">${esc(R.intro)}</p>${V13 && v13Short(R) ? `<p class="v13-shortl" id="v13short">${esc(t('v13ShortL'))}</p>` : ''}${V13 ? v13Intro(R) : ''}<p class="esc-swap"><b>${V12 ? (run().ri === 0 ? t('v12Roles1') : t('v12Swap', rd[0], rd[1])) : t('swap')}</b></p></section>
      ${P.docs ? `<div class="esc-docs">${P.docs}</div>` : ''}<div class="esc-b">${P.left}<div class="row"><button class="btn esc-go" data-act="go-q">${t('firstQ')}</button></div></div></div>`;
    if (V12) run().fx = ''; // the entry animation plays once, not on a later render of the same screen
    return html;
  }

  // Sources (optional): L.sources = { key: { name, url, checked } }; a question lists its keys, or says in sourceNone why it has none.
  const srcLink = k => { const S = (L.sources || {})[k]; return S ? (S.url ? `<a href="${esc(S.url)}" target="_blank" rel="noopener noreferrer">${esc(S.name)}</a>` : esc(S.name)) : ''; };
  const srcLine = Q => Q.sources && Q.sources.length ? `<p class="esc-src"><b>${t('srcLabel')}</b> ${Q.sources.map(srcLink).filter(Boolean).join('; ')}</p>`
    : Q.sourceNone ? `<p class="esc-src">${esc(Q.sourceNone)}</p>` : '';
  // E18-GATE (audit 4 Dec 2026, didactiek #1): after a second wrong answer the pair first reads where the answer is. With a spot on screen
  // the 8 seconds start at "Toon waar het staat"; without one they start at once. Meanwhile the answers are locked.
  const GATE_MS = (typeof window.E18_GATE_MS === 'number' && window.E18_GATE_MS >= 0) ? window.E18_GATE_MS : 8000;
  let gateT = 0;
  // v1.1 (B3): after a wrong answer (state retry) the answers stay locked for READ_MS; the same lock as the gate (aria-disabled), opened in place by
  // readOpen(), so focus and scroll stay. The status line is a polite live region: "Lees eerst de regel ...", then "Kies nu opnieuw."
  let readT = 0, readIv = 0;
  const readReady = q => !ACC || !q || q.state !== 'retry' || now() - (q.readAt || 0) >= READ_MS;
  const hintOf = q => ACC ? !!(q.hint || q.spot) : q.hint; // B2: "Toon waar het staat" after a wrong answer counts as a hint in the answer event
  const accNudge = (Q, q, point, showBtn) => { const ready = readReady(q);
    return `<div class="esc-nudge" id="nudge" tabindex="-1" data-read="${ready ? 'ok' : 'wait'}"><p><b>${t('notGood')}</b> ${V12 && q.tally ? `<span class="v12-tally">${esc(q.tally)}</span> ` : ''}${esc(Q.retry)}</p>${V12 && Q.consequence ? `<p class="v12-cons"><b>${t('v12Cons')}</b> ${esc(Q.consequence)}</p>` : ''}`
      + `<div class="r18-read${ready ? ' ok' : ''}"><span class="r18-ring" aria-hidden="true">${ready ? '' : '<span class="esc-readbar"><i></i><i></i></span><b id="readsec"></b>'}</span><p class="esc-readwait" id="readwait" role="status" aria-live="polite">${ready ? t('accReadGo') : esc(t('accRead', READ_S))}</p></div>`
      + (point ? `<div class="row esc-spotrow"><button class="btn small ghost" data-act="show-line" data-id="${esc(point.id)}">${showBtn}</button>${q.spot ? '' : `<small>${t(v12Kind(Q) ? 'v12ShowCost' : 'accSpotCost')}</small>`}</div>` : Q.pointNone ? `<p class="esc-src">${esc(Q.pointNone)}</p>` : '') + (V13 ? v13Nudge(q) : '') + '</div>'; };
  function readOpen() {
    const n = document.getElementById('nudge'); if (n) n.dataset.read = 'ok';
    const w = document.getElementById('readwait'); if (w) w.textContent = t('accReadGo');
    clearInterval(readIv); app.querySelectorAll('.esc-readbar, #readsec').forEach(x => x.remove()); const rd = app.querySelector('.r18-read'); if (rd) rd.classList.add('ok');
    app.querySelectorAll('.esc-cards [aria-disabled="true"]').forEach(x => x.removeAttribute('aria-disabled'));
    app.querySelectorAll('[data-act="multi-ok"], #num, [data-act="sort-ok"], [data-act="spot-ok"], .v12-sort input').forEach(x => { x.disabled = false; });
    app.querySelectorAll('.v12-spot [aria-disabled="true"]').forEach(x => x.removeAttribute('aria-disabled'));
  }
  function readTick() {
    clearTimeout(readT); clearInterval(readIv); const q = S.run && S.run.q; if (!ACC || S.view !== 'q' || !q || q.state !== 'retry') return;
    if (q.readAt > now()) q.readAt = now();
    const bar = app.querySelector('.esc-readbar'); if (bar) { bar.style.setProperty('--rd', READ_MS + 'ms'); bar.style.setProperty('--rdl', (q.readAt || 0) - now() + 'ms'); } // CSSOM, allowed by the CSP
    if (readReady(q)) return;
    const sec = () => { const e = $('readsec'); if (e) e.textContent = Math.max(1, Math.ceil((READ_MS - now() + q.readAt) / 1000)); }; sec(); readIv = setInterval(sec, 200);
    readT = setTimeout(() => { if (S.view === 'q' && S.run && S.run.q === q && q.state === 'retry' && readReady(q)) readOpen(); }, Math.max(0, READ_MS - (now() - q.readAt)) + 30);
  }
  const gateReady = q => (q.spotSeen || q.noSpot) && now() - (q.gateAt || 0) >= GATE_MS;
  const gateNudge = (Q, q, point, showBtn) => { if (!point) q.noSpot = true; const ready = gateReady(q);
    return `<div class="esc-nudge" id="nudge" tabindex="-1"><p><b>${t('notGood')}</b> ${point ? t('gateLead') : t('gateNoSpot')}</p>${point ? `<button class="btn small ghost" data-act="show-line" data-id="${esc(point.id)}">${showBtn}</button>` : ''}`
      + `<div class="row"><button class="btn esc-go" data-act="reveal" id="reveal" ${ready ? '' : 'disabled'}>${ready ? t('gateShow') : (point && !q.spotSeen) ? t('gateFirst') : t('gateWait')}</button></div></div>`; };
  function gateTick() {
    clearTimeout(gateT); const q = S.run && S.run.q; if (S.view !== 'q' || !q || q.state !== 'gate') return;
    if (q.gateAt > now()) q.gateAt = now();
    if (!(q.spotSeen || q.noSpot)) return;
    gateT = setTimeout(() => { const b = document.getElementById('reveal'); if (b && S.run && S.run.q === q && q.state === 'gate' && gateReady(q)) { b.disabled = false; b.textContent = t('gateShow'); } },
      Math.max(0, GATE_MS - (now() - q.gateAt)) + 30);
  }
  function viewQuestion() {
    const R = room(), Q = ques(), q = run().q, last = V12 ? (!!Q.bonus || run().qi === stdQs(R).length - 1) : run().qi === R.questions.length - 1;
    // v1.1 (B2): after one wrong answer the spot keeps its anchor (for "Toon waar het staat") but no "Kijk hier" mark until the pair taps the button.
    markCls = ACC && q.state === 'retry' && !q.spot ? 'pt' : 'point';
    const pts = (q.state === 'retry' || q.state === 'gate') ? pointsOf(Q.pointTo) : [];
    // v1.2 sort and spot (review 18 Dec 2026, MOET 1): from 861 px the rule box heads the document column, next to the question, so the rules, all rows
    // and Controleer fit on a Chromebook screen; below 861 px it comes right before the answers (the documents follow them there).
    const rulesTop = v12Kind(Q) && !!(window.matchMedia && window.matchMedia('(min-width:861px)').matches) && !!rulesFor(R, pts);
    let P = rulesTop ? { docs: rulesFor(R, pts) + docsOnly(R, Q.docs, pts), left: '', n: docKeys(R, Q.docs, pts).length } : stageParts(R, Q.docs, pts); if (V13) P = v13Stage(R, Q, pts, rulesTop, P); const docs = P.docs;
    const lock = q.state === 'gate' || !readReady(q); // the gate (two wrong answers) or the read time (v1.1, one wrong answer)
    const situP = pts.find(p => p.doc === '@situ'), introP = pts.find(p => p.doc === '@intro');
    // The "Toon waar het staat" button (one label for every pointer) only when its first target is really on this screen (see pointCheck after render).
    let point = pts[0] || null, showBtn = t('showSpot');
    // v1.2 (review 18 Dec 2026, help when stuck): after one wrong answer in a sort or spot puzzle the button marks what does not fit yet (the rows of the
    // first answer that were wrong, or the wrong and the found taps). It counts as a hint, like "Toon waar het staat"; the star was already gone.
    if (v12Kind(Q) && q.state === 'retry') { const M0 = v12Marks(Q, q, true); if (M0) { point = { id: M0.target }; showBtn = t('v12ShowWrong'); } }
    // Phone and small screens (stem G4 E1): the documents come after the answers and the rules, so a jump button under the question and a way back at the
    // end of the documents. Hidden from 861 px, where the documents sit next to the question (CSS).
    const jump = P.n ? `<div class="esc-jump"><button class="btn ghost small" data-act="to-docs" id="todocs">${t('toDocs', P.n)}</button></div>` : '';
    let b = '';
    if (q.state === 'done') {
      b = `<section class="card esc-fb ${q.right ? 'ok' : 'no'}" id="fb" tabindex="-1"><h2>${ACC && q.right && (q.tries > 1 || q.hint) ? '<svg class="r18-ok" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12"/><path d="M6.6 12.4l3.6 3.6 7.2-7.4"/></svg>' : ''}${q.right ? (q.tries === 1 ? t('good') : t('goodNow')) : t('rightAns')}</h2>${ACC && q.right && q.tries === 1 && !q.hint ? `<p class="esc-star-got" id="stargot">${V12 ? BURST : ''}${starTxt} ${t('accStarGot')}</p>` : V12 && q.halfStar ? `<p class="esc-star-got half" id="stargot">${BURST}${halfTxt} ${t('v12HalfGot')}</p>` : V13 && q.jstar ? `<p class="esc-star-got" id="stargot">${BURST}${starTxt} ${esc(t('v13JokerGot'))}</p>` : ''}${V13 ? v13FbExtra(Q, q) : ''}
        ${q.right || v12Kind(Q) ? '' : `<p class="esc-right"><b>${ansHtml(Q, Q.correct)}</b></p>`}${v12Kind(Q) && (q.tries > 1 || !q.right) ? v12Result(Q, q) : ''}${V12 && Q.after ? v12After(Q) : ''}<p class="esc-explain">${esc(Q.explain)}</p>${V12 ? v12Src(Q) : srcLine(Q)}
        ${V13 && last && !Q.bonus && v13WhyOf(R) ? v13Why(R) : `<div class="row"><button class="btn esc-go" data-act="next-q">${V12 && Q.bonus ? t('v12BonusBack') : last ? t('toDigit') : t('nextQ')}</button></div>`}</section>`;
    } else {
      const nudge = q.state === 'gate' ? gateNudge(Q, q, point, showBtn) : q.state === 'retry' && ACC ? accNudge(Q, q, point, showBtn) : q.state === 'retry' ? `<div class="esc-nudge" id="nudge" tabindex="-1"><p><b>${t('notGood')}</b> ${esc(Q.retry)}</p>${point ? `<button class="btn small ghost" data-act="show-line" data-id="${esc(point.id)}">${showBtn}</button>` : Q.pointNone ? `<p class="esc-src">${esc(Q.pointNone)}</p>` : ''}</div>` : '';
      const hint = q.hint ? `<p class="esc-hint" id="hint" tabindex="-1"><b>${t('hint')}</b> ${esc(Q.hint)}</p>` : `<div class="row"><button class="btn ghost" data-act="hint">${t('hintBtn')}</button></div>${ACC && q.tries === 0 ? `<p class="note esc-hintcost">${t('accHintCost')}</p>` : ''}`;
      let ans = '';
      if (Q.type === 'single') ans = `<div class="esc-cards" role="group" aria-label="${t('answers')}">` + ordered(Q).map(([id, x]) => { const tried = q.tried.includes(id);
        return `<button class="esc-card${tried ? ' tried' : ''}" data-act="pick" data-v="${esc(id)}" ${v13Ask(q) ? `aria-pressed="${q.sel === id}" ` : ''}${tried ? 'disabled' : lock ? 'aria-disabled="true"' : ''}><span class="esc-card-t">${tried ? `<span class="sr">${t('tried')}</span>` : ''}${esc(x)}</span></button>`; }).join('') + '</div>' + (v13Ask(q) && q.sel ? v13Conf('single-ok', lock) : '');
      if (Q.type === 'multi') ans = `<div class="esc-cards" role="group" aria-label="${t('answersMulti')}">` + ordered(Q).map(([id, x]) => `<button class="esc-card tog" data-act="tog" data-v="${esc(id)}" aria-pressed="${q.picked.includes(id)}" ${lock ? 'aria-disabled="true"' : ''}><span class="box" aria-hidden="true"></span><span class="esc-card-t">${esc(x)}</span></button>`).join('')
        + `</div>${q.multiErr ? `<p class="err" role="alert">${t('multiErr')}</p>` : ''}${v13Ask(q) ? v13Conf('multi-ok', lock) : `<div class="row"><button class="btn esc-go" data-act="multi-ok" ${lock ? 'disabled' : ''}>${t('check')}</button></div>`}`;
      if (Q.type === 'number') ans = `<form data-form="num" class="esc-num" novalidate><label for="num" class="h3">${t('yourAnswer')}${Q.unit && Q.unit !== '€' ? t('inUnit', esc(Q.unit)) : ''}</label><div class="esc-numrow">${Q.unit === '€' ? '<span aria-hidden="true">€</span>' : ''}<input id="num" inputmode="decimal" autocomplete="off" value="${esc(q.raw || '')}" ${lock ? 'disabled' : ''} ${q.numErr ? 'aria-invalid="true" aria-describedby="numerr"' : ''}><button class="btn esc-go" type="submit">${t('check')}</button></div>${q.numErr ? `<p class="err" id="numerr" role="alert">${t('numErr')}</p>` : ''}</form>`;
      if (Q.type === 'sort') ans = v12Sort(Q, q, lock);
      if (Q.type === 'spot') ans = v12Spot(Q, q, lock);
      // The nudge goes under the answers (sfmbo G4 E3): a wrong tap never moves the options down, so a second tap on the same spot lands on an option.
      // v1.2 (review 18 Dec 2026, MOET 1): in a sort or spot puzzle the rule box comes before the answers, so the rules and Controleer are both in view.
      b = (v12Kind(Q) ? P.left : '') + ans + nudge + hint;
    }
    const qfx = V12 && run().fx === 'q' ? ' v12-enter' : ''; if (V12) run().fx = '';
    const html = hud() + `<div class="esc-stage esc-qv${docs ? '' : ' nodocs'}${qfx}"><section class="esc-a"><p class="eyebrow">${V12 && Q.bonus ? `<span class="v12-bonustag">${t('v12Bonus')}</span>` : t('qOf', run().qi + 1, V12 ? stdQs(R).length : R.questions.length)}${V13 ? v13Level(Q) : ''}</p>${introP ? `<p class="esc-situ esc-introline">${markIn(R.intro, introP.line, introP.id)}</p>` : `<details class="esc-introre"><summary>${t('introAgain')}</summary><p class="esc-situ">${esc(R.intro)}</p></details>`}${Q.situ ? `<p class="esc-situ">${situP ? markIn(Q.situ, situP.line, situP.id) : esc(Q.situ)}</p>` : ''}<h2 class="esc-prompt" id="qp" tabindex="-1">${esc(Q.prompt)}</h2>${Q.legend ? `<p class="esc-legend">${esc(Q.legend)}</p>` : ''}${V12 && Q.task ? `<p class="v12-task" id="qtask"><b>${t('v12Task')}</b>${esc(Q.task)}</p>` : ''}${V12 && Q.example ? `<p class="v12-example" id="qex"><b>${t('v12Example')}</b> ${esc(Q.example)}</p>` : ''}${jump}</section>
      ${docs ? `<div class="esc-docs" id="qdocs" tabindex="-1">${docs}${P.n ? `<div class="esc-jumpback"><button class="btn ghost small" data-act="to-q" id="toq">${t('toQ')}</button></div>` : ''}</div>` : ''}<div class="esc-b">${b}${v12Kind(Q) && q.state !== 'done' ? '' : P.left}</div></div>`;
    markCls = 'point';
    return html;
  }

  // Reveal (optional room data, default off): `reveal: { lines: [...], src }` in place of `remember`. After the digit the clue screen is one short card at the
  // top: the digit, the heading (lesson `revealTitle` or "Zo kom je bij dit werk"), the lines, the lesson's `revealNote`, the button, then the source line.
  // remText(R) is the text for the end screen ("Dit neem je mee"), the teacher's Kern and the Beroepenblad. Lessons without `reveal` are unchanged.
  const remText = R => R.reveal ? R.reveal.lines.join(' ') : R.remember || '';
  const revealCard = (R, c, last) => `<section class="card esc-fb ok esc-reveal" id="cluefb" tabindex="-1"><h2>${c.right ? t('found') : t('thisDigit')}</h2><p class="esc-cluetext">${t('writeDown')} <b class="t-url">${esc(R.digit)}</b></p>
      <h3 class="esc-reveal-h">${esc(L.revealTitle || t('revealH'))}</h3><ul class="esc-reveal-l">${R.reveal.lines.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${L.revealNote ? `<p class="esc-reveal-n">${esc(L.revealNote)}</p>` : ''}
      <div class="row"><button class="btn esc-go" data-act="next-room">${last ? t('toLock') : t('nextRoom')}</button></div>${R.reveal.src ? `<p class="esc-src"><b>${t('srcLabel')}</b> ${esc(R.reveal.src)}</p>` : ''}</section>`;
  // Circling gate (optional lesson data `clueGate: { text, button }`, default off): before the digit field the pair first sees the text ({n} is the room
  // number) and one button, such as "Klaar, ik heb omcirkeld". The tap only opens the digit field: nothing is logged or kept.
  const gateCard = () => `<section class="card esc-gate" id="cluegate"><p class="esc-cluetext">${esc(String(L.clueGate.text || '').replace(/\{n\}/g, run().ri + 1))}</p><div class="row"><button class="btn esc-go" data-act="clue-gate" id="cluegatebtn">${esc(L.clueGate.button)}</button></div></section>`;
  // Digit-specific nudge (optional room data `clueWrong: { typed: 'text', ... }`): the text for exactly what the pair typed, e.g. '274' or '5'.
  const clueWrongText = (R, v) => v != null && R.clueWrong && Object.prototype.hasOwnProperty.call(R.clueWrong, v) ? R.clueWrong[v] : '';
  function viewClue() {
    if (V12) return viewNote();
    const R = room(), c = run().clue, last = run().ri === L.rooms.length - 1;
    if (c.state === 'done' && R.reveal) return hud() + `<div class="esc-stage nodocs esc-revealv"><div class="esc-a">${revealCard(R, c, last)}</div></div>`;
    const b = c.state !== 'done' && L.clueGate && !c.gate ? gateCard() : c.state === 'done' ? `<section class="card esc-fb ok" id="cluefb" tabindex="-1"><h2>${c.right ? t('found') : t('thisDigit')}</h2><p class="esc-cluetext">${t('writeDown')} <b class="t-url">${esc(R.digit)}</b></p>
        ${R.remember ? `<p class="esc-plain"><b>${t('remember')}</b>${esc(R.remember)}</p>` : ''}<div class="row"><button class="btn esc-go" data-act="next-room">${last ? t('toLock') : t('nextRoom')}</button></div></section>`
      : `<form class="card" data-form="clue" novalidate>${c.long ? `<p class="esc-nudge" id="cluenudge" tabindex="-1"><span><b>${esc(t('digitOnly', R.digit.length))}</b>${clueWrongText(R, c.raw) ? ' ' + esc(clueWrongText(R, c.raw)) : ''}</span></p>`
          : c.state === 'retry' ? `<p class="esc-nudge" id="cluenudge" tabindex="-1"><span><b>${t('notGood')}</b> ${esc(clueWrongText(R, c.wrong) || R.clueRetry || t('clueRetry'))}</span></p>` : ''}
        <label class="h3" for="digit">${R.digit.length > 1 ? t('yourDigits') : t('yourDigit')}</label><div class="esc-numrow"><input id="digit" inputmode="numeric" autocomplete="off" maxlength="12" value="${esc(c.raw || '')}"${c.long ? ' aria-invalid="true" aria-describedby="cluenudge"' : ''}><button class="btn esc-go" type="submit">${t('check')}</button></div></form>`;
    const recap = `<details class="esc-recap" open><summary>${t('recapH')}</summary><dl>${R.questions.map(Q => `<div><dt>${esc(Q.prompt)}</dt><dd>${ansHtml(Q, Q.correct)}</dd></div>`).join('')}</dl></details>`;
    return hud() + `<div class="esc-stage"><section class="esc-a card"><p class="esc-open" tabindex="-1" id="ct">${t('roomDone')}</p><p class="esc-cluetext">${R.clueFull ? '' : t('clueLead', R.digit.length)}${esc(R.clue)}</p>${recap}</section>
      <div class="esc-docs">${docsFor(R, R.clueDocs, null, !R.clueDocs || R.clueDocs.includes('rules'))}</div><div class="esc-b">${b}</div></div>`;
  }


  // ----- Route 18 v1.2 puzzles (only with V12) -----
  const LOCK_C = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>';
  const LOCK_O = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path class="sh" d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>';
  const v12Reader = i => (i % 2 ? [t('v12SideR'), t('v12SideL')] : [t('v12SideL'), t('v12SideR')]); // the reader swaps every case: links, rechts, links, rechts
  // Review 18 Dec 2026 (beloning en betrokkenheid): on every escape screen one short line says where the pair is, what it just reached and what comes next.
  function v12NextLine() {
    const r = run(), i = r.ri + 1, n = L.rooms.length, R = room(), v = S.view, role = `<span class="v12-role">${esc(t('v12Lezer', v12Reader(r.ri)[0]))}</span>`;
    let x = '', withRole = false;
    if (v === 'intro') { x = r.rcq === 'ask' ? t('v12RecallNext', i) : t('v12NextIntro', i, n); withRole = true; }
    else if (v === 'q') { const Q = ques(), q = r.q, last = r.qi === stdQs(R).length - 1; withRole = true;
      x = Q.bonus ? t('v12NextBonus') : q && q.state === 'done' ? (last ? t('v12NextDone2', i) : t('v12NextDone1', i)) : (r.qi === 0 ? t('v12NextQ1', i) : t('v12NextQ2', i)); }
    else if (v === 'clue') x = r.ri === n - 1 ? t('v12NextNoteLast') : t('v12NextNote', i, n, L.rooms[r.ri + 1].title);
    else if (v === 'lock') x = t('v12NextLock');
    else if (v === 'call') { x = t('v13NextCall'); withRole = true; }
    return x ? `<p class="v12-next" id="v12next">${withRole ? role + (V13 ? v13JokerChip(r) : '') : ''}<span>${esc(x)}</span>${V13 ? v13Clock() : ''}</p>${V13 ? v13Pace() : ''}` : '';
  }
  const v12Prog = k => `<div class="v12-prog" role="img" aria-label="${esc(t('v12ProgSr', k, L.rooms.length))}">${L.rooms.map((x, i) => `<i class="${i < k ? 'done' : ''}${i === k - 1 && run().fx === 'intro' ? ' new' : ''}"></i>`).join('')}</div>`;
  const v12Kind = Q => V12 && (Q.type === 'sort' || Q.type === 'spot');
  const bucketLabel = (Q, b) => (Q.buckets.find(x => x[0] === b) || [b, b])[1];
  const sortWant = Q => Q.items.map(([i]) => i + '-' + Q.correct[i]).sort();
  const sortVal = q => Object.keys(q.sorted || {}).sort().map(i => i + '-' + q.sorted[i]).sort();
  // The sort puzzle: one native radio group per item (arrow keys inside a group, Tab between groups); the choices stay after a wrong answer.
  // The marks of "Toon wat nog niet klopt" (only after one wrong answer, once the pair asked): from the first answer, never live, so changing a row
  // shows nothing new. Sort: the rows that were wrong. Spot: the taps that were no error and the errors already found. `target`: the first marked part.
  function v12Marks(Q, q, any) {
    if (!(any || (q.state === 'retry' && q.spot)) || q.first === undefined) return null;
    const first = [].concat(q.first), wrong = new Set(), found = new Set();
    if (Q.type === 'sort') { const had = Object.fromEntries(first.map(c => { const i = String(c).lastIndexOf('-'); return [c.slice(0, i), c.slice(i + 1)]; })); Q.items.forEach(([i]) => { if (had[i] !== Q.correct[i]) wrong.add(i); }); }
    else first.forEach(id => (Q.correct.includes(id) ? found : wrong).add(id));
    const at = [...wrong][0] || [...found][0] || (Q.type === 'sort' ? Q.items[0][0] : Q.lines[0][0]);
    return { wrong, found, target: (Q.type === 'sort' ? 'si-' : 'sl-') + at };
  }
  function v12Sort(Q, q, lock) {
    const form = v13Form(Q, q, lock); if (form) return form; // v1.3: swipe cards or the time line for the first answer; the rows below to check or correct it
    const cls = (Q.layout === 'kalender' || Q.layout === 'lijn' ? ' v12-kal' : Q.layout === 'kaarten' ? ' v12-cards' : '') + (Q.layout !== 'kaarten' && Q.items.every(it => String(it[1]).length <= (V13 ? (Q.layout === 'veeg' ? 80 : 56) : 40)) ? ' v12-rows' : ''), M = v12Marks(Q, q);
    const items = Q.items.map(([id, x], n) => `<fieldset class="v12-item${M && M.wrong.has(id) ? ' no' : ''}" id="si-${esc(id)}" tabindex="-1"><legend>${Q.layout === 'kaarten' ? `<b>${n + 1}</b>` : ''}${esc(x)}${M && M.wrong.has(id) ? `<span class="v12-res">${t('v12NotYet')}</span>` : ''}</legend><div class="opts">`
      + Q.buckets.map(([b, lab]) => { const on = (q.sorted || {})[id] === b; return `<label class="opt${on ? ' on' : ''}"><input type="radio" name="s-${esc(id)}" value="${esc(b)}" data-sort="${esc(id)}" ${on ? 'checked' : ''} ${lock ? 'disabled' : ''}><span>${esc(lab)}</span></label>`; }).join('') + '</div></fieldset>').join('');
    return `${V13 && Q.layout === 'veeg' && v13Ask(q) ? `<p class="v13-rev" id="v13rev" tabindex="-1">${esc(t('v13VeegRev'))}</p>` : ''}<div class="v12-sort${cls}" role="group" aria-label="${esc(Q.prompt)}">${items}</div>${q.sortErr ? `<p class="err" role="alert" id="sorterr">${t('v12SortNeed')}</p>` : ''}${v13Ask(q) ? v13Conf('sort-ok', lock) : `<div class="row"><button class="btn esc-go" data-act="sort-ok" ${lock ? 'disabled' : ''}>${t('check')}</button></div>`}`;
  }
  const docHead = D => `<div class="v12-doc-h"><h3>${esc(D.title)}</h3>${D.from ? `<span>${esc(D.from)}</span>` : ''}</div>`;
  // The spot puzzle: the document's lines are toggle buttons (aria-pressed) with their number; the number of errors is always in view.
  function v12Spot(Q, q, lock) {
    const D = Q.head || {}, picked = q.picked || [], n = Q.correct.length, M = v12Marks(Q, q);
    const mk = id => !M ? ['', ''] : M.wrong.has(id) ? [' no', t('v12NotErr2')] : M.found.has(id) ? [' ok', t('v12Found')] : ['', ''];
    const lines = Q.lines.map(([id, x], i) => { const [c, m] = mk(id); return `<button class="v12-line${c}" id="sl-${esc(id)}" data-act="spot" data-v="${esc(id)}" aria-pressed="${picked.includes(id)}" ${lock ? 'aria-disabled="true"' : ''}><span class="v12-ln">${i + 1}</span><span class="v12-tx">${esc(x)}${m ? `<span class="v12-res">${m}</span>` : ''}</span></button>`; }).join('');
    return `<section class="v12-doc v12-${esc(D.kind || 'doc')}" aria-label="${esc(D.title || Q.prompt)}">${D.title ? docHead(D) : ''}<div class="v12-spot" role="group" aria-label="${esc(Q.prompt)}">${lines}</div>`
      + `<p class="v12-count" id="spotn" role="status">${esc(t('v12SpotN', picked.length, n))}</p></section>${q.spotErr ? `<p class="err" role="alert" id="spoterr">${t('v12SpotNeed')}</p>` : ''}${v13Ask(q) ? v13Conf('spot-ok', lock) : `<div class="row"><button class="btn esc-go" data-act="spot-ok" ${lock ? 'disabled' : ''}>${t('check')}</button></div>`}`;
  }
  // After the answer: every item or line with its result (right first time, right later or shown after two wrong answers).
  function v12Result(Q, q) {
    // An item's optional third field is its short name for this list (a long card is not repeated in full: less to read after the answer).
    if (Q.type === 'sort') return `<ul class="v12-sort v12-resl">${Q.items.map(([id, x, s]) => { const want = Q.correct[id], had = (q.sorted || {})[id], ok = had === want;
      return `<li class="v12-item ${ok ? 'ok' : 'no'}"><b>${esc(s || x)}</b>: ${esc(bucketLabel(Q, want))}${ok ? '' : `<span class="v12-res">${esc(t('v12Wrong', bucketLabel(Q, want)))}</span>`}</li>`; }).join('')}</ul>`;
    const picked = q.picked || [];
    return `<ol class="v12-spot v12-resl">${Q.lines.map(([id, x]) => { const err = Q.correct.includes(id), tap = picked.includes(id);
      return err || tap ? `<li class="v12-line ${err === tap ? 'ok' : 'no'}"><span class="v12-tx">${esc(x)}</span><span class="v12-res">${esc(err ? (tap ? t('v12Found') : t('v12Missed')) : t('v12NotErr'))}</span></li>` : ''; }).join('')}</ol>`;
  }
  // v1.2: after the answer the sources are one tap away (a closed "Bronnen"), so the card asks less reading; sourceNone stays a line.
  const v12Src = Q => Q.sources && Q.sources.length ? `<details class="esc-src v12-src"><summary>${t('v12Sources', Q.sources.length)}</summary><p>${Q.sources.map(srcLink).filter(Boolean).join('; ')}</p></details>` : srcLine(Q);
  const v12After = Q => `<div class="v12-after" aria-label="${esc(Q.afterLabel || 'Chat')}">${Q.after.map(([who, name, x]) => `<p class="${who === 'me' ? 'me' : ''}">${name ? `<b>${esc(name)}</b>` : ''}${esc(x)}</p>`).join('')}</div>`;
  // The tally after a wrong answer: how many items are right (sort), or which part of the errors was found (spot).
  function v12Tally(Q, q, v) {
    if (Q.type === 'sort') { const want = sortWant(Q); return t('v12Of', v.filter(x => want.includes(x)).length, Q.items.length); }
    if (Q.type === 'spot') { const hit = v.filter(x => Q.correct.includes(x)).length; return t('v12SpotTally', hit, Q.correct.length, v.length - hit); }
    return '';
  }
  // Ahead of the guide time for this case? Then the bonus puzzle is offered. guideAt: minutes from the start of the escape (the prologue).
  // up to 30 s per Weet je nog? does not count for the bonus offer
  const v12Lead = () => elapsed() - ((run() && run().rcSec) || 0);
  const v12Ahead = () => { const g = L.guideAt && L.guideAt[run().ri]; return !!g && v12Lead() <= g * 60 - (L.bonusLeadSec || 0); };
  const ICONS = { wegwijzer: '<path d="M12 21V3M12 5h7l2 2.5L19 10h-7M12 12H5l-2 2.5L5 17h7"/>', oog: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    pen: '<path d="M4 20l1.2-4.6L16.5 4.1a2.1 2.1 0 0 1 3 3L8.2 18.4z"/><path d="M14.5 6.1l3 3M4 20h16"/>', pet: '<path d="M2 9l10-4.5L22 9l-10 4.5z"/><path d="M6 11v4.5c3.5 2.6 8.5 2.6 12 0V11M22 9v5.5"/>' };
  const ICON_NL = { wegwijzer: 'wegwijzer', oog: 'oog', pen: 'pen', pet: 'studentenpet' };
  const icon = k => `<span class="v12-ic"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[k] || ''}</svg><span class="sr">tekening: ${esc(ICON_NL[k] || k)}</span></span>`;
  function viewPro() {
    const P = L.prologue;
    return `<header class="top">${brand()}</header><section class="card v12-pro"><p class="eyebrow">${esc(P.kicker || '')}</p><h1 id="proh" tabindex="-1">${esc(P.title)}</h1>${P.story.map(x => `<p>${esc(x)}</p>`).join('')}${V13 ? v13Goals('pro') : ''}
      <dl>${P.blocks.map(([k, x]) => `<div><dt>${esc(k)}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl><div class="row"><button class="btn esc-go big" data-act="pro-go" id="progo">${esc(P.button)}</button></div></section>`;
  }
  // The end of a case: the note (digit, drawing, line), "Dit neem je mee" and, for a pair ahead of the guide time, the bonus puzzle.
  function viewNote() {
    const r = run(), R = room(), i = r.ri, last = i === L.rooms.length - 1, b = r.bonus[i], noteT = (v13Short(R) && (R.v13 || {}).noteShort) || R.note;
    const note = `<div class="v12-note${r.fx === 'note' ? ' stamp' : ''}" id="briefje" role="img" aria-label="${esc(t('v12Note') + ': ' + t('v12Digit', R.digit) + '. ' + noteT)}">${icon(R.icon)}<b class="v12-dg" aria-hidden="true">${esc(R.digit)}</b><p aria-hidden="true">${esc(noteT)}</p></div>`;
    const offer = b === 'offer' ? `<section class="card v12-bonus" id="bonus" aria-labelledby="bonush"><h2 class="h3" id="bonush">${t('v12BonusH')}</h2><p>${t('v12BonusText')}</p><div class="row"><button class="btn esc-go" data-act="bonus-go" id="bonusgo">${t('v12BonusGo')}</button><button class="btn ghost" data-act="bonus-skip">${t('v12BonusSkip')}</button></div></section>` : '';
    const html = hud() + `<div class="esc-stage nodocs${r.fx === 'note' ? ' v12-enter' : ''}"><section class="esc-a card v12-closed"><p class="esc-open" tabindex="-1" id="ct">${t('roomDone')}</p>${note}${V13 ? v13Said(R) + v13NoteGoal(R) : ''}${R.remember ? `<p class="esc-plain"><b>${t('remember')}</b>${esc(R.remember)}</p>` : ''}${V13 ? v13ScamCard(R) : ''}${V13 && v13ScamOpen(R) ? '' : offer}
      ${b === 'offer' || (V13 && v13ScamOpen(R)) ? '' : `<div class="row"><button class="btn esc-go" data-act="next-room" id="nextroom">${last ? t('toLock') : t('nextRoom')}</button></div>`}</section></div>`;
    r.fx = ''; return html;
  }
  // The cabinet: the notes in the order of play, the planner of the decanaat and the note on the cabinet; the wheels are the lock's own fields.
  function viewKast() {
    const r = run(), K = L.kast, code = lockCode(), kept = r.lockVals || [];
    const notes = `<ul class="v12-notes" aria-label="${t('v12Notes')}">${L.rooms.map((R, i) => `<li>${icon(R.icon)}<b class="v12-dg">${r.digits[i] != null ? esc(R.digit) : '?'}</b><small>${esc(R.title)}</small></li>`).join('')}</ul>`;
    const plan = `<section class="v12-doc v12-planner" aria-label="${esc(K.planner.title)}">${docHead(K.planner)}<ol>${K.planner.rows.map(([ic, x]) => `<li>${icon(ic)}<span>${esc(x)}</span></li>`).join('')}</ol></section>`;
    const inputs = code.split('').map((x, i) => `<label class="esc-digit" for="d${i}">${t('digitN', i + 1)}<input id="d${i}" inputmode="numeric" maxlength="2" autocomplete="off" data-dial="${i}" value="${esc(kept[i] || '')}"></label>`).join('');
    const playOrder = L.rooms.map(R => R.digit).join(''), err = r.lockErr ? (r.lockLast === playOrder ? K.wrongPlay : K.wrongOther) : '';
    return hud() + `<div class="esc-stage"><section class="esc-a card"><h2 tabindex="-1" id="lt">${t('lockTitle')}</h2><p class="esc-cluetext">${esc(K.intro)}</p>${notes}<p class="v12-kastnote">${esc(t('v12Kast'))} ${esc(K.note)}</p>
      <form data-form="lock" novalidate><div class="esc-dial" role="group" aria-label="${t('lockGroup')}">${inputs}</div>${err ? `<p class="err" role="alert" id="lockerr">${esc(err)}</p>` : ''}<div class="row"><button class="btn esc-go big" type="submit">${t('lockOpen')}</button></div></form>
      ${r.lockTries >= 3 ? `<p>${esc(K.found)} <b class="t-url">${esc(code)}</b></p>` : ''}</section><div class="esc-docs">${plan}</div></div>`;
  }
  // ?speeltest=1: a card for the supervisor of the play test. Nothing of it is sent or stored.
  function playCard(r) {
    const mins = s => s == null ? '-' : (Math.round(s / 6) / 10).toString().replace('.', ',');
    return `<section class="card esc-wide v12-play" id="speeltest"><h2 class="h3">${t('v12PlayH')}</h2><p class="note">${t('v12PlayNote')}</p><table><thead><tr><th scope="col">${t('v12PlayZaak')}</th><th scope="col">${t('v12PlayMin')}</th><th scope="col">${t('v12PlayBonus')}</th></tr></thead><tbody>`
      + L.rooms.map((R, i) => `<tr><td>${i + 1}. ${esc(R.title)}</td><td>${mins(r.roomSec[i])}</td><td>${r.bonus[i] === 'done' ? 'ja' : r.bonus[i] === 'skip' ? 'overgeslagen' : r.bonus[i] === 'offer' ? 'aangeboden' : 'niet aangeboden'}</td></tr>`).join('')
      + `</tbody></table><p>${t('v12PlayKast')}: <b>${mins(r.kastSec)}</b> min · ${t('v12PlayStars')}: <b>${fmtPts(v12Pts(r))}</b> in ${r.done} · ${t('v12PlayHints')}: <b>${r.hints}</b> · ${t('v12PlayWrong')}: <b>${Math.max(0, (r.lockTries || 0) - (r.kastSec != null ? 1 : 0))}</b></p>${BS && BS.last ? `<p id="speelboss">${esc(t('bxPlay', BS.last.startSec, BS.last.sec, BS.last.score, BS.last.right, BS.last.wrong, BS.last.beaten))}</p>` : ''}</section>`;
  }

  function viewLock() {
    if (V12 && L.kast) return viewKast();
    const r = run(), code = lockCode();
    const kept = r.lockVals || [];
    const inputs = code.split('').map((x, i) => `<label class="esc-digit" for="d${i}">${t('digitN', i + 1)}<input id="d${i}" inputmode="numeric" maxlength="2" autocomplete="off" data-dial="${i}" value="${esc(kept[i] || '')}"></label>`).join('');
    const list = L.rooms.map((R, i) => `<li><span>${esc(t('roomItem', i + 1, R.title))}</span><b>${r.lockTries >= 3 ? esc(R.digit) : t('nDigits', R.digit.length)}</b></li>`).join('');
    return hud() + `<section class="card"><h2 tabindex="-1" id="lt">${esc((L.lock && L.lock.title) || t('lockTitle'))}</h2><p class="esc-cluetext">${esc((L.lock && L.lock.intro) || t('lockIntro'))}</p>
      <form data-form="lock" novalidate><div class="esc-dial" role="group" aria-label="${t('lockGroup')}">${inputs}</div>
      ${r.lockErr ? `<p class="err" role="alert" id="lockerr">${t('lockErr')}</p>` : ''}<div class="row"><button class="btn esc-go big" type="submit">${t('lockOpen')}</button></div></form>
      ${r.lockTries >= 3 ? `<p>${t('lockFound')}</p>` : ''}<ul class="esc-found">${list}</ul></section>`;
  }

  // The pair stops before the lock is open (time is up): type the digits they have, or go straight on to the end check and the plan.
  function viewStop() {
    if (V13 && run().timeOut) return v13TimeView();
    const r = run(), code = lockCode(), pre = []; let pos = 0;
    L.rooms.forEach((R, i) => { for (const ch of R.digit) pre[pos++] = r.digits[i] != null ? ch : ''; });
    const inputs = code.split('').map((x, i) => `<label class="esc-digit" for="d${i}">${t('digitN', i + 1)}<input id="d${i}" inputmode="numeric" maxlength="2" autocomplete="off" data-dial="${i}" value="${esc(r.lockErr && r.lockVals ? r.lockVals[i] || '' : pre[i])}"></label>`).join('');
    return hud() + `<section class="card esc-stopv"><h2 tabindex="-1" id="stoph">${t('pStopH')}</h2><p class="esc-cluetext">${L.check ? t('pStopLead2') : t('pStopLead2NoCheck')}</p>
      <!-- E18-P1 (R5 1b): no code field in the stop window --><div class="row"><button class="btn esc-go" data-act="p-skip" id="pskip">${L.check ? t('pStopSkip') : t('pStopSkipNoCheck')}</button><button class="btn ghost" data-act="p-back">${t('pStopBack')}</button></div></section>`;
  }

  // Plan slip "Mijn volgende stap" (optional lesson data `slip`). Pupils fill the paper slip in; the end screen shows its fields as a read-only reminder, or with
  // `slip.screen: true` as plain inputs that exist only in this page's memory: no form, no name, no autocomplete, never logged, never stored, never in the URL.
  const slipLines = f => f.lines == null ? 1 : f.lines;
  const slipLabel = f => esc(f.label) + (f.hint ? ` <small class="slip-hint">${esc(f.hint)}</small>` : '');
  function slipCard(r) {
    const S = L.slip; if (!S) return '';
    const head = `<h2 class="h3">${esc(S.title)}</h2>${S.intro ? `<p>${esc(S.intro)}</p>` : ''}`;
    if (S.screen) {
      const inputs = S.fields.map((f, i) => {
        const v = esc(r.slipDraft[i] || ''), at = `id="slip-in-${i}" data-slip="${i}" maxlength="300" autocomplete="off" autocapitalize="off" spellcheck="false"`;
        return `<label class="field" for="slip-in-${i}">${i + 1}. ${slipLabel(f)}${slipLines(f) > 1 ? `<textarea ${at} rows="${Math.min(slipLines(f), 4)}">${v}</textarea>` : `<input ${at} type="text" value="${v}">`}</label>`;
      }).join('');
      return `<section class="card esc-wide slip-card" id="slipcard"><div class="slip-body">${head}<p class="slip-note"><b>${t('slipScreenNote')}</b> ${t('slipScreenMore')}</p><div class="slip-fields">${inputs}</div>${S.footer ? `<p class="note">${esc(S.footer)}</p>` : ''}</div></section>`;
    }
    return `<section class="card esc-wide slip-card" id="slipcard"><div class="slip-body">${head}<p><b>${S.paper ? esc(S.paper) : t('slipPaper')}</b> ${t('slipPaperMore')}</p><ol class="esc-talk slip-read">${S.fields.map(f => `<li>${slipLabel(f)}${f.choices ? `<small class="slip-hint">${esc(choiceText(f))}</small>` : ''}</li>`).join('')}</ol>${S.footer ? `<p class="note">${esc(S.footer)}</p>` : ''}</div></section>`;
  }
  // Topic wish on the end screen (persona QA m6): the lesson's own list (optional lesson field `wishes`, topic ids from LOG.WISHES) or a default that
  // spans the whole series (study choice, student finance, housing, work, tax, health insurance, money), never only money and insurance. "anders" is always last.
  const WISH_DEFAULT = ['studiekeuze', 'studiefinanciering', 'wonen', 'werk', 'belasting', 'zorgverzekering', 'budget'];
  const wishList = () => { const own = Array.isArray(L.wishes) ? L.wishes.filter(w => LOG.WISHES.includes(w) && w !== 'anders') : [];
    return Array.from(new Set(own.length ? own : WISH_DEFAULT)).concat('anders'); };
  // The lock opened (persona QA m5): a short "Het slot is open!" moment before the end check, never a jump straight into it. It moves on by itself
  // after OPEN_MS, or at once with the button.
  const OPEN_MS = 2000;
  let openTimer = 0;
  function viewOpen() {
    const code = lockCode();
    // v1.1 (B10): the rank card, the button after the scene (fx). The wheels roll shapes to a star: no digits, never the code (pairs nearby can look).
    if (ACC) { const r = run(), rk = rankOf(r.first, r.done) || 'brons', play = !RM() && fxFor !== r.openAt && now() - (r.openAt || 0) < 600;
      const lock = play && /^\d{1,6}$/.test(code) ? `<div class="r18-lock" aria-hidden="true"><svg class="r18-shk" viewBox="0 0 200 240" fill="none"><path d="M56 122V76a44 44 0 0 1 88 0v46" stroke="#8e9ca2" stroke-width="21"/><path d="M50 118V76a50 50 0 0 1 50-50" stroke="#fff8" stroke-width="4"/></svg><div class="r18-dial">${('<i><b>' + [...'●◆▲■✦●◆▲■✦●◆▲■✦●★●'].join('\n') + '</b></i>').repeat(code.length)}</div></div>` : '';
      return `<header class="top">${brand()}</header><section class="esc-win esc-opened esc-accopen r18-open ${play ? 'play' : 'done'}" id="r18scene"><div class="r18-vault r18-${rk}"><i class="r18-glow"></i>
        <h1 class="esc-open-h" id="openh" tabindex="-1">${t('won')}</h1><div class="r18-stack">${lock}${play ? '<b class="r18-fx" aria-hidden="true"></b>' : ''}${rankCard(r, play)}</div><p class="lead">${t('accOpenLead')}</p>${V13 && !CY ? v13Reveal(r) : ''}${bossOK(r) ? `<p class="bx-openline" id="bossopen">${esc(bossFix(r) < bossSec('minSec', 30) ? t('bxOpenSkip') : t('bxOpenLine', bossFix(r)))}</p>` : ''}
        ${v13SpoedOn(r) ? `<div class="v13-spo"><p><b>${esc(X13.spoed.h)}!</b> ${esc(X13.spoed.lead)}</p></div>` : ''}<div class="row">${v13SpoedOn(r) ? `<button class="btn esc-go big" data-act="spoed-go" id="spoedgo" ${now() - (r.openAt || 0) >= openMs() ? '' : 'hidden'}>${esc(X13.spoed.go)}</button>` : ''}<button class="btn ${v13SpoedOn(r) ? 'ghost' : 'esc-go big'}" data-act="open-next" id="opennext" ${now() - (r.openAt || 0) >= openMs() ? '' : 'hidden'}>${t('pStopSkip')}</button></div><p class="sr" role="status" id="rankann"></p></div></section>`; }
    return `<header class="top">${brand()}</header><section class="esc-win esc-opened"><div class="esc-lockbig" aria-hidden="true">${code.split('').map(x => `<i>${esc(x)}</i>`).join('')}</div>
      <h1 class="esc-open-h" id="openh" tabindex="-1">${t('won')}</h1><p class="lead">${t('openLead')}</p><div class="row"><button class="btn esc-go big" data-act="open-next" id="opennext">${t('pStopSkip')}</button></div></section>`;
  }
  function openTick() {
    if (S.view !== 'open') return fxStop(); if (!ACC || !S.run) return; const r = S.run, b = $('opennext'); sceneStart();
    clearTimeout(annT); annT = setTimeout(() => { const a = $('rankann'), k = rankOf(r.first, r.done); if (a && k) a.textContent = t('accRankSay', t('accRank')[k].toLowerCase(), V12 ? v12Pts(r) : r.first, r.done); }, RM() ? 400 : 1300);
    if (b && b.hidden) { clearTimeout(openTimer); openTimer = setTimeout(openShow, Math.max(0, openMs() - (now() - (r.openAt || 0)))); }
  }
  function openShow() { const x = $('opennext'); if (S.view !== 'open' || !x || !x.hidden) return; x.hidden = false; const sp = $('spoedgo'); if (sp) sp.hidden = false; (sp || x).focus({ preventScroll: true }); if (x.getBoundingClientRect().bottom > innerHeight) x.scrollIntoView({ block: 'nearest' }); }
  // fx: only transform and opacity move, nothing loops; with prefers-reduced-motion nothing moves.
  const RM = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches), SCENE_MS = 3450, openMs = () => OPEN_MS_ACC != null ? OPEN_MS_ACC : RM() ? 1500 : SCENE_MS, $ = id => document.getElementById(id);
  let fx = null, fxFor = 0, annT = 0;
  function fxStop() { if (fx) { cancelAnimationFrame(fx.raf); fx.t.forEach(clearTimeout); ['pointerdown', 'keydown'].forEach(e => document.removeEventListener(e, fx.skip)); fx = null; } }
  // The scene (timeline in the CSS); the stars count on their animationstart. A tap, Enter, Space or Esc shows the end state.
  function sceneStart() {
    const sc = $('r18scene'); if (!sc || !sc.classList.contains('play')) return fxStop(); if (sc.dataset.on) return; sc.dataset.on = 1; fxStop();
    const f = fx = { t: [] }, r = run(), cnt = sc.querySelector('.r18-cnt'); let n = 0;
    sc.querySelectorAll('.r18-dial i').forEach((w, i) => { const k = 16, d = 520 + 90 * i, s = 150 + 60 * i; w.style.setProperty('--wl', s + d - 60 + 'ms');
      w.firstChild.animate([{ transform: `translateY(${-2.25 * (k - 8 - 2 * i)}em)` }, { transform: `translateY(${-2.25 * k}em)` }], { duration: d, delay: s, easing: 'cubic-bezier(.2,.75,.3,1.06)', fill: 'both' }); });
    sc.querySelectorAll('.esc-rank-stars .on').forEach((x, i) => { x.style.animationDelay = 2280 + 58 * i + 'ms'; });
    let hh = 0; sc.addEventListener('animationstart', e => { if (e.animationName !== 'r18star' || !cnt) return; if (e.target.closest('.half') && ++hh % 2) return; cnt.style.setProperty('--n', ++n); }); // v1.2: two half stars count one up
    burst(sc); f.t.push(setTimeout(() => { fxStop(); fxFor = r.openAt; sc.querySelectorAll('.r18-lock, .r18-fx').forEach(x => x.remove()); }, SCENE_MS));
    f.skip = e => { if (fx !== f || (e.key && !['Enter', ' ', 'Escape'].includes(e.key)) || (e.target.closest && e.target.closest('#opennext, #spoedgo'))) return; e.preventDefault(); sceneDone(); }; // no mousedown: the focus stays on the button
    ['pointerdown', 'keydown'].forEach(e => document.addEventListener(e, f.skip));
  }
  function sceneDone() { // the end state at once
    const sc = $('r18scene'), c = $('rankcard'); fxStop(); if (S.run) fxFor = S.run.openAt; if (!sc || !sc.classList.contains('play')) return;
    sc.classList.replace('play', 'done'); sc.querySelectorAll('.r18-lock, .r18-fx').forEach(x => x.remove()); if (c) c.classList.remove('anim'); clearTimeout(openTimer); openShow();
  }
  // The burst: 20 pieces in the colours of the rank, each one compositor animation, over in 1.5 s.
  function burst(sc) {
    const b = sc.querySelector('.r18-fx'), cs = getComputedStyle(sc.firstChild), R = Math.random, C = ['--m1', '--m2', '--m4'].map(k => cs.getPropertyValue(k).trim()).concat('#fff'); if (!b) return;
    for (let i = 0; i < 20; i++) { const e = document.createElement('i'), a = R() * 7, v = 110 + R() * 230, x = Math.cos(a) * v, y = Math.sin(a) * v * .8 - 70, s = 6 + R() * 7;
      e.style.background = C[i % 4]; e.style.width = s + 'px'; e.style.height = s * 1.6 + 'px'; b.appendChild(e);
      e.animate([{ transform: 'none', opacity: 1, easing: 'cubic-bezier(.1,.8,.3,1)' }, { transform: `translate(${x}px,${y}px) rotate(${R() * 360}deg)`, opacity: 1, offset: .35, easing: 'cubic-bezier(.5,0,1,1)' }, { transform: `translate(${x * 1.3}px,${y + 240}px) rotate(${R() * 900}deg)`, opacity: 0 }], { duration: 800 + R() * 400, delay: 1150, fill: 'forwards' }); }
  }
  // A star flies from the pill to the counter in the bar (from 480 px wide docked at the top while the bar is out of view), which pops and counts up.
  function starFly() {
    const r = run(), hs = $('hudstars'), src = document.querySelector('#stargot .r18-st'); if (!hs || !src) return;
    const hn = hs.querySelector('.r18-hn'), sb = src.getBoundingClientRect(), hb = hs.getBoundingClientRect(), out = hb.bottom < 6 || hb.top > innerHeight, fly = document.createElement('div'), o = { duration: 640, delay: 220, fill: 'both' }, up = [{ transform: 'translateY(-160%)' }, { transform: 'none' }];
    if (out && innerWidth < 480) return; // a phone: no counter at the top; the pill pops and the bar already has the number
    const gain = V12 && r.q && r.q.halfStar ? .5 : 1; hn.textContent = t('accOf', (V12 ? v12Pts(r) : r.first) - gain, r.done); if (out) { hs.classList.add('r18-mini'); hs.animate(up, 300); }
    const ti = hs.querySelector('.r18-st').getBoundingClientRect(), x = sb.left + sb.width / 2, y = sb.top + sb.height / 2;
    fly.className = 'r18-fly'; fly.innerHTML = '<i>' + (gain < 1 ? '<span class="r18-st half">' + starSvg + starSvg + '</span>' : starSvg) + '</i>'; fly.style.left = x + 'px'; fly.style.top = y + 'px'; document.body.appendChild(fly);
    fly.animate([{ transform: 'none' }, { transform: `translateX(${ti.left + ti.width / 2 - x}px)` }], Object.assign({ easing: 'cubic-bezier(.5,0,.7,1)' }, o));
    fly.firstChild.animate([{ transform: 'scale(.4)', opacity: 0 }, { transform: `translateY(${(ti.top + ti.height / 2 - y) * .55}px) scale(1.5) rotate(110deg)`, opacity: 1, offset: .45 }, { transform: `translateY(${ti.top + ti.height / 2 - y}px) scale(.8) rotate(216deg)`, opacity: 1 }], Object.assign({ easing: 'cubic-bezier(.3,.5,.5,1)' }, o)).finished.then(() => {
      fly.remove(); hn.textContent = t('accOf', V12 ? v12Pts(r) : r.first, r.done); hs.classList.remove('r18-pop'); void hs.offsetWidth; hs.classList.add('r18-pop');
      if (out) hs.animate(up.slice().reverse(), { duration: 280, delay: 1000 }).finished.then(() => hs.classList.remove('r18-mini'));
    }, () => fly.remove());
  }
  // A wrong answer: a short shake, no red flash.
  function shake(Q, v) { const el = Q.type === 'single' ? app.querySelector(`[data-act="pick"][data-v="${CSS.escape(String(v))}"]`) : app.querySelector(Q.type === 'multi' ? '.esc-cards' : Q.type === 'sort' ? '.v12-sort' : Q.type === 'spot' ? '.v12-spot' : '.esc-numrow'); if (el) el.animate([0, -7, 6, -4, 2, 0].map(x => ({ transform: `translateX(${x}px)` })), 280); }
  function openNext() { clearTimeout(openTimer); openTimer = 0; const r = run(); if (S.view !== 'open' || !r) return; S.view = 'check'; S.phase = 'end'; r.chkDraft = {}; render(); }
  function viewWin() {
    if (V13) return v13Win();
    const r = run(), code = lockCode(), A = r.chk.start, Z = r.chk.end;
    const rows = res => res ? formQs(res.form).filter(Q => !Q.control).map(Q => `<tr><th scope="row">${esc(Q.prompt)}</th><td data-h="${esc(t('colRight'))}">${esc(chkAns(Q))}</td><td data-h="${esc(t('colResult'))}">${res.ans[Q.id] === Q.correct ? t('ok') : t('wrong')}</td></tr>`).join('') : '';
    const xr = res => { const Q = res && formQs(res.form).find(x => x.control); return Q ? res.ans[Q.id] === Q.correct : null; }, xa = xr(A), xz = xr(Z), hi = x => !!x && x.score >= Math.ceil(0.75 * x.max); // E18-P1 (R1 1.3, 1.4)
    const strook = L.check && A && Z ? `<section class="card esc-wide" id="strook"><h2 class="h3">${t('strookH')}</h2><p>${esc(t('strookLine', hi(A), hi(Z), xa, xz))}</p></section>` : '';
    const chk = L.check && A && Z ? `<section class="card esc-wide"><h2 class="h3">${t('chkTitle')}</h2><p>${t('beforeAfter', A.score, A.max, Z.score, Z.max)}</p>${xa != null || xz != null ? `<p id="xline">${esc(t('ctlLine', xa, xz))}</p>` : ''}
      <table class="esc-chk-t"><thead><tr><th scope="col">${t('colQ')}</th><th scope="col">${t('colRight')}</th><th scope="col">${t('colResult')}</th></tr></thead><tbody>
      <tr><th colspan="3" scope="colgroup">${t('colBefore')}</th></tr>${rows(A)}<tr><th colspan="3" scope="colgroup">${t('colAfter')}</th></tr>${rows(Z)}</tbody></table></section>` : '';
    const take = `<section class="card esc-take esc-wide"><h2 class="h3">${t('takeTitle')}</h2><ul>${L.rooms.filter(R => remText(R)).map(R => `<li>${esc(remText(R))}</li>`).join('')}</ul></section>`;
    const talk = L.debrief && L.debrief.length ? `<section class="card esc-wide"><h2 class="h3">${t('talkTitle')}</h2><ul class="esc-talk">${L.debrief.map(p => `<li>${esc(p)}</li>`).join('')}</ul></section>` : '';
    const P = L.plan;
    let plan = '';
    if (P) {
      const out = r.plan ? `<div class="plan-out"><p class="plan-card" id="plancard" tabindex="-1">${esc(t('planCard', r.plan.when, r.plan.then) + (r.plan.within ? ' ' + t('withinCard', r.plan.within) : ''))}</p><p class="note">${t('planNote')}</p><div class="row"><button class="btn ghost" data-act="print-plan">${t('printPlan')}</button><button class="btn ghost" data-act="plan-again">${t('planAgain')}</button></div></div>`
        : `<form data-form="plan" class="esc-b" novalidate><fieldset><legend>${t('when')}</legend><div class="opts">${P.when.map((x, i) => `<label class="opt"><input type="radio" name="when" value="${i}"><span>${esc(x)}</span></label>`).join('')}</div></fieldset>
          <fieldset><legend>${t('then')}</legend><div class="opts">${P.then.map((x, i) => `<label class="opt"><input type="radio" name="then" value="${i}"><span>${esc(x)}</span></label>`).join('')}</div></fieldset>
          ${P.within ? `<fieldset><legend>${t('within')} ...</legend><div class="opts">${P.within.map((x, i) => `<label class="opt"><input type="radio" name="within" value="${i}"><span>${esc(x)}</span></label>`).join('')}</div></fieldset>` : ''}
          <label class="field" for="own">${t('own')} <small>${t('ownHelp')}</small><input id="own" name="own" maxlength="160" autocomplete="off"></label>
          ${r.planErr ? `<p class="err" role="alert">${esc(t('planErr'))}</p>` : ''}<div class="row"><button class="btn esc-go" type="submit">${t('makePlan')}</button></div></form>`;
      plan = `<section class="card esc-wide print-me"><h2 class="h3">${t('planTitle')}</h2><p>${esc(P.intro || t('planIntro'))}</p>${out}</section>`;
    }
    let fb = '';
    if (logActive()) {
      const row = (k, lab, lo, hi) => `<fieldset><legend>${lab}</legend><div class="taps" role="group">${[1, 2, 3, 4, 5].map(v => `<button class="tap" data-act="tap" data-k="${k}" data-v="${v}" aria-pressed="${r.fb[k] === v}" aria-label="${t('ofFive', v)}${v === 1 ? ', ' + lo : v === 5 ? ', ' + hi : ''}">${v}</button>`).join('')}</div><small class="note">1 = ${lo}, 5 = ${hi}</small></fieldset>`;
      const wish = `<fieldset class="wish"><legend>${t('wishQ')} <small>${t('wishOpt')}</small></legend><div class="wish-opts" role="group">${wishList().map(w => `<button class="tap wish-tap" data-act="wish" data-v="${w}" aria-pressed="${r.fb.wish === w}">${esc(t('wishes')[w])}</button>`).join('')}</div></fieldset>`;
      fb = r.fb.sent ? `<section class="card esc-wide" id="pfb" tabindex="-1"><p id="pfbmsg">${pfbMsg()}</p></section>`
        : `<section class="card esc-wide"><h2 class="h3">${t('pfbTitle')}</h2>${row('fun', t('fun'), t('funLo'), t('funHi'))}${row('learned', t('learned'), t('learnedLo'), t('learnedHi'))}<fieldset class="wish" id="hardq"><legend>${t('hardQ')} <small>${t('hardOpt')}</small></legend><div class="wish-opts" role="group">${HARDS.map(w => `<button class="tap wish-tap" data-act="hard" data-v="${w}" aria-pressed="${r.fb.hard === w}">${esc(t('hards')[w])}</button>`).join('')}</div></fieldset><p class="note" id="buddy">${t('buddy')}</p>${wish}
          <div class="row"><button class="btn" data-act="send-pfb" ${r.fb.fun && r.fb.learned ? '' : 'disabled'}>${t('send')}</button></div><p class="note">${t('pfbNote')}</p></section>`;
    }
    const skipped = r.stopped === 'skip';
    const head = `<h1 class="esc-won" tabindex="-1">${skipped ? t('roomsDone', L.rooms.filter((x, i) => r.digits[i] != null).length, L.rooms.length) : t('won')}</h1>${skipped ? `<p class="lead" id="stopnote">${t('wonStopNote')}</p>` : ''}`, rk = ACC && rankOf(r.first, r.done);
    return `<header class="top">${brand()}</header><section class="esc-win">${ACC ? `<div class="r18-vault r18-hero r18-${rk || 'goud'}">${rk ? '<i class="r18-glow"></i>' : ''}${head}${rankCard(r, false)}</div>`
      : (skipped ? '' : `<div class="esc-lockbig" aria-hidden="true">${code.split('').map(x => `<i>${esc(x)}</i>`).join('')}</div>`) + head}
      <dl class="esc-stats"><div><dt>${t('statHints')}</dt><dd>${r.hints}</dd></div><div><dt>${t('statFirst')} <small class="esc-stat-n">(${t('statFirstNote')})</small></dt><dd id="statfirst">${V12 ? esc(t('v12FirstLine', r.first, r.done)) : r.stopped ? t('statFirstOf', r.first, r.done) : r.first + '/' + nQ()}</dd></div></dl>
      ${bossWinCard()}${SPEELTEST ? playCard(r) : ''}${chk}${strook}${talk}${L.fast && L.fast.q ? `<section class="card esc-wide esc-quick" id="quick"><h2 class="h3">${t('quickH')}</h2><p>${esc(L.fast.q)}</p><p class="note">${t('quickNote')}</p></section>` : ''}${take}${plan}${slipCard(r)}${fb}${logActive() ? '' : `<div class="row"><button class="btn ghost" data-act="restart">${t('restart')}</button></div>`}</section>`;
  }

  // ===== E18 vormen v1 begin: source tools/lesfabriek/src/vormen/vormen.js, copied into each template by tools/lesfabriek/vormen.py sync (check: vormen.py check) =====
  // Interactive forms for the eindbaas and for lesson puzzles (concept-afwijking 11, 20 Dec 2026). Three views, each draws HTML and handles input:
  // - Veeg: a card that is swiped left or right (finger, mouse or pen; up and down still scroll), or one of two buttons, or an arrow key.
  // - Tijdlijn: cards on dated pins along a line. The next card without a place is "up": a tap on a pin puts it there. A tap on a card makes it up
  //   (to move it). With a mouse or pen, or a finger on a wide screen, a card can also be dragged onto a pin. Tab and Enter work too.
  // - Schuif: a number on a slider, with - and + buttons and the arrow keys (a native range input).
  // A view says nothing about points, time or events: the caller keeps the state (plain objects, saved as JSON) and decides what an answer is worth.
  // The data shapes are those of existing puzzle types, so a lesson puzzle can use a view and keep its event shape: Veeg and Tijdlijn are sort
  // (rows, buckets, correct; Veeg has two buckets), Schuif is a number (min, max, step, answer). No inline style attributes (CSP): positions are set
  // with the CSSOM after a render. Motion lasts 150 to 600 ms and never blocks a tap; with reduced motion nothing moves. No syntax newer than Chrome 90.
  const VORM = (() => {
    const RMv = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const ve = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const bare = el => { el.removeAttribute('id'); el.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); el.querySelectorAll('[tabindex]').forEach(x => x.removeAttribute('tabindex')); el.setAttribute('aria-hidden', 'true'); return el; };
    const replay = (el, k) => { if (!el || RMv()) return; el.classList.remove(k); void el.offsetWidth; el.classList.add(k); };
    let swallowUntil = 0; // a drag ends with a click on the card: that click is not a tap
    window.addEventListener('click', ev => { if (Date.now() < swallowUntil && ev.target.closest && ev.target.closest('[data-vl-card],[data-vf-card]')) { ev.stopPropagation(); ev.preventDefault(); } swallowUntil = 0; }, true);

    // ---------- Veeg ----------
    // o: { id: id of the card, head: HTML inside the card (the question with its own heading), act: data-act of the two buttons,
    //      left: [value, label, sign], right: [value, label, sign], hint: a line under the card ('' for none), hintWide: more of that line, shown only
    //      on a screen of 641 px or more (for the keyboard) }
    function swipeHtml(o) {
      const L = o.left, R = o.right;
      return `<div class="vf"><div class="vf-deck"><span class="vf-under vf-u2" aria-hidden="true"></span><span class="vf-under vf-u1" aria-hidden="true"></span>
        <div class="vf-card" id="${ve(o.id)}" data-vf-card="1"><span class="vf-tag vf-tl" aria-hidden="true"><b>${ve(L[2] || '←')}</b> ${ve(L[1])}</span><span class="vf-tag vf-tr" aria-hidden="true"><b>${ve(R[2] || '→')}</b> ${ve(R[1])}</span>${o.head}</div></div>
        ${o.hint ? `<p class="vf-hint">${ve(o.hint)}${o.hintWide ? `<span class="vf-wide"> ${ve(o.hintWide)}</span>` : ''}</p>` : ''}<div class="vf-btns"><button class="btn esc-go vf-b vf-bl" data-act="${ve(o.act)}" data-v="${ve(L[0])}"><span class="vf-ar" aria-hidden="true">←</span> ${ve(L[1])}</button><button class="btn esc-go vf-b vf-br" data-act="${ve(o.act)}" data-v="${ve(R[0])}">${ve(R[1])} <span class="vf-ar" aria-hidden="true">→</span></button></div></div>`;
    }
    const swipeSide = (card, dx) => { const vf = card.closest('.vf'), b = vf && vf.querySelector(dx > 0 ? '.vf-br' : '.vf-bl'); return b ? b.dataset.v : null; };
    function swipePaint(card, dx) {
      card.style.transform = dx ? `translateX(${dx.toFixed(1)}px) rotate(${(dx / 22).toFixed(2)}deg)` : '';
      const k = Math.min(1, Math.abs(dx) / Math.min((card.offsetWidth || 300) * 0.33, 140)), l = card.querySelector('.vf-tl'), r = card.querySelector('.vf-tr');
      if (l) l.style.transform = `scale(${dx < 0 ? k.toFixed(3) : 0})`; if (r) r.style.transform = `scale(${dx > 0 ? k.toFixed(3) : 0})`;
      card.classList.toggle('vf-armL', dx < 0 && k >= 1); card.classList.toggle('vf-armR', dx > 0 && k >= 1);
    }
    // swipeInit(root, pick): once per page. A sideways drag on a card in root moves and tilts it; past a third of its width (at most 140 px), or a
    // quick flick, it counts: pick(value of the button on that side, card). A shorter drag springs back.
    function swipeInit(root, pick) {
      let D = null;
      root.addEventListener('pointerdown', ev => {
        const card = ev.target.closest && ev.target.closest('[data-vf-card]'); if (!card || ev.button > 0 || !ev.isPrimary) return;
        D = { card, id: ev.pointerId, x: ev.clientX, y: ev.clientY, dx: 0, drag: false, vx: 0, lx: ev.clientX, lt: performance.now() };
      });
      root.addEventListener('pointermove', ev => {
        if (!D || ev.pointerId !== D.id) return; const dx = ev.clientX - D.x, dy = ev.clientY - D.y;
        if (!D.drag) { if (Math.abs(dy) > 16 && Math.abs(dy) > Math.abs(dx)) { D = null; return; } if (Math.abs(dx) < 10) return;
          D.drag = true; try { D.card.setPointerCapture(D.id); } catch (er) { /* the pointer is gone */ } D.card.classList.add('vf-drag'); }
        const t = performance.now(); D.vx = (ev.clientX - D.lx) / Math.max(1, t - D.lt); D.lx = ev.clientX; D.lt = t; D.dx = dx; swipePaint(D.card, dx); ev.preventDefault();
      });
      const up = ev => {
        if (!D || ev.pointerId !== D.id) return; const d = D; D = null; if (!d.drag) return; swallowUntil = Date.now() + 400;
        const w = d.card.offsetWidth || 300, go = Math.abs(d.dx) >= Math.min(w * 0.33, 140) || (Math.abs(d.vx) > 0.6 && Math.abs(d.dx) > 40 && d.vx * d.dx > 0);
        d.card.classList.remove('vf-drag');
        if (go && ev.type === 'pointerup') { const v = swipeSide(d.card, d.dx); if (v != null) { pick(v, d.card); return; } }
        d.card.classList.add('vf-back'); swipePaint(d.card, 0); setTimeout(() => d.card.classList.remove('vf-back'), 300);
      };
      root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
    }
    // swipeFly(card, v, ok): the card leaves to the side of the button with value v, from where it is now, with a sign for right or wrong (ok null: no sign, the answer
    // comes later, as in a puzzle of Route 18 v1.3). A copy
    // outside the app flies, so the next render does not cut it. Nothing with reduced motion.
    function swipeFly(card, v, ok) {
      if (!card || RMv()) return;
      const vf = card.closest('.vf'), br = vf && vf.querySelector('.vf-br'), right = !!br && br.dataset.v === String(v), r = card.getBoundingClientRect();
      const g = bare(card.cloneNode(true)); g.removeAttribute('data-vf-card'); g.classList.remove('vf-drag', 'vf-back', 'vf-armL', 'vf-armR');
      g.classList.add('vf-ghost', right ? 'vf-goR' : 'vf-goL', ok == null ? 'vf-plain' : ok ? 'vf-ok' : 'vf-no');
      g.style.left = r.left + 'px'; g.style.top = r.top + 'px'; g.style.width = r.width + 'px'; g.style.height = r.height + 'px';
      g.style.setProperty('--vf-from', card.style.transform || 'translateX(0)');
      if (ok != null) g.insertAdjacentHTML('beforeend', `<span class="vf-badge">${ok ? '✓' : '✗'}</span>`);
      document.body.appendChild(g); setTimeout(() => g.remove(), 650);
    }

    // ---------- Tijdlijn ----------
    // Q: { rows: [[id, text]], buckets: [[id, label]] in time order, correct: { row: bucket }, end: a label after the last pin ('' for none) }
    // st (the caller keeps it, JSON): { put: { row: bucket }, pick: the row that is up, or '' }. A pin may hold more than one card.
    const lineNext = (Q, st) => { const r = Q.rows.find(([id]) => !st.put[id]); return r ? r[0] : ''; };
    function lineState(Q, st) {
      st = st && typeof st === 'object' ? st : {}; st.put = st.put && typeof st.put === 'object' ? st.put : {};
      Object.keys(st.put).forEach(k => { if (!Q.rows.some(r => r[0] === k) || !Q.buckets.some(b => b[0] === st.put[k])) delete st.put[k]; });
      if (st.pick == null || (st.pick && !Q.rows.some(r => r[0] === st.pick))) st.pick = lineNext(Q, st);
      return st;
    }
    // o: { p: id prefix, act: data-act prefix ('-pick' and '-put' are added), T: { turn: text => HTML, pickOne, all, tray, trayEmpty, line, here, move } }
    function lineHtml(Q, st, o) {
      const T = o.T, put = st.put, pk = st.pick, row = id => Q.rows.find(r => r[0] === id) || [id, id], tray = Q.rows.filter(([id]) => !put[id]);
      const card = ([id, x], on) => `<li><button class="vl-card${pk === id ? ' up' : ''}${on ? ' on' : ''}" id="${o.p}c-${ve(id)}" data-act="${o.act}-pick" data-v="${ve(id)}" data-vl-card="${ve(id)}" aria-pressed="${pk === id}">${pk === id ? '<span class="vl-upm" aria-hidden="true">▶ </span>' : ''}${ve(x)}${on ? `<span class="sr"> (${ve(T.move)})</span>` : ''}</button></li>`;
      return `<div class="vl" id="${o.p}vl"><p class="vl-turn" id="${o.p}turn">${pk ? T.turn(row(pk)[1]) : tray.length ? ve(T.pickOne) : ve(T.all)}</p>
        <ul class="vl-tray" aria-label="${ve(T.tray)}">${tray.map(r => card(r, false)).join('') || `<li class="vl-none">${ve(T.trayEmpty)}</li>`}</ul>
        <ol class="vl-line" aria-label="${ve(T.line)}">${Q.buckets.map(([b, lab]) => `<li class="vl-slot" data-vl-slot="${ve(b)}"><button class="vl-pin" id="${o.p}s-${ve(b)}" data-act="${o.act}-put" data-v="${ve(b)}"><span class="vl-dot" aria-hidden="true"></span><span class="vl-date">${ve(lab)}</span>${pk ? `<span class="sr">: ${ve(T.here)}</span>` : ''}</button>
          <ul class="vl-here">${Q.rows.filter(([id]) => put[id] === b).map(r => card(r, true)).join('')}</ul></li>`).join('')}${Q.end ? `<li class="vl-slot vl-end"><span class="vl-pin vl-pinend"><span class="vl-dot" aria-hidden="true"></span><span class="vl-date">${ve(Q.end)}</span></span></li>` : ''}</ol></div>`;
    }
    // A tap on a card makes it up (a tap on the card that is up keeps it up). A tap on a pin puts the card that is up there; then the next card
    // without a place is up. Returns { row, to } after a move (to: the bucket), { row, to: null } after a card is up, or null when nothing changed.
    function lineAct(Q, st, kind, v) {
      if (kind === 'pick') { if (!Q.rows.some(r => r[0] === v)) return null; st.pick = v; return { row: v, to: null }; }
      if (kind === 'put') { if (!Q.buckets.some(b => b[0] === v) || !st.pick) return null; const row = st.pick; st.put[row] = v; st.pick = lineNext(Q, st); return { row, to: v }; }
      return null;
    }
    function lineCheck(Q, st) {
      const put = (st && st.put) || {}, all = Q.rows.every(([id]) => put[id]), wrong = Q.rows.filter(([id]) => put[id] && put[id] !== Q.correct[id]).map(r => r[0]);
      return { all, ok: all && !wrong.length, wrong };
    }
    // lineUpdate(Q, st, o, mv): draws the line again in place (no full render) and slides each card from where it was (FLIP). mv: lineAct's result.
    function lineUpdate(Q, st, o, mv) {
      const old = document.getElementById(o.p + 'vl'); if (!old) return null;
      const was = {}; old.querySelectorAll('[data-vl-card]').forEach(c => { was[c.dataset.vlCard] = c.getBoundingClientRect(); });
      const box = document.createElement('div'); box.innerHTML = lineHtml(Q, st, o); const nu = box.firstElementChild; old.replaceWith(nu);
      if (!RMv()) nu.querySelectorAll('[data-vl-card]').forEach(c => {
        const a = was[c.dataset.vlCard], b = c.getBoundingClientRect(); if (!a) return; const dx = a.left - b.left, dy = a.top - b.top; if (Math.abs(dx) + Math.abs(dy) < 2) return;
        c.style.transform = `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px)`; void c.offsetWidth; c.classList.add('vl-move'); c.style.transform = '';
        setTimeout(() => c.classList.remove('vl-move'), 420);
      });
      if (mv && mv.to) { replay(document.getElementById(o.p + 's-' + mv.to), 'vl-hit'); replay(document.getElementById(o.p + 'c-' + mv.row), 'vl-land'); }
      if (lineCheck(Q, st).all) replay(nu.querySelector('.vl-line'), 'vl-full');
      return nu;
    }
    // lineInit(root, drop): once per page. A card dragged onto a pin: drop(row, bucket). The pin under the pointer lights up. A finger drags only on a
    // wide screen (641 px or more); on a phone a finger taps (the page must still scroll).
    function lineInit(root, drop) {
      let D = null;
      root.addEventListener('pointerdown', ev => {
        const c = ev.target.closest && ev.target.closest('[data-vl-card]'); if (!c || ev.button > 0 || !ev.isPrimary) return;
        if (ev.pointerType === 'touch' && !(window.matchMedia && matchMedia('(min-width: 641px)').matches)) return;
        D = { c, id: ev.pointerId, x: ev.clientX, y: ev.clientY, drag: false, g: null, over: null };
      });
      root.addEventListener('pointermove', ev => {
        if (!D || ev.pointerId !== D.id) return; const dx = ev.clientX - D.x, dy = ev.clientY - D.y;
        if (!D.drag) { if (Math.abs(dx) + Math.abs(dy) < 8) return; D.drag = true; try { D.c.setPointerCapture(D.id); } catch (er) { /* the pointer is gone */ }
          const r = D.c.getBoundingClientRect(); D.g = bare(D.c.cloneNode(true)); D.g.classList.add('vl-ghost'); D.g.style.width = r.width + 'px'; D.ox = r.left - D.x; D.oy = r.top - D.y;
          document.body.appendChild(D.g); D.c.classList.add('vl-lift'); }
        D.g.style.left = (ev.clientX + D.ox) + 'px'; D.g.style.top = (ev.clientY + D.oy) + 'px';
        const el = document.elementFromPoint(ev.clientX, ev.clientY), s = el && el.closest ? el.closest('[data-vl-slot]') : null, ok = s && root.contains(s) && s.querySelector('[data-act]') ? s : null;
        if (ok !== D.over) { if (D.over) D.over.classList.remove('vl-over'); D.over = ok; if (ok) ok.classList.add('vl-over'); }
        ev.preventDefault();
      });
      const end = ev => {
        if (!D || ev.pointerId !== D.id) return; const d = D; D = null; if (!d.drag) return; swallowUntil = Date.now() + 400;
        d.g.remove(); d.c.classList.remove('vl-lift'); if (d.over) d.over.classList.remove('vl-over');
        if (d.over && ev.type === 'pointerup') drop(d.c.dataset.vlCard, d.over.dataset.vlSlot);
      };
      root.addEventListener('pointerup', end); root.addEventListener('pointercancel', end);
    }

    // ---------- Schuif ----------
    // Q: { min, max, step, answer, tol (0: only the exact answer is right), near (counts as close), unit, start (the slider starts here) }
    const sNum = (Q, v) => { const s = Number(Q.step) || 1, x = Math.round((Number(v) - Q.min) / s) * s + Q.min; return Math.max(Q.min, Math.min(Q.max, Number(x.toFixed(6)))); };
    const sStart = Q => sNum(Q, Q.start != null ? Q.start : (Q.min + Q.max) / 2);
    const sTxt = v => String(v).replace('.', ',');
    const sFmt = (Q, v) => sTxt(v) + (Q.unit ? ' ' + Q.unit : '');
    const sPct = (Q, v) => Math.max(0, Math.min(100, (sNum(Q, v) - Q.min) / ((Q.max - Q.min) || 1) * 100));
    // o: { p: id prefix, act: data-act prefix ('-step' is added), label: id of the heading that names the slider, T: { less, more } }
    function sliderHtml(Q, v, o) {
      v = v == null ? sStart(Q) : sNum(Q, v);
      return `<div class="vs" id="${o.p}vs"><p class="vs-val" aria-hidden="true"><b id="${o.p}val">${ve(sTxt(v))}</b>${Q.unit ? ` <span>${ve(Q.unit)}</span>` : ''}</p>
        <div class="vs-row"><button class="vs-step" id="${o.p}dec" data-act="${o.act}-step" data-v="-1" aria-label="${ve(o.T.less)}">−</button><input type="range" class="vs-range" id="${o.p}range" data-vs="1" min="${Q.min}" max="${Q.max}" step="${Number(Q.step) || 1}" value="${v}" aria-labelledby="${ve(o.label)}" aria-valuetext="${ve(sFmt(Q, v))}"><button class="vs-step" id="${o.p}inc" data-act="${o.act}-step" data-v="1" aria-label="${ve(o.T.more)}">+</button></div>
        <p class="vs-ends" aria-hidden="true"><span>${ve(sFmt(Q, Q.min))}</span><span>${ve(sFmt(Q, Q.max))}</span></p></div>`;
    }
    // sliderShow(Q, v, o): the number above the slider, the slider, its spoken value and its filled part; returns the value on the grid.
    function sliderShow(Q, v, o) {
      v = sNum(Q, v); const b = document.getElementById(o.p + 'val'), r = document.getElementById(o.p + 'range');
      if (b && b.textContent !== sTxt(v)) { b.textContent = sTxt(v); replay(b, 'vs-tick'); }
      if (r) { if (Number(r.value) !== v) r.value = String(v); r.setAttribute('aria-valuetext', sFmt(Q, v)); r.style.setProperty('--vs-k', sPct(Q, v).toFixed(2) + '%'); }
      return v;
    }
    const sliderStep = (Q, v, dir) => sNum(Q, (v == null ? sStart(Q) : Number(v)) + dir * (Number(Q.step) || 1));
    function sliderGrade(Q, v) { const d = Math.abs(sNum(Q, v) - Q.answer); return d <= (Number(Q.tol) || 0) + 1e-9 ? 'exact' : d <= (Number(Q.near) || 0) + 1e-9 ? 'near' : 'off'; }
    // The reveal after an answer: a small scale with the pair's value and the right one (the right one slides in from theirs).
    // o: { T: { mine, right } }. Place it after the render with sliderPlace(root).
    function sliderReveal(Q, v, o) {
      v = sNum(Q, v); const same = sliderGrade(Q, v) === 'exact';
      return `<div class="vs-rev" aria-hidden="true"><span class="vs-revbar"></span>${same ? '' : `<i class="vs-mark vs-mine" data-k="${sPct(Q, v).toFixed(2)}"><span>${ve(o.T.mine)}: ${ve(sTxt(v))}</span></i>`}<i class="vs-mark vs-true" data-k="${sPct(Q, Q.answer).toFixed(2)}" data-from="${sPct(Q, v).toFixed(2)}"><span>${ve(o.T.right)}: ${ve(sTxt(Q.answer))}</span></i></div>`;
    }
    function sliderPlace(root) {
      (root || document).querySelectorAll('.vs-range').forEach(r => { r.style.setProperty('--vs-k', ((r.value - r.min) / ((r.max - r.min) || 1) * 100).toFixed(2) + '%'); });
      (root || document).querySelectorAll('.vs-rev .vs-mark').forEach(m => {
        const to = m.dataset.k + '%', from = m.dataset.from;
        if (from == null || from === m.dataset.k || RMv()) { m.style.left = to; return; }
        m.style.left = from + '%'; void m.offsetWidth; m.classList.add('vs-slide'); m.style.left = to;
      });
    }
    return { swipeHtml, swipeInit, swipeFly, lineState, lineHtml, lineAct, lineCheck, lineUpdate, lineInit, sliderHtml, sliderShow, sliderStep, sliderGrade, sliderReveal, sliderPlace, sliderStart: sStart, sliderFmt: sFmt, sliderNum: sNum };
  })();
  // ===== E18 vormen v1 end =====
  // ----- Route 18 v1.2 eindbaas "Het spreekuur" (Olivier, 19 Dec 2026; pilotafwijking 4, A13). Only with the lesson field `boss`. -----
  // After the end check, for a pair that opened the cabinet: fast items against a clock: true or false (tf; ptf after the mail; as many true as
  // false, balanceTf), tap (options shuffled), sort and the fake mail. Start time, fixed at the open cabinet (r.bossSec): baseSec + perStarSec x the
  // route points, at most maxStartSec and the class time left then; under minSec: skipped. Review 19 Dec 2026, MOET 1: the deadline is the class
  // time plus the end check time (at most graceSec), never before the start of the first play plus its start time (classEndAt, bossBegin), so a
  // calm end check costs no boss time. Right: +rightSec up to the start time (capAtStart) and points x the streak (x2 from combo[0], x3 from
  // combo[1]). Wrong: -wrongTfSec (tf) or -wrongSec; the fix stays. The mail: own clock (mailSec), the main clock waits; all signs: +rightSec.
  // Queue done with beatMin helped: beaten, every second left a point; fewer: "De rij is klaar". Nothing is logged. Best score: localStorage
  // (try/catch); last play: window.E18_BOSS_SCORE. E18_BOSS_SEED: a fixed order (tests).
  // Forms (concept-afwijking 11, 20 Dec 2026), each only when the lesson data asks for it, so a boss without them (Verzekerd) plays as before:
  // boss.swipe: true or false is a card to swipe (VORM Veeg; the two buttons and the arrow keys do the same); item type line: cards on a time line
  // (VORM Tijdlijn, the data of sort), scored like sort; item type slider: a number on a slider (VORM Schuif): within tol right, within near
  // "Bijna" (half the points of a right answer, no time, the streak stays, counts as neither right nor wrong and not as helped), else wrong (-wrongSec).
  const BOSS = V12 && RAW.boss && Array.isArray(RAW.boss.items) && RAW.boss.mail ? RAW.boss : null;
  const BOSS_REC = 'e18-boss-best-' + RAW.slug;
  let BS = null;
  const bossOK = r => !!(BOSS && r && (CY || (r.kastSec != null && !r.stopped))); // cycli: every pair plays the boss, also without the cabinet
  const bossBase = r => { const B = BOSS, p = r && r.score ? r.score.pts : v12Pts(r); return Math.min(B.maxStartSec || 120, Math.round((B.baseSec || 60) + (B.perStarSec || 5) * (p || 0) + (CY && r ? r.cyX || 0 : 0))); };
  const bossSec = (k, d) => (BOSS && Number(BOSS[k]) > 0 ? Number(BOSS[k]) : d);
  const bossFix = r => r.bossSec != null ? r.bossSec : Math.max(0, Math.min(bossBase(r), (CY ? (cyBossEnd() - r.t0) / 1000 : LIMIT_MIN * 60) - (r.kastSec || 0))); // cycli: the boss ends with the board's end screen (cyBossEnd) // the start time, fixed at the open cabinet
  // MOET 1: the window after the end check is the class time left at the open cabinet (the uitloop is the end check time, at most graceSec)
  const kastAt = r => r.openAt || (r.t0 + (r.kastSec || 0) * 1000);
  const classEndAt = () => { const r = S.run; if (CY) return cyBossEnd(); /* cycli: no uitloop, the board's end screen; the first play still gets its whole start time */ if (!r || !r.t0) return now() + LIMIT_MIN * 60000; const fin = (BS && BS.finAt) || now();
    return r.t0 + LIMIT_MIN * 60000 + Math.min(Math.max(0, fin - kastAt(r)), bossSec('graceSec', 180) * 1000); };
  const isTf = it => !!it && (it.type === 'tf' || it.type === 'ptf'), wrongOf = it => isTf(it) ? bossSec('wrongTfSec', 15) : bossSec('wrongSec', 5);
  const beatMin = () => bossSec('beatMin', 12);
  // Review 20 Dec 2026, point 1: with capDropSec the most the clock can hold drops by that many seconds per pupil in the queue (never above the
  // start time, never below minSec). A pair near the top feels the clock drain; a pair that is low on time is under it and plays as before.
  const bossCap = () => { const d = Number(BOSS.capDropSec) || 0; return !d ? BS.cap : Math.max(bossSec('minSec', 30), Math.min(BS.cap, (CY ? BS.cap : bossSec('maxStartSec', 120)) - d * (BS.i || 0))); };
  const bossForms = () => (BOSS.order || []).some(k => k === 'line' || k === 'slider');
  const bossLineO = () => ({ p: 'bl', act: 'boss-l', T: { turn: x => t('bxLineTurn', x), pickOne: t('bxLinePick'), all: t('bxLineAll'), tray: t('bxLineTray'), trayEmpty: t('bxLineTrayEmpty'), line: t('bxLineL'), here: t('bxLineHere'), move: t('bxLineMove') } });
  const bossSlO = () => ({ p: 'bs', act: 'boss-s', label: 'bq', T: { less: t('bxLess'), more: t('bxMore'), mine: t('bxMine'), right: t('bxRightV') } });
  function bossRecRead() { try { const x = JSON.parse(localStorage.getItem(BOSS_REC) || 'null'); return x && x.v === 1 && Number.isFinite(x.best) && x.best >= 0 && x.best < 100000 ? Math.round(x.best) : 0; } catch (e) { return 0; } }
  function bossRecWrite(n) { try { localStorage.setItem(BOSS_REC, JSON.stringify({ v: 1, best: n })); return true; } catch (e) { return false; } }
  function bossRng() {
    let a; if (typeof window.E18_BOSS_SEED === 'number') a = window.E18_BOSS_SEED >>> 0; else { const u = new Uint32Array(1); crypto.getRandomValues(u); a = u[0]; }
    return () => { a = (a + 0x6D2B79F5) >>> 0; let x = a; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  }
  function bossSeq() { if (CY) cyOrder(); // every slot of `order` takes the next item of its type from a shuffled pool; the mail is one slot
    const R = bossRng(), pools = {}, mix = p => { for (let i = p.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); const k = p[i]; p[i] = p[j]; p[j] = k; } return p; };
    BOSS.items.forEach(x => { (pools[x.type] = pools[x.type] || []).push(x.type === 'tap' ? Object.assign({}, x, { options: x.options.slice() }) : x); });
    Object.values(pools).forEach(mix); (pools.tap || []).forEach(x => mix(x.options));
    if (BOSS.balanceTf && pools.tf) {
      const n = (BOSS.order || []).filter(k => k === 'tf').length, yes = pools.tf.filter(x => x.answer), no = pools.tf.filter(x => !x.answer), a = R() < 0.5;
      pools.tf = mix(yes.slice(0, a ? Math.ceil(n / 2) : Math.floor(n / 2)).concat(no.slice(0, a ? Math.floor(n / 2) : Math.ceil(n / 2)))); }
    return cySeq((BOSS.order || []).map(k => k === 'mail' ? Object.assign({ type: 'mail' }, BOSS.mail) : (pools[k] || []).shift()).filter(Boolean));
  }
  function bossInit(r) {
    if (!BS) BS = { finAt: now() };
    const prev = BS || {}, base = bossBase(r), fix = bossFix(r), first = !prev.plays, room = Math.floor(((first ? classEndAt() : prev.deadline || classEndAt()) - now()) / 1000), min = bossSec('minSec', 30);
    const start = first && CY ? Math.max(CY_BOSS_FLOOR, Math.min(fix, room)) : first ? fix : Math.max(0, Math.min(fix, room)); // cycli: to cyBossEnd, but every pair gets at least CY_BOSS_FLOOR seconds
    BS = { phase: 'intro', base, fix, start, capped: fix < base || start < fix, short: first && room < fix + bossSec('introSec', 60), skip: start < min || (!first && room < 2 * min),
      finAt: prev.finAt || now(), deadline: prev.deadline || 0, plays: prev.plays || 0, best: prev.best || 0, rec: bossRecRead(), last: prev.last || null };
  }
  const bossMult = () => { const c = BOSS.combo || [3, 6]; return BS.streak >= c[1] ? 3 : BS.streak >= c[0] ? 2 : 1; };
  const bossLeft = () => !BS ? 0 : BS.paused || BS.mail ? BS.left : BS.endAt - now();
  // MOET 4: a rank above the first also needs more than rankAcc of the answers and taps right
  const bossAccOk = (r, w) => r + w > 0 && r / (r + w) > (Number(BOSS.rankAcc) || 0) + 1e-9;
  const bossRank = (p, r, w) => { let k = ''; (BOSS.ranks || []).forEach(([min, x], i) => { if (p >= min && (i === 0 || bossAccOk(r, w))) k = x; }); return k; };
  const bossNextRank = (p, r, w) => { const R = BOSS.ranks || [], i = R.findIndex(z => z[1] === bossRank(p, r, w)); return R[i + 1]; };
  const bossItem = () => BS && BS.seq ? BS.seq[BS.i] : null;
  const bossLive = kind => S.view === 'boss' && BS && BS.phase === 'play' && !BS.paused && (kind === 'mail' ? !!(BS.mail && BS.mail.state === 'tap') : !BS.mail);
  const mmssS = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function bossBegin(auto) { // auto: little class time left, so no intro to read; a banner above the first item says it
    const first = !(BS && BS.plays); bossInit(run()); if (BS.skip) { render('#bossh'); return; }
    const t0 = now(), fin = BS.finAt + bossSec('introSec', 60) * 1000;
    Object.assign(BS, { phase: 'play', seq: bossSeq(), i: 0, t0, endAt: t0 + BS.start * 1000, cap: BS.start, deadline: first && CY ? Math.max(classEndAt(), t0 + CY_BOSS_FLOOR * 1000) : first ? Math.max(classEndAt(), Math.min(t0, fin) + BS.start * 1000) : BS.deadline || classEndAt(),
      left: 0, paused: false, mail: null, score: 0, streak: 0, maxStreak: 0, right: 0, wrong: 0, helped: 0, fixes: [], sel: {}, res: null, swiped: 0, said: {}, fx: 'in', fb: null, plays: BS.plays + 1, banner: !!auto });
    if (auto) BS.say = t('bxBanner', BS.start, bossSec('rightSec', 15), bossSec('wrongSec', 5), bossSec('wrongTfSec', 15));
    render('#bq'); bossFx();
  }
  // Main clock time; a gain stops at the start time (capAtStart, ZOU 1). Returns the whole seconds really added or taken.
  function bossTime(s) {
    let ms = s * 1000; if (ms > 0 && BOSS.capAtStart) ms = Math.max(0, Math.min(ms, bossCap() * 1000 - bossLeft()));
    if (BS.mail || BS.paused) BS.left += ms; else BS.endAt += ms; const d = Math.round(ms / 1000); BS.tchip = d; return d;
  }
  function bossHit(ok, sec, wrongS) { // one answer or one tap; returns the points (BS.added: the seconds added)
    BS.added = 0;
    if (ok) { BS.streak++; BS.maxStreak = Math.max(BS.maxStreak, BS.streak); BS.right++; const p = (BOSS.points || 10) * bossMult() * (v13Dbl() ? 2 : 1); BS.score += p; if (sec) BS.added = bossTime(sec); return p; }
    if (CY) cyLose(); BS.streak = 0; BS.wrong++; bossTime(-(wrongS || bossSec('wrongSec', 5))); return 0;
  }
  function bossAnswer(ok, rv) { // rv: the reveal of a slider answer, shown above the next item in place of the fix
    const it = bossItem(); if (!it) return; const w = wrongOf(it), was = bossMult(), p = bossHit(ok, bossSec('rightSec', 15), w);
    if (ok) BS.helped++; else BS.fixes.push(it.fix);
    BS.fb = { ok, p, up: ok && bossMult() > was, w }; BS.res = { k: ok ? 'ok' : 'no', lost: CY && !ok ? BS.lost || 0 : 0, p, w, s: BS.streak, m: bossMult(), up: BS.fb.up, fix: ok ? '' : it.fix, rv: !ok && rv ? rv : null };
    BS.say = ok ? t('bxSayOk', BS.added, BS.streak, bossMult()) : t('bxSayNo', w, it.fix);
    if (isTf(it)) BS.swiped = (BS.swiped || 0) + 1;
    bossNextItem();
  }
  // Schuif: exact is right, near is "Bijna" (half the points of a right answer, no time, the streak stays, neither right nor wrong), else wrong.
  function bossSlider(it, v) {
    const g = VORM.sliderGrade(it, v), rv = { id: it.id, v, g };
    if (g !== 'near') return bossAnswer(g === 'exact', rv);
    const p = Math.round((BOSS.points || 10) * bossMult() * (v13Dbl() ? 2 : 1) / 2); BS.score += p; BS.fixes.push(it.fix); BS.added = 0; BS.tchip = 0;
    BS.fb = { ok: true, near: true, p, up: false, w: 0 }; BS.res = { k: 'near', p, fix: it.fix, rv }; BS.say = t('bxSayNear', p, it.fix);
    bossNextItem();
  }
  // Tijdlijn: a tap on a card or a pin (or a drop) changes the line in place, the focus stays where the pair is, the live line says what happened.
  function bossLine(kind, v) {
    const it = bossItem(), st = BS.sel.line = VORM.lineState(it, BS.sel.line), mv = VORM.lineAct(it, st, kind, v);
    if (!mv) { if (kind === 'put') bossSay(t('bxLinePick')); return; }
    const er = document.getElementById('bosserr'); if (er) er.hidden = true; BS.err = '';
    VORM.lineUpdate(it, st, bossLineO(), mv);
    const f = document.getElementById(kind === 'put' ? 'bls-' + v : 'blc-' + v); if (f) f.focus({ preventScroll: true });
    const row = x => (it.rows.find(r => r[0] === x) || [x, x])[1], bk = x => (it.buckets.find(r => r[0] === x) || [x, x])[1];
    bossSay(kind === 'put' ? t('bxLineSay', row(mv.row), bk(mv.to)) + ' ' + (st.pick ? t('bxLineUp', row(st.pick)) : t('bxLineAll')) : st.pick ? t('bxLineUp', row(st.pick)) : t('bxLinePick'));
    bossSave();
  }
  function bossSlideTo(v) { const it = bossItem(); BS.sel.slider = VORM.sliderShow(it, v, bossSlO()); bossSave(); }
  function bossNextItem() {
    BS.i++; BS.sel = {}; BS.err = ''; BS.banner = false;
    if (BS.i >= BS.seq.length) return bossEnd(BS.helped >= beatMin() ? 'beaten' : 'queue');
    if (bossLeft() <= 0) return bossEnd('time');
    if (bossItem().type === 'mail') { BS.left = BS.endAt - now(); BS.mail = { state: 'tap', endAt: now() + bossSec('mailSec', 60) * 1000, left: 0, found: [], no: [] }; }
    BS.fx = 'in'; render('#bq'); bossFx();
  }
  function bossSubmit() {
    const it = bossItem(); if (!it) return;
    if (it.type === 'tap') { const v = (BS.sel.tap || []).slice().sort(); if (!v.length) { bossErr(t('bxNeedTap')); return; } bossAnswer(v.length === it.correct.length && v.every(x => it.correct.includes(x))); }
    else if (it.type === 'sort') { const v = BS.sel.sort || {}; if (it.rows.some(([id]) => !v[id])) { bossErr(t('bxNeedSort')); return; } bossAnswer(it.rows.every(([id]) => v[id] === it.correct[id])); }
    else if (it.type === 'line') { const c = VORM.lineCheck(it, BS.sel.line || {}); if (!c.all) { bossErr(t('bxNeedLine')); return; } bossAnswer(c.ok); }
    else if (it.type === 'slider') bossSlider(it, VORM.sliderNum(it, BS.sel.slider == null ? VORM.sliderStart(it) : BS.sel.slider));
  }
  function bossErr(x) { BS.err = x; const e = document.getElementById('bosserr'); if (e) { e.textContent = x; e.hidden = false; e.focus({ preventScroll: true }); } }
  // The mail: a tap answers at once, in place (no new screen), so the focus stays on the part.
  function bossPart(id, b) {
    const M = BS.mail, P = BOSS.mail.parts.find(x => x[0] === id); if (!M || !P || M.found.includes(id) || M.no.includes(id)) return;
    const sign = !!P[3], n = BOSS.mail.parts.filter(x => x[3]).length, was = bossMult();
    if (sign) { M.found.push(id); bossHit(true); } else { M.no.push(id); bossHit(false, 0, bossSec('wrongSec', 5)); }
    b.classList.add(sign ? 'sign' : 'nosign', 'found'); b.setAttribute('aria-pressed', 'true'); b.setAttribute('aria-disabled', 'true');
    b.insertAdjacentHTML('beforeend', `<span class="bx-why">${esc(bossWhy(P, sign ? 'sign' : 'no'))}</span>`);
    const c = document.getElementById('bossmailn'); if (c) c.textContent = t('bxFound', M.found.length, n);
    bossSay(sign ? t('bxSayFound', P[4], M.found.length, n) : t('bxSayNot', P[4], bossSec('wrongSec', 5)));
    bossHud(sign && bossMult() > was); bossChip();
    if (M.found.length >= n) bossMailDone(true); else bossSave();
  }
  // The line under a tapped part: a sign says it is one and why; a part that is no sign says why not; a sign the pair missed says so.
  const cap1 = x => x.charAt(0).toUpperCase() + x.slice(1);
  const bossWhy = (P, k) => k === 'no' ? P[4] : (k === 'sign' ? t('bxSign') : t('bxMissed')) + '. ' + P[4];
  function bossMailDone(all) {
    const M = BS.mail; if (!M || M.state !== 'tap') return; M.state = 'review'; M.all = all;
    if (all) { BS.helped++; M.added = bossTime(bossSec('rightSec', 15)); } else BS.fixes.push(t('bxSignsH') + ': ' + BOSS.mail.parts.filter(x => x[3]).map(x => x[4].split(':')[0]).join(', ') + '.');
    BS.fx = 'in'; render('#mailh'); bossUi(); bossChip(); bossSay(all ? t('bxReviewAll', BOSS.mail.parts.filter(x => x[3]).length, M.added) : t('bxReviewSome', M.found.length, BOSS.mail.parts.filter(x => x[3]).length));
  }
  function bossMailNext() { const M = BS.mail; if (!M || M.state !== 'review' || BS.paused) return; BS.mail = null; BS.endAt = now() + BS.left; BS.res = null; BS.fb = null; bossNextItem(); }
  function bossPause(on) {
    if (!BS || BS.phase !== 'play' || !!BS.paused === on) return; const tt = now(), M = BS.mail;
    if (on) { if (!M) BS.left = BS.endAt - tt; else if (M.state === 'tap') M.left = M.endAt - tt; BS.paused = true; }
    else { BS.paused = false; if (!M) BS.endAt = tt + BS.left; else if (M.state === 'tap') M.endAt = tt + M.left; BS.fx = 'in'; }
    render(on ? '#bossresume' : (M && M.state === 'review' ? '#mailh' : '#bq'));
  }
  function bossEnd(reason) {
    if (!BS || BS.phase !== 'play') return;
    const left = Math.max(0, bossLeft()), bonus = reason === 'beaten' ? Math.floor(left / 1000) : 0;
    BS.score += bonus; BS.phase = 'end'; BS.mail = null; BS.paused = false; BS.party = reason === 'beaten';
    if (V13) run().helped = Math.max(run().helped || 0, BS.helped); const was = BS.rec; BS.newRec = BS.score > was; if (BS.newRec) { BS.rec = BS.score; bossRecWrite(BS.score); }
    const rank = bossRank(BS.score, BS.right, BS.wrong); if (BS.score >= (BS.best || 0)) { BS.best = BS.score; BS.bestRank = rank; }
    BS.last = { score: BS.score, rank, right: BS.right, wrong: BS.wrong, helped: BS.helped, items: BS.seq.length, done: Math.min(BS.i, BS.seq.length),
      maxStreak: BS.maxStreak, beaten: reason === 'beaten', reason, bonus, startSec: BS.start, sec: Math.round((now() - BS.t0) / 1000) };
    try { window.E18_BOSS_SCORE = Object.freeze(Object.assign({}, BS.last, { best: BS.best, deviceBest: BS.rec, plays: BS.plays })); } catch (e) { /* read-only window: the end screen has it */ }
    render('#bossh'); bossCount();
  }
  // Clocks: every 250 ms from tick(). The bar is 100 % at maxStartSec; the deadline (class time plus the uitloop) ends the boss in every state.
  function bossTick() {
    if (!BS || BS.phase !== 'play') return;
    if (now() >= BS.deadline) { bossEnd('class'); if (CY) { bossClear(); S.view = 'win'; render('#v13endh'); } return; }
    if (BS.paused) return;
    const M = BS.mail;
    if (M && M.state === 'tap') { const ml = M.endAt - now(); bossBar('mail', ml, bossSec('mailSec', 60) * 1000); if (ml <= 0) bossMailDone(false); return; }
    if (M) return;
    const l = BS.endAt - now(); if (l <= 0) return bossEnd('time');
    bossBar('main', l, bossSec('maxStartSec', 120) * 1000);
    for (const [k, s] of [['s30', 30], ['s10', 10]]) if (l <= s * 1000 && l > (s - 2) * 1000 && !BS.said[k]) { BS.said[k] = true; bossSay(t(k === 's30' ? 'bxSay30' : 'bxSay10')); }
  }
  function bossBar(which, ms, full) {
    const c = document.getElementById(which === 'mail' ? 'mailclock' : 'bossclock'), bar = document.getElementById(which === 'mail' ? 'mailbar' : 'bossbar'), box = document.getElementById(which === 'mail' ? 'mailtime' : 'bosstime');
    if (c) c.textContent = mmssS(ms); if (bar) bar.style.transform = `scaleX(${Math.max(0, Math.min(1, ms / full)).toFixed(4)})`;
    if (box && which === 'main') { box.classList.toggle('low', ms <= 30000 && ms > 10000); box.classList.toggle('crit', ms <= 10000); }
  }
  function bossUi() { // right after a render: the clocks as they are now, so a new screen never shows a stale time
    if (!BS || S.view !== 'boss') return;
    if (BS.phase === 'intro') { const b = document.getElementById('bossstartbar'); if (b) b.style.transform = `scaleX(${Math.min(1, BS.start / bossSec('maxStartSec', 120)).toFixed(4)})`; return; }
    if (BS.phase !== 'play') return;
    if (bossForms()) VORM.sliderPlace(app);
    const lat = document.getElementById('bosslat'); if (lat) lat.style.left = (Math.min(1, bossCap() / bossSec('maxStartSec', 120)) * 100).toFixed(2) + '%';
    bossBar('main', bossLeft(), bossSec('maxStartSec', 120) * 1000);
    if (BS.mail && BS.mail.state === 'tap') bossBar('mail', BS.paused ? BS.mail.left : BS.mail.endAt - now(), bossSec('mailSec', 60) * 1000);
  }
  function bossSay(x) { const el = document.getElementById('bosslive'); if (!el || !x) return; el.textContent = ''; setTimeout(() => { const e2 = document.getElementById('bosslive'); if (e2) e2.textContent = x; }, 120); }
  function bossHud(pop) {
    const p = document.querySelector('#bosspts b'), c = document.getElementById('bosscombo'), q = (BOSS.combo || [3])[0]; if (p) p.textContent = BS.score;
    if (c) { c.textContent = t('bxCombo', BS.streak, bossMult()); c.classList.toggle('hot', BS.streak >= q); if (pop && !RM()) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } }
  }
  function bossChip() { // +15 s or -5 s floats up from the clock (decoration: the clock itself already says it)
    const s = BS.tchip, box = document.getElementById('bosstime'); BS.tchip = 0; if (!s || !box) return;
    const e = document.createElement('b'); e.className = 'bx-tchip'; e.setAttribute('aria-hidden', 'true'); e.textContent = (s > 0 ? '+' : '−') + Math.abs(s) + ' s'; box.appendChild(e); setTimeout(() => e.remove(), 650);
    bossBar('main', bossLeft(), bossSec('maxStartSec', 120) * 1000);
  }
  function bossFx() { // after a new item: the chip at the clock and the combo pop (the result itself is the line above the item); nothing blocks a tap
    const f = BS.fb; BS.fb = null; bossUi(); if (BS.say) { bossSay(BS.say); BS.say = ''; }
    if (!f) return;
    bossHud(f.up); bossChip();
  }
  function bossCount() { // the final score counts up in 600 ms (not with reduced motion); the new record gets the burst; a win gets the party
    if (BS.party) bossParty(); BS.party = false;
    const b = document.getElementById('bossfinal'); if (!b || RM()) return; const to = BS.score, t0 = performance.now();
    const step = x => { const k = Math.min(1, (x - t0) / 600); b.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))); if (k < 1 && S.view === 'boss') requestAnimationFrame(step); else b.textContent = to; };
    requestAnimationFrame(step);
  }
  // ----- boss views -----
  function viewBoss() {
    if (!BS) bossInit(run());
    const head = `<header class="top">${brand()}</header>`, live = '<p class="sr" role="status" id="bosslive"></p>';
    if (BS.phase === 'end') return head + bossEndView() + live;
    if (BS.phase === 'intro') return head + bossIntroView() + live;
    return bossHudHtml() + (BS.paused ? `<section class="card bx-paused" data-boss="pause"><h2 id="bq" tabindex="-1">${t('bxPaused')}</h2><p>${t('bxPausedNote')}</p><div class="row"><button class="btn esc-go big" data-act="boss-resume" id="bossresume">${t('bxResume')}</button><button class="btn ghost" data-act="boss-stop" id="bossstop">${t('bxStop')}</button></div></section>`
      : bossResHtml() + bossItemHtml()) + live;
  }
  function bossIntroView() {
    const B = BOSS, r = run(), p = r.score ? r.score.pts : v12Pts(r);
    if (BS.skip) return `<section class="card bx-intro" data-boss="skip"><p class="eyebrow">${esc(B.kicker)}</p><h1 id="bossh" tabindex="-1">${esc(B.title)}</h1><p>${t('bxSkip')}</p><div class="row"><button class="btn esc-go big" data-act="boss-done" id="bossdone">${t('bxToEnd')}</button></div></section>`;
    if (BS.short) return `<section class="card bx-intro" data-boss="intro"><p class="eyebrow">${esc(B.kicker)}</p><h1 id="bossh" tabindex="-1">${esc(B.title)}</h1><p class="bx-goal">${esc(t('bxShort', BS.start, bossSec('rightSec', 15), bossSec('wrongSec', 5), bossSec('wrongTfSec', 15)))}</p>
      <div class="row"><button class="btn esc-go big" data-act="boss-go" id="bossgo">${t('bxGo')}</button><button class="btn ghost" data-act="boss-done" id="bossskip">${t('bxSkipBtn')}</button></div></section>`;
    return `<section class="card bx-intro" data-boss="intro"><p class="eyebrow">${esc(B.kicker)}</p><h1 id="bossh" tabindex="-1">${esc(B.title)}</h1><p>${esc(B.story)}</p><p class="bx-goal">${esc(B.goal)}</p>
      <div class="bx-startbox"><h2 class="h3">${t('bxStartH')}</h2><p class="bx-big">${BS.start} <small>${t('bxSec')}</small></p><div class="bx-bar" aria-hidden="true"><i id="bossstartbar"></i></div><p>${esc(t('bxCalc', B.baseSec || 60, B.perStarSec || 5, p, BS.base, B.maxStartSec || 120))}</p>${BS.capped ? `<p class="bx-goal">${esc(t('bxCapped', BS.start))}</p>` : ''}</div>
      <ul class="bx-rules">${t('bxRules', bossSec('rightSec', 15), bossSec('wrongSec', 5), bossSec('wrongTfSec', 15), beatMin(), (B.order || []).length).map((x, i) => `<li>${esc(i === 2 && bossForms() ? t('bxRuleForms') : i === 0 && BOSS.capDropSec ? t('bxRuleCap', bossSec('rightSec', 15), BOSS.capDropSec) : x)}</li>`).join('')}${V13 && BOSS.doubleSec ? `<li>${esc(t('v13DblRule', BOSS.doubleSec, BOSS.doubleLast || 0))}</li>` : ''}</ul><p>${BS.rec ? t('bxRec', BS.rec) : t('bxNoRec')}</p>
      <div class="row"><button class="btn esc-go big" data-act="boss-go" id="bossgo">${t('bxGo')}</button><button class="btn ghost" data-act="boss-done" id="bossskip">${t('bxSkipBtn')}</button></div></section>`;
  }
  function bossHudHtml() {
    const B = BOSS, n = BS.seq.length, q = (B.combo || [3])[0], w = !!BS.mail;
    return `<header class="bx-hud${v13Dbl() ? ' v13-sprint' : ''}" aria-label="${t('bxHudL')}"><div class="bx-ht"><p class="esc-kicker">${esc(B.kicker)} · ${esc(t('bxQueue', Math.min(BS.i + 1, n), n))}</p><h1 class="bx-h1" tabindex="-1" id="bossh">${esc(B.title)}</h1></div>
      <div class="bx-sc"><p class="bx-pts" id="bosspts"><b>${BS.score}</b><small>${t('bxPts')}</small></p><p class="bx-combo${BS.streak >= q ? ' hot' : ''}" id="bosscombo">${esc(t('bxCombo', BS.streak, bossMult()))}</p></div>
      <button class="btn bx-pausebtn" data-act="${BS.paused ? 'boss-resume' : 'boss-pause'}" id="bosspause">${BS.paused ? t('bxResume') : t('bxPause')}</button>
      <div class="bx-time${w ? ' wait' : ''}" id="bosstime"><p><span class="sr">${t('bxTimeSr')} </span><b id="bossclock">${mmssS(bossLeft())}</b>${w ? `<small>${t('bxWait')}</small>` : ''}</p><div class="bx-bar" aria-hidden="true"><i id="bossbar"></i>${BOSS.capDropSec ? '<b class="bx-lat" id="bosslat"></b>' : ''}</div></div>${V13 && BOSS.doubleSec ? `<p class="v13-dbl" id="v13dbl" ${v13Dbl() ? '' : 'hidden'}>${BOLT}${esc(t('v13Dbl'))}</p>` : ''}</header>`;
  }
  // The result of the last answer (review 20 Dec 2026, points 2 and 4): one line above the next item, in the flow, so it never covers the item.
  // Right: "Goed! +20" and the streak. Wrong: "-15 s", "Niet goed." and one line of why (the fix of the item, from its sources). Slider: the
  // values and a small scale. It pops in once (not with reduced motion) and stays until the next answer.
  function bossResHtml() {
    const R = BS.res; if (!R || (BS.mail && BS.mail.state === 'review')) return '';
    const pop = BS.fx === 'in' && !RM() ? ' pop' : '', it = R.rv && BOSS.items.find(x => x.id === R.rv.id);
    if (R.k === 'ok') { const x = t('bxResStreak', R.s, R.m, R.up); return `<div class="bx-res ok${pop}" id="bossres"><p><b class="bx-stamp ok">${t('bxResOk', R.p)}</b>${x ? ` <span>${esc(x)}</span>` : ''}</p></div>`; }
    const why = (it ? t(R.k === 'near' ? 'bxRevNear' : 'bxRevOff', VORM.sliderFmt(it, R.rv.v), VORM.sliderFmt(it, it.answer)) + ' ' : '') + R.fix;
    return `<div class="bx-res ${R.k}${pop}" id="bossres"><p><b class="bx-stamp ${R.k}">${R.k === 'near' ? t('bxResNear', R.p) : '−' + R.w + ' s' + (R.lost ? ', −' + R.lost + ' punten' : '')}</b> ${R.k === 'no' ? `<b>${t('bxResNo')}</b> ` : ''}<span id="bossprev">${esc(why)}</span></p>${it ? VORM.sliderReveal(it, R.rv.v, bossSlO()) : ''}</div>`;
  }
  function bossItemHtml() {
    const it = bossItem(), fx = BS.fx === 'in' ? ' v12-enter' : ''; BS.fx = '';
    const prev = ''; // the result of the last answer stands above the item (bossResHtml, review 20 Dec 2026)
    const err = `<p class="err" role="alert" id="bosserr" tabindex="-1"${BS.err ? '' : ' hidden'}>${esc(BS.err || '')}</p>`;
    const ban = BS.banner ? `<p class="bx-banner" id="bossbanner">${esc(t('bxBanner', BS.start, bossSec('rightSec', 15), bossSec('wrongSec', 5), bossSec('wrongTfSec', 15)))}</p>` : '';
    if (isTf(it) && BOSS.swipe) return `${ban}<section class="card bx-stage bx-swipe${fx}" data-boss="tf">${VORM.swipeHtml({ id: 'bosscard', act: 'boss-tf', left: ['0', t('bxFalse'), '✗'], right: ['1', t('bxTrue'), '✓'],
      hint: (BS.swiped || 0) < 2 ? t('bxSwipeHint') : '', hintWide: t('bxSwipeKeys'), head: `<p class="bx-type">${t('bxSwipeK')}</p><h2 id="bq" tabindex="-1">${esc(it.text)}</h2>` })}</section>${prev}`;
    if (it.type === 'line') { const st = BS.sel.line = VORM.lineState(it, BS.sel.line);
      return `<section class="card bx-stage${fx}" data-boss="line"><p class="bx-type">${t('bxLineK')}</p><h2 id="bq" tabindex="-1">${esc(it.prompt)}</h2>${VORM.lineHtml(it, st, bossLineO())}${err}
      <div class="row"><button class="btn esc-go" data-act="boss-ok" id="bossok">${t('bxOk')}</button></div></section>${prev}`; }
    if (it.type === 'slider') {
      return `<section class="card bx-stage${fx}" data-boss="slider"><p class="bx-type">${t('bxSliderK')}</p><h2 id="bq" tabindex="-1">${esc(it.prompt)}</h2>${VORM.sliderHtml(it, BS.sel.slider, bossSlO())}${err}
      <div class="row"><button class="btn esc-go" data-act="boss-ok" id="bossok">${t('bxSet')}</button></div></section>${prev}`; }
    if (it.type === 'tf' || it.type === 'ptf') return `${ban}<section class="card bx-stage${fx}" data-boss="tf"><p class="bx-type">${t('bxTfK')}</p><h2 id="bq" tabindex="-1">${esc(it.text)}</h2>
      <div class="bx-tf"><button class="btn esc-go" data-act="boss-tf" data-v="1">${t('bxTrue')}</button><button class="btn esc-go" data-act="boss-tf" data-v="0">${t('bxFalse')}</button></div></section>${prev}`;
    if (it.type === 'tap') { const on = BS.sel.tap || [];
      return `<section class="card bx-stage${fx}" data-boss="tap"><p class="bx-type">${t('bxTapK')}</p><h2 id="bq" tabindex="-1">${esc(it.prompt)}</h2><p class="bx-tapn">${t('bxTapN', it.n || it.correct.length)}</p>
      <div class="bx-chips" role="group" aria-labelledby="bq">${it.options.map(([id, x]) => `<button class="bx-chipb" data-act="boss-tog" data-v="${esc(id)}" aria-pressed="${on.includes(id)}">${esc(x)}</button>`).join('')}</div>${err}
      <div class="row"><button class="btn esc-go" data-act="boss-ok" id="bossok">${t('bxOk')}</button></div></section>${prev}`; }
    if (it.type === 'sort') { const v = BS.sel.sort || {}, rows = it.rows.every(x => String(x[1]).length <= 40) ? ' v12-rows' : '';
      return `<section class="card bx-stage${fx}" data-boss="sort"><p class="bx-type">${t('bxSortK')}</p><h2 id="bq" tabindex="-1">${esc(it.prompt)}</h2>
      <div class="v12-sort bx-sort${rows}" role="group" aria-labelledby="bq">${it.rows.map(([id, x]) => `<fieldset class="v12-item"><legend>${esc(x)}</legend><div class="opts">${it.buckets.map(([b, lab]) => `<label class="opt${v[id] === b ? ' on' : ''}"><input type="radio" name="bs-${esc(id)}" value="${esc(b)}" data-bsort="${esc(id)}" ${v[id] === b ? 'checked' : ''}><span>${esc(lab)}</span></label>`).join('')}</div></fieldset>`).join('')}</div>${err}
      <div class="row"><button class="btn esc-go" data-act="boss-ok" id="bossok">${t('bxOk')}</button></div></section>${prev}`; }
    return bossMailHtml(it, fx);
  }
  function bossMailHtml(it, fx) {
    const M = BS.mail, rev = M.state === 'review', n = it.parts.filter(x => x[3]).length;
    const part = P => { const [id, , x, sign, why] = P, f = M.found.includes(id), no = M.no.includes(id), miss = rev && sign && !f;
      const cls = f ? ' sign' : no ? ' nosign' : miss ? ' missed' : '', lab = f || no || miss;
      const inner = id === 'link' ? `<span class="bx-fakebtn">${esc(x)}</span>` : esc(x);
      return `<button class="bx-part${cls}" data-act="boss-part" data-v="${esc(id)}" aria-pressed="${f || no}"${f || no || rev ? ' aria-disabled="true"' : ''}>${inner}${lab ? `<span class="bx-why">${esc(bossWhy(P, f ? 'sign' : no ? 'no' : 'miss'))}</span>` : ''}</button>`; };
    const P = id => it.parts.find(x => x[0] === id), head = [['from', t('bxFrom')], ['subj', t('bxSubj')], ['date', t('bxDate')]];
    const body = it.parts.filter(x => !['from', 'subj', 'date'].includes(x[0]));
    const mail = `<section class="bx-mail" aria-label="${esc(it.stamp)}"><p class="bx-oef">${esc(it.stamp)}</p>${rev ? '' : `<div class="bx-time bx-mtime" id="mailtime"><p><span class="sr">${t('bxMailTime')}: </span><b id="mailclock">${mmssS(BS.paused ? M.left : M.endAt - now())}</b></p><div class="bx-bar" aria-hidden="true"><i id="mailbar"></i></div></div>`}
      <div class="bx-mhead">${head.map(([id, k]) => P(id) ? `<p><span class="k">${k}</span>${part(P(id))}</p>` : '').join('')}</div><div class="bx-mbody"><p>${esc(it.greeting || '')}</p>${body.map(x => `<p>${part(x)}</p>`).join('')}</div></section>`;
    if (rev) { const signs = it.parts.filter(x => x[3]);
      return `<section class="card bx-stage${fx}" data-boss="mail-review"><p class="bx-type">${t('bxMailK')}</p><h2 id="mailh" tabindex="-1">${M.all ? t('bxReviewAll', n, M.added) : t('bxReviewSome', M.found.length, n)}</h2><p>${t('bxReviewLead')}</p>
        <h3 class="h3">${t('bxSignsH')}</h3><ul class="bx-signs">${signs.map(x => `<li class="${M.found.includes(x[0]) ? '' : 'missed'}"><b>${esc(x[4].split(':')[0])}</b>${esc(cap1(x[4].replace(/^[^:]*:\s*/, '')))}${x[5] && x[5].length ? ` <small>(${x[5].map(srcLink).filter(Boolean).join('; ')})</small>` : ''}</li>`).join('')}</ul>
        <p class="bx-todo"><b>${t('bxTodoH')}</b> ${esc(it.todo)} <small>(${(it.todoSources || []).map(srcLink).filter(Boolean).join('; ')})</small></p>${mail}
        <div class="row"><button class="btn esc-go big" data-act="boss-mailnext" id="bossmailnext">${t('bxNext')}</button></div></section>`; }
    return `<section class="card bx-stage${fx}" data-boss="mail"><p class="bx-type">${t('bxMailK')}</p><p>${esc(it.intro)}</p><h2 id="bq" tabindex="-1">${esc(it.task)}</h2>${mail}
      <p class="bx-mcount" id="bossmailn" role="status">${t('bxFound', M.found.length, n)}</p><div class="row"><button class="btn ghost" data-act="boss-maildone" id="bossmaildone">${t('bxMailDone')}</button></div></section>`;
  }
  function bossEndView() {
    const X = BS.last, nx = bossNextRank(X.score, X.right, X.wrong), again = (BS.deadline || classEndAt()) - now() >= 2 * bossSec('minSec', 30) * 1000;
    const won = X.reason === 'beaten'; // review 20 Dec 2026, point 3: beating the boss is the peak, in the style of the open cabinet
    return `<section class="card bx-end${won ? ' bx-won' + (BS.party && !RM() ? ' play' : '') : ''}" data-boss="end">${won ? `<i class="bx-glow" aria-hidden="true"></i><b class="bx-fx" aria-hidden="true"></b>` : ''}<p class="eyebrow">${esc(BOSS.kicker)} · ${esc(BOSS.title)}</p>${won ? BX_TROPHY : ''}<h1 id="bossh" tabindex="-1">${t('bxEndH', X.reason)}</h1>${won && BOSS.won ? `<p class="bx-wonstory">${esc(BOSS.won)}</p>` : ''}<p class="lead">${esc(t('bxEndLead', X.reason, X.helped, X.items, beatMin()))}</p>
      <div class="bx-result"><p class="bx-final"><b id="bossfinal">${RM() ? X.score : 0}</b> <span>${t('bxPts')}</span></p><p class="bx-rank" id="bossrank"><span class="sr">${t('bxRankSr')} </span>${esc(X.rank)}</p></div>
      <p class="sr">${X.score} ${t('bxPts')}.</p>${X.bonus ? `<p>${esc(t('bxBonus', X.bonus))}</p>` : ''}<p>${esc(t('bxStats', X.right, X.wrong, X.maxStreak))}</p><p>${esc(nx ? t('bxNextRank', Math.max(0, nx[0] - X.score), nx[1], bossAccOk(X.right, X.wrong)) : t('bxTopRank'))}</p>
      <p class="bx-rec${BS.newRec ? ' new' : ''}" id="bossrec">${BS.newRec ? (RM() ? '' : BURST) + t('bxNewRec') : t('bxRec', BS.rec)}</p>
      ${BS.fixes.length ? `<details class="bx-learn"><summary>${t('bxLearn', BS.fixes.length)}</summary><ul>${BS.fixes.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>` : ''}
      <div class="row">${again ? `<button class="btn esc-go" data-act="boss-again" id="bossagain">${t('bxAgain')}</button>` : ''}<button class="btn${again ? ' ghost' : ' esc-go'}" data-act="boss-done" id="bossdone">${t('bxToEnd')}</button></div>${again ? `<p class="note">${t('bxAgainNote')}</p>` : ''}</section>`;
  }
  const BX_TROPHY = `<div class="bx-trophy" aria-hidden="true"><span class="bx-rays"></span><svg viewBox="0 0 120 120" focusable="false"><defs><linearGradient id="bxtg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff2b8"/><stop offset=".45" stop-color="#f2b43c"/><stop offset="1" stop-color="#a56d0e"/></linearGradient></defs>
    <path d="M31 26H17c0 15 7 25 19 27M89 26h14c0 15-7 25-19 27" fill="none" stroke="#e3a82e" stroke-width="6" stroke-linecap="round"/><path d="M30 16h60v16c0 22-12 38-30 40-18-2-30-18-30-40z" fill="url(#bxtg)"/>
    <rect x="53" y="71" width="14" height="17" fill="#e3a82e"/><rect x="38" y="87" width="44" height="12" rx="3" fill="url(#bxtg)"/><rect x="32" y="99" width="56" height="8" rx="3" fill="#a56d0e"/>
    <path d="M60 27l4.4 9 9.9 1.4-7.2 7 1.7 9.8-8.8-4.6-8.8 4.6 1.7-9.8-7.2-7 9.9-1.4z" fill="#fff8dc"/></svg></div>`;
  function bossParty() { // the burst when the boss is beaten: 28 pieces, each one compositor animation, over in about 1.6 s (not with reduced motion)
    const b = document.querySelector('.bx-won .bx-fx'), R = Math.random, C = ['#f2b43c', '#3db3a9', '#ffffff', '#5fcf8f']; BS.party = false; if (!b || RM()) return;
    for (let i = 0; i < 28; i++) { const e = document.createElement('i'), a = R() * 7, v = 120 + R() * 260, x = Math.cos(a) * v, y = Math.sin(a) * v * .8 - 60, z = 6 + R() * 7;
      e.style.background = C[i % 4]; e.style.width = z + 'px'; e.style.height = z * 1.6 + 'px'; b.appendChild(e);
      e.animate([{ transform: 'none', opacity: 1, easing: 'cubic-bezier(.1,.8,.3,1)' }, { transform: `translate(${x}px,${y}px) rotate(${R() * 360}deg)`, opacity: 1, offset: .35, easing: 'cubic-bezier(.5,0,1,1)' }, { transform: `translate(${x * 1.3}px,${y + 260}px) rotate(${R() * 900}deg)`, opacity: 0 }], { duration: 900 + R() * 500, delay: 250, fill: 'forwards' }); }
  }
  const bossWinCard = () => BS && BS.last ? `<section class="card esc-wide bx-win" id="bosswin"><h2 class="h3">${t('bxWinH')}</h2><p>${esc(t('bxWinLine', BS.best, BS.bestRank || bossRank(0, 0, 0), BS.rec))}</p></section>` : '';
  // MOET 3: a reload or Back during the boss comes back there (a play paused, its clocks as they are now), never to the start screen, and sends
  // nothing again. Until the end screen this tab keeps the run (as runSnap) and the boss state in sessionStorage (try/catch, RUN_TTL); the
  // address opened anew starts clean.
  const BOSS_LS = 'e18-bossrun-' + RAW.slug;
  let bossSaved = '';
  function bossStore(val) { try { if (val == null) sessionStorage.removeItem(BOSS_LS); else sessionStorage.setItem(BOSS_LS, val); } catch (e) { /* blocked: memory only */ } }
  function bossClear() { bossSaved = ''; bossStore(null); }
  function bossSave() {
    if (!BOSS || !BS || S.view !== 'boss' || !S.run) return;
    const x = JSON.parse(JSON.stringify(S.run)); ['slipDraft', 'plan', 'planErr', 'stopAsk'].forEach(k => delete x[k]); if (x.clue) delete x.clue.gate;
    const b = Object.assign({}, BS, { seq: BS.seq ? BS.seq.map(it => it.type === 'mail' ? ['mail'] : [it.id].concat(it.type === 'tap' ? it.options.map(o => o[0]) : [])) : null, fb: null, say: '', tchip: 0, fx: '', banner: false, party: false });
    const json = JSON.stringify({ lang, klas: S.klas, run: x, bs: b }); if (json === bossSaved) return;
    bossSaved = json; bossStore(JSON.stringify({ v: 1, fp: RUN_FP, at: now(), d: JSON.parse(json) }));
  }
  function bossLoad() {
    let seen = false; const byId = {}; if (!BOSS) return null; BOSS.items.forEach(x => { byId[x.id] = x; });
    for (const get of [() => sessionStorage.getItem(BOSS_LS)]) {
      let x = null; try { const v = get(); if (v != null) seen = true; x = JSON.parse(v || 'null'); } catch (e) { x = null; }
      if (!x || typeof x !== 'object' || x.v !== 1 || x.fp !== RUN_FP || !(now() - x.at < RUN_TTL && x.at <= now() + 60000)) continue;
      const d = x.d, r = d && d.run, b = d && d.bs;
      if (!r || typeof r !== 'object' || !b || typeof b !== 'object' || !/^[A-Za-z0-9]{10}$/.test(r.session || '') || r.kastSec == null || !['intro', 'play', 'end'].includes(b.phase)) continue;
      if (LOG.validCode(urlCode) && d.klas !== urlCode) continue; // another class code in the link: not this pair's boss
      if (b.phase === 'play' && !(Array.isArray(b.seq) && b.seq.every(e => Array.isArray(e) && (e[0] === 'mail' || byId[e[0]])) && Number.isInteger(b.i) && b.i >= 0 && b.i < b.seq.length)) continue;
      if (b.phase === 'end' && !(b.last && typeof b.last === 'object')) continue;
      return d;
    }
    if (seen) bossStore(null);
    return null;
  }
  function bossRestore(d) {
    setLang(d.lang); S.klas = d.klas || ''; S.resume = null; S.phase = 'end';
    S.run = Object.assign(freshRun(), d.run, { slipDraft: {}, plan: null, planErr: false, stopAsk: false });
    const b = d.bs, byId = {}; BOSS.items.forEach(x => { byId[x.id] = x; });
    if (Array.isArray(b.seq)) b.seq = b.seq.map(e => { if (e[0] === 'mail') return Object.assign({ type: 'mail' }, BOSS.mail); const it = byId[e[0]];
      if (it.type !== 'tap' || e.length < 2) return it; const o = e.slice(1).map(k => it.options.find(z => z[0] === k)).filter(Boolean); return Object.assign({}, it, { options: o.length === it.options.length ? o : it.options.slice() }); });
    BS = Object.assign(b, { rec: bossRecRead() });
    if (BS.phase === 'play' && !BS.paused) { const t0 = now(), M = BS.mail; if (!M) BS.left = BS.endAt - t0; else if (M.state === 'tap') M.left = M.endAt - t0; BS.paused = true; }
    S.view = 'boss'; bossSaved = ''; render(BS.phase === 'play' ? '#bossresume' : '#bossh');
  }

  // ----- teacher view -----
  const baseLink = () => location.href.split(/[?#]/)[0];
  const pupilLink = () => baseLink() + '?klas=' + encodeURIComponent(T.code) + (T.share === false || !LOG.on() ? '&log=0' : '') + (T.dur !== (RAW.minutes || 30) ? '&tijd=' + T.dur : '') + (lang === 'nl' ? '' : '&lang=' + lang);
  const shortOf = u => u.replace(/^https?:\/\//, '').replace(/index\.html$/, '');
  // A link on the board wraps only after a slash, never inside a word ("rout" / "e-18/"): each part is one inline block (testrun 17 Nov 2026).
  const linkHtml = u => (String(u).match(/[^\/]*\/?/g) || []).filter(Boolean).map(x => `<span class="lnk">${esc(x)}</span>`).join('<wbr>');
  function joinBlock() {
    const link = pupilLink(), web = /^https?:\/\//.test(link), M = web && QR ? QR.qr(link) : null, n = M ? M.length + 8 : 0;
    const svg = M ? `<div class="t-qr"><svg viewBox="0 0 ${n} ${n}" role="img" aria-label="${t('qrLabel')}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${QR.qrPath(M)}" fill="#000"/></svg></div>` : '';
    return `<p class="t-code">${t('classCode')} <b id="tcode" tabindex="-1">${esc(T.code)}</b></p>${T.share === true && LOG.on() ? `<p class="note t-sync" id="tsync" role="status">${esc(syncText())}</p>` : ''}<p class="note" id="ttyped">${t('typedNote')}</p>
      <div class="t-join"><p>${t('joinType')}</p><p class="big" id="tshort">${linkHtml(shortOf(baseLink()))}</p><p>${t('joinCode')}</p></div>
      <div class="t-link">${svg}<div><p>${web ? t('qrExtra') : ''}</p><p class="t-url" id="tlink"><span class="sr">${t('link')}</span>${linkHtml(shortOf(link))}</p>${web ? '' : `<p class="note">${t('fileNote')}</p>`}</div></div>
`;
  }
  function choiceBlock() {
    if (!LOG.on()) return `<p class="note" id="tshare">${t('shareNoConfig')} <a href="${privacyHref()}">${t('privacy')}</a></p>`;
    const locked = !!T.code;
    return `<div class="t-choice" id="tshare" role="group" aria-labelledby="shareq"><p class="q" id="shareq">${t('shareQ')}</p>
      <div class="row"><button class="btn ghost" data-act="t-share" data-v="ja" aria-pressed="${T.share === true}" ${locked ? 'disabled' : ''}>${t('fbJa')}</button><button class="btn ghost" data-act="t-share" data-v="nee" aria-pressed="${T.share === false}" ${locked ? 'disabled' : ''}>${t('fbNee')}</button></div>${locked ? '' : startRow()}
      <p class="t-gain">${t('shareGain')}</p><p class="t-doubt"><b>${t('shareDoubt')}</b></p><p>${t('shareWhat')} <a href="${privacyHref()}">${t('privacy')}</a></p>${T.share === false ? `<p class="note">${esc(t('shareNoNote'))}</p>` : ''}${locked ? `<p class="note">${t('shareLocked')}</p>` : ''}</div>`;
  }
  const overNote = () => T.left <= 0 && !T.stopped ? `<p class="t-over" id="tover" role="status">${t('tOver')}</p>` : '';
  // At 00:00 only "Opnieuw" (a start button there would restart the clock without a reset).
  const runBtn = () => `<button class="btn ghost" data-act="t-run" id="trun"${T.left <= 0 ? ' hidden' : ''}>${T.running ? t('pause') : T.left < T.dur * 60 && T.left > 0 ? t('resume') : t('startTimer')}</button>`;
  function timerBlock() {
    // Presets: the lesson's own (optional teacher.timers, e.g. [16, 20, 22, 30, 40] for a 30-minute variant) or 20, 30 and 40; always with the lesson's minutes.
    const own = (L.teacher || {}).timers, durs = Array.from(new Set((Array.isArray(own) && own.length ? own : [20, 30, 40]).concat(RAW.minutes || 30))).sort((a, b) => a - b);
    return `<section class="t-card t-timer${T.left <= 0 ? ' over' : ''}" aria-label="${t('timer')}"><h2>${t('timer')}</h2><p class="t-clock" id="tclock" role="timer">${mmss(T.left)}</p>${overNote()}
      <div class="t-durs" role="group" aria-label="${t('chooseTime')}">${durs.map(d => `<button class="t-dur" data-act="t-dur" data-v="${d}" aria-pressed="${T.dur === d}">${t('min', d)}</button>`).join('')}</div>
      <div class="row">${runBtn()}<button class="btn ghost" data-act="t-reset">${t('reset')}</button></div>
      <div class="row"><button class="btn t-stopbtn" data-act="t-stop" id="tstop" aria-pressed="${T.stopped}">${T.stopped ? t('stopUndo') : t('stopBtn')}</button></div><p id="tstopnote">${t('stopNote')}</p></section>`;
  }
  // Share line after the feedback (4 Dec 2026): the lesson page for teachers (les/<slug>.html) for a listed Dutch lesson, else the lesson address;
  // never the class code (?klas=) or the teacher route (#docent).
  const shareUrl = () => {
    const m = location.pathname.match(/^(.*?\/)(?:en\/|g\/[a-z-]+\/)?([a-z0-9-]+)\/(?:index\.html)?$/), listed = !document.querySelector('meta[name="robots"][content*="noindex"]');
    return m && listed && lang === 'nl' ? location.origin + m[1] + 'les/' + m[2] + '.html' : location.origin + location.pathname;
  };
  // E18-P1 helpers
  const HARDS = ['uitleg', 'regels', 'rekenen', 'samen', 'techniek', 'niets'], SECOND_V = ['niets', 'tijd', 'ict', 'aanpassing', 'akkoord', 'anders'], COLLEAGUES_V = ['mentoren', 'vak', 'lob', 'sectie', 'niemand', 'weetniet'];
  const syncText = () => { const ok = LOG.last ? LOG.last() : null; return ok === true && !(LOG.pending && LOG.pending()) ? t('syncOk') : ok === false ? t('syncBad') : t('syncWait'); };
  const pfbMsg = () => (LOG.last && LOG.last() === true && !(LOG.pending && LOG.pending())) ? t('pfbThanks') : t('pfbDone');
  window.addEventListener('e18log', () => { const a = document.getElementById('tsync'); if (a) a.textContent = syncText(); const b = document.getElementById('pfbmsg'); if (b) b.innerHTML = pfbMsg(); });
  const repUrl = () => { const m = location.pathname.match(/^(.*?\/)(?:en\/|g\/[a-z-]+\/)?[a-z0-9-]+\/(?:index\.html)?$/); return location.origin + (m ? m[1] : '/') + 'docenten/klasrapport.html?klas=' + encodeURIComponent(T.code); };
  const repMail = () => T.code && T.share === true && LOG.validCode(T.code) ? `<p id="trepmail"><a class="btn ghost" href="mailto:?subject=${encodeURIComponent(t('repMailSubj', L.title))}&amp;body=${encodeURIComponent(t('repMailBody', L.title, repUrl()))}">${t('repMailBtn')}</a></p>` : '';
  const startRow = () => { const canStart = T.share !== null || !LOG.on(); return `<div class="row"><button class="btn esc-go big" data-act="t-start" ${canStart ? '' : 'disabled aria-describedby="tshare"'}>${t('startLesson')}</button></div><p class="note">${canStart ? t('startNote') : t('chooseFirst')}</p>`; };
  function feedbackBlock() {
    if (T.fb === 'sent') return `<section class="t-card" id="tfb" tabindex="-1"><h2>${t('fbH')}</h2><p>${t(navigator.onLine === false ? 'fbOffline' : 'fbSent')}</p><p id="fbshare">${t('fbShare')} <a href="mailto:?subject=${encodeURIComponent(t('fbShareSubj', L.title))}&amp;body=${encodeURIComponent(t('fbShareBody', L.title, shareUrl()))}">${t('fbShareLink')}</a></p></section>`;
    const sel = (name, idv, lab, opts) => `<label class="field" for="${idv}">${lab}<select id="${idv}" name="${name}">${opts.map(([v, x]) => `<option value="${v}" ${(T.draft[name] || '') === v ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>`;
    const d = T.draft, radio = (name, val, lab) => `<label class="opt"><input type="radio" name="${name}" value="${val}" ${d[name] === val ? 'checked' : ''}><span>${lab}</span></label>`;
    const off = !LOG.on() ? t('sendNoConfig') : '';
    return `<section class="t-card"><h2>${t('fbH')}</h2><p>${t('fbLead')}</p>
      <form class="t-fb" data-form="fb" novalidate>
        <fieldset><legend>${t('fbAgain')}</legend><div class="opts">${radio('again', 'ja', t('fbJa'))}${radio('again', 'twijfel', t('fbTwijfel'))}${radio('again', 'nee', t('fbNee'))}</div></fieldset>
        <fieldset><legend>${t('fbUsed')}</legend><div class="opts">${radio('used', 'heel', t('fbHeel'))}${radio('used', 'kort', t('fbKort'))}${radio('used', 'deels', t('fbDeels'))}</div></fieldset>
        ${sel('second', 'fbs', t('fbSecond'), t('fbSecondOpts'))}
        <p class="note">${esc(t('noNames'))}</p>
        <label class="field" for="fbw">${t('fbWorked')}<textarea id="fbw" name="worked" maxlength="500">${esc(d.worked || '')}</textarea><small>${t('max500')}</small></label>
        <label class="field" for="fbn">${t('fbNotworked')}<textarea id="fbn" name="notworked" maxlength="500">${esc(d.notworked || '')}</textarea><small>${t('max500')}</small></label>
        ${sel('colleague', 'fbc', t('fbColleague'), t('fbColleagueOpts'))}
        <div class="t-two"><label class="field" for="fbp">${t('fbPupils')}<input id="fbp" name="pupils" type="number" inputmode="numeric" min="0" max="500" value="${esc(d.pupils || '')}"></label>
        <label class="field" for="fbm">${t('fbMinutes')}<input id="fbm" name="minutes" type="number" inputmode="numeric" min="0" max="600" value="${esc(d.minutes || '')}"></label></div>
        <label class="opt"><input type="checkbox" name="quote" value="1" id="fbq"><span>${t('fbQuote')}</span></label>
        ${T.share === false ? `<p class="note" id="fbnee">${t('fbNeeNote')}</p><label class="opt"><input type="checkbox" name="fbok" value="1"><span>${t('fbNeeOk')}</span></label>` : ''}
        ${T.fbErr ? `<p class="err" role="alert" id="fberr">${esc(T.fbErr)}</p>` : ''}<p class="note" id="fbwhere">${off || t('fbWhere')}</p>
        <div class="row"><button class="btn esc-go" type="submit" ${off ? 'disabled' : ''}>${t('fbSend')}</button></div></form></section>`;
  }
  // Teacher "Bronnen" (belasting G4 S7): only name, link and check date of a source; never its key, its `until` note or the content team's notes.
  // room.teacherDetail (spec: "Bronnen en uitzonderingen") is shown in the room's closed block as background, without internal markers.
  // The room's closed block lists the sources of its questions, then the sources that note names, in that order.
  const srcItem = k => { const S = (L.sources || {})[k]; return S ? `<li>${srcLink(k)}${S.checked ? ' (' + t('srcChecked', fmtDate(S.checked)) + ')' : ''}</li>` : ''; };
  function roomSrcKeys(R) {
    const all = Object.keys(L.sources || {}), keys = [];
    R.questions.forEach(Q => [].concat(Q.sources || []).forEach(k => { if (all.includes(k) && !keys.includes(k)) keys.push(k); }));
    const note = [].concat(R.teacherDetail || []).join(' ');
    if (note) all.map(k => [k, note.search(new RegExp('(^|[^A-Za-z0-9_-])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![A-Za-z0-9_-])'))]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1]).forEach(([k]) => { if (!keys.includes(k)) keys.push(k); });
    return keys;
  }
  // teacherDetail is shown to the teacher as background (exceptions, extra answers), with content-team markers removed:
  // sentences naming internal checks, and parentheses that only point at internal files or notes.
  const INTERNAL = /\b(check ?[AB]\d*|factcheck|gate [A-Z]?\d|zie Onzeker|onderzoeksdossier|content team|contentteam)\b/i;
  function teacherBg(R) {
    const txt = [].concat(R.teacherDetail || []).join(' ');
    if (!txt) return '';
    const parts = txt.replace(/\s*\(([^()]*)\)/g, (m, x) => INTERNAL.test(x) ? '' : m).replace(/([.!?])\s+(?=[A-Z0-9"€])/g, '$1\u0000').split('\u0000'); // sentence split without a lookbehind (Safari < 16.4)
    return parts.filter(x => !INTERNAL.test(x)).join(' ').trim();
  }
  const roomSrcBlock = R => {
    const keys = roomSrcKeys(R), bg = teacherBg(R);
    if (!keys.length && !bg) return '';
    return `<details class="t-detail t-rsrc"><summary>${t('detailH')}</summary>${bg ? `<p class="esc-plain t-bg">${esc(bg)}</p>` : ''}${keys.length ? `<ul class="t-src">${keys.map(srcItem).join('')}</ul>` : ''}</details>`;
  };
  function sourcesBlock() {
    const keys = Object.keys(L.sources || {}); if (!keys.length) return '';
    const body = `<ul class="t-src">${keys.map(srcItem).join('')}</ul>`;
    return `<section class="t-card">${(L.teacher || {}).hideKern ? `<details class="t-detail"><summary><h2>${t('srcH')}</h2></summary>${body}</details>` : `<h2>${t('srcH')}</h2>${body}`}</section>`;
  }
  // Answer sheet from the spec (teacher.answers): { head, rows, after, format }. Cells keep the spec's wording; **x** is bold.
  // The teacher never sees an option letter or id: unless format is 'text' (the lesson's own wording, shown as written), the answer cell of each
  // question row shows the right answer as it is on the pupil screen (or the question's own `sheet` text), and a leading option letter is dropped.
  const mdb = x => esc(x).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
  const AS = () => (L.teacher || {}).answers;
  const LETTER = /^[a-f] (?=\S)/, KEYISH = /\b[A-Z]\d+ [a-f]\b/;
  const sheetText = Q => Q.sheet || (Q.type === 'number' ? '' : answerLabel(Q, Q.correct));
  const chkAns = Q => Q.sheet || (Q.options.find(o => o[0] === Q.correct) || [, ''])[1];
  function ansRooms() { // room number per row: the leading digit of the first cell, carried down; rows before any room or without one get 0
    let cur = 0; return AS().rows.map(r => { const m = /^\s*(\d+)/.exec(r[0] || ''); if (m) cur = Number(m[1]); else if (/Code/.test(r.join(' '))) cur = 0; return cur; });
  }
  function ansCol() { const h = AS().head, i = h.findIndex(x => /antwoord|answer/i.test(x) && !/waarom|why/i.test(x)); return i >= 0 ? i : Math.min(2, h.length - 1); }
  function ansRowsShown() {
    const A = AS(), rn = ansRooms(), col = ansCol();
    if (A.format === 'text') return A.rows;
    const isQ = A.rows.map((r, i) => rn[i] > 0 && !r.some(c => /\*\*/.test(c))), seen = {};
    return A.rows.map((r, i) => {
      const out = r.map((c, j) => j === col ? c.replace(LETTER, '') : c);
      if (!isQ[i]) return out;
      const R = L.rooms[rn[i] - 1], k = seen[rn[i]] = (seen[rn[i]] || 0) + 1, n = isQ.filter((x, m) => x && rn[m] === rn[i]).length;
      const Q = R && n === R.questions.length ? R.questions[k - 1] : null, txt = Q ? sheetText(Q) : '';
      if (txt) out[col] = txt;
      return out;
    });
  }
  function ansTable(ri) { // ri: room number (1..n) for that room's rows without the room column, or null for the whole sheet
    const A = AS(), rn = ansRooms(), rows = ansRowsShown().filter((r, i) => ri == null || rn[i] === ri), cut = ri == null ? 0 : 1;
    return `<div class="esc-tscroll" role="region" tabindex="0" aria-label="${esc(t('ansSheetH'))}"><table class="t-ans"><thead><tr>${A.head.slice(cut).map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>`
      + rows.map(r => `<tr>${r.slice(cut).map((c, j) => `<td data-h="${esc(A.head.slice(cut)[j] || '')}">${mdb(c)}</td>`).join('')}</tr>`).join('') + '</tbody></table></div>';
  }
  // The line under the spec table is shown only when it is the lesson's own wording, not a key of letters (the check key below replaces that).
  const chkForms = () => !L.check ? [] : hasB() ? ['A', 'B'] : ['A'];
  const chkLabel = (f, i) => (hasB() ? f : 'V') + (i + 1);
  // The specs write the check key with the question ids (C1 ... C4 for form A, B1 ... B4 for form B); the teacher sees the form's own labels.
  function relabel(a) {
    const map = {}; chkForms().forEach(f => formQs(f).forEach((Q, i) => { map[Q.id] = chkLabel(f, i); }));
    const ids = Object.keys(map).filter(x => /\d/.test(x)).sort((x, y) => y.length - x.length).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    return ids.length ? a.replace(new RegExp('\\b(' + ids.join('|') + ')\\b', 'g'), m => map[m]) : a;
  }
  const ansAfter = () => { const a = AS() && AS().after; return a && (AS().format === 'text' || !KEYISH.test(a)) ? `<p>${mdb(relabel(a))}</p>` : ''; };
  // Start and end check key: question and right answer text per form, as on the pupil screen.
  const checkKey = () => !L.check ? '' : `<h3 class="h3">${t('chkHead')}</h3>` + chkForms().map(f => `${hasB() ? `<p><b>${t('formN', f)}</b></p>` : ''}<table class="t-chk"><thead><tr><th scope="col">${t('colQ')}</th><th scope="col">${t('colRight')}</th></tr></thead><tbody>`
    + formQs(f).map((Q, i) => `<tr><td><b class="t-cl">${chkLabel(f, i)}</b> ${esc(Q.prompt)}${Q.control ? ` <small>${t('ctlTag')}</small>` : ''}</td><td>${esc(chkAns(Q))}</td></tr>`).join('') + '</tbody></table>').join('');
  function sheet() {
    const TP = L.teacher || {}, plan = TP.plan || [];
    const lesplan = plan.length ? `<h2>${t('planH')}</h2>${planTable(plan, 's-plan')}<p>${esc(t('planTotal', planTotal(plan)))}</p>` : '';
    const top = `<h1>${esc(t('sheetTitle', L.title))}</h1>${lesplan}${planExtras(TP)}`;
    const chk = chkForms().map(f => `<h2>${t('chkHead')}${hasB() ? ' ' + t('formN', f).replace(/^\S+/, w => w.toLowerCase()) : ''}</h2><table><tbody>${formQs(f).map((Q, i) => `<tr><td><b>${chkLabel(f, i)}</b> ${esc(Q.prompt)}${Q.control ? ` <small>${t('ctlTag')}</small>` : ''}</td><td>${esc(chkAns(Q))}</td></tr>`).join('')}</tbody></table>`).join('');
    if (AS()) return `<section class="sheet" aria-hidden="true">${top}<p>${t('sheetCode', esc(lockCode()))}</p>${ansTable(null)}${ansAfter()}${chk}</section>`;
    return `<section class="sheet" aria-hidden="true">${top}<p>${t('sheetCode', esc(lockCode()))}</p>`
      + L.rooms.map((R, i) => `<h2>${esc(t('roomItem', i + 1, R.title))}</h2><table><thead><tr><th>${t('colQ')}</th><th>${t('colAns')}</th><th>${t('colWhy')}</th></tr></thead><tbody>${R.questions.map(Q => `<tr><td>${esc(Q.prompt)}</td><td>${ansHtml(Q)}</td><td>${esc(Q.explain)}</td></tr>`).join('')}<tr><td>${t('digitForLock')}</td><td><b>${esc(R.digit)}</b></td><td></td></tr></tbody></table>`).join('') + chk + '</section>';
  }
  // Paper version for a class without devices: rooms, documents and questions, no answers. Nothing on paper is logged.
  // The digit line on paper (stem G4 E8, sfmbo E9): "Cijfer 1 van het slot: <clue>" once, without the clue's own "Het 1e cijfer (van het slot):",
  // and a "Typ ..." sentence of the clue becomes "Schrijf ... op:" (the box follows when it is the last sentence). Screen texts are unchanged.
  function paperDigit(R, i) {
    const at = L.rooms.slice(0, i).reduce((s, x) => s + x.digit.length, 0) + 1;
    return `<p class="p-digit"><b>${esc(t('paperDigit', at, R.digit.length))}:</b> ${esc(t('paperClue', String(R.clue || '')))} <span class="box">&nbsp;</span></p>`;
  }
  function paper() {
    const q = (Q, i) => `<div class="pq">${Q.situ ? `<p>${esc(Q.situ)}</p>` : ''}<p><b>${V12 && Q.bonus ? t('v12Bonus') + ': ' : (i + 1) + '. '}${esc(Q.prompt)}</b></p>${Q.legend ? `<p class="esc-legend">${esc(Q.legend)}</p>` : ''}${V12 && Q.task ? `<p>${esc(Q.task)}</p>` : ''}${V12 && Q.example ? `<p><b>${t('v12Example')}</b> ${esc(Q.example)}</p>` : ''}${Q.type === 'sort' ? `<table class="v12-ptab"><thead><tr><th></th>${Q.buckets.map(b => `<th>${esc(b[1])}</th>`).join('')}</tr></thead><tbody>${Q.items.map(([id, x], n) => `<tr><td>${Q.layout === 'kaarten' ? n + 1 + '. ' : ''}${esc(x)}</td>${Q.buckets.map(() => '<td class="c">&#9744;</td>').join('')}</tr>`).join('')}</tbody></table>`
      : Q.type === 'spot' ? `${Q.head && Q.head.title ? `<p><b>${esc(Q.head.title)}</b></p>` : ''}<ol class="v12-plines">${Q.lines.map(l => `<li>${esc(l[1])}</li>`).join('')}</ol><p>${esc(t('v12SpotPaper', Q.correct.length))}</p>`
      : Q.type === 'number' ? `<p>${t('paperAnswer')}<span class="box">&nbsp;</span>${Q.unit ? ' ' + esc(Q.unit) : ''}</p>`
      : `<ul class="paper-opts">${Q.options.map(o => `<li>&#9744; ${esc(o[1])}</li>`).join('')}</ul>${Q.type === 'multi' ? `<p>${t('paperMulti')}</p>` : ''}`}</div>`;
    // Start check (form A) on the first page, end check (form B, or the same questions) on the last page.
    const chk = (f, h) => !L.check ? '' : `<section class="room"><h2>${h}</h2>${formQs(f).map((Q, i) => q(Q, i)).join('')}</section>`;
    return `<section class="paper" aria-hidden="true"><h1>${esc(L.title)}</h1><p>${esc(L.fictional)}</p><p>${t('paperIntro')}</p>${chk('A', t('checkStart'))}`
      + L.rooms.map((R, i) => `<section class="room"><h2>${esc(t('roomItem', i + 1, R.title))}</h2><p>${esc(R.intro)}</p>${docsFor(R, null, null, true)}${R.questions.map((Q, n) => n === R.questions.length - 1 ? q(Q, n).replace(/<\/div>$/, () => paperDigit(R, i) + '</div>') : q(Q, n)).join('')}</section>`).join('')
      + `<section class="lockp"><h2>${t('lockTitle')}</h2><p>${esc(V12 && L.kast ? L.kast.paper : (L.lock && L.lock.intro) || t('lockIntro'))}</p>${V12 && L.kast ? `<p><b>${esc(L.kast.planner.title)}</b></p><ol>${L.kast.planner.rows.map(r => `<li>${esc(r[1])} (${esc(L.rooms.find(R => R.icon === r[0]).title)})</li>`).join('')}</ol><p>${esc(t('v12Kast'))} ${esc(L.kast.note)}</p>` : ''}<p>${lockCode().split('').map(() => '<span class="box">&nbsp;</span>').join(' ')}</p></section>${chk(hasB() ? 'B' : 'A', t('checkEnd'))}</section>`;
  }
  // Teacher answer page of Kamers op papier: a separate section (never inside .paper), printed after the rooms. Answers as on the pupil screen, no option letters.
  function paperKey() {
    return `<section class="paper-key" aria-hidden="true"><h1>${esc(t('paperKeyH'))}</h1><p><b>${esc(t('paperKeyWarn'))}</b></p><p>${esc(L.title)}. ${t('sheetCode', esc(lockCode()))}</p>`
      + L.rooms.map((R, i) => `<h2>${esc(t('roomItem', i + 1, R.title))}</h2><table><tbody>${R.questions.map((Q, n) => `<tr><td>${n + 1}. ${esc(Q.short || Q.prompt)}</td><td>${ansHtml(Q)}</td></tr>`).join('')}<tr><td>${t('digitForLock')}</td><td><b>${esc(R.digit)}</b></td></tr></tbody></table>`).join('')
      + (L.check ? chkForms().map(f => `<h2>${t('chkHead')}${hasB() ? ' ' + t('formN', f).replace(/^\S+/, w => w.toLowerCase()) : ''}</h2><table><tbody>${formQs(f).map((Q, n) => `<tr><td><b>${chkLabel(f, n)}</b> ${esc(Q.prompt)}${Q.control ? ` <small>${t('ctlTag')}</small>` : ''}</td><td>${esc(chkAns(Q))}</td></tr>`).join('')}</tbody></table>`).join('') : '') + '</section>';
  }
  // Lesson plan: rows { from, to, title, text } (lesson minutes; the length is to minus from) and a moment row { at, title, text }
  // such as the stop at minute 33 (no length). Older lessons give { min, title, text } with the length only.
  const planLen = p => p.at != null ? 0 : p.from != null ? p.to - p.from : p.min || 0;
  const planTotal = plan => plan.reduce((s, p) => s + planLen(p), 0);
  function planTable(plan, cls) {
    const ranged = plan.some(p => p.from != null || p.at != null);
    const head = ranged ? [t('colLessonMin'), t('colDur'), t('colWhat'), t('colHow')] : [t('colMin'), t('colWhat'), t('colHow')];
    const h = i => ` data-h="${esc(head[i])}"`; // column names for the stacked layout on a phone (sfmbo G4 E1)
    const row = p => ranged ? (p.at != null ? `<tr class="t-moment"><td${h(0)}>${esc(p.at)}</td><td${h(1)}>${t('planMoment')}</td>` : `<tr><td${h(0)}>${esc(t('planRange', p.from, p.to))}</td><td${h(1)}>${esc(t('planDur', planLen(p)))}</td>`)
      + `<td${h(2)}><b>${esc(p.title)}</b></td><td${h(3)}>${esc(p.text)}</td></tr>` : `<tr><td${h(0)}>${p.min}</td><td${h(1)}><b>${esc(p.title)}</b></td><td${h(2)}>${esc(p.text)}</td></tr>`;
    return `<table class="${cls}"><thead><tr>${head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${plan.map(row).join('')}</tbody></table>`;
  }
  // Teacher-only lines under the plan: materials ("Nodig"), the tip and the care points ("Let op"). Also on the printed teacher sheet.
  // On the teacher screen the care points sit near the top instead (careTop); the printed teacher sheet keeps them here.
  function planExtras(TP, screen) {
    return (TP.materials && TP.materials.length ? `<p class="t-needs"><b>${t('needs')}</b> ${TP.materials.map(esc).join(', ')}.</p>` : '')
      + (TP.tip ? `<div class="t-tip"><p class="t-tip-h">${t('tipH')}</p><p>${esc(TP.tip)}</p></div>` : '')
      + (!screen && TP.care && TP.care.length ? `<div class="t-care"><p class="t-care-h">${t('careH')}</p><ul>${TP.care.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>` : '');
  }
  // Print-only slips for the teacher: one A4 portrait page with as many slips as fit cleanly (2 for a normal slip), cut lines between them. Printing logs and stores nothing.
  const SLIPS_N = () => Math.max(1, E18Slip.perPage(L.slip));
  // Optional circle rows of a slip field (`choices: [[label, choice, choice, ...], ...]`, default off): one row per scale, each choice in its own box.
  const slipChoices = (f, from, to) => !Array.isArray(f.choices) ? '' : f.choices.slice(from || 0, to).map(c => `<div class="slip-c${to ? ' slip-ci' : ''}">${c[0] ? `<span class="slip-cl">${esc(c[0])}</span>` : ''}${c.slice(1).map(x => `<span class="slip-o">${esc(x)}</span>`).join('')}</div>`).join('');
  const choiceText = f => !Array.isArray(f.choices) ? '' : ' ' + f.choices.map(c => (c[0] ? c[0] + ' ' : '') + c.slice(1).join(' / ')).join('. ');
  function slips() {
    const S = L.slip; if (!S) return '';
    // Each field: one row with the label (and a short hint, such as the choices to circle) and the first writing line; a long hint goes on its own row
    // under that line (E18Slip.hintBelow), so it never wraps beside the label; further writing lines follow at full width.
    const hint = f => `<small class="slip-hint">${esc(f.hint)}</small>`;
    const n = SLIPS_N(), one = `<article class="slip-cell"><h2 class="slip-h">${esc(S.title)}</h2>${S.intro ? `<p class="slip-i">${esc(S.intro)}</p>` : ''}`
      + S.fields.map((f, i) => { const below = E18Slip.hintBelow(f);
        const inl = E18Slip.choiceInline(f);
        return `<div class="slip-f${inl ? ' slip-fc' : ''}"><div class="slip-r"><span class="slip-l">${i + 1}. ${esc(f.label)}${f.hint && !below ? ' ' + hint(f) : ''}</span>${inl ? slipChoices(f, 0, 1) : ''}${slipLines(f) ? '<span class="slip-w"></span>' : ''}</div>`
          + `${below ? `<p class="slip-hb">${hint(f)}</p>` : ''}${slipChoices(f, inl ? 1 : 0)}${'<span class="slip-x"></span>'.repeat(Math.max(0, slipLines(f) - 1))}</div>`; }).join('')
      + `${S.footer ? `<p class="slip-foot">${esc(S.footer)}</p>` : ''}</article>`;
    return `<section class="slips slips-n${n}" aria-hidden="true">${one.repeat(n)}</section>`;
  }
  // Beroepenblad (optional lesson data `beroepenblad: { button, title, intro, note }`, default off): a print-only A4 for pairs on paper, one per pair,
  // with per room its title and the reveal (remText), the lesson's revealNote and each room's source line. No answers, no digits, no code. Nothing is logged.
  const BB = () => L.beroepenblad;
  const bbBtn = () => esc(BB().button || t('bbBtn'));
  function beroepenblad() {
    if (!BB()) return '';
    return `<section class="bblad" aria-hidden="true"><h1>${esc(BB().title || t('bbTitle'))}</h1>${BB().intro ? `<p class="bb-i"><b>${esc(BB().intro)}</b></p>` : ''}`
      + L.rooms.map((R, i) => `<section class="bb-room"><h2>${esc(t('roomItem', i + 1, R.title))}</h2>${R.reveal ? `<ul>${R.reveal.lines.map(x => `<li>${esc(x)}</li>`).join('')}</ul>${R.reveal.src ? `<p class="bb-src">${t('srcLabel')} ${esc(R.reveal.src)}</p>` : ''}` : `<p>${esc(remText(R))}</p>`}</section>`).join('')
      + `${L.revealNote ? `<p class="bb-n">${esc(L.revealNote)}</p>` : ''}</section>`;
  }
  // Teacher-only extras (optional): audience lines at the top of the teacher screen, and the "Dit wordt vaak gevraagd" question and answer block under the plan.
  // The first audience line stays in view; the others sit in a closed "Meer over deze les", so the Start card is above the fold at 1366 x 768.
  const audienceBlock = TP => { if (!TP.audience) return ''; const A = [].concat(TP.audience);
    return `<section class="t-aud" id="taud"><p>${esc(A[0])}</p>${A.length > 1 ? `<details class="t-aud-more"><summary>${t('audMore')}</summary>${A.slice(1).map(x => `<p>${esc(x)}</p>`).join('')}</details>` : ''}</section>`; };
  // "Let op" near the top of the teacher screen (stem G4 E7): one closed block right under the Start card, "Let op (n punten)".
  const careTop = TP => !(TP.care && TP.care.length) ? '' : `<details class="t-care t-care-top" id="tcare"><summary class="t-care-h">${esc(t('careTop', TP.care.length))}</summary><ul>${TP.care.map(x => `<li>${esc(x)}</li>`).join('')}</ul></details>`;
  // Mbo variant of the teacher text (4 Dec 2026, mbo burgerschap): which part of burgerschap the lesson fits, cases (bbl, stage, huren) and a
  // question for the class. Only when the lesson has teacher.mbo; closed by default, so it does not get in the way in havo or vwo.
  const mboBlock = TP => { const M = TP.mbo; if (!M) return '';
    const src = (M.sources || []).map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a>`).join(', ');
    return `<section class="t-card" id="tmbo"><details class="t-detail"><summary><h2>${esc(M.title)}</h2></summary><p>${esc(M.fit)}</p>${(M.cases || []).map(c => `<h3>${esc(c.title)}</h3><p>${esc(c.text)}</p>`).join('')}${M.ask ? `<p><b>${t('mboAsk')}</b> ${esc(M.ask)}</p>` : ''}${M.note ? `<p class="note">${esc(M.note)}</p>` : ''}${src ? `<p class="note">${t('mboSrc')} ${src}</p>` : ''}</details></section>`; };
  const quickBlock = () => L.fast && L.fast.q ? `<section class="t-card" id="tquick"><h2>${t('quickTH')}</h2><p><b>${t('quickQ')}</b> ${esc(L.fast.q)}</p><p><b>${t('quickA')}</b> ${esc(L.fast.a || '')}</p></section>` : '';
  const faqBlock = TP => { if (!(TP.faq && TP.faq.length)) return quickBlock();
     const body = `<dl class="t-faq">${TP.faq.map(f => `<div><dt>${esc(f.q)}</dt><dd>${esc(f.a)}</dd></div>`).join('')}</dl>`;
    return quickBlock() + `<section class="t-card">${TP.hideKern ? `<details class="t-detail"><summary><h2>${t('faqH')}</h2></summary>${body}</details>` : `<h2>${t('faqH')}</h2>${body}`}</section>`; };
  // ----- v3: Klasresultaten (backend-v2/CLIENT_SPEC.md section 2). After the stop, with Ja and a valid class code, the teacher screen reads the
  // class summary: GET, no request headers (no CORS preflight), no cookies. 20 s between reads, one in flight, abort after 10 s, pause while the
  // page is hidden, offline or the panel is not on screen; back off on errors; stop 15 minutes after the stop (then a button reads once per click).
  // Only #tres-body and #tres-status are updated, never a full render, so focus and typed text stay. The answer is untrusted: see resClean.
  const RES_EVERY = 20, RES_MAX = 120, RES_ABORT_MS = 10000, RES_STOP_MS = 15 * 60000;
  const RES = { data: null, json: '', state: 'wait', err: false, timer: 0, ctrl: null, inflight: false, wait: RES_EVERY, errs: 0, stoppedAt: 0, done: false, at: 0 };
  const resWanted = () => S.view === 'teacher' && T.stopped === true && LOG.on() && T.share === true && LOG.validCode(T.code);
  function resReset() { if (RES.ctrl) try { RES.ctrl.abort(); } catch (e) { /* already done */ } clearTimeout(RES.timer);
    Object.assign(RES, { shown: null, data: null, json: '', state: 'wait', err: false, timer: 0, ctrl: null, inflight: false, wait: RES_EVERY, errs: 0, stoppedAt: 0, done: false, at: 0 }); }
  const fin = v => Number.isFinite(v) ? v : null;
  function resClean(x) {
    if (!x || typeof x !== 'object' || Array.isArray(x)) return null;
    if (x.error != null) return { error: true, retry: Number.isFinite(x.retry) ? Math.max(0, Math.min(600, x.retry)) : 0 };
    if (x.enough === false) return { enough: false };
    if (x.enough !== true) return null;
    const rooms = {};
    (Array.isArray(x.rooms) ? x.rooms : []).forEach(r => {
      const R = r && typeof r === 'object' && L.rooms.find(y => y.id === r.room); if (!R || rooms[R.id]) return;
      const qs = {}; (Array.isArray(r.questions) ? r.questions : []).forEach(q => { const Q = q && typeof q === 'object' && R.questions.find(y => y.id === q.q); if (!Q || qs[Q.id]) return;
        const w = q.wrong && typeof q.wrong === 'object' ? { choice: q.wrong.choice, n: fin(q.wrong.n) } : null;
        qs[Q.id] = { firstRight: fin(q.firstRight), wrong: w }; });
      rooms[R.id] = { started: fin(r.started), finished: fin(r.finished), firstRight: fin(r.firstRight), hardest: R.questions.some(Q => Q.id === r.hardest) ? r.hardest : null, qs };
    });
    const ck = k => x.check && x.check[k] && typeof x.check[k] === 'object' ? { mean: fin(x.check[k].mean), max: fin(x.check[k].max) } : { mean: null, max: null };
    const lock = x.lock && typeof x.lock === 'object' ? { reached: fin(x.lock.reached), opened: fin(x.lock.opened), few: x.lock.reached === null } : { reached: null, opened: null, few: false };
    return { enough: true, updated: typeof x.updated === 'string' ? x.updated : '', pairs: fin(x.pairs), ended: fin(x.ended), lock, start: ck('start'), end: ck('end'),
      startWith: L.rooms.some(R => R.id === x.startWith) ? x.startWith : null, rooms };
  }
  // The most chosen wrong answer as the pupils saw it; null when it is not an answer of this question.
  function wrongText(Q, c) {
    if (Q.type === 'number') return Number.isFinite(c) ? withUnit(c, Q) : null;
    const lab = id => { const o = typeof id === 'string' && Q.options.find(x => x[0] === id); return o ? o[1] : null; };
    if (Q.type === 'multi') { if (!Array.isArray(c) || !c.length) return null; const ls = c.map(lab); return ls.every(Boolean) ? ls.join(' + ') : null; }
    if (Q.type === 'sort') { if (!Array.isArray(c) || !c.length) return null; const bad = c.map(x => /^(.+)-([^-]+)$/.exec(String(x))).filter(m => m && Q.correct[m[1]] && Q.correct[m[1]] !== m[2]);
      const ls = bad.map(m => { const it = Q.items.find(x => x[0] === m[1]); return it ? it[1] + ': ' + bucketLabel(Q, m[2]) : null; }); return ls.length && ls.every(Boolean) ? ls.join(' · ') : null; }
    if (Q.type === 'spot') { if (!Array.isArray(c) || !c.length) return null; const ls = c.map(id => { const i = Q.lines.findIndex(l => l[0] === id); return i < 0 ? null : t('ruleN', i + 1).replace(/:$/, ''); }); return ls.every(Boolean) ? ls.join(' + ') : null; }
    return lab(c);
  }
  const dec = n => { const r = Math.round(n * 10) / 10; return lang === 'nl' ? String(r).replace('.', ',') : String(r); };
  const hhmm = d => String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const resQText = Q => { const x = Q.short || Q.prompt; return /[.?!:]$/.test(x) ? x : x + '.'; };
  function resBody() {
    const D = RES.data;
    if (!D || !D.enough) return '';
    const lead = D.startWith ? (() => { const i = L.rooms.findIndex(R => R.id === D.startWith); return `<p class="t-res-lead">${esc(t('resStart', i + 1, L.rooms[i].title))}</p>`; })() : '';
    const rooms = L.rooms.map((R, i) => { const x = D.rooms[R.id], head = `<h3><span class="t-k">${t('roomN', i + 1)}</span> ${esc(R.title)}</h3>`;
      // Backend v2.9+ sends every count under 3 as null (privacy): null is "minder dan 3", never 0. The older backend sends numbers; both work.
      if (!x || x.started === 0) return `<article class="t-room">${head}<p class="note">${t('resEmpty')}</p></article>`;
      const Q = x.hardest ? R.questions.find(y => y.id === x.hardest) : null, q = Q ? x.qs[Q.id] : null;
      const hard = Q && q && q.firstRight != null ? `<p><b>${t('resHard')}</b> ${esc(resQText(Q))} ${esc(t('resHardPct', Math.round(q.firstRight)))}</p>` : '';
      const wt = Q && q && q.wrong ? wrongText(Q, q.wrong.choice) : null;
      const wrong = wt ? `<p><b>${t('resWrong')}</b> ${esc(wt)} ${esc(t('resWrongN', q.wrong.n))}</p>` : '';
      return `<article class="t-room">${head}<p>${esc(x.started == null ? t('resFewRoom') : t('resDone', x.finished, x.started))}</p>${hard}${wrong}</article>`; }).join('');
    const max = D.start.max || D.end.max;
    const chk = D.start.mean != null && D.end.mean != null && max ? `<p>${esc(t('resCheck', dec(D.start.mean), dec(D.end.mean), max))}</p>` : '';
    return `${lead}<div class="t-rooms">${rooms}</div>${chk}`;
  }
  function resStatus() {
    const D = RES.data;
    if (D && D.enough) { const u = new Date(D.updated), time = hhmm(isNaN(u) ? new Date(RES.at || now()) : u); return t('resFoot', time) + (RES.err ? ' ' + t('resErr') : ''); }
    if (D && !D.enough) return RES.err ? t('resErr') : t('resFew');
    return RES.err ? t('resErr') : t('resWait');
  }
  const resAct = () => RES.done ? `<button class="btn ghost small" data-act="res-refresh" id="tres-refresh" ${RES.inflight ? 'disabled' : ''}>${t('resRefresh')}</button>` : '';
  function resBlock() {
    if (!T.stopped) return '';
    if (T.share === false) return `<p class="note t-resno" id="tresno">${t('resNo')}</p>`;
    if (!(LOG.on() && T.share === true && LOG.validCode(T.code))) return '';
    return `<section class="t-card t-res" id="tres" aria-labelledby="tres-h"><h2 id="tres-h">${t('resH')}</h2><div id="tres-body">${resBody()}</div><p class="note" id="tres-status" aria-live="polite">${esc(resStatus())}</p><div id="tres-act">${resAct()}</div></section>`;
  }
  function resUpdate() {
    const b = document.getElementById('tres-body'), st = document.getElementById('tres-status'), ac = document.getElementById('tres-act'); if (!b) return;
    const body = resBody(); if (RES.shown !== body) { RES.shown = body; b.innerHTML = body; keepEuro(b); } // the HTML only changes when the answer changed
    const txt = resStatus(); if (st.textContent !== txt) st.textContent = txt;
    const a = resAct(); if (ac.innerHTML !== a) ac.innerHTML = a;
    const vo = document.getElementById('vsout'), vr = document.getElementById('vsres'); // the Lesverslag follows the summary
    if (vo) { const h = vsOut(); if (vo.innerHTML !== h) vo.innerHTML = h; }
    if (vr) { const x = vsResText(); if (vr.textContent !== x) vr.textContent = x; }
  }
  function resFetch(manual) {
    const ep = LOG.endpoint(); if (!ep || RES.inflight) return;
    const url = ep + (ep.includes('?') ? '&' : '?') + 'action=class&code=' + encodeURIComponent(T.code) + '&product=' + encodeURIComponent(PRODUCT), code = T.code;
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null, kill = setTimeout(() => { if (ctrl) ctrl.abort(); }, RES_ABORT_MS);
    RES.inflight = true; RES.ctrl = ctrl;
    const done = (x, raw) => {
      clearTimeout(kill); if (code !== T.code || RES.ctrl !== ctrl) return; // a new class code or a reset in the meantime
      RES.inflight = false; RES.ctrl = null; RES.at = now();
      if (x && !x.error) { RES.err = false; RES.errs = 0; RES.wait = RES_EVERY; if (raw !== RES.json) { RES.json = raw; RES.data = x; } }
      else { RES.err = true; RES.errs++; RES.wait = RES.errs === 1 ? Math.max(RES_EVERY, (x && x.retry) || 0) : Math.min(RES_MAX, RES.wait * 2); RES.wait = Math.min(RES_MAX, RES.wait); }
      resUpdate(); if (!manual) resSync(true);
    };
    try {
      fetch(url, { method: 'GET', credentials: 'omit', cache: 'no-store', redirect: 'follow', referrerPolicy: 'no-referrer', signal: ctrl ? ctrl.signal : undefined })
        .then(r => r.ok ? r.text() : Promise.reject(new Error('http ' + r.status)))
        .then(txt => { let j = null; try { j = JSON.parse(txt); } catch (e) { j = null; } const c = resClean(j); done(c, c ? JSON.stringify(c) : ''); })
        .catch(() => done(null, ''));
    } catch (e) { done(null, ''); }
  }
  // Called after every render and on visibility and connection changes. after: a read just ended, so the next one waits RES.wait seconds.
  function resSync(after) {
    if (!resWanted()) { clearTimeout(RES.timer); RES.timer = 0; return; }
    if (!RES.stoppedAt) RES.stoppedAt = now();
    if (document.visibilityState === 'hidden' || navigator.onLine === false) { clearTimeout(RES.timer); RES.timer = 0; return; }
    if (RES.done || RES.inflight) return;
    if (now() - RES.stoppedAt >= RES_STOP_MS) { RES.done = true; clearTimeout(RES.timer); RES.timer = 0; resUpdate(); return; }
    if (RES.timer) return;
    const go = () => { RES.timer = 0; if (!resWanted() || document.visibilityState === 'hidden' || navigator.onLine === false) return;
      if (now() - RES.stoppedAt >= RES_STOP_MS) { RES.done = true; resUpdate(); return; } resFetch(false); };
    if (after) RES.timer = setTimeout(go, RES.wait * 1000);
    else { LOG.flush(); resFetch(false); }
  }

  // ----- v3: the local reuse record (CLIENT_SPEC.md section 3): which lessons this device started, on how many days and the last day. No id. -----
  // Read and written only on the teacher screen and only when the teacher chose Ja; never by a pupil code path, never in a pupil event.
  const DEV_KEY = 'e18-docent';
  const localDate = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dayNo = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5 : NaN; };
  const bucket = n => n <= 7 ? 'week' : n <= 31 ? 'maand' : 'langer';
  function readRec() {
    try { const x = JSON.parse(localStorage.getItem(DEV_KEY) || 'null');
      if (x && x.v === 1 && x.les && typeof x.les === 'object' && !Array.isArray(x.les)) return x; } catch (e) { /* blocked or broken: start again */ }
    return { v: 1, les: {} };
  }
  function writeRec(rec) { try { localStorage.setItem(DEV_KEY, JSON.stringify(rec)); return true; } catch (e) { return false; } }
  const devOk = () => LOG.on() && T.share === true;
  function devExists() { if (!devOk() || T.devGone) return false; try { return localStorage.getItem(DEV_KEY) != null; } catch (e) { return false; } }
  function devReuse() {
    if (!devOk()) return;
    const today = localDate(), rec = readRec(), prev = rec.les[RAW.slug];
    const pv = prev && Number.isInteger(prev.n) && prev.n >= 1 && !isNaN(dayNo(prev.d)) ? prev : null;
    if (pv && pv.d !== today) tlog('reuse', { product: PRODUCT, times: Math.min(5, pv.n + 1), since: bucket(Math.max(0, dayNo(today) - dayNo(pv.d))) });
    if (!pv || pv.d !== today) rec.les[RAW.slug] = { n: (pv ? pv.n : 0) + 1, d: today };
    if (writeRec(rec)) T.devGone = false;
  }
  const devLine = () => devExists() ? `<p class="note t-dev" id="tdev">${t('devNote')} <button class="btn ghost small" data-act="dev-forget" id="tdevforget">${t('devForget')}</button></p>` : '';

  // This device's unsent results (handoff 1 Dec 2026): a line on the teacher screen when events wait longer than 2 minutes, kept up to date by tick().
  const pendN = () => LOG.on() ? LOG.pending(120000) : 0;
  const pendLine = () => { const n = pendN(); return `<p class="note" id="tpend" role="status"${n ? '' : ' hidden'}>${n ? esc(t('pending', n)) : ''}</p>`; };
  let pendAt = 0;
  function pendSync() { if (now() - pendAt < 2000) return; pendAt = now(); const el = document.getElementById('tpend'); if (!el) return; const n = pendN(); el.hidden = !n; el.textContent = n ? t('pending', n) : ''; }
  // ----- v3 teacher kit, after lesson 1 (d34): "Klaar in 15 minuten", "Probleem?", Projectiemodus, Lesverslag. Screen memory only. -----
  const qsMs = () => T.qs.acc + (T.qs.run ? now() - T.qs.t0 : 0);
  const qsMin = () => Math.max(1, Math.round(qsMs() / 60000));
  function qsTick(id, on) {
    const Q = T.qs; if (on === false) Q.done.delete(id); else Q.done.add(id);
    const all = t('qsSteps').every(x => Q.done.has(x[0]));
    if (all && Q.run) { Q.acc = qsMs(); Q.run = false; Q.fin = true; } else if (!all && Q.fin) { Q.fin = false; if (Q.on) { Q.run = true; Q.t0 = now(); } }
  }
  function qsBlock() {
    const Q = T.qs, steps = t('qsSteps'), n = steps.filter(x => Q.done.has(x[0])).length;
    const act = id => id === 'print' ? `<button class="btn ghost small" data-act="qs-do" data-v="print">${t('print')}</button>` : id === 'paper' ? `<button class="btn ghost small" data-act="qs-do" data-v="print-paper">${t('paperBtn')}</button><button class="btn ghost small" data-act="qs-do" data-v="print-paper-key">${t('paperKeyBtn')}</button>${BB() ? `<button class="btn ghost small" data-act="qs-do" data-v="print-bblad">${bbBtn()}</button>` : ''}`
      : id === 'link' ? `<a class="btn ghost small" href="${esc(baseLink() + '?log=0' + (lang === 'nl' ? '' : '&lang=' + lang))}" target="_blank" rel="noopener" data-qs-link="1">${t('qsOpenPupil')}</a>`
      : id === 'board' ? (CY ? `<a class="btn ghost small" href="${esc(cyBoardHref())}" target="_blank" rel="noopener">${esc(CYS.tBoardBtn)}</a>` : `<button class="btn ghost small" data-act="proj">${t('qsToProj')}</button>`) : '';
    const status = Q.fin ? t('qsFin', qsMin()) : t('qsStatus', n, steps.length);
    return `<section class="t-card qs" id="tqs" aria-labelledby="qs-h"><div class="qs-top"><div><h2 id="qs-h" tabindex="-1">${t('qsH')}</h2><p>${t('qsLead')}</p></div>
      <div class="qs-clock"><p class="t-k" id="qs-k">${t('qsTimeK')}</p><p class="qs-time"><span id="qstime" role="timer" aria-labelledby="qs-k">${mmss(qsMs() / 1000)}</span></p><p class="note" id="qsstatus">${esc(status)}</p>
        <div class="row">${!Q.on ? `<button class="btn small" data-act="qs-start">${t('qsStart')}</button>` : Q.fin ? '' : `<button class="btn ghost small" data-act="qs-pause">${Q.run ? t('qsPause') : t('qsGo')}</button>`}${Q.on ? `<button class="btn ghost small" data-act="qs-reset">${t('qsReset')}</button>` : ''}</div></div></div>
      <ol class="qs-steps">${steps.map(([id, title, text], i) => `<li class="${Q.done.has(id) ? 'done' : ''}"><input type="checkbox" id="qs-${id}" data-qs="${id}" ${Q.done.has(id) ? 'checked' : ''}><div><label for="qs-${id}"><span class="t-k">${t('qsStep', i + 1)}</span> ${esc(title)}</label><p>${esc(text)}</p><div class="row">${act(id)}</div></div></li>`).join('')}</ol>
      <p class="note">${t('qsLocal')}</p></section>`;
  }
  const probList = () => `<div class="t-pbs">${(ACC ? t('probs').map(p => p[0] === 'stuck' ? [p[0], p[1], t('accStuck', READ_S)] : p) : t('probs')).map(([id, title, lines]) => `<details class="t-pb" data-pb="${id}" ${T.pbOpen.has(id) ? 'open' : ''}><summary>${esc(title)}</summary>${lines.map(l => `<p>${esc(l)}</p>`).join('')}</details>`).join('')}</div>`;
  const probBlock = () => `<section class="t-card t-prob" id="tprob" aria-labelledby="tprob-h"><h2 id="tprob-h" tabindex="-1">${t('probH')}</h2>${probList()}</section>`;
  // Lesverslag: the class summary from the Klasresultaten when it is on screen (whole class only, no answers), otherwise the teacher's own counts.
  function vsLines() {
    const V = T.vs, errs = [], lines = [t('vsTitle', L.title)], txt = (k, max) => String(V[k] == null ? '' : V[k]).replace(/\s+/g, ' ').trim().slice(0, max);
    const whole = (k, lo, hi) => { const x = txt(k, 4); if (!x) return undefined; return /^\d{1,3}$/.test(x) && +x >= lo && +x <= hi ? +x : null; };
    const date = txt('date', 10), group = txt('group', 40), pupils = whole('pupils', 1, 60), note = txt('note', 240);
    let prep = whole('prep', 1, 120); if (prep === undefined && T.qs.fin) prep = qsMin();
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) lines.push(t('vsLDate', fmtDate(date)));
    if (group) lines.push(t('vsLGroup', group));
    if (pupils === null) errs.push(t('vsErrPupils')); else if (pupils) lines.push(t('vsLPupils', pupils));
    if (prep === null) errs.push(t('vsErrPrep')); else if (prep) lines.push(t('vsLPrep', prep));
    const D = RES.data && RES.data.enough && T.stopped ? RES.data : null;
    if (D) {
      lines.push(t('vsLRes'));
      if (D.pairs != null) lines.push('- ' + t('vsLPairs', D.pairs, D.ended)); // null counts: "minder dan 3" (backend v2.9+)
      if (D.lock.reached != null) lines.push('- ' + t('vsLLock', D.lock.opened, D.lock.reached)); else if (D.lock.few) lines.push('- ' + t('vsLLockFew'));
      const max = D.start.max || D.end.max; if (D.start.mean != null && D.end.mean != null && max) lines.push('- ' + t('resCheck', dec(D.start.mean), dec(D.end.mean), max));
      L.rooms.forEach((R, i) => { const x = D.rooms[R.id]; if (!x || x.started === 0) return; lines.push('- ' + t('vsLRoom', i + 1, R.title, x.finished, x.started));
        const Q = x.hardest && R.questions.find(y => y.id === x.hardest), q = Q && x.qs[Q.id]; if (q && q.firstRight != null) lines.push('  ' + t('vsLHard', (Q.short || Q.prompt).replace(/[.:]$/, ''), Math.round(q.firstRight))); });
    }
    const hands = L.rooms.map((R, i) => { const v = whole('h-' + R.id, 0, pupils || 60); if (v === null) errs.push(t('vsErrHand', R.title, pupils || 60)); return v == null ? null : t('vsLHand', i + 1, R.title, v); }).filter(Boolean);
    if (hands.length) { lines.push(t('vsLHands')); hands.forEach(h => lines.push('- ' + h)); } else if (!D) lines.push(t('vsLNoHands'));
    if (note) lines.push(t('vsLNote', note.replace(/"/g, '\'')));
    lines.push(t('vsLEnd'));
    return { lines, errs };
  }
  const vsOut = () => { const V = vsLines(); if (RAW.lessonVersion) V.lines.splice(1, 0, t('vsVer', RAW.lessonVersion)); return `${V.errs.length ? `<ul class="err" role="alert">${V.errs.map(e => `<li>${esc(e)}</li>`).join('')}</ul>` : ''}<div class="vs-text">${V.lines.map((l, i) => i === 0 ? `<h3>${esc(l)}</h3>` : `<p>${esc(l)}</p>`).join('')}</div>`; };
  // Where the class results come from, in the same words as the Ja/Nee card (shareWhat): after the stop, if sharing works; otherwise a show of hands.
  const vsResText = () => RES.data && RES.data.enough && T.stopped ? t('vsResOn') : !LOG.on() ? t('vsResNone') : T.share === false ? t('vsResNee') : t('vsResOff');
  function vsBlock() {
    const V = T.vs, f = (k, lab, type, help, extra = '') => `<label class="field" for="vs-${k}">${lab}${help ? ` <small>${help}</small>` : ''}<input id="vs-${k}" data-vs="${k}" type="${type}" autocomplete="off" value="${esc(V[k] || '')}" ${extra}></label>`;
    return `<section class="t-card t-vs" id="tvs" aria-labelledby="tvs-h"><h2 id="tvs-h">${t('vsH')}</h2><p>${t('vsLead')}</p>
      <div class="vs-in"><div class="t-two">${f('date', t('vsDate'), 'date', '')}${f('group', t('vsGroup'), 'text', t('vsGroupHelp', (L.teacher || {}).groupExample || (L.teacher || {}).level), 'maxlength="40"')}${f('pupils', t('vsPupils'), 'text', '', 'inputmode="numeric" maxlength="3"')}${f('prep', t('vsPrep'), 'text', '', `inputmode="numeric" maxlength="3" placeholder="${T.qs.fin ? qsMin() : ''}"`)}</div>
      <fieldset><legend>${t('vsHard')} <small>${t('vsHardHelp')}</small></legend><div class="t-two">${L.rooms.map((R, i) => f('h-' + R.id, esc(t('roomItem', i + 1, R.title)), 'text', '', 'inputmode="numeric" maxlength="3"')).join('')}</div></fieldset>
      ${f('note', t('vsNote'), 'text', t('vsNoteHelp'), 'maxlength="240"')}<p class="note" id="vsres">${esc(vsResText())}</p></div>
      <h3 class="h3">${t('vsPreview')}</h3><div class="vs-out" id="vsout">${vsOut()}</div>
      <div class="row"><button class="btn ghost" data-act="print-verslag">${t('vsPrint')}</button></div><p class="note">${t('vsLocal')}</p></section>`;
  }
  // Projectiemodus: the board view. Large timer, class code, short link and QR, the rules, per room a guide time; never an answer or the lock code.
  // Guide time (stem G4 E9): the rooms' optional `minutes` share out the escape time (also when the teacher picks another time); else an even split.
  const roomWeights = () => L.rooms.every(R => R.minutes > 0) ? L.rooms.map(R => R.minutes) : L.rooms.map(() => 1);
  const projRooms = () => { const n = L.rooms.length, dur = T.dur * 60, used = dur - T.left, w = roomWeights(), sum = w.reduce((a, b) => a + b, 0);
    const ends = w.map((x, i) => Math.round(dur * w.slice(0, i + 1).reduce((a, b) => a + b, 0) / sum)), at = ends.findIndex(e => used < e);
    const k = T.left <= 0 ? n : used <= 0 ? -1 : at < 0 ? n - 1 : at;
    return { k, list: L.rooms.map((R, i) => ({ R, until: mmss(dur - ends[i]) })) }; };
  // v1.1 (B9): `guideMin` minutes per room from the start of the timer (Route 18: 4, so 24:00 shows 20:00, 16:00, 12:00, 08:00), then one line for the
  // end check and Snel klaar? until 00:00. The class timer itself is unchanged.
  const projRoomsG = () => { const n = L.rooms.length, dur = T.dur * 60, used = dur - T.left, ends = L.rooms.map((R, i) => Math.min(dur, (V12 && L.guideAt ? L.guideAt[i] : (i + 1) * GUIDE) * 60)), at = ends.findIndex(e => used < e);
    const k = T.left <= 0 ? n + 1 : used <= 0 ? -1 : at < 0 ? n : at;
    return { k, after: true, list: L.rooms.map((R, i) => ({ R, until: mmss(dur - ends[i]) })) }; };
  function projNow() { const P = GUIDE ? projRoomsG() : projRooms(); document.querySelectorAll('.p-rooms li').forEach((li, i) => { li.classList.toggle('now', i === P.k); li.classList.toggle('past', i < P.k); if (i === P.k) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); }); }
  function viewProj() {
    const link = T.code ? pupilLink() : '', web = /^https?:\/\//.test(link), M = web && QR ? QR.qr(link) : null, n = M ? M.length + 8 : 0, P = GUIDE ? projRoomsG() : projRooms();
    const join = T.code ? `${M ? `<div class="p-qr"><svg viewBox="0 0 ${n} ${n}" role="img" aria-label="${t('qrLabel')}" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${QR.qrPath(M)}" fill="#000"/></svg></div>` : ''}
        <div class="p-code"><p class="t-k">${t('classCode')}</p><p class="p-codev" id="pcode">${esc(T.code)}</p><p class="p-go">${t('projJoin')} <b id="pshort">${linkHtml(shortOf(baseLink()))}</b> ${t('projJoinCode')}</p></div>`
      : `<p class="p-wait">${t('projNoCode')}</p>`;
    const stop = T.stopped ? `<section class="t-stop p-stop" id="tstoph" tabindex="-1" aria-live="polite"><h2>${t('stopH')}</h2><ol class="t-steps">${t(L.check ? 'stopBoard' : 'stopBoardNoCheck').map(x => `<li>${esc(x)}</li>`).join('')}</ol></section>` : '';
    // The plan's stop minute holds for the lesson's own escape time only. With another timer (e.g. 16 minutes for a 30-minute lesson) the board
    // leaves it out instead of showing a wrong minute (pilot-kit review 17 Nov 2026).
    const stopAt = T.dur === (RAW.minutes || 30) ? planStop() : null;
    return `<div class="p-view"><header class="p-head"><div><p class="eyebrow">${esc(t('projEyebrow', T.dur) + (stopAt != null ? ' · ' + t('projStopAt', stopAt) : ''))}</p><h1 class="p-h1" tabindex="-1">${esc(L.title)}</h1></div>
      <div class="row"><button class="btn ghost small" data-act="p-prob" aria-expanded="${T.pProb}" aria-controls="pprob">${t('probBtn')}</button><button class="btn ghost small" data-act="proj-back" id="pback">${t('projBack')}</button></div></header>
      <div class="p-main"><section class="t-timer p-timer${T.left <= 0 ? ' over' : ''}" aria-label="${t('timer')}"><p class="t-clock" id="tclock" role="timer">${mmss(T.left)}</p>${overNote()}
          <div class="row">${runBtn()}<button class="btn ghost" data-act="t-reset">${t('reset')}</button><button class="btn t-stopbtn" data-act="t-stop" id="tstop" aria-pressed="${T.stopped}">${T.stopped ? t('stopUndo') : t('stopBtn')}</button></div>${stop}</section>
        <section class="p-join" aria-label="${t('startTitle')}">${join}</section>
        <section class="p-side"><ul class="p-rules">${(ACC ? t('accProjRules', READ_S) : t('projRules')).map(x => `<li>${esc(x)}</li>`).join('')}</ul>
          <h2 class="p-rh">${t('projRoomsH')}</h2><ol class="p-rooms">${P.list.map((x, i) => `<li class="${i === P.k ? 'now' : ''}${i < P.k ? ' past' : ''}"${i === P.k ? ' aria-current="step"' : ''}><span class="p-rn" aria-hidden="true">${i + 1}</span><span class="p-rt"><span class="sr">${t('roomN', i + 1)}: </span>${esc(x.R.title)}</span><span class="p-ru">${esc(t('projUntil', x.until))}</span></li>`).join('')}${P.after ? `<li class="p-after${P.k === P.list.length ? ' now' : ''}${P.k > P.list.length ? ' past' : ''}"${P.k === P.list.length ? ' aria-current="step"' : ''}><span class="p-rn" aria-hidden="true">✓</span><span class="p-rt">${esc(t('accProjAfter'))}</span><span class="p-ru">${esc(t('projUntil', '00:00'))}</span></li>` : ''}</ol></section></div>
      <div id="pprob" class="p-prob" ${T.pProb ? '' : 'hidden'}>${probList()}</div>
      <p class="p-note">${GUIDE ? esc(t('accProjNote', GUIDE)) : t(L.rooms.every(R => R.minutes > 0) ? 'projNoteW' : 'projNote')}</p></div>`;
  }
  // Light gate before the answers and the lock digits (persona QA M5; since 1 Dec 2026 the teacher screen itself needs the teacher route, R3): "Toon antwoorden" first shows
  // "Dit is voor de docent" and one button. Not security (the printed sheets and the page source still hold the answers); memory only, once per page load.
  const keyBody = html => T.keyOk ? `<div class="t-keybody">${html}</div>`
    : `<div class="t-gate" role="group" aria-label="${esc(t('keyGateLabel'))}"><p><b>${t('keyGate')}</b></p><button class="btn small" data-act="t-key-ok">${t('keyGateBtn')}</button></div><div class="t-keybody" hidden tabindex="-1">${html}</div>`;
  // The stop moment of the lesson plan (the `at` row named Stop, else the first `at` row): shown in Projectiemodus, never a fixed minute.
  const planStop = () => { const p = ((L.teacher || {}).plan || []).filter(x => x.at != null); return (p.find(x => /stop/i.test(x.title || '')) || p[0] || {}).at; };
  // Rondkijken (overzichtschat 7 Dec 2026): every Start makes a class code, so before Start one line sends a teacher who is only looking around
  // to the lesson page or the pupil screen. The lesson page is found via the canonical link that build_all.py adds only when les/<slug>.html exists
  // (the selector has no quotes: build_all.py skips a page whose html already holds the canonical attribute in quotes).
  const lesHref = () => { const c = document.querySelector('link[rel=canonical]'), m = c && /\/les\/([a-z0-9-]+)\.html$/.exec(c.getAttribute('href') || ''); return m ? '../les/' + m[1] + '.html' : ''; };
  const lookLine = () => lesHref() ? `<p class="t-look" id="tlook">${t('lookQ')} <a href="${esc(lesHref())}">${t('lookLes')}</a> ${t('lookRest')}</p>` : '';
  function viewTeacher() {
    const TP = L.teacher || {}, plan = TP.plan || [], total = planTotal(plan);
    const canStart = !LOG.on() || T.share !== null;
    // Once the lesson has started, the class code, the short link and the QR come first in the card, above the fold at 1366 x 768 (persona QA m1).
    const start = T.code ? (T.stopped ? joinBlock() : '') + choiceBlock() + `<div class="row"><button class="btn ghost small" data-act="t-new">${t('newCode')}</button></div>` : choiceBlock() + (LOG.on() ? '' : startRow()); // E18-P1 (R3 F-03): Start sits directly under Ja and Nee (startRow in choiceBlock)
    // Before Start the card is only the sharing choice and the button (the steps for the pupils name the link and code, which come after Start).
    const steps = T.stopped ? `<section class="t-stop" id="tstoph" tabindex="-1" aria-live="polite"><h2>${t('stopH')}</h2><ol class="t-steps">${t(L.check ? 'stopBoard' : 'stopBoardNoCheck').map(s => `<li>${esc(s)}</li>`).join('')}</ol><p class="note">${t('stopTeacher')}</p></section>`
      : `<h2>${t('startTitle')}</h2>${T.code ? `<ol class="t-steps">${(TP.start || t('steps')).map(s => `<li>${esc(s)}</li>`).join('')}</ol>` : ''}`;
    const disc = t('disclaimer', RAW.checked ? fmtDate(RAW.checked) : '', RAW.validUntil ? fmtDate(RAW.validUntil) : '') + (RAW.lessonVersion ? ' ' + t('verLine', RAW.lessonVersion) : '');
    // Answers and the lock code are never open on the board: every key is a closed "Toon antwoorden" that warns "Niet tonen op het bord".
    const keySum = `<summary>${t('showAnswers')} <span class="t-warn">${t('keyWarn')}</span></summary>`;
    const allKey = `<details class="t-key t-secret" id="tans">${keySum}${keyBody(`<p class="note">${t('keyWarnLong')}</p><h3 class="h3">${t('allAnswersH')}</h3><p class="t-lockcode">${t('lockCode')} <b class="t-url">${esc(lockCode())}</b></p>${AS() ? ansTable(null) + ansAfter() : ''}${checkKey()}`)}</details>`;
    const anyDiscuss = L.rooms.some(R => R.discuss && R.discuss.length);
    return `<div class="t-view"><header class="t-head"><div><p class="eyebrow">${t('forTeacher')}</p><h1 class="t2" tabindex="-1">${esc(L.title)}</h1><p class="t-sub">${esc(t('tSub', total || 45, TP.level))}</p></div>
      <div class="row">${langSwitch()}${CY ? `<a class="btn" href="${esc(cyBoardHref())}" target="_blank" rel="noopener" id="tproj">${esc(CYS.tBoardBtn)}</a>` : `<button class="btn" data-act="proj" id="tproj">${t('projBtn')}</button>`}<button class="btn ghost" data-act="goto-prob">${t('probBtn')}</button><button class="btn ghost" data-act="pupil">${t('toPupil')}</button></div></header>
      ${CY ? cyTeacherCard() : ''}${T.code ? '' : lookLine() + audienceBlock(TP)}<div class="t-top${T.code ? ' started' : ''}"><section class="t-card t-startc">${T.code && !T.stopped ? `<div class="t-joinfirst" id="tjoin">${joinBlock()}</div>` : ''}${steps}${start}</section>${CY ? cyTimerBlock() : timerBlock()}</div>
      ${careTop(TP)}${T.code ? audienceBlock(TP) : ''}${pendLine()}${resBlock()}${qsBlock()}
      <section class="t-card"><h2>${t('planH')}</h2>${TP.goal ? `<p><b>${t('goal')}</b> ${esc(TP.goal)}</p>` : ''}<div class="esc-tscroll" role="region" tabindex="0" aria-label="${esc(t('planH'))}">${planTable(plan, 't-plan')}</div>
        ${planExtras(TP, true)}<div class="row"><button class="btn ghost" data-act="print">${t('print')}</button><button class="btn ghost" data-act="print-paper">${t('paperBtn')}</button><button class="btn ghost" data-act="print-paper-key">${t('paperKeyBtn')}</button>${BB() ? `<button class="btn ghost" data-act="print-bblad">${bbBtn()}</button>` : ''}${L.slip ? `<button class="btn ghost" data-act="print-slips">${esc(L.slip.button || t('slipBtn'))}</button>` : ''}</div><p class="note">${t('paperNote')}</p>${BB() ? `<p class="note" id="bbnote">${esc(BB().note || t('bbNote', BB().button || t('bbBtn')))}</p>` : ''}${L.slip ? `<p class="note" id="slipnote">${SLIPS_N() === 1 ? t('slipNote1', L.slip.button || t('slipBtn'), 30) : t('slipNote', SLIPS_N(), Math.ceil(30 / SLIPS_N()))}</p>` : ''}</section>
      ${probBlock()}${mboBlock(TP)}${faqBlock(TP)}<section class="t-card"><h2>${anyDiscuss ? t('discussH') : t('perRoomH')}</h2><div class="t-rooms">${L.rooms.map((R, i) => `<article class="t-room"><h3><span class="t-k">${t('roomN', i + 1)}</span> ${esc(R.title)}</h3>
        ${R.discuss && R.discuss.length ? `<ul class="esc-talk">${R.discuss.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}${remText(R) ? (TP.hideKern ? `<details class="t-detail t-kern"><summary>${t('hideKernH')}</summary><p class="esc-plain"><b>${t('core')}</b>${esc(remText(R))}</p></details>` : `<p class="esc-plain"><b>${t('core')}</b>${esc(remText(R))}</p>`) : ''}${R.teacherNote ? `<p class="esc-plain"><b>${t('teacherNoteH')}</b>${esc(R.teacherNote)}</p>` : ''}${roomSrcBlock(R)}
        <details class="t-key t-secret">${keySum}${keyBody(AS() ? ansTable(i + 1) : `<dl>${R.questions.map(Q => `<div><dt>${esc(Q.short || Q.prompt)}</dt><dd>${ansHtml(Q)}</dd></div>`).join('')}<div><dt>${t('digitForLock')}</dt><dd>${esc(R.digit)}</dd></div></dl>`)}</details></article>`).join('')}</div>
        ${allKey}</section>
      <section class="t-card"><h2>${t('closeH')}</h2>${TP.closing ? `<p class="t-closing">${esc(TP.closing)}</p>` : ''}${L.debrief && L.debrief.length ? `<p>${t('debriefNote')}</p><ul class="esc-talk">${L.debrief.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</section>
      ${vsBlock()}${sourcesBlock()}${feedbackBlock()}${devLine()}${repMail()}<p class="t-disc" id="tdisc">${esc(disc)}</p>${RAW.lessonVersion && Array.isArray(RAW.changes) && RAW.changes.length ? `<details class="t-disc t-changes" id="tchanges"><summary>${t('verChanges')}</summary><ul>${RAW.changes.map(c => `<li><b>${esc(c.v)}</b> (${esc(fmtDate(c.date))}): ${esc(c.text)}</li>`).join('')}</ul></details>` : ''}<p class="t-disc t-licence" id="tlicence">${esc(t('licenceA'))}<a href="${esc(t('licenceUrl'))}" rel="license noopener">${esc(t('licenceName'))}</a>${esc(t('licenceB'))}</p></div>${sheet()}${paper()}${paperKey()}${slips()}${beroepenblad()}`;
  }

  // Euro amounts never break after the sign (belasting G4 S5): every "€ 2.140" in the page text is wrapped in a no-wrap span after a render.
  // Text only (textContent stays the same), never attributes, inputs or the QR code.
  const EUR = /€\s?-?\d(?:[\d.,]*\d)?(?:,-)?/g;
  function keepEuro(root) {
    if (!root || (root.textContent || '').indexOf('€') < 0) return;
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeValue.indexOf('€') < 0 || !n.parentNode || n.parentNode.closest('.eur, script, style, textarea, svg') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const nodes = []; while (w.nextNode()) nodes.push(w.currentNode);
    nodes.forEach(n => { const x = n.nodeValue; EUR.lastIndex = 0; if (!EUR.test(x)) return; EUR.lastIndex = 0;
      const f = document.createDocumentFragment(); let at = 0, m;
      while ((m = EUR.exec(x))) { if (m.index > at) f.appendChild(document.createTextNode(x.slice(at, m.index))); const sp = document.createElement('span'); sp.className = 'eur'; sp.textContent = m[0]; f.appendChild(sp); at = m.index + m[0].length; }
      if (at < x.length) f.appendChild(document.createTextNode(x.slice(at))); n.parentNode.replaceChild(f, n); });
  }
  // No "Toon waar het staat" button that points at nothing (mbo G4 S5): the button stays only when its target is on the page and holds text.
  function pointCheck() { const b = app.querySelector('[data-act="show-line"]'); if (!b) return; const el = document.getElementById(b.dataset.id);
    if (!el || !el.getClientRects().length || !(el.textContent || '').trim()) { (b.closest('.esc-spotrow') || b).remove(); const gq = S.run && S.run.q; if (S.view === 'q' && gq && gq.state === 'gate' && !gq.spotSeen) { gq.noSpot = true; const rb = document.getElementById('reveal'); if (rb) rb.textContent = gateReady(gq) ? t('gateShow') : t('gateWait'); } } }
  // "Toon waar het staat" (stem G4 E1): the target is scrolled to the middle of the screen (its top when it is taller than half the screen), focused and
  // flashed once, on every screen size. The target keeps its "Kijk hier" mark.
  function showSpot(el) {
    const vh = window.innerHeight || document.documentElement.clientHeight, tall = el.getBoundingClientRect().height > vh / 2;
    el.scrollIntoView({ block: tall ? 'start' : 'center', inline: 'nearest' }); el.focus({ preventScroll: true });
    el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1700);
  }
  // ----- render and focus -----
  function render(focus, keepScroll) {
    if ((S.view === 'teacher' || S.view === 'proj') && !teacherRoute()) S.view = 'start'; // R3: no teacher screen, board or answers without #docent or #bord
    const v = S.view;
    const html = v === 'brief' ? cyBriefView() : v === 'mis' ? cyMisView() : v === 'start' ? viewStart() : v === 'check' ? viewCheck(S.phase) : v === 'intro' ? viewRoomIntro() : v === 'q' ? viewQuestion() : v === 'pro' ? viewPro()
      : v === 'clue' ? viewClue() : v === 'lock' ? viewLock() : v === 'open' ? viewOpen() : v === 'stop' ? viewStop() : v === 'win' ? viewWin() : v === 'boss' ? viewBoss() : v === 'call' ? viewCall() : v === 'spoed' ? viewSpoed() : v === 'proj' ? viewProj() : viewTeacher();
    app.innerHTML = (outdated() ? `<p class="banner" role="note" id="outdated">${esc(L.staleText || t('outdated'))}</p>` : '') + html + (ESCAPE_VIEWS.includes(v) && S.run ? stopBar() : '');
    keepEuro(app); pointCheck(); gateTick(); readTick(); openTick(); if (v !== 'q') document.querySelectorAll('.r18-fly').forEach(x => x.remove()); if (v === 'boss') bossUi();
    if (V13) v13After(v);
    if (CY) cyPost(v);
    document.body.dataset.view = v === 'teacher' ? 'teacher' : v === 'proj' ? 'proj' : 'pupil';
    ss.set('view', v === 'teacher' || v === 'proj' ? v : null); // a teacher reload comes back here (init); any pupil screen clears it
    document.title = (v === 'teacher' || v === 'proj' ? t('teacherTitle') : '') + L.title + ' · Escape 18';
    if (!keepScroll) window.scrollTo(0, 0);
    const el = (focus && app.querySelector(focus)) || app.querySelector('h1');
    if (el) el.focus({ preventScroll: !!keepScroll });
    saveRun(); if (v === 'boss') bossSave(); if (v === 'win') endSave();
    resSync();
  }
  // Feedback after Controleer (persona QA M2): on a phone the "Nog niet goed" nudge or the right-answer card can sit above or below the screen after
  // a tap far down (multi-select, number, digit). After the render it is focused (render) and, when not fully in view, scrolled into view.
  function inView(sel) {
    const el = app.querySelector(sel); if (!el) return;
    const r = el.getBoundingClientRect(), vh = window.innerHeight || document.documentElement.clientHeight;
    if (r.top >= 0 && r.bottom <= vh) return;
    el.scrollIntoView({ block: r.height > vh - 24 || r.top < 0 ? 'start' : 'end' });
  }
  // Mid-escape (start check to end check): leaving the page asks first. A reload restores the run (saveRun), but Back or a tap on the logo leaves the lesson.
  // Also on the teacher screen and the board while the timer runs: a reload keeps it (saveT), and since 1 Dec 2026 (R10) a closed tab too, for 3 hours.
  const MID_VIEWS = ['check', 'intro', 'q', 'clue', 'lock', 'open', 'stop', 'pro', 'boss', 'call', 'spoed', 'brief', 'mis']; // boss: a reload comes back to the boss (bossSave), but asks first, as mid-escape
  window.addEventListener('beforeunload', e => { if ((S.run && MID_VIEWS.includes(S.view)) || ((S.view === 'teacher' || S.view === 'proj') && T.running)) { e.preventDefault(); e.returnValue = ''; return ''; } });

  // ----- pupil actions -----
  function startRun() {
    const coin = new Uint8Array(1); crypto.getRandomValues(coin);
    clearRun(); // a new start: the old record goes
    BS = null; bossClear(); endClear(); // eindbaas: a new pair starts without the last play (the record on this device stays); v1.3: nor its end screen
    S.run = Object.assign(freshRun(), { forms: hasB() && coin[0] & 1 ? ['B', 'A'] : ['A', hasB() ? 'B' : 'A'] });
    plog('start', { variant: L.variant || 'basis', lang }); if (CY && S.run) { S.run.checkAt = now(); S.run.lees = S.lees || 'gewoon'; }
    if (L.check) { S.view = 'check'; S.phase = 'start'; render(); } else enterRoom(0);
  }
  function enterRoom(i) { const r = run(); if (!r.t0) r.t0 = now(); r.ri = i; r.qi = 0; r.roomT0 = now(); if (V13) v13EnterRoom(i); S.view = 'intro'; if (V12) { r.fx = 'intro'; r.rcq = v12RecallOn(i) ? 'ask' : null; r.rcAt = r.rcq ? now() : 0; } render('#rt'); }
  function showQ(i) { const r = run(); if (V12) r.fx = 'q'; r.qi = i; r.q = { t0: now(), tries: 0, first: undefined, hint: false, state: 'ask', right: false, tried: [], picked: [], raw: '', numErr: false, multiErr: false, sorted: {} }; S.view = 'q'; render('#qp'); firstSpot(); }
  // Chromebook fold (stem G4 E5): at 1366 x 768 a long rule box or document can end below the screen, so the line a question needs is cut off. On the
  // first view of a question with a pointer to a rule or document line, the page scrolls just enough to bring that line (all of them for a list) into
  // view, never past the top of the question block, so the prompt stays on screen. Nothing is marked. The scroll is made in the same task as the render,
  // before the first paint of the question, so the page never moves on screen (no animation, also with prefers-reduced-motion) and a tap cannot race it.
  // Not below 861 px: there the documents follow the answers and "Bekijk de documenten" leads to them (stem G4 E1).
  function firstSpot() {
    const mq = q => !!(window.matchMedia && window.matchMedia(q).matches);
    if (S.view !== 'q' || mq('(max-width:860px)')) return;
    const els = pointsOf(ques().pointTo).filter(p => p.doc === '@rules' || p.doc[0] !== '@').map(p => document.getElementById(p.id)).filter(e => e && e.getClientRects().length);
    const head = app.querySelector('.esc-qv .esc-a'); if (!els.length || !head) return;
    const vh = window.innerHeight || document.documentElement.clientHeight, low = Math.max(...els.map(e => e.getBoundingClientRect().bottom)); if (low <= vh) return;
    const dy = Math.min(low + 16 - vh, head.getBoundingClientRect().top - 8);
    if (dy > 0) window.scrollTo(window.scrollX, window.scrollY + Math.ceil(dy));
  }
  const same = (a, b) => a.length === b.length && a.every(x => b.includes(x));
  const isRight = (Q, v) => Q.type === 'sort' ? same(v, sortWant(Q)) : Q.type === 'spot' ? same(v, Q.correct) : Q.type === 'number' ? Math.abs(v - Q.correct) <= (Q.tolerance || 0) + 1e-9 : Q.type === 'multi' ? same(v, Q.correct) : v === Q.correct;
  let fbAt = 0; // L-DOUBLETAP: time of the last answer; links in the feedback card ignore taps for 500 ms after it
  function answer(v) {
    fbAt = now();
    const r = run(), q = r.q, Q = ques(), R = room();
    if (q.state === 'done' || q.state === 'gate' || !readReady(q)) return; // v1.1: no new choice during the read time
    q.tries++; if (q.tries === 1) q.first = v;
    if (isRight(Q, v)) { q.state = 'done'; q.right = true; if (q.tries === 1 && !q.hint) { r.first++; if (V12 && Q.bonus) r.bstars = (r.bstars || 0) + 1; } else if (V13 && q.tries === 2 && q.joker) { q.jstar = true; r.jk = (r.jk || 0) + 1; if (Q.bonus) r.bstars = (r.bstars || 0) + 1; } else if (V12 && q.tries === 2 && !hintOf(q)) { q.halfStar = true; r.half = (r.half || 0) + 1; if (Q.bonus) r.bhalf = (r.bhalf || 0) + 1; } } // "In één keer goed": first try and no hint (stem G4 E4)
    else if (q.tries === 1) { q.state = 'retry'; if (Q.type === 'single') q.tried.push(v); if (ACC) q.readAt = now(); if (V12) q.tally = v12Tally(Q, q, v); }
    else { q.state = 'gate'; q.right = false; q.gateAt = now(); q.spotSeen = false; q.noSpot = false; } // E18-GATE: read before the answer shows
    if (q.state === 'done') { r.done++; if (V12 && !Q.bonus) r.std = (r.std || 0) + 1; }
    if (V13) v13Answered(Q, q);
    if (q.state === 'done') { const big = typeof q.first === 'number' && !(Math.abs(q.first) <= 10000000); // privacy item 7: a typed number above 10,000,000 (a phone number?) is never sent
      plog('answer', Object.assign({ room: R.id, q: Q.id }, big ? {} : { choice: q.first }, { first: q.right && q.tries === 1, tries: q.tries, hint: hintOf(q), sec: Math.round((now() - q.t0) / 1000), right: q.right === true })); }
    render(q.state === 'done' ? '#fb' : '#nudge', true); inView(q.state === 'done' ? '#fb' : '#nudge');
    if (ACC && !RM()) { if (q.state !== 'done') shake(Q, v); else if ((q.tries === 1 && !q.hint) || q.halfStar || q.jstar) requestAnimationFrame(starFly); if (V13 && q.cel && q.state === 'done' && q.right) setTimeout(v13First, 60); }
  }
  function reveal() { // E18-GATE: the right answer after the reading time
    const r = run(), q = r.q, Q = ques(), R = room();
    if (!q || q.state !== 'gate' || !gateReady(q)) return;
    fbAt = now(); q.state = 'done'; r.done++; if (V12 && !Q.bonus) r.std = (r.std || 0) + 1;
    const big = typeof q.first === 'number' && !(Math.abs(q.first) <= 10000000);
    plog('answer', Object.assign({ room: R.id, q: Q.id }, big ? {} : { choice: q.first }, { first: false, tries: q.tries, hint: hintOf(q), sec: Math.round((now() - q.t0) / 1000), right: false }));
    render('#fb', true); inView('#fb');
  }
  // Back to where the pair was (the "Verder waar je was" card). The session id is the stored one, so the class results count this pair once.
  function restoreRun(d) {
    setLang(d.lang); S.klas = d.klas || ''; S.resume = null;
    S.run = Object.assign(freshRun(), d.run, { slipDraft: {}, plan: null, planErr: false, stopAsk: false }); S.phase = d.phase === 'end' ? 'end' : 'start';
    const r = S.run; if (r.clue) r.clue.gate = false; if (r.cy) r.cy.peek = false;
    if (d.view === 'open') { S.view = 'check'; S.phase = 'end'; r.chkDraft = {}; render(); return; }
    S.view = d.view;
    render(d.view === 'q' ? (r.q.state === 'done' ? '#fb' : r.q.state === 'retry' ? '#nudge' : '#qp') : d.view === 'clue' ? (V12 || r.clue.state !== 'done' ? '#ct' : '#cluefb') : d.view === 'stop' ? '#stoph' : FOCUS[d.view]);
  }
  // v1.2: after the standard puzzles (or the bonus) the case closes with its note; the room event is logged once, when the note first shows.
  function toNote() { const r = run(), R = room(), i = r.ri; r.fx = 'note'; r.clue = r.clue || { state: 'done', right: true };
    if (r.digits[i] == null) { r.digits[i] = R.digit; r.roomSec[i] = Math.round((now() - r.roomT0) / 1000); plog('room', { room: R.id, sec: r.roomSec[i] }); LOG.flush();
      if (bonusIdx(R) >= 0 && r.bonus[i] == null) r.bonus[i] = v12Ahead() ? 'offer' : 'none'; }
    S.view = 'clue'; render('#ct'); }
  function nextQ() { const r = run(); if (V12) { const R = room(), Q = ques(); if (Q.bonus) { r.bonus[r.ri] = 'done'; toNote(); } else if (V13 && v13CallDue()) v13CallGo(); else if (r.qi < stdQs(R).length - 1) showQ(r.qi + 1); else toNote(); return; }
    if (r.qi < room().questions.length - 1) showQ(r.qi + 1); else { r.clue = { tries: 0, state: 'ask', right: false, raw: '' }; S.view = 'clue'; render('#ct'); } }
  function clueTry(raw) {
    const R = room(), c = run().clue, v = String(raw || '').replace(/\s/g, '');
    c.raw = v; if (!v) { c.long = false; render('#digit', true); return; }
    // Anything but digits ("x", "3a", stem G4 E3) or more digits than the room gives ("274" for one digit): "Typ alleen het cijfer.", not a try.
    c.long = !/^\d+$/.test(v) || v.length > R.digit.length; if (c.long) { render('#cluenudge', true); inView('#cluenudge'); return; }
    c.tries++;
    if (v === R.digit) { c.state = 'done'; c.right = true; } else if (c.tries === 1) { c.state = 'retry'; c.wrong = v; } else { c.state = 'done'; c.right = false; }
    if (c.state === 'done') { run().digits[run().ri] = R.digit; plog('room', { room: R.id, sec: Math.round((now() - run().roomT0) / 1000), clue: c.right ? c.tries : 0 }); LOG.flush(); }
    render(c.state === 'done' ? '#cluefb' : '#cluenudge', true); inView(c.state === 'done' ? '#cluefb' : '#cluenudge');
  }
  function nextRoom() { const r = run(); if (r.ri < L.rooms.length - 1) enterRoom(r.ri + 1); else { S.view = 'lock'; r.lockVals = null; r.lockErr = false; render('#d0'); } }
  function lockTry(code) {
    const r = run();
    if (S.view === 'stop') { // E18-GATE: the stop window opens the lock only when every room is done; that is then a real open
      const all = L.rooms.every((x, i) => r.digits[i] != null);
      if (!(all && code === lockCode())) { r.lockErr = all ? true : 'rooms'; r.lockVals = code.split(''); render('#d0', true); inView('#lockerr'); return; }
      S.view = 'lock';
    }
    r.lockTries++; r.lockLast = code;
    const opened = code === lockCode(); if (opened && V12) r.kastSec = elapsed();
    plog('lock', { opened, sec: elapsed() });
    if (opened) { r.lockErr = false; r.endSec = elapsed(); r.score = routeScore(r); if (BOSS) r.bossSec = bossFix(r); try { window.E18_ROUTE_SCORE = Object.freeze(Object.assign({}, r.score)); } catch (e) { /* read-only window: the run keeps it */ } if (L.check) { S.view = 'open'; r.openAt = now(); render('#openh'); clearTimeout(openTimer); openTick(); /* audit 4 Dec: no jump after 2 s, the button moves on */ } else finish(); }
    else { r.lockErr = true; render('#d0', true); inView('#lockerr'); }
  }
  // Stopped before the lock opened (teacher's code typed in, or skipped): one lock event {opened:false}, then the end check and the end screen as normal.
  function stopExit(how) {
    const r = run(); r.stopped = how; r.lockErr = false;
    plog('lock', { opened: false, sec: elapsed() }); r.endSec = elapsed();
    if (L.check) { S.view = 'check'; S.phase = 'end'; r.chkDraft = {}; render(); } else finish();
  }
  const FOCUS = { intro: '#rt', q: '#qp', clue: '#ct', lock: '#d0', pro: '#proh', call: '#callh', brief: '#cyh2', mis: '#cyh' };
  function finish() { const r = run(); r.endSec = elapsed(); plog('end', { sec: r.endSec }); LOG.flush(); clearRun(); if (bossOK(r)) { bossInit(r); S.view = 'boss'; if (BS.short && !BS.skip) bossBegin(true); else render('#bossh'); return; } S.view = 'win'; render(); } // eindbaas: after the end event, nothing logged
  function checkDone(form) {
    const r = run(), phase = form.dataset.phase, f = form.dataset.f, qs = formQs(f), ans = {};
    let all = true;
    const conf = {};
    for (const Q of qs) { const el = form.querySelector(`input[name="c-${Q.id}"]:checked`); if (el) ans[Q.id] = el.value; else all = false;
      const k = form.querySelector(`input[name="k-${Q.id}"]:checked`); if (k) conf[Q.id] = parseInt(k.value, 10); }
    r.chkDraft = ans; r.confDraft = conf;
    if (!all) { r.chkErr = true; render('#chkerr', true); return; }
    r.chkErr = false; r.chkDraft = {}; r.confDraft = {};
    const items = qs.map(Q => Object.assign({ q: Q.id, right: ans[Q.id] === Q.correct }, ans[Q.id] != null ? { choice: String(ans[Q.id]) } : {}, conf[Q.id] ? { conf: conf[Q.id] } : {}, Q.control ? { ctl: true } : {})), score = items.filter((x, i) => x.right && !qs[i].control).length, nmax = qs.filter(Q => !Q.control).length; // E18-CONTROL: the control question is logged, not scored
    r.chk[phase] = { form: f, score, max: nmax, ans };
    // Measurement hygiene: forms are A/B or B/A at random per pair (startRun), never the same form twice; `ceil` flags a start check
    // that is already all right (no room left to show learning).
    plog('check', Object.assign({ phase, form: f, score, max: nmax, items }, phase === 'start' ? { ceil: score === nmax } : {}));
    if (phase === 'start' && CY) cyAfterStart(); else if (phase === 'start') { if (V12) { r.t0 = now(); S.view = 'pro'; render('#proh'); } else enterRoom(0); } else finish();
  }

  // ----- teacher actions -----
  function teacherStart() {
    T.code = CY ? cyMakeKlas(T.share === true ? LOG.newClassCode : LOG.newNoLogCode) : T.share === true ? LOG.newClassCode() : LOG.newNoLogCode(); T.session = LOG.newSession(); tst.set('code', T.code); tst.set('session', T.session);
    resReset();
    tlog('teacher_start', { variant: L.variant || 'basis', rooms: L.rooms.length, lang }); devReuse(); LOG.flush();
    render('#tcode', true); try { document.getElementById('tcode').scrollIntoView({ block: 'start' }); } catch (e) { /* old browser */ }
  }
  function sendFeedback(form) {
    const f = new FormData(form), again = f.get('again'), used = f.get('used');
    const num = k => { const s = String(f.get(k) || '').trim(); return /^\d{1,3}$/.test(s) ? parseInt(s, 10) : null; };
    const pupils = num('pupils'), minutes = num('minutes');
    if (!again || !used) { T.fbErr = t('fbErr'); render('#fberr', true); return; } /* E18-P1 (R2 2): only these two are required */
    if (T.share === false && !f.get('fbok')) { T.fbErr = t('fbNeeErr'); render('#fberr', true); return; }
    const second = SECOND_V.includes(f.get('second')) ? f.get('second') : '', colleague = COLLEAGUES_V.includes(f.get('colleague')) ? f.get('colleague') : ''; // choices, never free text; pay and decider go to the mail of week 4
    const ok = tlog('feedback', Object.assign({ again, used, worked: String(f.get('worked') || '').slice(0, 500), notworked: String(f.get('notworked') || '').slice(0, 500), quote: !!f.get('quote') }, pupils != null ? { pupils } : {}, minutes != null ? { minutes } : {}, second ? { second } : {}, colleague ? { colleague } : {}));
    LOG.flush();
    T.fbErr = ''; if (ok) { T.draft = {}; T.fb = 'sent'; } render(ok ? '#tfb' : null, true);
  }
  function tick() {
    if (S.view === 'teacher') pendSync();
    if ((S.view === 'teacher' || S.view === 'proj') && T.running) {
      T.left = Math.max(0, Math.round((T.endAt - now()) / 1000));
      const c = document.getElementById('tclock'); if (c) c.textContent = mmss(T.left);
      if (S.view === 'proj') projNow();
      if (T.left <= 0) { T.running = false; const card = c && c.closest('.t-timer'); if (card) { card.classList.add('over'); if (!document.getElementById('tover') && !T.stopped) c.insertAdjacentHTML('afterend', overNote()); }
        const b = document.getElementById('trun'); if (b) { b.textContent = t('startTimer'); b.hidden = true; } }
    }
    if (S.view === 'teacher' && T.qs.run) { const q = document.getElementById('qstime'); if (q) q.textContent = mmss(qsMs() / 1000); }
    if (S.view === 'boss') bossTick();
    if (S.run && S.run.t0 && ESCAPE_VIEWS.includes(S.view) && !CY) {
      // Calm notice once the escape time is over (real time since the first room); no re-render, so typed input and focus stay.
      if (TIME_IN_LINK && !S.run.timeUp && elapsed() >= LIMIT_MIN * 60) { /* E18-P1 (R3 F-06): only when the link carries the teacher's timer */ S.run.timeUp = true; const h = app.querySelector('.esc-hud'); if (h && !document.getElementById('timeup')) h.insertAdjacentHTML('afterend', timeUpHtml()); }
    }
  }
  setInterval(tick, 250);

  // One print dialog per click (mbo G4 N10): a second click that waited behind the open dialog, or a double click, does not print again.
  // Per print button: another print button right after still prints.
  let printAt = 0, printLast = '', printing = false;
  function printOnce(cls) {
    if (printing || (cls === printLast && now() - printAt < 1500)) return;
    printing = true; document.body.classList.add(cls);
    try { window.print(); } finally { printing = false; printAt = now(); printLast = cls; }
  }
  // ----- events -----
  app.addEventListener('click', e => { const a = e.target.closest && e.target.closest('.esc-fb a[href]'); if (a && now() - fbAt < 500) { e.preventDefault(); e.stopPropagation(); } }, true);
  app.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const act = b.dataset.act === 'qs-do' ? b.dataset.v : b.dataset.act, r = run(); // the prep card's print buttons do what the plan card's buttons do
    if (act === 'teacher') { S.view = 'teacher'; render(); }
    else if (act === 'pupil') {
      // From a teacher screen without Ja nothing may be sent: this tab stops pupil logging and its address gets &log=0 (also after a reload).
      if (T.share !== true) { S.fromTeacher = true; pupilMayLog = false; try { const u = new URL(location.href); u.searchParams.set('log', '0'); history.replaceState(null, '', u.href); } catch (er) { /* file:// in some browsers */ } }
      S.view = 'start'; S.run = null; render();
    }
    else if (act === 'lang') { setLang(b.dataset.v); render(`[data-act="lang"][data-v="${lang}"]`, true); }
    else if (act === 'go-q') showQ(0);
    else if (act === 'recall' && V12 && S.view === 'intro' && r.rcq === 'ask') { r.rcq = String(b.dataset.v); r.rcSec = (r.rcSec || 0) + Math.min(30, Math.max(0, Math.round((now() - (r.rcAt || now())) / 1000))); r.rcAt = 0; render('#rcfb'); }
    else if (act === 'pro-go' && S.view === 'pro') enterRoom(0);
    else if (act === 'boss-go' && S.view === 'boss' && BS && BS.phase === 'intro') bossBegin();
    else if (act === 'boss-again' && S.view === 'boss' && BS && BS.phase === 'end') bossBegin();
    else if (act === 'boss-done' && S.view === 'boss' && BS && BS.phase !== 'play') { bossClear(); S.view = 'win'; render(); }
    else if (act === 'boss-tf' && bossLive()) { const ok = (b.dataset.v === '1') === !!bossItem().answer; if (BOSS.swipe) VORM.swipeFly(document.getElementById('bosscard'), b.dataset.v, ok); bossAnswer(ok); }
    else if ((act === 'boss-l-pick' || act === 'boss-l-put') && bossLive() && bossItem().type === 'line') bossLine(act === 'boss-l-put' ? 'put' : 'pick', b.dataset.v);
    else if (act === 'boss-s-step' && bossLive() && bossItem().type === 'slider') bossSlideTo(VORM.sliderStep(bossItem(), BS.sel.slider, Number(b.dataset.v) || 0));
    else if (act === 'boss-tog' && bossLive()) { const v = b.dataset.v, on = BS.sel.tap || []; BS.sel.tap = on.includes(v) ? on.filter(x => x !== v) : on.concat(v); b.setAttribute('aria-pressed', String(BS.sel.tap.includes(v))); const er = document.getElementById('bosserr'); if (er) er.hidden = true; BS.err = ''; }
    else if (act === 'boss-ok' && bossLive()) bossSubmit();
    else if (act === 'boss-part' && bossLive('mail')) bossPart(b.dataset.v, b);
    else if (act === 'boss-maildone' && bossLive('mail')) bossMailDone(false);
    else if (act === 'boss-mailnext' && S.view === 'boss') bossMailNext();
    else if (act === 'boss-pause' && S.view === 'boss') bossPause(true);
    else if (act === 'boss-resume' && S.view === 'boss') bossPause(false);
    else if (act === 'boss-stop' && S.view === 'boss' && BS && BS.paused) { BS.paused = false; if (!BS.mail) BS.endAt = now() + BS.left; bossEnd('stop'); }
    else if (act === 'bonus-go' && S.view === 'clue' && r.bonus[r.ri] === 'offer') { r.bonus[r.ri] = 'doing'; showQ(bonusIdx(room())); }
    else if (act === 'bonus-skip' && S.view === 'clue') { r.bonus[r.ri] = 'skip'; render('#nextroom', true); }
    else if (act === 'spot') { const q = r.q, v = b.dataset.v; if (!q || q.state === 'gate' || q.state === 'done' || !readReady(q) || b.getAttribute('aria-disabled') === 'true') return;
      q.picked = q.picked.includes(v) ? q.picked.filter(x => x !== v) : q.picked.concat(v); q.spotErr = false; b.setAttribute('aria-pressed', q.picked.includes(v));
      const c = document.getElementById('spotn'); if (c) c.textContent = t('v12SpotN', q.picked.length, ques().correct.length); saveRun(); }
    else if (act === 'spot-ok') { const q = r.q; if (!q.picked.length) { q.spotErr = true; render('[data-act="spot-ok"]', true); return; } answer(q.picked.slice().sort()); }
    else if (act === 'sort-ok') { const q = r.q, Q = ques(); if (Q.items.some(([i]) => !(q.sorted || {})[i])) { q.sortErr = true; render('[data-act="sort-ok"]', true); return; } q.sortErr = false; answer(sortVal(q)); }
    else if (act === 'pick') { if (r && v13Ask(r.q)) v13Pick(b.dataset.v); else answer(b.dataset.v); }
    else if (act === 'tog') { const q = r.q, v = b.dataset.v; if (q.state !== 'gate' && readReady(q)) q.picked = q.picked.includes(v) ? q.picked.filter(x => x !== v) : q.picked.concat(v); q.multiErr = false; b.setAttribute('aria-pressed', q.picked.includes(v)); saveRun(); }
    else if (act === 'resume') { if (S.resume) restoreRun(S.resume); }
    else if (act === 'resume-no') { clearRun(); render(); }
    else if (act === 'open-next') openNext();
    else if (act === 't-key-ok') { const d = b.closest('details'), body = d && d.querySelector('.t-keybody'); T.keyOk = true;
      app.querySelectorAll('.t-gate').forEach(g => g.remove()); app.querySelectorAll('.t-keybody').forEach(x => { x.hidden = false; }); if (body) body.focus({ preventScroll: true }); }
    else if (act === 'multi-ok') { const q = r.q; if (!q.picked.length) { q.multiErr = true; render('[data-act="multi-ok"]', true); return; } answer(q.picked.slice().sort()); }
    else if (act === 'hint') { const q = r.q; if (!q.hint) { q.hint = true; if (!q.spot) { r.pen += HINT_S; r.hints++; } } render('#hint', true); }
    else if (act === 'show-line' && ACC && S.view === 'q' && r && r.q && r.q.state === 'retry' && !r.q.spot) { // v1.1 (B2): now the mark, and a hint
      const q = r.q, id = b.dataset.id; q.spot = true; if (!q.hint) { r.pen += HINT_S; r.hints++; } render(null, true); const el = document.getElementById(id); if (el) showSpot(el); }
    else if (act === 'show-line') { const el = document.getElementById(b.dataset.id); if (el) { showSpot(el); } const gq = S.run && S.run.q; if (S.view === 'q' && gq && gq.state === 'gate' && !gq.spotSeen) { gq.spotSeen = true; gq.gateAt = now(); const rb = document.getElementById('reveal'); if (rb) rb.textContent = t('gateWait'); gateTick(); } }
    else if (act === 'reveal') { reveal(); }
    else if (act === 'to-docs') { const d = document.getElementById('qdocs'); if (d) { d.scrollIntoView({ block: 'start' }); d.focus({ preventScroll: true }); } }
    else if (act === 'to-q') { const a = app.querySelector('.esc-qv .esc-a'), h = document.getElementById('qp'); if (a) a.scrollIntoView({ block: 'start' }); if (h) h.focus({ preventScroll: true }); }
    else if (act === 'next-q') nextQ();
    else if (act === 'next-room') nextRoom();
    else if (act === 'clue-gate') { if (r && r.clue) { r.clue.gate = true; render('#digit', true); } }
    else if (act === 'tap') { r.fb[b.dataset.k] = parseInt(b.dataset.v, 10); render(`[data-act="tap"][data-k="${b.dataset.k}"][data-v="${b.dataset.v}"]`, true); }
    else if (act === 'hard') { r.fb.hard = r.fb.hard === b.dataset.v ? '' : b.dataset.v; render(`[data-act="hard"][data-v="${b.dataset.v}"]`, true); }
    else if (act === 'wish') { r.fb.wish = r.fb.wish === b.dataset.v ? '' : b.dataset.v; render(`[data-act="wish"][data-v="${b.dataset.v}"]`, true); }
    else if (act === 'send-pfb') { if (r.fb.fun && r.fb.learned && !r.fb.sent) { plog('pupil_feedback', Object.assign({ fun: r.fb.fun, learned: r.fb.learned }, r.fb.wish ? { wish: r.fb.wish } : {}, r.fb.hard ? { hard: r.fb.hard } : {})); LOG.flush(); r.fb.sent = true; render('#pfb', true); } }
    else if (act === 'plan-again') { r.plan = null; render('[name="when"]', true); }
    else if (act === 'we-stop' && b.dataset.bar && stopEarly()) { if (ESCAPE_VIEWS.includes(S.view)) { r.stopAsk = true; render('#westopyes', true); } }
    else if (act === 'we-stop' || act === 'we-stop-yes') { if (ESCAPE_VIEWS.includes(S.view)) { r.stopAsk = false; r.prevView = S.view; r.lockErr = false; r.lockVals = null; S.view = 'stop'; render('#stoph'); } }
    else if (act === 'we-stop-no') { r.stopAsk = false; render('#westop', true); }
    else if (act === 'p-skip') stopExit('skip');
    else if (act === 'p-back') { S.view = r.prevView || 'intro'; r.lockErr = false; r.lockVals = null; render(FOCUS[S.view]); }
    else if (act === 't-stop') { T.stopped = !T.stopped; if (T.stopped && T.running) { T.left = Math.max(0, Math.round((T.endAt - now()) / 1000)); T.running = false; }
      if (T.stopped) { RES.stoppedAt = now(); RES.done = false; } saveT(); render(T.stopped ? '#tstoph' : '#tstop', true); }
    else if (act === 'res-refresh') { if (resWanted()) { LOG.flush(); resFetch(true); resUpdate(); } }
    else if (act === 'dev-forget') { try { localStorage.removeItem(DEV_KEY); } catch (e) { /* nothing stored */ } T.devGone = true; const d = document.getElementById('tdev'); if (d) d.remove(); const h = app.querySelector('#tfb') || app.querySelector('h1'); if (h) h.focus({ preventScroll: true }); }
    else if (act === 'proj') { S.view = 'proj'; if (T.code) qsTick('board'); render(); }
    else if (act === 'proj-back') { S.view = 'teacher'; T.pProb = false; render('#tproj'); }
    else if (act === 'p-prob') { T.pProb = !T.pProb; render('[data-act="p-prob"]', true); }
    else if (act === 'goto-prob') { const h = document.getElementById('tprob-h'); if (h) { h.scrollIntoView({ block: 'start' }); h.focus({ preventScroll: true }); } }
    else if (act === 'qs-start') { Object.assign(T.qs, { on: true, run: true, t0: now(), acc: 0, fin: false }); if (t('qsSteps').every(x => T.qs.done.has(x[0]))) Object.assign(T.qs, { run: false, fin: true }); render(T.qs.fin ? '#qs-h' : '[data-act="qs-pause"]', true); }
    else if (act === 'qs-pause') { const Q = T.qs; if (Q.run) { Q.acc = qsMs(); Q.run = false; } else { Q.run = true; Q.t0 = now(); } render('[data-act="qs-pause"]', true); }
    else if (act === 'qs-reset') { T.qs = { on: false, run: false, fin: false, t0: 0, acc: 0, done: new Set() }; render('[data-act="qs-start"]', true); }
    else if (act === 'restart') { clearRun(); bossClear(); endClear(); S.run = null; S.view = 'start'; render(); }
    else if (act === 't-share') { T.share = b.dataset.v === 'ja'; tst.set('share', b.dataset.v); render(`[data-act="t-share"][data-v="${b.dataset.v}"]`, true); }
    else if (act === 't-start') teacherStart();
    else if (act === 't-new') { resReset(); T.code = ''; T.share = null; T.session = ''; T.fb = ''; T.draft = {}; ['code', 'share', 'session'].forEach(k => tst.set(k, null));
      if (!T.running) { T.stopped = false; T.endAt = 0; T.left = T.dur * 60; } saveT(); render('#shareq', true); } // R10: a new class starts with a fresh timer; a running one keeps running
    else if (act === 't-dur') { T.dur = parseInt(b.dataset.v, 10); T.running = false; T.left = T.dur * 60; saveT(); render(`[data-act="t-dur"][data-v="${T.dur}"]`, true); }
    else if (act === 't-run') { if (T.running) T.running = false; else { if (T.left <= 0) T.left = T.dur * 60; T.running = true; T.endAt = now() + T.left * 1000; } saveT(); render('#trun', true); }
    else if (act === 't-reset') { T.running = false; T.left = T.dur * 60; saveT(); render('[data-act="t-reset"]', true); }
    else if (act === 'print' || act === 'print-paper' || act === 'print-paper-key' || act === 'print-plan' || act === 'print-slips' || act === 'print-verslag' || (act === 'print-bblad' && BB())) {
      if (act === 'print') qsTick('print'); if (act === 'print-paper' || act === 'print-paper-key' || act === 'print-bblad') qsTick('paper');
      if (S.view === 'teacher' && (act === 'print' || act === 'print-paper' || act === 'print-paper-key' || act === 'print-bblad')) render(b.dataset.act === 'qs-do' ? `[data-act="qs-do"][data-v="${act}"]` : `[data-act="${act}"]`, true);
      printOnce(act === 'print' ? 'print-sheet' : act); }
  });
  // Feedback confirmation wording depends on connectivity; the log queue itself flushes on 'online' (log.js).
  const fbRefresh = () => { if (S.view === 'teacher' && T.fb === 'sent' && document.getElementById('tfb')) render(null, true); };
  window.addEventListener('online', fbRefresh); window.addEventListener('offline', fbRefresh);
  window.addEventListener('afterprint', () => document.body.classList.remove('print-sheet', 'print-paper', 'print-paper-key', 'print-plan', 'print-slips', 'print-verslag', 'print-bblad'));
  document.addEventListener('visibilitychange', () => resSync());
  window.addEventListener('online', () => resSync()); window.addEventListener('offline', () => resSync());
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.view === 'proj') { S.view = 'teacher'; T.pProb = false; render('#tproj'); } });
  // The "Test de link" step ticks when the teacher opens the pupil screen from the card (a new tab, with log=0 so the test sends nothing).
  app.addEventListener('click', e => { const a = e.target.closest('a[data-qs-link]'); if (!a) return; qsTick('link'); // no re-render: the link must stay in the page while it opens
    const c = document.getElementById('qs-link'); if (c) { c.checked = true; c.closest('li').classList.add('done'); }
    const st = document.getElementById('qsstatus'); if (st) { const n = t('qsSteps').filter(x => T.qs.done.has(x[0])).length; st.textContent = T.qs.fin ? t('qsFin', qsMin()) : t('qsStatus', n, t('qsSteps').length); } });
  app.addEventListener('change', e => { const x = e.target; if (!x || !x.dataset || !x.dataset.sort || !S.run || !S.run.q || S.view !== 'q') return; const q = S.run.q;
    if (q.state === 'gate' || q.state === 'done' || !readReady(q)) return; q.sorted = Object.assign({}, q.sorted, { [x.dataset.sort]: x.value }); q.sortErr = false;
    x.closest('.opts').querySelectorAll('.opt').forEach(l => l.classList.toggle('on', l.contains(x))); const er = document.getElementById('sorterr'); if (er) er.remove(); saveRun(); });
  app.addEventListener('change', e => { const x = e.target; if (!x || !x.dataset || !x.dataset.bsort || !bossLive()) return; BS.sel.sort = Object.assign({}, BS.sel.sort, { [x.dataset.bsort]: x.value });
    x.closest('.opts').querySelectorAll('.opt').forEach(l => l.classList.toggle('on', l.contains(x))); const er = document.getElementById('bosserr'); if (er) er.hidden = true; BS.err = ''; });
  if (BOSS && (BOSS.swipe || bossForms())) { // eindbaas forms (concept-afwijking 11): drag on a card, drag onto the time line, the slider, the arrow keys
    VORM.swipeInit(app, (v, card) => { if (CY && S.view === 'mis') return cySwipe(v, card); if (V13 && S.view === 'q') return v13Swipe(v, card); if (!BOSS.swipe || !bossLive() || !isTf(bossItem())) return; const ok = (v === '1') === !!bossItem().answer; VORM.swipeFly(card, v, ok); bossAnswer(ok); });
    VORM.lineInit(app, (row, bucket) => { if (CY && S.view === 'mis') return cyLineDrop(row, bucket); if (V13 && S.view === 'q' && run().q.ln) { run().q.ln.pick = row; v13Line('put', bucket); return; } if (!bossLive() || bossItem().type !== 'line') return; const st = BS.sel.line = VORM.lineState(bossItem(), BS.sel.line); st.pick = row; bossLine('put', bucket); });
    app.addEventListener('input', e => { const x = e.target; if (x && x.dataset && x.dataset.vs && bossLive() && bossItem().type === 'slider') BS.sel.slider = VORM.sliderShow(bossItem(), x.value, bossSlO()); });
    app.addEventListener('change', e => { const x = e.target; if (x && x.dataset && x.dataset.vs && bossLive()) bossSave(); });
    document.addEventListener('keydown', e => { // Veeg with the arrow keys: one press is one answer (a held key does not repeat it)
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return; const zv = V13 && v13VeegOn(); if (!zv && (!BOSS.swipe || !bossLive() || !isTf(bossItem()))) return;
      const a = document.activeElement; if (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) return;
      e.preventDefault(); if (zv) { v13Swipe(ques().buckets[e.key === 'ArrowRight' ? 1 : 0][0]); return; } const v = e.key === 'ArrowRight' ? '1' : '0', ok = (v === '1') === !!bossItem().answer; VORM.swipeFly(document.getElementById('bosscard'), v, ok); bossAnswer(ok);
    });
  }
  app.addEventListener('toggle', e => { const d = e.target; if (d && d.dataset && d.dataset.pb) { if (d.open) T.pbOpen.add(d.dataset.pb); else T.pbOpen.delete(d.dataset.pb); } }, true);
  app.addEventListener('submit', e => {
    const f = e.target.closest('form[data-form]'); if (!f) return;
    e.preventDefault();
    const k = f.dataset.form, r = run();
    if (k === 'start') {
      const el = f.querySelector('#klas');
      if (el) { const v = el.value.trim().toUpperCase(); S.klasTyped = v; if ((v && !LOG.validCode(v)) || (CY && !v)) { S.klasErr = true; render('#klas', true); return; } if (CY && !cyKlasOk(v) && S.klasAsk !== v) { S.klasAsk = v; S.klasErr = false; render('#klastwice', true); return; } S.klasAsk = ''; S.klasErr = false; S.klas = v; }
      startRun();
    } else if (k === 'check') checkDone(f);
    else if (k === 'num') { const raw = f.querySelector('#num').value, n = parseNum(raw); r.q.raw = raw; if (n == null) { r.q.numErr = true; render('#num', true); return; } r.q.numErr = false; answer(n); }
    else if (k === 'clue') clueTry(f.querySelector('#digit').value);
    else if (k === 'lock') { const vals = Array.from(f.querySelectorAll('[data-dial]')).map(i => i.value.trim()); r.lockVals = vals; lockTry(vals.join('')); } // the typed digits stay after a wrong code
    else if (k === 'plan') {
      const w = f.querySelector('input[name="when"]:checked'), th = f.querySelector('input[name="then"]:checked'), own = f.querySelector('#own').value.trim();
      const wi = f.querySelector('input[name="within"]:checked');
      if (!w || (!th && !own) || (L.plan.within && !wi)) { r.planErr = true; render('.err', true); return; }
      r.planErr = false; r.plan = { when: L.plan.when[+w.value], then: own || L.plan.then[+th.value], within: L.plan.within ? L.plan.within[+wi.value] : '' }; render('#plancard', true);
    } else if (k === 'fb') sendFeedback(f);
  });
  app.addEventListener('input', e => {
    const x = e.target;
    // Lock boxes (rekening G4 E4): a new digit replaces the one in the box, wherever the caret is (the typed digit is e.data; maxlength 2 lets it in).
    if (x.dataset && x.dataset.dial != null) { const typed = String(e.data || '').replace(/\D/g, '').slice(-1); x.value = typed || x.value.replace(/\D/g, '').slice(-1);
      if (x.value) { const nx = document.getElementById('d' + (+x.dataset.dial + 1)); if (nx) nx.focus(); } }
    if (x.closest && x.closest('form[data-form="fb"]') && x.name) T.draft[x.name] = x.value;
    if (x.dataset && x.dataset.slip != null && S.run) S.run.slipDraft[x.dataset.slip] = x.value; // memory only, see slipCard
    if (x.dataset && x.dataset.vs != null) { T.vs[x.dataset.vs] = x.value; const o = document.getElementById('vsout'); if (o) o.innerHTML = vsOut(); } // memory only, see vsBlock
  });
  app.addEventListener('change', e => { const x = e.target; if (x.closest && x.closest('form[data-form="fb"]') && x.name) T.draft[x.name] = x.value;
    if (x.dataset && x.dataset.qs) { qsTick(x.dataset.qs, x.checked); render('#qs-' + x.dataset.qs, true); } });
  // A lock box selects its digit on focus, so a tap and a key replace it (also on keyboards that send no e.data).
  app.addEventListener('focusin', e => { const x = e.target; if (x.dataset && x.dataset.dial != null && x.value) { try { x.select(); } catch (er) { /* not selectable */ } } });
  app.addEventListener('keydown', e => {
    const x = e.target;
    if (x.dataset && x.dataset.dial != null && e.key === 'Backspace' && !x.value) { const pv = document.getElementById('d' + (+x.dataset.dial - 1)); if (pv) { e.preventDefault(); pv.focus(); pv.value = ''; } }
  });

  document.documentElement.lang = lang;
  S.resume = loadRun();
  const navType = (() => { try { return performance.getEntriesByType('navigation')[0].type; } catch (e) { return ''; } })();
  // MOET 3: a reload (or Back) during the eindbaas comes back there; the lesson address opened anew starts clean
  const bossBack = teacherRoute() ? null : navType === 'reload' || navType === 'back_forward' ? bossLoad() : (bossClear(), null);
  // MUST 6 (v1.3): a reload (or Back) on the end screen comes back there, with the plan and the feedback; the lesson address opened anew starts clean
  const endBack = teacherRoute() || bossBack ? null : navType === 'reload' || navType === 'back_forward' ? endLoad() : (endClear(), null);
  // Teacher reload (or Back): back on the teacher screen or the board. Not when the lesson address is opened anew in this tab, never in a pupil
  // link (?klas=); a pupil screen in this tab has cleared it (render).
  const nav = navType;
  const tv = ss.get('view'); if (!urlCode && (nav === 'reload' || nav === 'back_forward') && (tv === 'teacher' || tv === 'proj')) S.view = tv;
  if (location.hash === '#docent' && S.view !== 'proj') S.view = 'teacher'; // L-BOARD-RELOAD: a reload on the board stays on the board
  if (location.hash === '#bord') S.view = 'proj';
  // L-HASH (4 Dec 2026): #docent or #bord typed behind an open lesson opens the teacher screen or the board, as on a fresh load; without the
  // hash the R3 guard in render() goes back to the start screen. Never in a pupil link (?klas=).
  window.addEventListener('hashchange', () => { if (urlCode) return; if (location.hash === '#docent') { if (S.view !== 'teacher') { S.view = 'teacher'; render(); } } else if (location.hash === '#bord') { if (S.view !== 'proj') { S.view = 'proj'; render(); } } else if (S.view === 'teacher' || S.view === 'proj') render(); });
  if (bossBack && S.view === 'start') bossRestore(bossBack); else if (endBack && S.view === 'start') endRestore(endBack); else render();
})();

/* E18-READAID leeshulp (4 Dec 2026), E18-READAID2 (5 Dec 2026, audit): three sizes; read aloud with a voice on this device only, options included. */
(function () { try {
  var L = window.E18_LESSON; if (L && !L.readAid) return;
  var d = document, root = d.documentElement, synth = window.speechSynthesis, voice = null, busy = false, level = 0, voicesKnown = false;
  var NAMES = ['Leeshulp', 'Leeshulp: groot', 'Leeshulp: extra groot'];
  var bar = d.createElement('div'); bar.className = 'e18-ra'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Leeshulp');
  var tg = d.createElement('button'); tg.type = 'button'; tg.id = 'e18-ra-toggle'; tg.textContent = 'Leeshulp'; tg.setAttribute('aria-pressed', 'false');
  tg.title = 'Tik voor grotere letters: groot, extra groot, dan weer normaal. Met Lees voor hoor je de tekst.';
  var sy = d.createElement('button'); sy.type = 'button'; sy.id = 'e18-ra-say'; sy.textContent = 'Lees voor'; sy.hidden = true;
  var nt = d.createElement('p'); nt.className = 'e18-ra-note'; nt.id = 'e18-ra-note'; nt.hidden = true;
  nt.textContent = 'Voorlezen werkt niet op dit apparaat. Gebruik de voorleesfunctie van het apparaat zelf.';
  bar.appendChild(tg); bar.appendChild(sy); bar.appendChild(nt);
  function on() { return level > 0; }
  function upd() { tg.textContent = NAMES[level]; tg.setAttribute('aria-pressed', String(on())); sy.hidden = !(on() && voice); nt.hidden = !(on() && voicesKnown && !voice); }
  function stop() { busy = false; sy.textContent = 'Lees voor'; try { if (synth) synth.cancel(); } catch (e) {} }
  function set(n) { level = n; root.classList.toggle('e18-read', n > 0); root.classList.toggle('e18-read2', n > 1); try { sessionStorage.setItem('e18-read', String(n)); } catch (e) {} if (!n) stop(); upd(); }
  function pick() { try { var v = synth ? synth.getVoices() : []; if (v.length) voicesKnown = true; voice = v.filter(function (x) { return /^nl/i.test(x.lang) && x.localService; })[0] || null; } catch (e) { voice = null; } upd(); }
  function seen(el) { return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length); }
  var SKIP = '.e18-ra,[aria-hidden="true"],.esc-slots,.esc-dial,.en-help,[lang="en"]';
  function isOpt(el) { return el.matches('[data-act="pick"],[data-act="tog"],label.opt'); }
  function screenText() {
    var a = d.getElementById('app'); if (!a) return '';
    var els = a.querySelectorAll('h1,h2,h3,p,li,td,th,label,legend,blockquote,figcaption,[data-act="pick"],[data-act="tog"]'), out = [], took = [], k = 0, group = null;
    for (var i = 0; i < els.length; i++) {
      var el = els[i]; if (!seen(el) || el.closest(SKIP)) continue;
      var opt = isOpt(el); if (!opt && el.closest('button')) continue;
      var dup = false; for (var j = 0; j < took.length; j++) if (took[j].contains(el)) { dup = true; break; }
      if (dup) continue; took.push(el);
      var c = el.cloneNode(true), hid = c.querySelectorAll(SKIP + ',.sr'); for (var h = 0; h < hid.length; h++) hid[h].remove();
      var t = (c.innerText || c.textContent || '').replace(/\s+/g, ' ').trim(); if (!t) continue;
      if (opt) { var g = el.parentNode; if (g !== group) { group = g; k = 0; } k++; t = 'Antwoord ' + k + ': ' + t; }
      out.push(/[.!?:]$/.test(t) ? t : t + '.');
    }
    return out.join(' ');
  }
  function say() {
    if (!synth || !voice) return; if (busy) { stop(); return; }
    var sel = ''; try { sel = String(window.getSelection() || '').trim(); } catch (e) {}
    var text = sel || screenText(); if (!text) return;
    var parts = text.match(/[^.!?]+[.!?]*\s*/g) || [text], n = parts.length;
    synth.cancel(); busy = true; sy.textContent = 'Stop';
    parts.forEach(function (p, i) {
      var u = new SpeechSynthesisUtterance(p.trim()); u.voice = voice; u.lang = voice.lang; u.rate = 0.95;
      if (i === n - 1) { u.onend = stop; u.onerror = stop; }
      synth.speak(u);
    });
  }
  tg.addEventListener('click', function () { set((level + 1) % 3); });
  sy.addEventListener('click', say);
  function hashCheck() { var hide = location.hash === '#bord'; bar.hidden = hide; if (hide) stop(); }
  window.addEventListener('hashchange', hashCheck);
  d.body.insertBefore(bar, d.body.firstChild); hashCheck();
  try { var st = sessionStorage.getItem('e18-read'); if (st === '1' || st === '2') set(+st); } catch (e) {}
  if (synth) { pick(); if (synth.addEventListener) synth.addEventListener('voiceschanged', pick); else synth.onvoiceschanged = pick; setTimeout(function () { voicesKnown = true; pick(); }, 1500); }
  else { voicesKnown = true; }
  upd();
} catch (e) {} }());
</script>
</body>
</html>
