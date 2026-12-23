const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = __dirname;
const REPO = 'blancahpardo/datos-masivos';
const TEACHER_PASSWORD = 'profe_27';
const STUDENT_PASSWORD = 'carroza';

function sha256(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}
function b64(str) {
  return Buffer.from(str, 'utf8').toString('base64');
}
function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ---- Palette (reused verbatim from the TEE site template, per la usuaria) ----
const CSS_BASE = `
:root {
  --azul: #1E1812;
  --azul-d: #120E09;
  --amar: #D2652F;
  --gris: #3A322A;
  --claro: #F1E7D6;
  --humo: #B5A88F;
  --verde: #4F7A57;
  --rojo: #A23B2E;
  --papel-linea: #E4D6BC;
}
* { box-sizing: border-box; }
body { margin: 0; font-family: Arial, Helvetica, sans-serif; color: var(--gris); background:#fff; }
a { color: inherit; }
`;

const CSS_INDEX = `
${CSS_BASE}
body { background: var(--azul); min-height:100vh; display:flex; flex-direction:column; }
#gate { position:fixed; inset:0; background:var(--azul); display:flex; align-items:center; justify-content:center; padding:24px; z-index:999; }
#gate .box { max-width:380px; width:100%; text-align:center; }
#gate .kicker { color:var(--amar); font-size:12px; font-weight:bold; letter-spacing:2.5px; text-transform:uppercase; margin-bottom:10px; }
#gate h1 { color:#fff; font-size:26px; margin:0 0 10px; }
#gate p { color:var(--humo); font-size:14px; margin:0 0 26px; }
#gate input { width:100%; padding:13px 16px; border-radius:8px; border:none; font-size:15px; font-family:Arial,Helvetica,sans-serif; margin-bottom:14px; outline:2px solid transparent; }
#gate input:focus { outline:2px solid var(--amar); }
#gate button.submit { width:100%; padding:13px 16px; border-radius:8px; border:none; background:var(--amar); color:var(--azul-d); font-size:15px; font-weight:bold; font-family:Arial,Helvetica,sans-serif; cursor:pointer; }
#gate button.submit:hover { filter:brightness(1.06); }
#gate .error { color:#FFB3B3; font-size:13px; margin-top:12px; min-height:18px; }
#page { display:none; min-height:100vh; flex:1; flex-direction:column; }
header { padding: 22px 6vw 6px; text-align:center; }
header .kicker { color: var(--amar); font-size:11px; font-weight:bold; letter-spacing:4px; text-transform:uppercase; margin-bottom:8px; border:1px solid var(--amar); display:inline-block; padding:4px 14px; }
header h1 { color:#fff; font-size:clamp(24px,3.6vw,36px); margin:0 0 5px; font-family:Georgia,'Times New Roman',serif; letter-spacing:.5px; }
header .author { color: var(--amar); font-size:13px; font-weight:bold; margin:0 0 6px; }
header p { color: var(--humo); font-size:13px; margin:0; }
main { flex:1; max-width:1000px; width:100%; margin:0 auto; padding:12px 6vw 24px; display:grid; grid-template-columns:repeat(3,1fr); gap:14px; align-content:start; }
main .tema-btn:first-child { grid-column:1 / -1; justify-self:center; width:100%; max-width:320px; }
@media (max-width:760px) { main { grid-template-columns:1fr; } main .tema-btn:first-child { max-width:100%; } }
.tema-btn { display:flex; flex-direction:column; align-items:flex-start; gap:6px; background:var(--claro); border:1.5px dashed var(--humo); border-radius:2px; padding:18px 22px 16px; text-decoration:none; box-shadow:5px 5px 0 rgba(0,0,0,.22); transition:transform .16s ease, box-shadow .16s ease, rotate .16s ease; rotate:-0.4deg; }
.tema-btn:nth-child(even) { rotate:0.5deg; }
.tema-btn:hover { transform:translateY(-4px); rotate:0deg; box-shadow:7px 9px 0 rgba(0,0,0,.26); }
.tema-num { font-size:11px; font-weight:bold; color:var(--claro); background:var(--amar); padding:5px 13px; letter-spacing:2px; text-transform:uppercase; clip-path:polygon(0 0,100% 0,92% 50%,100% 100%,0 100%); }
.tema-title { font-size:19px; font-weight:bold; color:var(--azul); margin-top:6px; font-family:Georgia,'Times New Roman',serif; }
.tema-case { font-size:11.5px; color:var(--gris); font-style:italic; opacity:.85; }
.tema-btn { position:relative; }
.tema-btn::before { content:""; position:absolute; top:0; left:18px; width:34px; height:10px; background:var(--humo); opacity:.55; border-radius:0 0 3px 3px; }
.tema-btn .teacher-hint { position:absolute; top:12px; right:14px; font-size:10px; font-weight:bold; padding:2px 8px; border-radius:10px; }
.tema-btn .teacher-hint.on { background:#DFF3E0; color:var(--verde); }
.tema-btn .teacher-hint.off { background:#FBEAEC; color:var(--rojo); }
footer { text-align:center; padding:8px 6vw 16px; font-size:11px; color:var(--humo); font-style:italic; }
.teacher-wrap { max-width:1000px; width:100%; margin:0 auto; padding:0 6vw; }
.teacher-banner { background:var(--azul-d); color:#fff; border-radius:12px; padding:18px 22px; margin:0 0 10px; }
.teacher-banner strong { color: var(--amar); }
.teacher-banner p { font-size:13px; margin:6px 0 0; color:var(--humo); }
.teacher-token-row { display:flex; gap:10px; margin-top:14px; flex-wrap:wrap; }
.teacher-token-row input { flex:1; min-width:220px; padding:9px 12px; border-radius:8px; border:none; font-size:13px; font-family:Arial,Helvetica,sans-serif; }
.teacher-token-row button { background:var(--amar); color:var(--azul-d); border:none; border-radius:8px; padding:9px 16px; font-size:13px; font-weight:bold; cursor:pointer; font-family:Arial,Helvetica,sans-serif; }
.teacher-status { font-size:12px; margin-top:10px; min-height:16px; }
.teacher-toggle-list { list-style:none; padding:0; margin:16px 0 0; display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:10px; }
.teacher-toggle-list li { background:rgba(255,255,255,.08); border-radius:8px; padding:10px 14px; display:flex; align-items:center; gap:10px; font-size:13px; }
.teacher-toggle-list input { width:18px; height:18px; }
`;

const CSS_TOPIC = `
${CSS_BASE}
#gate { position:fixed; inset:0; background:var(--azul); display:flex; align-items:center; justify-content:center; padding:24px; z-index:999; }
#gate .box { max-width:380px; width:100%; text-align:center; }
#gate .kicker { color:var(--amar); font-size:12px; font-weight:bold; letter-spacing:2.5px; text-transform:uppercase; margin-bottom:10px; }
#gate h1 { color:#fff; font-size:26px; margin:0 0 10px; }
#gate p { color:var(--humo); font-size:14px; margin:0 0 26px; }
#gate input { width:100%; padding:13px 16px; border-radius:8px; border:none; font-size:15px; font-family:Arial,Helvetica,sans-serif; margin-bottom:14px; outline:2px solid transparent; }
#gate input:focus { outline:2px solid var(--amar); }
#gate button.submit { width:100%; padding:13px 16px; border-radius:8px; border:none; background:var(--amar); color:var(--azul-d); font-size:15px; font-weight:bold; font-family:Arial,Helvetica,sans-serif; cursor:pointer; }
#gate button.submit:hover { filter:brightness(1.06); }
#gate .error { color:#FFB3B3; font-size:13px; margin-top:12px; min-height:18px; }
#page { display:none; }
main { max-width:1200px; margin:0 auto; padding:48px 4vw 60px; }
.view.wide { max-width:none; }
.kicker { color:var(--amar); font-size:12px; font-weight:bold; letter-spacing:2.5px; text-transform:uppercase; margin-bottom:8px; }
.view > h1 { color:var(--azul); font-size:32px; margin:0 0 34px; font-family:Georgia,'Times New Roman',serif; }
.hub-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:20px; margin-bottom:30px; }
.hub-grid > *:nth-last-child(1):nth-child(3n+1) { grid-column:2; }
@media (max-width:700px) { .hub-grid { grid-template-columns:1fr; } .hub-grid > *:nth-last-child(1):nth-child(3n+1) { grid-column:1; } }
.hub-btn { display:flex; flex-direction:column; align-items:flex-start; gap:6px; background:var(--claro); border:none; border-left:4px solid var(--amar); border-radius:2px; padding:24px 22px; cursor:pointer; text-align:left; box-shadow:3px 3px 0 rgba(30,24,18,.1); font-family:Arial,Helvetica,sans-serif; position:relative; transition:border-color .15s ease, transform .15s ease; }
.hub-btn:hover { background:#E9DCC4; border-left-color:var(--verde); transform:translateX(2px); }
.hub-icon { font-size:28px; margin-bottom:4px; }
.hub-label { font-size:17px; font-weight:bold; color:var(--azul); }
.hub-desc { font-size:12.5px; color:var(--humo); }
.back-home { font-size:13px; color:var(--humo); text-decoration:none; }
.back-home:hover { color:var(--azul); }
.sub-view h2 { color:var(--azul); font-size:24px; margin:18px 0 4px; }
.sub-view .section-note { font-size:13px; color:var(--humo); margin:0 0 24px; }
.back-btn { background:none; border:1.5px solid var(--azul); color:var(--azul); font-size:13px; font-weight:bold; padding:6px 14px; border-radius:20px; cursor:pointer; font-family:Arial,Helvetica,sans-serif; }
.back-btn:hover { background:var(--azul); color:#fff; }
.dl-big { display:inline-block; background:var(--amar); color:var(--azul-d); font-weight:bold; font-size:14px; text-decoration:none; padding:10px 20px; border-radius:20px; margin-bottom:18px; }
.pdf-frame { width:100%; height:92vh; border:none; border-radius:8px; box-shadow:0 2px 10px rgba(159,177,186,.28); }
.video-frame { width:100%; max-height:78vh; border:none; border-radius:8px; box-shadow:0 2px 10px rgba(159,177,186,.28); background:#000; margin-top:14px; }
.html-frame { width:100%; height:80vh; border:1.5px dashed var(--humo); border-radius:6px; background:#fff; }
.view.fullbleed { max-width:none; margin:0 -4vw; padding:0; }
.view.fullbleed .fb-bar { display:flex; align-items:center; justify-content:space-between; gap:14px; padding:12px 4vw; background:var(--claro); border-bottom:1.5px solid var(--humo); flex-wrap:wrap; }
.view.fullbleed .fb-bar h2 { margin:0; font-size:18px; }
.fb-titlebox { text-align:right; }
.fb-author { margin:2px 0 0; font-size:12px; color:var(--gris); font-style:italic; }
.view.fullbleed .html-frame { width:100%; height:calc(100vh - 58px); border:none; border-radius:0; display:block; }
.view.fullbleed .video-frame { width:100%; max-height:none; height:calc(100vh - 135px); border-radius:0; margin-top:0; display:block; }
@media (max-width:600px) { .view.fullbleed .html-frame { height:calc(100vh - 92px); } .view.fullbleed .video-frame { height:calc(100vh - 92px); } }
.img-frame { display:block; width:100%; height:auto; border-radius:8px; box-shadow:0 2px 10px rgba(159,177,186,.28); }
.img-caption { font-size:11px; color:var(--humo); text-align:center; margin-top:10px; font-style:italic; }
.img-caption em { font-style:italic; }
.img-caption a { color:var(--humo); }
.ref-intro { color:var(--azul); font-size:16px; margin:0 0 16px; }
.ref-item { font-size:13.5px; color:var(--gris); line-height:1.6; margin:0 0 16px; padding-left:28px; text-indent:-28px; }
.ref-item a { color:var(--azul); word-break:break-all; }
.ref-item em { font-style:italic; }
.notice { font-size:12px; color:var(--humo); font-style:italic; margin-top:10px; }
/* quiz */
.quiz-start { background:var(--claro); border-radius:12px; padding:26px; }
.quiz-start p { font-size:14px; margin:0 0 18px; }
.quiz-btn { background:var(--azul); color:#fff; border:none; border-radius:20px; padding:11px 22px; font-size:14px; font-weight:bold; cursor:pointer; font-family:Arial,Helvetica,sans-serif; }
.quiz-btn:hover { filter:brightness(1.15); }
.quiz-progress { font-size:12px; color:var(--humo); margin-bottom:6px; }
.quiz-q { background:var(--claro); border-radius:12px; padding:24px; margin-bottom:18px; }
.quiz-q h3 { color:var(--azul); font-size:17px; margin:0 0 18px; }
.quiz-opt { display:block; width:100%; text-align:left; background:#fff; border:1.5px solid var(--humo); border-radius:8px; padding:12px 16px; margin-bottom:10px; font-size:14px; cursor:pointer; font-family:Arial,Helvetica,sans-serif; color:var(--gris); }
.quiz-opt:hover { border-color:var(--azul); }
.quiz-opt.correct { border-color:var(--verde); background:#EAF6EB; font-weight:bold; }
.quiz-opt.incorrect { border-color:var(--rojo); background:#FBEAEC; }
.quiz-opt[disabled] { cursor:default; }
.quiz-feedback { font-size:13px; color:var(--gris); background:#fff; border-radius:8px; padding:12px 16px; margin-top:4px; margin-bottom:16px; border-left:3px solid var(--azul); }
.quiz-score { font-size:26px; font-weight:bold; color:var(--azul); margin-bottom:8px; }
.quiz-result { background:var(--claro); border-radius:12px; padding:30px; text-align:center; }
/* interactive manual */
.im-root { margin-top:0; }
.im-hero { position:relative; background:linear-gradient(135deg, var(--azul) 0%, var(--azul-d) 100%); border-radius:16px; padding:34px 26px 30px; margin-bottom:22px; overflow:hidden; }
.im-hero::before { content:""; position:absolute; top:-46px; right:-46px; width:190px; height:190px; border-radius:50%; background:rgba(244,197,66,.12); }
.im-hero::after { content:""; position:absolute; bottom:-60px; left:30%; width:160px; height:160px; border-radius:50%; background:rgba(255,255,255,.05); }
.im-hero-dl { position:absolute; top:16px; right:16px; background:var(--amar); color:var(--azul-d); border:none; border-radius:20px; padding:9px 16px; font-size:12px; font-weight:bold; cursor:pointer; text-decoration:none; display:inline-flex; align-items:center; gap:6px; font-family:Arial,Helvetica,sans-serif; z-index:1; }
.im-hero-dl:hover { filter:brightness(1.08); }
@media (max-width:600px) {
  /* Absolute top-right placement overlaps the kicker/title on narrow
     screens (confirmed on a real phone-width viewport) -> drop it back into
     normal flow above them instead, full-width so it's easy to tap. */
  .im-hero-dl { position:static; display:flex; justify-content:center; width:100%; margin:0 0 16px; box-sizing:border-box; }
}
.im-hero-kicker { color:var(--amar); font-size:12.5px; font-weight:bold; letter-spacing:.4px; margin:0 0 8px; position:relative; z-index:1; }
.im-hero-title { color:#fff; font-size:clamp(21px,3.2vw,30px); line-height:1.28; margin:0; max-width:620px; position:relative; z-index:1; }
.im-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(260px,1fr)); gap:16px; }
.im-card { text-align:left; background:var(--claro); border:none; border-radius:12px; padding:20px 20px 18px; cursor:pointer; font-family:Arial,Helvetica,sans-serif; box-shadow:0 2px 10px rgba(159,177,186,.28); transition:transform .12s ease, background .12s ease; opacity:0; transform:translateY(10px); animation:imCardIn .35s ease forwards; }
.im-card:hover { background:#E9ECEE; transform:translateY(-2px); }
.im-card.im-card-bib { background:var(--azul); }
.im-card.im-card-bib .im-card-title, .im-card.im-card-bib .im-card-meta { color:#fff; }
.im-card-icon { font-size:24px; }
.im-card-title { display:block; font-size:16px; font-weight:bold; color:var(--azul); line-height:1.3; margin-top:10px; }
.im-card-meta { display:block; font-size:12px; color:var(--humo); margin-top:6px; }
@keyframes imCardIn { to { opacity:1; transform:translateY(0); } }
.im-rail { display:flex; gap:6px; overflow-x:auto; padding:2px 2px 16px; margin-bottom:18px; border-bottom:1px solid #E3E7E9; scrollbar-width:thin; scrollbar-color:var(--humo) transparent; }
.im-rail::-webkit-scrollbar { height:6px; }
.im-rail::-webkit-scrollbar-thumb { background:var(--humo); border-radius:3px; }
.im-rail::-webkit-scrollbar-track { background:transparent; }
.im-rail-btn { flex:none; display:flex; flex-direction:column; align-items:center; gap:4px; background:none; border:none; cursor:pointer; padding:6px 9px; border-radius:10px; font-family:Arial,Helvetica,sans-serif; opacity:.5; transition:opacity .15s ease, background .15s ease; }
.im-rail-btn:hover { opacity:.85; }
.im-rail-btn.active { opacity:1; background:var(--claro); }
.im-rail-icon { font-size:16px; }
.im-rail-label { font-size:9.5px; font-weight:bold; color:var(--gris); max-width:62px; text-align:center; line-height:1.2; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.im-rail-btn.active .im-rail-label { color:var(--azul); }
.im-chapter { animation:imFadeIn .25s ease; }
.view.im-view { max-width:none; margin:0 -4vw; padding:0 3vw; }
.view.im-view .im-block-p, .view.im-view .im-block-ul, .view.im-view .im-block-ol { font-size:15.5px; }
.im-sub-body > .im-block-p:first-child::first-letter { font-family:Georgia,'Times New Roman',serif; font-size:2.6em; font-weight:bold; float:left; line-height:.85; padding:4px 6px 0 0; color:var(--amar); }
.im-reveal-more-toggle { display:inline-flex; align-items:center; gap:6px; background:#fff; border:1.5px dashed var(--humo); color:var(--azul); font-size:12.5px; font-weight:bold; border-radius:20px; padding:8px 16px; cursor:pointer; font-family:Arial,Helvetica,sans-serif; margin:2px 0 18px; }
.im-reveal-more-toggle:hover { border-color:var(--azul); background:var(--claro); }
.im-reveal-more-box { display:none; }
.im-reveal-more-box.open { display:block; animation:imFadeIn .25s ease; }
@keyframes imFadeIn { from { opacity:0; transform:translateY(6px); } to { opacity:1; transform:translateY(0); } }
.im-crumb { background:none; border:none; color:var(--humo); font-size:13px; cursor:pointer; font-family:Arial,Helvetica,sans-serif; padding:0; margin-bottom:16px; text-decoration:underline; }
.im-crumb:hover { color:var(--azul); }
.im-chapter-title { color:var(--azul); font-size:23px; margin:0 0 16px; }
.im-block-p { font-size:14.5px; line-height:1.7; color:var(--gris); margin:0 0 14px; }
.im-block-h4 { font-size:15px; font-weight:bold; color:var(--azul); margin:20px 0 8px; }
.im-sub-body .im-block-h4:first-child { margin-top:0; }
.im-block-ul, .im-block-ol { margin:0 0 14px; padding-left:22px; }
.im-block-ul li, .im-block-ol li { font-size:14.5px; line-height:1.65; color:var(--gris); margin-bottom:6px; }
.im-sub { border-top:1px solid #E3E7E9; }
.im-sub:first-child { border-top:none; }
.im-sub-head { width:100%; display:flex; align-items:center; justify-content:space-between; gap:10px; background:none; border:none; text-align:left; padding:16px 4px; cursor:pointer; font-family:Arial,Helvetica,sans-serif; }
.im-sub-head:hover .im-sub-title { color:var(--azul-d); }
.im-sub-title { font-size:15.5px; font-weight:bold; color:var(--azul); }
.im-sub-arrow { color:var(--humo); font-size:13px; transition:transform .15s ease; flex:none; }
.im-sub.open .im-sub-arrow { transform:rotate(90deg); }
.im-sub-body { max-height:0; overflow:hidden; padding:0 4px; transition:max-height .3s ease; }
.im-sub.open .im-sub-body { max-height:none; padding-bottom:14px; }
.im-code-toggle { display:inline-flex; align-items:center; gap:6px; background:#fff; border:1.5px dashed var(--humo); color:var(--azul); font-size:12.5px; font-weight:bold; border-radius:20px; padding:7px 14px; cursor:pointer; font-family:Arial,Helvetica,sans-serif; margin:2px 0 14px; }
.im-code-toggle:hover { border-color:var(--azul); }
.im-code-box { display:none; background:#F2F4F5; border-radius:8px; padding:14px 16px; margin:0 0 14px; overflow-x:auto; animation:imFadeIn .2s ease; }
.im-code-box.open { display:block; }
.im-code-box pre { margin:0; font-family:"Courier New",monospace; font-size:13px; line-height:1.55; color:#1c2a30; white-space:pre-wrap; word-break:break-word; }
.im-table-toggle { display:inline-flex; align-items:center; gap:6px; background:#fff; border:1.5px solid var(--azul); color:var(--azul); font-size:12.5px; font-weight:bold; border-radius:20px; padding:7px 14px; cursor:pointer; font-family:Arial,Helvetica,sans-serif; margin:2px 0 14px; }
.im-table-toggle:hover { background:var(--azul); color:#fff; }
.im-table-bare { overflow-x:auto; margin:0 0 16px; border-radius:8px; box-shadow:0 2px 10px rgba(159,177,186,.28); scrollbar-width:thin; scrollbar-color:var(--humo) transparent; }
.im-table-bare::-webkit-scrollbar, .im-code-box::-webkit-scrollbar, .im-modal table::-webkit-scrollbar { height:6px; }
.im-table-bare::-webkit-scrollbar-thumb, .im-code-box::-webkit-scrollbar-thumb { background:var(--humo); border-radius:3px; }
.im-table-bare::-webkit-scrollbar-track, .im-code-box::-webkit-scrollbar-track { background:transparent; }
.im-table-bare table, .im-modal table { border-collapse:collapse; width:100%; font-size:13px; }
.im-table-bare th, .im-modal th { background:var(--azul); color:#fff; text-align:left; padding:9px 12px; font-size:12.5px; }
.im-table-bare td, .im-modal td { padding:9px 12px; border-bottom:1px solid #E3E7E9; color:var(--gris); }
.im-table-bare tr:nth-child(even) td, .im-modal tr:nth-child(even) td { background:var(--claro); }
.im-modal-overlay { position:fixed; inset:0; background:rgba(10,20,26,.55); display:flex; align-items:center; justify-content:center; padding:5vh 4vw; z-index:500; animation:imFadeIn .15s ease; }
.im-modal { background:#fff; border-radius:14px; max-width:760px; width:100%; max-height:90vh; min-width:0; display:flex; flex-direction:column; box-shadow:0 12px 40px rgba(0,0,0,.3); }
.im-modal.im-modal-wide { max-width:min(1500px, 96vw); }
.im-modal-body img { display:block; max-width:100%; max-height:72vh; width:auto; height:auto; margin:0 auto; border-radius:8px; object-fit:contain; }
.im-modal-head { display:flex; align-items:center; justify-content:space-between; padding:16px 20px; border-bottom:1px solid #E3E7E9; flex:none; }
.im-modal-head h4 { margin:0; color:var(--azul); font-size:15.5px; }
.im-modal-close { background:var(--claro); border:none; width:28px; height:28px; border-radius:50%; cursor:pointer; font-size:14px; color:var(--gris); flex:none; }
.im-modal-close:hover { background:#E3E7E9; }
.im-modal-body { flex:1; min-height:0; min-width:0; overflow:auto; padding:16px 20px 20px; text-align:center; }
.im-modal-body td, .im-modal-body th { text-align:left !important; }
.im-modal-body table { min-width:520px; }
.im-figure { margin:6px 0 20px; }
.im-figure-img { display:block; width:auto; max-width:100%; height:auto; max-height:82vh; margin:0 auto; border-radius:10px; box-shadow:0 4px 16px rgba(159,177,186,.35); cursor:zoom-in; }
.im-figure-caption { font-size:12px; color:var(--humo); text-align:center; margin-top:8px; font-style:italic; }
@media (min-width:860px) {
  .im-figure { width:min(1300px, 92vw); margin-left:calc(50% - min(650px, 46vw)); margin-right:calc(50% - min(650px, 46vw)); }
}
.im-img-btn { display:flex; align-items:center; gap:14px; width:100%; max-width:420px; background:var(--claro); border:none; border-radius:14px; padding:10px; margin:4px 0 20px; cursor:pointer; text-align:left; font-family:Arial,Helvetica,sans-serif; box-shadow:0 2px 10px rgba(159,177,186,.28); transition:transform .12s ease, background .12s ease; }
.im-img-btn:hover { background:#E9ECEE; transform:translateY(-2px); }
.im-img-btn-thumb { flex:none; width:64px; height:64px; border-radius:10px; background-size:cover; background-position:center; position:relative; box-shadow:inset 0 0 0 1px rgba(0,0,0,.06); }
.im-img-btn-thumb::after { content:"🔍"; position:absolute; inset:0; display:flex; align-items:center; justify-content:center; font-size:18px; background:rgba(11,44,66,.35); border-radius:10px; }
.im-img-btn-text { display:flex; flex-direction:column; gap:2px; }
.im-img-btn-label { font-size:13.5px; font-weight:bold; color:var(--azul); }
.im-img-btn-sub { font-size:11.5px; color:var(--humo); }
.im-reveal-toggle { display:inline-flex; align-items:center; gap:6px; background:#fff; border:1.5px dashed var(--humo); color:var(--azul); font-size:12.5px; font-weight:bold; border-radius:20px; padding:7px 14px; cursor:pointer; font-family:Arial,Helvetica,sans-serif; margin:2px 0 14px; }
.im-reveal-toggle:hover { border-color:var(--azul); }
.im-reveal-box { display:none; margin:0 0 16px; }
.im-reveal-box.open { display:block; animation:imFadeIn .25s ease; }
.im-reveal-box img { display:block; width:100%; border-radius:10px; box-shadow:0 4px 16px rgba(159,177,186,.35); }
.im-errorlist { list-style:none; padding:0; margin:0 0 6px; }
.im-errorlist li { background:var(--claro); border-left:3px solid var(--rojo); border-radius:0 8px 8px 0; padding:12px 16px; margin-bottom:10px; }
.im-errorlist .im-error-term { display:block; font-weight:bold; color:var(--azul); font-size:14px; margin-bottom:4px; }
.im-errorlist .im-error-desc { font-size:13.5px; color:var(--gris); line-height:1.6; }
.im-term-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:14px; margin:4px 0 20px; }
.im-term-card { background:var(--claro); border:1.5px dashed var(--humo); border-radius:8px; padding:16px 18px; position:relative; transition:transform .15s ease, box-shadow .15s ease; }
.im-term-card:hover { transform:translateY(-2px); box-shadow:3px 5px 0 rgba(30,24,18,.12); }
.im-term-card::before { content:""; position:absolute; top:0; left:14px; width:26px; height:7px; background:var(--humo); opacity:.5; border-radius:0 0 3px 3px; }
.im-term-card .im-term-title { display:block; font-family:Georgia,'Times New Roman',serif; font-weight:bold; color:var(--azul); font-size:15px; margin:6px 0 6px; }
.im-term-card .im-term-desc { font-size:13px; color:var(--gris); line-height:1.6; }
.im-cite { color:var(--azul); font-weight:bold; cursor:pointer; border-bottom:1.5px dotted var(--azul); white-space:normal; }
.im-cite:hover { color:var(--azul-d); }
.im-cite-pop { display:none; background:var(--azul-d); color:#fff; border-radius:8px; padding:12px 16px; font-size:12.5px; line-height:1.6; margin:6px 0 14px; }
.im-cite-pop.open { display:block; }
.im-cite-pop p { margin:0 0 8px; }
.im-cite-pop p:last-child { margin-bottom:0; }
.im-cite-pop a { color:var(--amar); }
.im-bib-list { margin-top:6px; }
.im-bib-item.im-bib-highlight { background:#FDF1C7; border-radius:8px; padding:10px 14px; margin-left:-14px; margin-right:-14px; }
code.im-inline { background:#F2F4F5; padding:1px 6px; border-radius:4px; font-family:"Courier New",monospace; font-size:.93em; }
/* teacher panel */
.teacher-banner { background:var(--azul-d); color:#fff; border-radius:12px; padding:18px 22px; margin-bottom:24px; }
.teacher-banner strong { color: var(--amar); }
.teacher-banner p { font-size:13px; margin:6px 0 0; color:var(--humo); }
.teacher-token-row { display:flex; gap:10px; margin-top:14px; flex-wrap:wrap; }
.teacher-token-row input { flex:1; min-width:220px; padding:9px 12px; border-radius:8px; border:none; font-size:13px; font-family:Arial,Helvetica,sans-serif; }
.teacher-token-row button { background:var(--amar); color:var(--azul-d); border:none; border-radius:8px; padding:9px 16px; font-size:13px; font-weight:bold; cursor:pointer; font-family:Arial,Helvetica,sans-serif; }
.teacher-status { font-size:12px; margin-top:10px; min-height:16px; }
.teacher-toggle-list { list-style:none; padding:0; margin:16px 0 0; display:grid; grid-template-columns:repeat(auto-fit,minmax(200px,1fr)); gap:10px; }
.teacher-toggle-list li { background:rgba(255,255,255,.08); border-radius:8px; padding:10px 14px; display:flex; align-items:center; gap:10px; font-size:13px; }
.teacher-toggle-list input { width:18px; height:18px; }
.hub-btn .teacher-hint { position:absolute; top:10px; right:12px; font-size:10px; font-weight:bold; padding:2px 8px; border-radius:10px; }
.hub-btn .teacher-hint.on { background:#DFF3E0; color:var(--verde); }
.hub-btn .teacher-hint.off { background:#FBEAEC; color:var(--rojo); }
footer { text-align:center; padding:26px 6vw 40px; font-size:11px; color:var(--humo); font-style:italic; }

/* ---- 5-minute-paper interactive engine ---- */
.view.fmp-view { max-width:none; margin:0 -4vw; padding:0; }
.fmp-stage { min-height:100vh; display:flex; flex-direction:column; background:var(--azul); color:#fff; }
.fmp-topbar { display:flex; align-items:center; justify-content:space-between; padding:14px 4vw; gap:14px; flex-wrap:wrap; }
.fmp-topbar .back-btn { border-color:var(--amar); color:var(--amar); }
.fmp-topbar .back-btn:hover { background:var(--amar); color:var(--azul-d); }
.fmp-progress { flex:1; max-width:420px; height:6px; background:rgba(255,255,255,.16); border-radius:6px; overflow:hidden; margin:0 18px; }
.fmp-progress-bar { height:100%; background:var(--amar); width:0%; transition:width .35s ease; }
.fmp-step-label { font-size:12px; color:var(--humo); font-family:Arial,Helvetica,sans-serif; white-space:nowrap; }
.fmp-body { flex:1; display:flex; align-items:center; justify-content:center; padding:20px 6vw 60px; }
.fmp-card { max-width:760px; width:100%; }
.fmp-cover { text-align:center; }
.fmp-cover .kicker { color:var(--amar); font-size:12px; font-weight:bold; letter-spacing:3px; text-transform:uppercase; margin-bottom:14px; }
.fmp-cover h1 { font-family:Georgia,'Times New Roman',serif; font-size:clamp(28px,4.5vw,44px); margin:0 0 14px; }
.fmp-cover p.fmp-subtitle { color:var(--amar); font-weight:bold; margin:0 0 22px; }
.fmp-cover p.fmp-intro { color:var(--humo); font-size:15px; line-height:1.7; max-width:560px; margin:0 auto 34px; }
.fmp-start-btn { background:var(--amar); color:var(--azul-d); border:none; border-radius:30px; padding:16px 40px; font-size:16px; font-weight:bold; cursor:pointer; font-family:Arial,Helvetica,sans-serif; box-shadow:0 8px 20px rgba(0,0,0,.25); transition:transform .15s ease; }
.fmp-start-btn:hover { transform:translateY(-2px) scale(1.02); }
.fmp-qkicker { color:var(--amar); font-size:11px; font-weight:bold; letter-spacing:2.5px; text-transform:uppercase; margin-bottom:10px; }
.fmp-prompt { font-family:Georgia,'Times New Roman',serif; font-size:clamp(20px,3vw,28px); margin:0 0 30px; line-height:1.4; }
.fmp-options { display:grid; gap:12px; }
.fmp-opt { text-align:left; background:rgba(255,255,255,.07); border:1.5px solid rgba(255,255,255,.18); color:#fff; border-radius:10px; padding:16px 20px; font-size:15px; cursor:pointer; font-family:Arial,Helvetica,sans-serif; transition:background .15s ease, border-color .15s ease, transform .1s ease; }
.fmp-opt:hover:not(.locked) { background:rgba(255,255,255,.14); border-color:var(--amar); transform:translateX(3px); }
.fmp-opt.correct { background:rgba(79,122,87,.35); border-color:#6FA678; }
.fmp-opt.wrong { background:rgba(162,59,46,.35); border-color:#C4685A; }
.fmp-opt.locked { cursor:default; }
.fmp-match-wrap { display:flex; gap:6vw; justify-content:center; flex-wrap:wrap; }
.fmp-match-col { display:flex; flex-direction:column; gap:12px; min-width:260px; flex:1; max-width:340px; }
.fmp-match-item { background:rgba(255,255,255,.07); border:1.5px solid rgba(255,255,255,.18); color:#fff; border-radius:10px; padding:14px 16px; font-size:13.5px; cursor:pointer; text-align:left; font-family:Arial,Helvetica,sans-serif; transition:background .15s ease,border-color .15s ease; position:relative; }
.fmp-match-item:hover { border-color:var(--amar); }
.fmp-match-item.selected { border-color:var(--amar); background:rgba(210,101,47,.28); }
.fmp-match-item.paired { border-color:#8AA9C4; }
.fmp-match-item.correct { border-color:#6FA678; background:rgba(79,122,87,.35); }
.fmp-match-item.wrong { border-color:#C4685A; background:rgba(162,59,46,.35); }
.fmp-match-badge { display:inline-block; min-width:20px; height:20px; line-height:20px; text-align:center; border-radius:50%; background:var(--amar); color:var(--azul-d); font-size:11px; font-weight:bold; margin-right:8px; }
.fmp-order-list { display:flex; flex-direction:column; gap:10px; }
.fmp-order-item { display:flex; align-items:center; gap:12px; background:rgba(255,255,255,.07); border:1.5px solid rgba(255,255,255,.18); color:#fff; border-radius:10px; padding:14px 18px; font-size:14.5px; cursor:grab; font-family:Arial,Helvetica,sans-serif; transition:background .15s ease,border-color .15s ease, opacity .15s ease; }
.fmp-order-item.dragging { opacity:.35; }
.fmp-order-item.drag-over { border-color:var(--amar); }
.fmp-order-item .fmp-handle { color:var(--humo); font-size:16px; }
.fmp-order-item.correct { border-color:#6FA678; background:rgba(79,122,87,.28); }
.fmp-order-item.wrong { border-color:#C4685A; background:rgba(162,59,46,.28); }
.fmp-actions { display:flex; gap:14px; margin-top:28px; flex-wrap:wrap; }
.fmp-btn { background:var(--amar); color:var(--azul-d); border:none; border-radius:24px; padding:12px 26px; font-size:14px; font-weight:bold; cursor:pointer; font-family:Arial,Helvetica,sans-serif; }
.fmp-btn:disabled { opacity:.4; cursor:not-allowed; }
.fmp-btn.ghost { background:transparent; border:1.5px solid var(--amar); color:var(--amar); }
.fmp-feedback { margin-top:22px; padding:16px 20px; border-radius:10px; font-size:13.5px; line-height:1.6; font-family:Arial,Helvetica,sans-serif; }
.fmp-feedback.ok { background:rgba(79,122,87,.22); border:1px solid #6FA678; }
.fmp-feedback.ko { background:rgba(162,59,46,.22); border:1px solid #C4685A; }
.fmp-feedback.retry { background:rgba(210,101,47,.18); border:1px solid var(--amar); }
.fmp-feedback strong { display:block; margin-bottom:4px; font-size:14px; }
.fmp-results h1 { font-family:Georgia,'Times New Roman',serif; margin:0 0 6px; }
.fmp-score-ring { width:160px; height:160px; margin:0 auto 24px; }
.fmp-results-list { text-align:left; max-width:480px; margin:0 auto 26px; display:flex; flex-direction:column; gap:8px; }
.fmp-results-row { display:flex; align-items:center; gap:10px; font-size:13.5px; font-family:Arial,Helvetica,sans-serif; color:var(--humo); }
.fmp-results-row .dot { width:10px; height:10px; border-radius:50%; flex:none; }
.fmp-foot { text-align:center; padding:14px 6vw 30px; font-size:10.5px; color:var(--humo); font-style:italic; background:var(--azul); }
@media (max-width:640px) { .fmp-match-wrap { gap:20px; } .fmp-body { padding:16px 6vw 40px; } }
`;

const ICONS = { manual: '📘', principal: '📓', evaluable: '📝', practica: '🧪', quiz: '❓' };
const LABELS = {
  manual: 'Manual teórico', principal: 'Cuaderno principal', evaluable: 'Cuaderno evaluable',
  practica: 'Prácticas', quiz: 'Cuestionario de práctica'
};
const DESCS = {
  manual: 'Lectura en PDF, descargable',
  principal: 'Descarga el cuaderno de trabajo',
  evaluable: 'Descarga la plantilla del entregable',
  practica: 'Documento de la práctica (solo lectura)',
  quiz: '10 preguntas al azar, puntuación sobre 10'
};

function copyrightFooter(temaLabel) {
  return `© Dra. Blanca Hernández Pardo · Datos Masivos${temaLabel ? ' · ' + temaLabel : ''}<br>Queda prohibida la difusión, distribución o reproducción total o parcial de este material sin autorización expresa de la autora.`;
}

function existingViews(tema) {
  return tema.viewOrder.filter(v => tema.views[v] && tema.views[v].exists);
}

function viewIcon(v, tema) { return tema.views[v].icon || ICONS[v] || '📄'; }
function viewLabel(v, tema) { return tema.views[v].label || LABELS[v] || v; }
function viewDesc(v, tema) { return tema.views[v].desc || DESCS[v] || ''; }

function buildHub(tema) {
  const buttons = existingViews(tema).map(v => {
    return `<button class="hub-btn" data-view="${v}" data-type="${v}" style="display:none">
      <span class="teacher-hint" data-hint="${v}"></span>
      <span class="hub-icon">${viewIcon(v, tema)}</span>
      <span class="hub-label">${esc(viewLabel(v, tema))}</span>
      <span class="hub-desc">${esc(viewDesc(v, tema))}</span>
    </button>`;
  }).join('\n    ');
  const toggles = existingViews(tema).map(v =>
    `<li><input type="checkbox" id="chk-${v}" data-type="${v}"><label for="chk-${v}">${esc(viewLabel(v, tema))}</label></li>`
  ).join('\n      ');
  return `<div id="hub" class="view">
  <div class="kicker">${esc(tema.kicker)}</div>
  <div id="teacher-panel" class="teacher-banner" hidden>
    <strong>⚙ Modo profesora</strong>
    <p>Pega aquí tu token de GitHub (solo para esta sesión de navegador; se pierde al cerrar la pestaña) y marca qué materiales ve el alumnado. Los cambios se publican en 1-2 minutos.</p>
    <div class="teacher-token-row">
      <input type="password" id="gh-token" placeholder="Token de GitHub (ghp_... o github_pat_...)">
      <button id="gh-token-save">Guardar token de esta sesión</button>
    </div>
    <div class="teacher-status" id="teacher-status"></div>
    <ul class="teacher-toggle-list">
      ${toggles}
    </ul>
  </div>
  <h1>¿Qué quieres consultar?</h1>
  <div class="hub-grid">
    ${buttons}
  </div>
  <a class="back-home" href="../index.html">← Volver a la asignatura</a>
</div>`;
}

function buildManualView(tema) {
  if (!tema.views.manual || !tema.views.manual.exists) return '';
  const f = tema.views.manual.file;
  return `<div id="view-manual" class="view sub-view" hidden>
  <button class="back-btn" data-back="hub">← Volver</button>
  <h2>Manual teórico · ${esc(tema.titleShort)}</h2>
  <p class="section-note">Puedes leerlo aquí o descargarlo.</p>
  <a class="dl-big" href="${f}" download>⬇ Descargar PDF</a>
  <iframe class="pdf-frame" src="${f}" title="Manual teórico ${esc(tema.titleShort)}"></iframe>
</div>`;
}

function buildViewerDownloadView(viewKey, tema) {
  const cfg = tema.views[viewKey];
  if (!cfg || !cfg.exists) return '';
  const label = viewLabel(viewKey, tema);
  return `<div id="view-${viewKey}" class="view sub-view" hidden>
  <button class="back-btn" data-back="hub">← Volver</button>
  <h2>${esc(label)} · ${esc(tema.titleShort)}</h2>
  <p class="section-note">Puedes leerlo aquí o descargarlo.</p>
  <a class="dl-big" href="${cfg.file}" download>⬇ Descargar PDF</a>
  <iframe class="pdf-frame" src="${cfg.file}" title="${esc(label)}"></iframe>
</div>`;
}

function buildImageView(viewKey, tema) {
  const cfg = tema.views[viewKey];
  if (!cfg || !cfg.exists) return '';
  const label = viewLabel(viewKey, tema);
  return `<div id="view-${viewKey}" class="view sub-view" hidden>
  <button class="back-btn" data-back="hub">← Volver</button>
  <h2>${esc(label)} · ${esc(tema.titleShort)}</h2>
  <p class="section-note">Solo puede consultarse aquí, sin descarga.</p>
  <img class="img-frame" src="${cfg.file}" alt="${esc(label)} · ${esc(tema.titleShort)}">
  ${cfg.captionHtml ? `<p class="img-caption">${cfg.captionHtml}</p>` : ''}
</div>`;
}

function buildReflistView(viewKey, tema) {
  const cfg = tema.views[viewKey];
  if (!cfg || !cfg.exists) return '';
  const label = viewLabel(viewKey, tema);
  const items = cfg.refs.map(r => `<p class="ref-item">${esc(r.author)} (${esc(r.date)}). ${esc(r.title)} <em>[${esc(r.type)}]</em>. ${esc(r.platform)}. <a href="${r.url}" target="_blank" rel="noopener">${esc(r.url)}</a></p>`).join('\n  ');
  return `<div id="view-${viewKey}" class="view sub-view" hidden>
  <button class="back-btn" data-back="hub">← Volver</button>
  <h2>${esc(label)} · ${esc(tema.titleShort)}</h2>
  <h3 class="ref-intro">Recursos de LinguAIstica</h3>
  ${items}
</div>`;
}

function buildDownloadView(viewKey, tema) {
  const cfg = tema.views[viewKey];
  if (!cfg || !cfg.exists) return '';
  const label = viewLabel(viewKey, tema);
  return `<div id="view-${viewKey}" class="view sub-view" hidden>
  <button class="back-btn" data-back="hub">← Volver</button>
  <h2>${esc(label)} · ${esc(tema.titleShort)}</h2>
  <p class="section-note">${cfg.note || 'Descarga el fichero para trabajar con él en tu ordenador.'}</p>
  <a class="dl-big" href="${cfg.file}" download>⬇ Descargar</a>
</div>`;
}

function buildViewerGroupView(viewKey, tema) {
  const cfg = tema.views[viewKey];
  if (!cfg || !cfg.exists) return '';
  const label = viewLabel(viewKey, tema);
  const extraLink = cfg.extraDownload
    ? `<a class="dl-big" href="${cfg.extraDownload.file}" download>⬇ ${esc(cfg.extraDownload.label)}</a>`
    : '';
  if (cfg.items.length === 1) {
    const it = cfg.items[0];
    return `<div id="view-${viewKey}" class="view sub-view" hidden>
  <button class="back-btn" data-back="hub">← Volver</button>
  <h2>${esc(label)} · ${esc(tema.titleShort)}</h2>
  <p class="section-note">Documento de solo lectura, sin descarga.${cfg.extraDownload ? ' Los materiales que necesitas para trabajarla se descargan aparte, más abajo.' : ''}</p>
  ${extraLink}
  <iframe class="pdf-frame" src="${it.file}#toolbar=0&navpanes=0" title="${esc(label)}"></iframe>
</div>`;
  }
  const subButtons = cfg.items.map(it => `<button class="hub-btn" data-view="${viewKey}-${it.id}">
      <span class="hub-icon">🧪</span>
      <span class="hub-label">${esc(it.label)}</span>
      <span class="hub-desc">Documento (solo lectura)</span>
    </button>`).join('\n    ');
  const leaves = cfg.items.map(it => `<div id="view-${viewKey}-${it.id}" class="view sub-view" hidden>
  <button class="back-btn" data-back="${viewKey}">← Volver</button>
  <h2>${esc(it.label)} · ${esc(tema.titleShort)}</h2>
  <p class="section-note">Documento de solo lectura, sin descarga.</p>
  <iframe class="pdf-frame" src="${it.file}#toolbar=0&navpanes=0" title="${esc(it.label)}"></iframe>
</div>`).join('\n');
  return `<div id="view-${viewKey}" class="view sub-view" hidden>
  <button class="back-btn" data-back="hub">← Volver</button>
  <h2>${esc(label)} · ${esc(tema.titleShort)}</h2>
  <p class="section-note">Elige el documento que quieras consultar.</p>
  ${extraLink}
  <div class="hub-grid">
    ${subButtons}
  </div>
</div>
${leaves}`;
}

function buildVideoView(viewKey, tema) {
  const cfg = tema.views[viewKey];
  if (!cfg || !cfg.exists) return '';
  const label = viewLabel(viewKey, tema);
  return `<div id="view-${viewKey}" class="view sub-view fullbleed" hidden>
  <div class="fb-bar">
    <button class="back-btn" data-back="hub">← Volver</button>
    <div class="fb-titlebox"><h2>${esc(label)} · ${esc(tema.titleShort)}</h2><p class="fb-author">Dr.ª Blanca Hernández Pardo</p></div>
  </div>
  <video class="video-frame" src="${cfg.file}" controls controlsList="nodownload noremoteplayback" disablePictureInPicture oncontextmenu="return false" preload="metadata"></video>
</div>`;
}

function buildInteractiveResourceView(viewKey, tema) {
  const cfg = tema.views[viewKey];
  if (!cfg || !cfg.exists) return '';
  const label = viewLabel(viewKey, tema);
  return `<div id="view-${viewKey}" class="view sub-view fullbleed" hidden>
  <div class="fb-bar">
    <button class="back-btn" data-back="hub">← Volver</button>
    <h2>${esc(label)} · ${esc(tema.titleShort)}</h2>
  </div>
  <iframe class="html-frame" src="${cfg.file}" title="${esc(label)}"></iframe>
</div>`;
}

function buildInteractive5mpView(viewKey, tema) {
  const cfg = tema.views[viewKey];
  if (!cfg || !cfg.exists) return '';
  return `<div id="view-${viewKey}" class="view sub-view fmp-view" hidden>
  <div id="fmp-root-${viewKey}" class="fmp-root"></div>
  <div class="fmp-foot">${copyrightFooter(tema.titleShort)}</div>
</div>`;
}

function buildInteractiveManualView(viewKey, tema) {
  const cfg = tema.views[viewKey];
  if (!cfg || !cfg.exists) return '';
  // Most topics have a single canonical PDF under the 'manual' key. A topic
  // with more than one interactive manual sharing one directory (each needs
  // to link to its own PDF instead of a single shared tema.views.manual.file)
  // sets pdfViewKey on each one to point at its own PDF.
  const pdfKey = cfg.pdfViewKey || 'manual';
  const pdfFile = (tema.views[pdfKey] && tema.views[pdfKey].exists) ? tema.views[pdfKey].file : '';
  return `<div id="view-${viewKey}" class="view sub-view im-view" hidden>
  <button class="back-btn" data-back="hub">← Volver</button>
  <div id="im-root-${viewKey}" class="im-root" data-pdf="${esc(pdfFile)}"></div>
</div>`;
}

function buildQuizView(tema) {
  const cfg = tema.views.quiz;
  if (!cfg || !cfg.exists) return '';
  return `<div id="view-quiz" class="view sub-view" hidden>
  <button class="back-btn" data-back="hub">← Volver</button>
  <h2>Cuestionario de práctica · ${esc(tema.titleShort)}</h2>
  <div id="quiz-root"></div>
</div>`;
}

function buildTopicHtml(tema) {
  const fixedViews = ['manual', 'principal', 'evaluable', 'practica', 'quiz'];
  const extraKeys = tema.viewOrder.filter(v => !fixedViews.includes(v));
  const extraHtml = extraKeys.map(v => {
    const cfg = tema.views[v];
    if (!cfg || !cfg.exists) return '';
    if (cfg.kind === 'viewergroup') return buildViewerGroupView(v, tema);
    if (cfg.kind === 'viewerdownload') return buildViewerDownloadView(v, tema);
    if (cfg.kind === 'image') return buildImageView(v, tema);
    if (cfg.kind === 'reflist') return buildReflistView(v, tema);
    if (cfg.kind === 'interactive_manual') return buildInteractiveManualView(v, tema);
    if (cfg.kind === 'video') return buildVideoView(v, tema);
    if (cfg.kind === 'interactive_resource') return buildInteractiveResourceView(v, tema);
    if (cfg.kind === 'interactive_5mp') return buildInteractive5mpView(v, tema);
    return buildDownloadView(v, tema);
  });

  const payloadHtml = [
    buildHub(tema),
    buildManualView(tema),
    buildDownloadView('principal', tema),
    buildDownloadView('evaluable', tema),
    buildViewerGroupView('practica', tema),
    ...extraHtml,
    buildQuizView(tema)
  ].filter(Boolean).join('\n');

  const hash = sha256(STUDENT_PASSWORD);
  const teacherHash = sha256(TEACHER_PASSWORD);
  const payloadB64 = b64(payloadHtml);

  let quizManual = '[]', quizCuaderno = '[]';
  if (tema.views.quiz && tema.views.quiz.exists) {
    quizManual = JSON.stringify(JSON.parse(fs.readFileSync(path.join(ROOT, tema.dir, 'quiz_manual.json'), 'utf8')).quiz);
    quizCuaderno = JSON.stringify(JSON.parse(fs.readFileSync(path.join(ROOT, tema.dir, 'quiz_cuaderno.json'), 'utf8')).quiz);
  }

  // Interactive-manual data: one JSON payload per view key using kind 'interactive_manual',
  // e.g. tX/manual_interactivo.json — read at build time and inlined like the quiz banks above.
  const imViewKeys = tema.viewOrder.filter(v => tema.views[v] && tema.views[v].exists && tema.views[v].kind === 'interactive_manual');
  const imData = {};
  imViewKeys.forEach(v => {
    const file = tema.views[v].dataFile || (v + '.json');
    imData[v] = JSON.parse(fs.readFileSync(path.join(ROOT, tema.dir, file), 'utf8'));
  });
  const imDataJson = JSON.stringify(imData);

  // Interactive 5-minute-paper data: one JSON payload per view key using kind
  // 'interactive_5mp', e.g. tX/5mp.json — same inline-at-build-time pattern as imData above.
  const fmpViewKeys = tema.viewOrder.filter(v => tema.views[v] && tema.views[v].exists && tema.views[v].kind === 'interactive_5mp');
  const fmpData = {};
  fmpViewKeys.forEach(v => {
    const file = tema.views[v].dataFile || (v + '.json');
    fmpData[v] = JSON.parse(fs.readFileSync(path.join(ROOT, tema.dir, file), 'utf8'));
  });
  const fmpDataJson = JSON.stringify(fmpData);

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(tema.titleFull)} — Datos Masivos</title>
<style>${CSS_TOPIC}</style>
</head>
<body>

<div id="gate">
  <div class="box">
    <div class="kicker">${esc(tema.kicker)}</div>
    <h1>Expediente cerrado</h1>
    <p>Contenido protegido. Introduce la contraseña facilitada en clase.</p>
    <input type="password" id="pw" placeholder="Contraseña" autofocus>
    <button class="submit" id="enter">Acceder</button>
    <div class="error" id="err"></div>
  </div>
</div>

<div id="page">
  <main id="content"></main>
  <footer>
    ${copyrightFooter(tema.titleShort)}
  </footer>
</div>

<script>
(function() {
  var HASH = "${hash}";
  var TEACHER_HASH = "${teacherHash}";
  var PAYLOAD = "${payloadB64}";
  var QUIZ_MANUAL = ${quizManual};
  var QUIZ_CUADERNO = ${quizCuaderno};
  var IM_DATA = ${imDataJson};
  var imRendered = {};
  var FMP_DATA = ${fmpDataJson};
  var fmpRendered = {};
  var SESSION_KEY = "pln_unlocked";
  var REPO = "${REPO}";
  var LOCAL_CONFIG = "config.json";
  var GH_CONFIG_PATH = "${tema.dir}/config.json";
  var ROOT_CONFIG = "../config.json";
  var TEMA_KEY = "${tema.dir}";
  var isTeacher = false;
  var configSha = null;

  function sha256Hex(text) {
    var enc = new TextEncoder().encode(text);
    return crypto.subtle.digest("SHA-256", enc).then(function(buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function(b) {
        return b.toString(16).padStart(2, "0");
      }).join("");
    });
  }

  function showView(id) {
    document.querySelectorAll(".view").forEach(function(v) { v.hidden = true; });
    var el = document.getElementById(id) || document.getElementById("view-" + id);
    if (el) el.hidden = false;
    window.scrollTo(0, 0);
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  var quizState = null;

  function renderQuizStart() {
    var root = document.getElementById("quiz-root");
    if (!root) return;
    root.innerHTML =
      '<div class="quiz-start">' +
      '<p>10 preguntas: 5 elegidas al azar del banco del manual y 5 del banco del cuaderno. Puedes repetir el intento tantas veces como quieras — cada vez se vuelven a elegir y reordenar las preguntas.</p>' +
      '<button class="quiz-btn" id="quiz-begin">Empezar</button>' +
      '</div>';
    document.getElementById("quiz-begin").addEventListener("click", startQuiz);
  }

  function startQuiz() {
    var fromManual = shuffle(QUIZ_MANUAL).slice(0, 5);
    var fromCuaderno = shuffle(QUIZ_CUADERNO).slice(0, 5);
    quizState = { questions: shuffle(fromManual.concat(fromCuaderno)), index: 0, score: 0 };
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    var root = document.getElementById("quiz-root");
    var total = quizState.questions.length;
    if (quizState.index >= total) {
      root.innerHTML =
        '<div class="quiz-result">' +
        '<div class="quiz-score">' + quizState.score + ' / ' + total + '</div>' +
        '<p>Puntuación de este intento.</p>' +
        '<button class="quiz-btn" id="quiz-retry">Volver a intentar</button>' +
        '</div>';
      document.getElementById("quiz-retry").addEventListener("click", startQuiz);
      return;
    }
    var q = quizState.questions[quizState.index];
    var opts = shuffle(q.answerOptions);
    var html = '<div class="quiz-progress">Pregunta ' + (quizState.index + 1) + ' de ' + total + ' · Puntuación provisional: ' + quizState.score + '</div>';
    html += '<div class="quiz-q"><h3>' + q.question + '</h3>';
    opts.forEach(function(opt, i) {
      html += '<button class="quiz-opt" data-idx="' + i + '">' + opt.text + '</button>';
    });
    html += '<div class="quiz-feedback" id="quiz-feedback" hidden></div>';
    html += '</div>';
    root.innerHTML = html;
    var buttons = root.querySelectorAll(".quiz-opt");
    buttons.forEach(function(btn, i) {
      btn.addEventListener("click", function() {
        buttons.forEach(function(b) { b.disabled = true; });
        var chosen = opts[i];
        if (chosen.isCorrect) { btn.classList.add("correct"); quizState.score++; }
        else {
          btn.classList.add("incorrect");
          buttons.forEach(function(b2, j) { if (opts[j].isCorrect) b2.classList.add("correct"); });
        }
        var fb = document.getElementById("quiz-feedback");
        fb.hidden = false;
        fb.textContent = chosen.rationale || (chosen.isCorrect ? "Correcto." : "Incorrecto.");
        var next = document.createElement("button");
        next.className = "quiz-btn";
        next.style.marginTop = "14px";
        next.textContent = quizState.index + 1 < total ? "Siguiente" : "Ver puntuación";
        next.addEventListener("click", function() { quizState.index++; renderQuizQuestion(); });
        root.querySelector(".quiz-q").appendChild(next);
      });
    });
  }

  // ---- Interactive manual engine (self-contained mini-app rendered lazily into #im-root-<key>) ----
  var IM_ICONS = {
    "Contexto profesional": "💼", "Qué vas a aprender": "🎯", "Mapa conceptual": "🗺️",
    "Marco teórico": "📚", "Python para PLN": "🐍", "Errores frecuentes": "⚠️",
    "Síntesis": "✅", "Cierre narrativo": "🎬"
  };
  function imEsc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function imFormatBold(s) {
    var out = "", i = 0, bold = false, ital = false;
    while (i < s.length) {
      if (s.charAt(i) === "*" && s.charAt(i + 1) === "*") { out += bold ? "</strong>" : "<strong>"; bold = !bold; i += 2; }
      else if (s.charAt(i) === "*") { out += ital ? "</em>" : "<em>"; ital = !ital; i += 1; }
      else { out += s.charAt(i); i += 1; }
    }
    return out;
  }
  function imFormatBackticks(s) {
    var parts = s.split("\`"), out = "";
    for (var i = 0; i < parts.length; i++) out += (i % 2 === 1) ? '<code class="im-inline">' + imEsc(parts[i]) + "</code>" : imFormatBold(imEsc(parts[i]));
    return out;
  }
  function imFormatInline(raw) {
    var re = /{{cite:([^}]*)}}([\\s\\S]*?){{\\/cite}}/g;
    var out = "", last = 0, m;
    while ((m = re.exec(raw))) {
      out += imFormatBackticks(raw.slice(last, m.index));
      out += '<span class="im-cite" data-refs="' + m[1] + '">' + imFormatBackticks(m[2]) + ' <span aria-hidden="true">ⓘ</span></span>';
      last = re.lastIndex;
    }
    out += imFormatBackticks(raw.slice(last));
    return out;
  }
  function imLinkify(text) {
    var re = /(https?:\\/\\/[^\\s]+)/g;
    var out = "", last = 0, m;
    while ((m = re.exec(text))) {
      out += imEsc(text.slice(last, m.index));
      var url = m[1].replace(/[.,;]+$/, "");
      out += '<a href="' + imEsc(url) + '" target="_blank" rel="noopener">' + imEsc(url) + "</a>";
      last = m.index + url.length;
    }
    out += imEsc(text.slice(last));
    return out;
  }
  function imBibText(text) {
    // *word* marks an APA-italicized container title (book/journal name+volume/etc.)
    return text.split(/(\\*[^*]+\\*)/g).map(function(part) {
      if (part.charAt(0) === "*" && part.charAt(part.length - 1) === "*" && part.length > 1) {
        return "<em>" + imLinkify(part.slice(1, -1)) + "</em>";
      }
      return imLinkify(part);
    }).join("");
  }
  function imRefLookup(data) {
    var m = {};
    data.references.forEach(function(r) { m[r.key] = r.text; });
    return m;
  }
  function imOpenModal(title, bodyHtml, wide) {
    var overlay = document.createElement("div");
    overlay.className = "im-modal-overlay";
    overlay.innerHTML = '<div class="im-modal' + (wide ? " im-modal-wide" : "") + '"><div class="im-modal-head"><h4>' + imEsc(title) +
      '</h4><button class="im-modal-close" aria-label="Cerrar">✕</button></div><div class="im-modal-body">' + bodyHtml + "</div></div>";
    document.body.appendChild(overlay);
    function close() { overlay.remove(); document.removeEventListener("keydown", onKey); }
    overlay.addEventListener("click", function(e) { if (e.target === overlay) close(); });
    overlay.querySelector(".im-modal-close").addEventListener("click", close);
    function onKey(e) { if (e.key === "Escape") close(); }
    document.addEventListener("keydown", onKey);
  }
  function imTableHtml(b) {
    var head = b.rows[0], body = b.rows.slice(1);
    return "<table><thead><tr>" + head.map(function(h) { return "<th>" + imFormatInline(h) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      body.map(function(r) { return "<tr>" + r.map(function(c) { return "<td>" + imFormatInline(c) + "</td>"; }).join("") + "</tr>"; }).join("") +
      "</tbody></table>";
  }
  function imRenderTable(b, key, bare) {
    var t = imTableHtml(b);
    if (bare) return '<div class="im-table-bare">' + t + "</div>";
    var title = b.title || "Tabla";
    return '<button class="im-table-toggle" data-im-table="' + key + '" data-im-table-title="' + imEsc(title) + '">▤ Ver tabla: ' + imEsc(title) + "</button>" +
      '<template data-im-table-src="' + key + '">' + t + (b.caption ? '<p class="im-figure-caption">' + imFormatInline(b.caption) + "</p>" : "") + "</template>";
  }
  function imRenderBlocks(blocks, keyPrefix) {
    var html = "";
    var bareTable = blocks.length === 1 && blocks[0].type === "table";
    blocks.forEach(function(b, i) {
      var key = keyPrefix + "-" + i;
      if (b.type === "p") html += '<p class="im-block-p">' + imFormatInline(b.text) + "</p>";
      else if (b.type === "h4") html += '<h4 class="im-block-h4">' + imFormatInline(b.text) + "</h4>";
      else if (b.type === "ul") html += '<ul class="im-block-ul">' + b.items.map(function(t) { return "<li>" + imFormatInline(t) + "</li>"; }).join("") + "</ul>";
      else if (b.type === "ol") html += '<ol class="im-block-ol">' + b.items.map(function(t) { return "<li>" + imFormatInline(t) + "</li>"; }).join("") + "</ol>";
      else if (b.type === "code") html += '<button class="im-code-toggle" data-im-code="' + key + '">🔎 Descubre el código</button>' +
        '<div class="im-code-box" id="im-code-' + key + '"><pre>' + imEsc(b.code) + "</pre></div>";
      else if (b.type === "table") html += imRenderTable(b, key, bareTable);
      else if (b.type === "image") html += '<figure class="im-figure"><img class="im-figure-img" src="' + imEsc(b.src) + '" alt="' + imEsc(b.alt || "") + '">' +
        (b.caption ? '<figcaption class="im-figure-caption">' + imFormatInline(b.caption) + "</figcaption>" : "") + "</figure>";
      else if (b.type === "image_modal") html += '<button class="im-img-btn" data-im-img-modal="' + key + '" data-im-img-title="' + imEsc(b.alt || "") + '">' +
        '<span class="im-img-btn-thumb" style="background-image:url(' + imEsc(b.src) + ')"></span>' +
        '<span class="im-img-btn-text"><span class="im-img-btn-label">' + imEsc(b.label || "Ver infografía") + '</span>' +
        (b.sub ? '<span class="im-img-btn-sub">' + imEsc(b.sub) + "</span>" : "") + "</span></button>" +
        '<template data-im-img-src="' + key + '"><img src="' + imEsc(b.src) + '" alt="' + imEsc(b.alt || "") + '">' +
        (b.caption ? '<figcaption class="im-figure-caption">' + imFormatInline(b.caption) + "</figcaption>" : "") + "</template>";
      else if (b.type === "image_reveal") html += '<button class="im-reveal-toggle" data-im-reveal="' + key + '">' + (b.labelClosed || "🔎 Descubre la infografía") + "</button>" +
        '<div class="im-reveal-box" id="im-reveal-' + key + '"><img src="' + imEsc(b.src) + '" alt="' + imEsc(b.alt || "") + '">' +
        (b.caption ? '<figcaption class="im-figure-caption">' + imFormatInline(b.caption) + "</figcaption>" : "") + "</div>";
      else if (b.type === "errorlist") html += '<ul class="im-errorlist">' + b.items.map(function(it) {
        return '<li><span class="im-error-term">' + imFormatInline(it.term) + '</span><span class="im-error-desc">' + imFormatInline(it.desc) + "</span></li>";
      }).join("") + "</ul>";
      else if (b.type === "term_card_group") html += '<div class="im-term-grid">' + b.items.map(function(it) {
        return '<div class="im-term-card"><span class="im-term-title">' + imFormatInline(it.term) + '</span><span class="im-term-desc">' + imFormatInline(it.desc) + "</span></div>";
      }).join("") + "</div>";
      else if (b.type === "reveal_group") html += '<button class="im-reveal-more-toggle" data-im-reveal-more="' + key + '">' + (b.label || "Seguir leyendo ↓") + '</button>' +
        '<div class="im-reveal-more-box" id="im-reveal-more-' + key + '">' + imRenderBlocks(b.blocks, key) + "</div>";
    });
    return html;
  }
  function imWireCommon(root, data) {
    root.querySelectorAll(".im-figure-img").forEach(function(img) {
      img.addEventListener("click", function() {
        imOpenModal(img.alt || "Infografía", '<img src="' + img.src + '" alt="' + img.alt.replace(/"/g, "&quot;") + '">', true);
      });
    });
    root.querySelectorAll("[data-im-img-modal]").forEach(function(btn) {
      btn.addEventListener("click", function() {
        var tpl = root.querySelector('[data-im-img-src="' + btn.dataset.imImgModal + '"]');
        if (tpl) imOpenModal(btn.dataset.imImgTitle || "Infografía", tpl.innerHTML, true);
      });
    });
    root.querySelectorAll("[data-im-reveal]").forEach(function(btn) {
      btn.addEventListener("click", function() {
        var box = document.getElementById("im-reveal-" + btn.dataset.imReveal);
        box.classList.toggle("open");
      });
    });
    root.querySelectorAll("[data-im-reveal-more]").forEach(function(btn) {
      btn.addEventListener("click", function() {
        var box = document.getElementById("im-reveal-more-" + btn.dataset.imRevealMore);
        var open = box.classList.toggle("open");
        btn.style.display = open ? "none" : "";
      });
    });
    root.querySelectorAll("[data-im-code]").forEach(function(btn) {
      btn.addEventListener("click", function() {
        var box = document.getElementById("im-code-" + btn.dataset.imCode);
        var open = box.classList.toggle("open");
        btn.textContent = open ? "🔽 Ocultar el código" : "🔎 Descubre el código";
      });
    });
    root.querySelectorAll("[data-im-table]").forEach(function(btn) {
      btn.addEventListener("click", function() {
        var tpl = root.querySelector('[data-im-table-src="' + btn.dataset.imTable + '"]');
        if (tpl) imOpenModal(btn.dataset.imTableTitle, tpl.innerHTML, true);
      });
    });
    root.querySelectorAll(".im-cite").forEach(function(span) {
      span.addEventListener("click", function() {
        var existing = span.nextElementSibling;
        if (existing && existing.classList && existing.classList.contains("im-cite-pop")) {
          existing.classList.toggle("open");
          return;
        }
        var refs = imRefLookup(data);
        var keys = span.dataset.refs.split(",");
        var pop = document.createElement("div");
        pop.className = "im-cite-pop open";
        pop.innerHTML = keys.map(function(k) { return "<p>" + imBibText(refs[k] || k) + "</p>"; }).join("") +
          '<p><a href="#" data-im-goto-bib="' + keys[0] + '">Ver en Bibliografía →</a></p>';
        span.parentNode.insertBefore(pop, span.nextSibling);
        pop.querySelector("[data-im-goto-bib]").addEventListener("click", function(e) {
          e.preventDefault();
          imShowBib(root, data, this.dataset.imGotoBib);
        });
      });
    });
  }
  function imRailHtml(data, activeIdx) {
    var items = '<button class="im-rail-btn" data-im-rail-home="1"><span class="im-rail-icon">🏠</span><span class="im-rail-label">Índice</span></button>';
    items += data.sections.map(function(sec, i) {
      var icon = IM_ICONS[sec.navTitle] || "📖";
      return '<button class="im-rail-btn' + (activeIdx === i ? " active" : "") + '" data-im-rail-chapter="' + i + '">' +
        '<span class="im-rail-icon">' + icon + '</span><span class="im-rail-label">' + imEsc(sec.navTitle) + "</span></button>";
    }).join("");
    if (data.references && data.references.length) {
      items += '<button class="im-rail-btn' + (activeIdx === "bib" ? " active" : "") + '" data-im-rail-bib="1">' +
        '<span class="im-rail-icon">📖</span><span class="im-rail-label">Bibliografía</span></button>';
    }
    return '<div class="im-rail">' + items + "</div>";
  }
  function imWireRail(root, data) {
    var homeBtn = root.querySelector("[data-im-rail-home]");
    if (homeBtn) homeBtn.addEventListener("click", function() { imShowIndex(root, data); });
    root.querySelectorAll("[data-im-rail-chapter]").forEach(function(btn) {
      btn.addEventListener("click", function() { imShowChapter(root, data, parseInt(btn.dataset.imRailChapter, 10)); });
    });
    var railBib = root.querySelector("[data-im-rail-bib]");
    if (railBib) railBib.addEventListener("click", function() { imShowBib(root, data, null); });
  }
  function imShowBib(root, data, highlightKey) {
    var html = imRailHtml(data, "bib");
    html += '<div class="im-chapter"><h3 class="im-chapter-title">📖 Bibliografía</h3>';
    html += '<h4 class="ref-intro">Referencias en formato APA (7ª edición)</h4>';
    html += '<div class="im-bib-list">' + data.references.map(function(r) {
      var cls = "ref-item im-bib-item" + (r.key === highlightKey ? " im-bib-highlight" : "");
      return '<p class="' + cls + '" id="im-bib-' + r.key + '">' + imBibText(r.text) + "</p>";
    }).join("") + "</div></div>";
    root.innerHTML = html;
    imWireRail(root, data);
    if (highlightKey) {
      var el = document.getElementById("im-bib-" + highlightKey);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }
  function imShowChapter(root, data, idx) {
    var sec = data.sections[idx];
    var icon = IM_ICONS[sec.navTitle] || "📖";
    var html = imRailHtml(data, idx);
    html += '<div class="im-chapter"><h3 class="im-chapter-title">' + icon + " " + imFormatInline(sec.title) + "</h3>";
    html += imRenderBlocks(sec.blocks, idx + "-i");
    sec.subsections.forEach(function(sub, j) {
      html += '<div class="im-sub" data-im-sub="' + j + '">' +
        '<button class="im-sub-head"><span class="im-sub-title">' + imFormatInline(sub.title) + '</span><span class="im-sub-arrow">▶</span></button>' +
        '<div class="im-sub-body">' + imRenderBlocks(sub.blocks, idx + "-" + j) + "</div></div>";
    });
    html += "</div>";
    root.innerHTML = html;
    imWireCommon(root, data);
    imWireRail(root, data);
    root.querySelectorAll(".im-sub-head").forEach(function(head) {
      head.addEventListener("click", function() {
        var thisSub = head.parentElement;
        var wasOpen = thisSub.classList.contains("open");
        root.querySelectorAll(".im-sub.open").forEach(function(s) { s.classList.remove("open"); });
        if (!wasOpen) thisSub.classList.add("open");
      });
    });
  }
  function imShowIndex(root, data) {
    var pdf = root.dataset.pdf;
    var cards = data.sections.map(function(sec, i) {
      var icon = IM_ICONS[sec.navTitle] || "📖";
      return '<button class="im-card" data-im-chapter="' + i + '" style="animation-delay:' + (i * 0.04) + 's">' +
        '<span class="im-card-icon">' + icon + '</span>' +
        '<span class="im-card-title">' + imEsc(sec.navTitle) + "</span>" +
        (sec.subsections.length ? '<span class="im-card-meta">' + sec.subsections.length + " apartados</span>" : "") +
        "</button>";
    }).join("");
    var bibCard = (data.references && data.references.length)
      ? '<button class="im-card im-card-bib" data-im-bib="1" style="animation-delay:' + (data.sections.length * 0.04) + 's">' +
        '<span class="im-card-icon">📖</span><span class="im-card-title">Bibliografía</span>' +
        '<span class="im-card-meta">' + data.references.length + ' referencias en APA 7ª ed.</span></button>'
      : "";
    var hero = '<div class="im-hero">' +
      (pdf ? '<a class="im-hero-dl" href="' + imEsc(pdf) + '" download>⬇ Descargar manual en PDF</a>' : "") +
      '<div class="im-hero-kicker">' + imEsc(data.header.kicker) + " · " + imEsc(data.header.title) + "</div>" +
      '<h1 class="im-hero-title">' + imEsc(data.header.subtitle) + "</h1></div>";
    root.innerHTML = hero + '<div class="im-grid">' + cards + bibCard + "</div>";
    root.querySelectorAll("[data-im-chapter]").forEach(function(btn) {
      btn.addEventListener("click", function() { imShowChapter(root, data, parseInt(btn.dataset.imChapter, 10)); });
    });
    var bibBtn = root.querySelector("[data-im-bib]");
    if (bibBtn) bibBtn.addEventListener("click", function() { imShowBib(root, data, null); });
  }
  function renderInteractiveManual(viewKey) {
    if (imRendered[viewKey]) return;
    imRendered[viewKey] = true;
    var data = IM_DATA[viewKey];
    if (!data) return;
    var root = document.getElementById("im-root-" + viewKey);
    if (!root) return;
    imShowIndex(root, data);
  }

  // ---- 5-minute-paper interactive engine ----
  function fmpEsc(s) { return imEsc(String(s)); }
  function fmpShuffleIdx(n) {
    var a = []; for (var i = 0; i < n; i++) a.push(i);
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function fmpTopbar(data, state) {
    var total = data.questions.length;
    var stepLabel = state.idx < 0 ? "Portada" : (state.idx >= total ? "Resultado" : "Pregunta " + (state.idx + 1) + " de " + total);
    var pct = state.idx < 0 ? 0 : Math.round((Math.min(state.idx, total) / total) * 100);
    return '<div class="fmp-topbar"><button class="back-btn" data-back="hub">← Volver</button>' +
      '<div class="fmp-progress"><div class="fmp-progress-bar" style="width:' + pct + '%"></div></div>' +
      '<div class="fmp-step-label">' + fmpEsc(stepLabel) + '</div></div>';
  }
  function fmpWireBack(root) {
    root.querySelectorAll("[data-back]").forEach(function(btn) {
      btn.addEventListener("click", function() { showView(btn.dataset.back); });
    });
  }
  function fmpShowCover(root, data, state) {
    state.idx = -1;
    root.innerHTML = '<div class="fmp-stage">' + fmpTopbar(data, state) +
      '<div class="fmp-body"><div class="fmp-card fmp-cover">' +
      '<div class="kicker">' + fmpEsc(data.header.kicker) + '</div>' +
      '<h1>' + fmpEsc(data.header.title) + '</h1>' +
      '<p class="fmp-subtitle">' + fmpEsc(data.header.subtitle) + '</p>' +
      '<p class="fmp-intro">' + fmpEsc(data.intro) + '</p>' +
      '<button class="fmp-start-btn" id="fmp-start">Empezar ▶</button>' +
      '</div></div></div>';
    fmpWireBack(root);
    root.querySelector("#fmp-start").addEventListener("click", function() { fmpShowQuestion(root, data, state, 0); });
  }
  function fmpMcBody(q) {
    return '<div class="fmp-options">' + q.options.map(function(opt, i) {
      return '<button class="fmp-opt" data-i="' + i + '">' + fmpEsc(opt) + '</button>';
    }).join('') + '</div>';
  }
  function fmpWireMc(root, data, state, idx, q, onDone, onRetry) {
    var finished = false;
    var attempts = 0;
    root.querySelectorAll(".fmp-opt").forEach(function(btn) {
      btn.addEventListener("click", function() {
        if (finished || btn.classList.contains("locked")) return;
        attempts++;
        var chosen = parseInt(btn.dataset.i, 10);
        var ok = chosen === q.correct;
        if (ok || attempts >= 2) {
          finished = true;
          root.querySelectorAll(".fmp-opt").forEach(function(b) {
            b.classList.add("locked");
            var i = parseInt(b.dataset.i, 10);
            if (i === q.correct) b.classList.add("correct");
            else if (i === chosen && !ok) b.classList.add("wrong");
          });
          onDone(ok);
        } else {
          btn.classList.add("locked", "wrong");
          onRetry(attempts);
        }
      });
    });
  }
  function fmpMatchBody(q, state) {
    var rightOrder = fmpShuffleIdx(q.right.length);
    state._rightOrder = rightOrder;
    state._pairs = {};
    var leftHtml = q.left.map(function(t, i) {
      return '<button class="fmp-match-item" data-side="l" data-i="' + i + '"><span class="fmp-match-badge">' + (i + 1) + '</span>' + fmpEsc(t) + '</button>';
    }).join('');
    var rightHtml = rightOrder.map(function(ri, pos) {
      return '<button class="fmp-match-item" data-side="r" data-i="' + ri + '" data-pos="' + pos + '">' + fmpEsc(q.right[ri]) + '</button>';
    }).join('');
    return '<div class="fmp-match-wrap"><div class="fmp-match-col">' + leftHtml + '</div><div class="fmp-match-col">' + rightHtml + '</div></div>' +
      '<div class="fmp-actions"><button class="fmp-btn" id="fmp-check" disabled>Comprobar</button></div>';
  }
  function fmpWireMatch(root, data, state, idx, q, onDone, onRetry) {
    var activeLeft = null;
    var finished = false;
    var attempts = 0;
    var lockedLeft = {};
    function leftEl(li) { return root.querySelector('.fmp-match-item[data-side="l"][data-i="' + li + '"]'); }
    function rightEl(ri) { return root.querySelector('.fmp-match-item[data-side="r"][data-i="' + ri + '"]'); }
    function refreshCheckBtn() {
      var pending = q.left.map(function(_, li) { return li; }).filter(function(li) { return !lockedLeft[li]; });
      var allPaired = pending.every(function(li) { return state._pairs[li] !== undefined; });
      root.querySelector("#fmp-check").disabled = !allPaired;
    }
    root.querySelectorAll('.fmp-match-item[data-side="l"]').forEach(function(btn) {
      btn.addEventListener("click", function() {
        if (finished || btn.classList.contains("locked")) return;
        var li = parseInt(btn.dataset.i, 10);
        root.querySelectorAll('.fmp-match-item[data-side="l"]').forEach(function(b) { if (!b.classList.contains("locked")) b.classList.remove("selected"); });
        activeLeft = li;
        btn.classList.add("selected");
      });
    });
    root.querySelectorAll('.fmp-match-item[data-side="r"]').forEach(function(btn) {
      btn.addEventListener("click", function() {
        if (finished || activeLeft === null || btn.classList.contains("locked")) return;
        var ri = parseInt(btn.dataset.i, 10);
        Object.keys(state._pairs).forEach(function(li) { if (!lockedLeft[li] && state._pairs[li] === ri) delete state._pairs[li]; });
        state._pairs[activeLeft] = ri;
        root.querySelectorAll('.fmp-match-item').forEach(function(b) { if (!b.classList.contains("locked")) b.classList.remove("paired"); });
        Object.keys(state._pairs).forEach(function(li) {
          if (lockedLeft[li]) return;
          leftEl(li).classList.add("paired");
          rightEl(state._pairs[li]).classList.add("paired");
        });
        leftEl(activeLeft).classList.remove("selected");
        activeLeft = null;
        refreshCheckBtn();
      });
    });
    root.querySelector("#fmp-check").addEventListener("click", function() {
      attempts++;
      var allOk = true;
      q.left.forEach(function(_, li) {
        if (lockedLeft[li]) return;
        var got = state._pairs[li];
        var want = q.correctPairs[li];
        if (got === want) {
          lockedLeft[li] = true;
          leftEl(li).classList.add("correct", "locked");
          rightEl(got).classList.add("correct", "locked");
        } else {
          allOk = false;
        }
      });
      if (allOk) {
        finished = true;
        root.querySelectorAll(".fmp-match-item").forEach(function(b) { b.style.cursor = "default"; });
        onDone(true);
        return;
      }
      if (attempts >= 2) {
        finished = true;
        q.left.forEach(function(_, li) {
          if (lockedLeft[li]) return;
          var want = q.correctPairs[li];
          var got = state._pairs[li];
          leftEl(li).classList.add(got === want ? "correct" : "wrong");
          rightEl(want).classList.add("correct");
          if (got !== undefined && got !== want) rightEl(got).classList.add("wrong");
        });
        root.querySelectorAll(".fmp-match-item").forEach(function(b) { b.style.cursor = "default"; });
        onDone(false);
        return;
      }
      q.left.forEach(function(_, li) { if (!lockedLeft[li]) delete state._pairs[li]; });
      root.querySelectorAll('.fmp-match-item').forEach(function(b) { if (!b.classList.contains("locked")) b.classList.remove("paired", "selected"); });
      refreshCheckBtn();
      onRetry(attempts);
    });
  }
  function fmpOrderBody(q, state) {
    state._order = fmpShuffleIdx(q.items.length);
    return '<div class="fmp-order-list" id="fmp-order-list"></div>' +
      '<div class="fmp-actions"><button class="fmp-btn" id="fmp-check">Comprobar</button></div>';
  }
  function fmpRenderOrderList(root, q, state, checked) {
    var list = root.querySelector("#fmp-order-list");
    list.innerHTML = state._order.map(function(origIdx, pos) {
      var cls = "fmp-order-item";
      if (checked) cls += (state._order[pos] === q.correctOrder[pos]) ? " correct" : " wrong";
      return '<div class="' + cls + '" draggable="' + (!checked) + '" data-pos="' + pos + '">' +
        '<span class="fmp-handle">⠿</span><span>' + fmpEsc(q.items[origIdx]) + '</span>' +
        (checked ? '' : '<span style="margin-left:auto;display:flex;gap:6px;"><button class="fmp-btn ghost" data-up="' + pos + '" style="padding:4px 10px;">▲</button><button class="fmp-btn ghost" data-down="' + pos + '" style="padding:4px 10px;">▼</button></span>') +
        '</div>';
    }).join('');
  }
  function fmpWireOrder(root, data, state, idx, q, onDone, onRetry) {
    var finished = false;
    var attempts = 0;
    var dragFrom = null;
    fmpRenderOrderList(root, q, state, false);
    function wireItems() {
      root.querySelectorAll(".fmp-order-item").forEach(function(el) {
        el.addEventListener("dragstart", function() { dragFrom = parseInt(el.dataset.pos, 10); el.classList.add("dragging"); });
        el.addEventListener("dragend", function() { el.classList.remove("dragging"); root.querySelectorAll(".fmp-order-item").forEach(function(x) { x.classList.remove("drag-over"); }); });
        el.addEventListener("dragover", function(e) { e.preventDefault(); el.classList.add("drag-over"); });
        el.addEventListener("dragleave", function() { el.classList.remove("drag-over"); });
        el.addEventListener("drop", function(e) {
          e.preventDefault();
          var to = parseInt(el.dataset.pos, 10);
          if (dragFrom === null || dragFrom === to) return;
          var moved = state._order.splice(dragFrom, 1)[0];
          state._order.splice(to, 0, moved);
          fmpRenderOrderList(root, q, state, false);
          wireItems();
        });
      });
      root.querySelectorAll("[data-up]").forEach(function(btn) {
        btn.addEventListener("click", function() {
          var p = parseInt(btn.dataset.up, 10);
          if (p === 0) return;
          var tmp = state._order[p - 1]; state._order[p - 1] = state._order[p]; state._order[p] = tmp;
          fmpRenderOrderList(root, q, state, false); wireItems();
        });
      });
      root.querySelectorAll("[data-down]").forEach(function(btn) {
        btn.addEventListener("click", function() {
          var p = parseInt(btn.dataset.down, 10);
          if (p === state._order.length - 1) return;
          var tmp = state._order[p + 1]; state._order[p + 1] = state._order[p]; state._order[p] = tmp;
          fmpRenderOrderList(root, q, state, false); wireItems();
        });
      });
    }
    wireItems();
    root.querySelector("#fmp-check").addEventListener("click", function() {
      if (finished) return;
      attempts++;
      var ok = state._order.every(function(v, i) { return v === q.correctOrder[i]; });
      if (ok || attempts >= 2) {
        finished = true;
        fmpRenderOrderList(root, q, state, true);
        onDone(ok);
      } else {
        onRetry(attempts);
      }
    });
  }
  function fmpShowQuestion(root, data, state, idx) {
    if (idx >= data.questions.length) { fmpShowResults(root, data, state); return; }
    state.idx = idx;
    var q = data.questions[idx];
    var typeLabel = { mc: "Elige la respuesta correcta", match: "Relaciona los elementos", order: "Ordena arrastrando" }[q.type] || "";
    var body = q.type === "mc" ? fmpMcBody(q) : q.type === "match" ? fmpMatchBody(q, state) : fmpOrderBody(q, state);
    root.innerHTML = '<div class="fmp-stage">' + fmpTopbar(data, state) +
      '<div class="fmp-body"><div class="fmp-card">' +
      '<div class="fmp-qkicker">' + fmpEsc(typeLabel) + '</div>' +
      '<div class="fmp-prompt">' + q.prompt + '</div>' +
      body +
      '<div id="fmp-feedback-slot"></div>' +
      '</div></div></div>';
    fmpWireBack(root);
    function onDone(ok) {
      state.results.push({ q: idx, ok: ok });
      var slot = root.querySelector("#fmp-feedback-slot");
      slot.innerHTML = '<div class="fmp-feedback ' + (ok ? "ok" : "ko") + '"><strong>' + (ok ? "✅ Correcto" : "❌ No del todo") + '</strong>' + q.explain + '</div>' +
        '<div class="fmp-actions"><button class="fmp-btn" id="fmp-next">' + (idx + 1 < data.questions.length ? "Siguiente pregunta →" : "Ver resultados →") + '</button></div>';
      slot.querySelector("#fmp-next").addEventListener("click", function() { fmpShowQuestion(root, data, state, idx + 1); });
    }
    function onRetry(attempts) {
      var slot = root.querySelector("#fmp-feedback-slot");
      slot.innerHTML = '<div class="fmp-feedback retry"><strong>Casi…</strong>No es correcto del todo. Te queda un intento antes de ver la solución.</div>';
    }
    if (q.type === "mc") fmpWireMc(root, data, state, idx, q, onDone, onRetry);
    else if (q.type === "match") fmpWireMatch(root, data, state, idx, q, onDone, onRetry);
    else fmpWireOrder(root, data, state, idx, q, onDone, onRetry);
  }
  function fmpShowResults(root, data, state) {
    state.idx = data.questions.length;
    var total = data.questions.length;
    var okCount = state.results.filter(function(r) { return r.ok; }).length;
    var pct = Math.round((okCount / total) * 100);
    var circumference = 2 * Math.PI * 68;
    var dash = circumference * (pct / 100);
    var ring = '<svg class="fmp-score-ring" viewBox="0 0 160 160">' +
      '<circle cx="80" cy="80" r="68" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="14"/>' +
      '<circle cx="80" cy="80" r="68" fill="none" stroke="var(--amar)" stroke-width="14" stroke-linecap="round" ' +
      'stroke-dasharray="' + dash.toFixed(1) + ' ' + circumference.toFixed(1) + '" transform="rotate(-90 80 80)"/>' +
      '<text x="80" y="90" text-anchor="middle" font-size="34" font-weight="bold" fill="#fff" font-family="Arial,Helvetica,sans-serif">' + okCount + '/' + total + '</text></svg>';
    var rows = state.results.map(function(r, i) {
      return '<div class="fmp-results-row"><span class="dot" style="background:' + (r.ok ? "#6FA678" : "#C4685A") + '"></span>Pregunta ' + (i + 1) + ' — ' + (r.ok ? "correcta" : "revisar") + '</div>';
    }).join('');
    root.innerHTML = '<div class="fmp-stage">' + fmpTopbar(data, state) +
      '<div class="fmp-body"><div class="fmp-card fmp-results">' +
      ring +
      '<h1>' + (pct === 100 ? "¡Diagnóstico completo!" : "Repaso terminado") + '</h1>' +
      '<p class="fmp-intro">Has acertado ' + okCount + ' de ' + total + ' preguntas. Puedes repetirlo cuantas veces quieras: no cuenta para la nota.</p>' +
      '<div class="fmp-results-list">' + rows + '</div>' +
      '<div class="fmp-actions" style="justify-content:center"><button class="fmp-btn" id="fmp-restart">↺ Repetir</button></div>' +
      '</div></div></div>';
    fmpWireBack(root);
    root.querySelector("#fmp-restart").addEventListener("click", function() {
      state.results = [];
      fmpShowCover(root, data, state);
    });
  }
  function renderFmp(viewKey) {
    if (fmpRendered[viewKey]) return;
    fmpRendered[viewKey] = true;
    var data = FMP_DATA[viewKey];
    if (!data) return;
    var root = document.getElementById("fmp-root-" + viewKey);
    if (!root) return;
    var state = { idx: -1, results: [] };
    fmpShowCover(root, data, state);
  }

  function wireNav() {
    document.querySelectorAll(".hub-btn").forEach(function(btn) {
      btn.addEventListener("click", function() {
        showView(btn.dataset.view);
        if (btn.dataset.view === "quiz") renderQuizStart();
        if (IM_DATA[btn.dataset.view]) renderInteractiveManual(btn.dataset.view);
        if (FMP_DATA[btn.dataset.view]) renderFmp(btn.dataset.view);
      });
    });
    document.querySelectorAll("[data-back]").forEach(function(btn) {
      btn.addEventListener("click", function() { showView(btn.dataset.back); });
    });
  }

  function applyStudentVisibility(config) {
    document.querySelectorAll(".hub-btn[data-type]").forEach(function(btn) {
      var t = btn.dataset.type;
      btn.style.display = config[t] ? "" : "none";
    });
  }

  function applyTeacherHints(config) {
    document.querySelectorAll(".teacher-hint[data-hint]").forEach(function(span) {
      var t = span.dataset.hint;
      var on = !!config[t];
      span.textContent = on ? "visible" : "oculto";
      span.className = "teacher-hint " + (on ? "on" : "off");
    });
    document.querySelectorAll("#teacher-panel input[type=checkbox][data-type]").forEach(function(chk) {
      chk.checked = !!config[chk.dataset.type];
    });
  }

  function fetchConfig() {
    return fetch(LOCAL_CONFIG + "?t=" + Date.now()).then(function(r) { return r.json(); });
  }

  function ghHeaders(token) {
    return { "Authorization": "Bearer " + token, "Accept": "application/vnd.github+json" };
  }

  function ghGetFile(token) {
    return fetch("https://api.github.com/repos/" + REPO + "/contents/" + GH_CONFIG_PATH, { headers: ghHeaders(token) })
      .then(function(r) {
        if (!r.ok) throw new Error("No se pudo leer el fichero (" + r.status + ")");
        return r.json();
      })
      .then(function(data) {
        configSha = data.sha;
        return JSON.parse(decodeURIComponent(escape(atob(data.content.replace(/\\n/g, "")))));
      });
  }

  function ghSaveFile(token, configObj) {
    var content = btoa(unescape(encodeURIComponent(JSON.stringify(configObj, null, 2) + "\\n")));
    return fetch("https://api.github.com/repos/" + REPO + "/contents/" + GH_CONFIG_PATH, {
      method: "PUT",
      headers: Object.assign({ "Content-Type": "application/json" }, ghHeaders(token)),
      body: JSON.stringify({
        message: "Modo profesora: actualizar visibilidad de materiales (" + GH_CONFIG_PATH + ")",
        content: content,
        sha: configSha
      })
    }).then(function(r) {
      if (!r.ok) return r.text().then(function(t) { throw new Error("Error al guardar (" + r.status + "): " + t); });
      return r.json();
    }).then(function(data) {
      configSha = data.content.sha;
    });
  }

  function getToken() {
    try { return sessionStorage.getItem("gh_pat") || ""; } catch (e) { return ""; }
  }
  function setToken(t) {
    try { sessionStorage.setItem("gh_pat", t); } catch (e) {}
  }

  function setStatus(msg, isError) {
    var el = document.getElementById("teacher-status");
    if (!el) return;
    el.textContent = msg;
    el.style.color = isError ? "#FFB3B3" : "#9FE6A0";
  }

  function initTeacherPanel() {
    document.getElementById("teacher-panel").hidden = false;
    var tokenInput = document.getElementById("gh-token");
    tokenInput.value = getToken();

    document.getElementById("gh-token-save").addEventListener("click", function() {
      setToken(tokenInput.value.trim());
      setStatus(tokenInput.value.trim() ? "Token guardado para esta sesión." : "Token borrado.");
      refreshFromGithub();
    });

    document.querySelectorAll("#teacher-panel input[type=checkbox][data-type]").forEach(function(chk) {
      chk.addEventListener("change", function() {
        var token = getToken();
        if (!token) { setStatus("Pega primero tu token de GitHub.", true); chk.checked = !chk.checked; return; }
        setStatus("Guardando...");
        ghGetFile(token).then(function(current) {
          current[chk.dataset.type] = chk.checked;
          return ghSaveFile(token, current).then(function() { return current; });
        }).then(function(current) {
          applyTeacherHints(current);
          setStatus("Guardado ✓ — el alumnado lo verá en 1-2 minutos.");
        }).catch(function(err) {
          chk.checked = !chk.checked;
          setStatus(err.message, true);
        });
      });
    });

    refreshFromGithub();

    function refreshFromGithub() {
      var token = getToken();
      if (!token) { fetchConfig().then(applyTeacherHints); return; }
      setStatus("Cargando estado actual...");
      ghGetFile(token).then(function(current) {
        applyTeacherHints(current);
        setStatus("Conectado. Puedes marcar/desmarcar materiales.");
      }).catch(function(err) { setStatus(err.message, true); fetchConfig().then(applyTeacherHints); });
    }
  }

  function reveal(teacherMode) {
    isTeacher = teacherMode;
    document.getElementById("content").innerHTML = decodeURIComponent(escape(atob(PAYLOAD)));
    document.getElementById("gate").style.display = "none";
    document.getElementById("page").style.display = "block";
    wireNav();
    if (teacherMode) {
      document.querySelectorAll(".hub-btn[data-type]").forEach(function(btn) { btn.style.display = ""; });
      initTeacherPanel();
    } else {
      fetchConfig().then(applyStudentVisibility);
    }
    try { sessionStorage.setItem(SESSION_KEY, teacherMode ? "teacher" : "1"); } catch (e) {}
  }

  function tryUnlock() {
    var val = document.getElementById("pw").value;
    sha256Hex(val).then(function(hex) {
      if (hex === TEACHER_HASH) { reveal(true); return; }
      if (hex === HASH) {
        fetch(ROOT_CONFIG + "?t=" + Date.now()).then(function(r) { return r.json(); }).then(function(rootCfg) {
          if (rootCfg[TEMA_KEY] === false) {
            document.getElementById("err").textContent = "Este tema no está disponible por el momento.";
          } else {
            reveal(false);
          }
        }).catch(function() { reveal(false); });
        return;
      }
      document.getElementById("err").textContent = "Contraseña incorrecta.";
    });
  }

  document.getElementById("enter").addEventListener("click", tryUnlock);
  document.getElementById("pw").addEventListener("keydown", function(e) { if (e.key === "Enter") tryUnlock(); });

  try {
    var saved = sessionStorage.getItem(SESSION_KEY);
    if (saved === "teacher") reveal(true);
    else if (saved === "1") reveal(false);
  } catch (e) {}
})();
</script>
</body>
</html>`;
}

function buildIndexHtml(temas) {
  const buttons = temas.map(t => `<a class="tema-btn" data-tema="${t.dir}" href="${t.dir}/index.html" style="display:none">
    <span class="teacher-hint" data-hint="${t.dir}"></span>
    <span class="tema-num">${esc(t.numLabel)}</span>
    <span class="tema-title">${esc(t.titleShort)}</span>
    ${t.caseLabel ? `<span class="tema-case">${esc(t.caseLabel)}</span>` : ''}
  </a>`).join('\n  ');
  const teacherHash = sha256(TEACHER_PASSWORD);
  const toggles = temas.map(t =>
    `<li><input type="checkbox" id="chk-tema-${t.dir}" data-tema="${t.dir}"><label for="chk-tema-${t.dir}">${esc(t.numLabel)} · ${esc(t.titleShort)}</label></li>`
  ).join('\n      ');
  const studentHash = sha256(STUDENT_PASSWORD);
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Datos Masivos</title>
<style>${CSS_INDEX}</style>
</head>
<body>

<div id="gate">
  <div class="box">
    <div class="kicker">Datos Masivos</div>
    <h1>Expediente cerrado</h1>
    <p>Contenido protegido. Introduce la contraseña facilitada en clase.</p>
    <input type="password" id="pw" placeholder="Contraseña" autofocus>
    <button class="submit" id="enter">Acceder</button>
    <div class="error" id="err"></div>
  </div>
</div>

<div id="page">
<header>
  <div class="kicker">Datos Masivos · Grado en Tecnologías del Lenguaje</div>
  <h1>Archivo de la asignatura</h1>
  <p class="author">Dra. Blanca Hernández Pardo</p>
  <p>Siete expedientes, siete unidades. Elige uno para abrir su carpeta.</p>
</header>
<div class="teacher-wrap">
  <div id="teacher-panel-index" class="teacher-banner" hidden>
    <strong>⚙ Modo profesora</strong>
    <p>Pega aquí tu token de GitHub (solo para esta sesión de navegador; se pierde al cerrar la pestaña) y marca qué temas ve el alumnado. Los cambios se publican en 1-2 minutos.</p>
    <div class="teacher-token-row">
      <input type="password" id="gh-token" placeholder="Token de GitHub (ghp_... o github_pat_...)">
      <button id="gh-token-save">Guardar token de esta sesión</button>
    </div>
    <div class="teacher-status" id="teacher-status"></div>
    <ul class="teacher-toggle-list">
      ${toggles}
    </ul>
  </div>
</div>
<main>
  ${buttons}
</main>
<footer>
  ${copyrightFooter()}
</footer>
</div>

<script>
(function() {
  var HASH = "${studentHash}";
  var TEACHER_HASH = "${teacherHash}";
  var SESSION_KEY = "pln_unlocked";
  var REPO = "${REPO}";
  var LOCAL_CONFIG = "config.json";
  var GH_CONFIG_PATH = "config.json";
  var configSha = null;
  var isTeacher = false;

  function sha256Hex(text) {
    var enc = new TextEncoder().encode(text);
    return crypto.subtle.digest("SHA-256", enc).then(function(buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function(b) {
        return b.toString(16).padStart(2, "0");
      }).join("");
    });
  }

  function fetchConfig() {
    return fetch(LOCAL_CONFIG + "?t=" + Date.now()).then(function(r) { return r.json(); });
  }

  function ghHeaders(token) {
    return { "Authorization": "Bearer " + token, "Accept": "application/vnd.github+json" };
  }

  function ghGetFile(token) {
    return fetch("https://api.github.com/repos/" + REPO + "/contents/" + GH_CONFIG_PATH, { headers: ghHeaders(token) })
      .then(function(r) {
        if (!r.ok) throw new Error("No se pudo leer el fichero (" + r.status + ")");
        return r.json();
      })
      .then(function(data) {
        configSha = data.sha;
        return JSON.parse(decodeURIComponent(escape(atob(data.content.replace(/\\n/g, "")))));
      });
  }

  function ghSaveFile(token, configObj) {
    var content = btoa(unescape(encodeURIComponent(JSON.stringify(configObj, null, 2) + "\\n")));
    return fetch("https://api.github.com/repos/" + REPO + "/contents/" + GH_CONFIG_PATH, {
      method: "PUT",
      headers: Object.assign({ "Content-Type": "application/json" }, ghHeaders(token)),
      body: JSON.stringify({
        message: "Modo profesora: actualizar visibilidad de temas (" + GH_CONFIG_PATH + ")",
        content: content,
        sha: configSha
      })
    }).then(function(r) {
      if (!r.ok) return r.text().then(function(t) { throw new Error("Error al guardar (" + r.status + "): " + t); });
      return r.json();
    }).then(function(data) {
      configSha = data.content.sha;
    });
  }

  function getToken() {
    try { return sessionStorage.getItem("gh_pat") || ""; } catch (e) { return ""; }
  }
  function setToken(t) {
    try { sessionStorage.setItem("gh_pat", t); } catch (e) {}
  }

  function setStatus(msg, isError) {
    var el = document.getElementById("teacher-status");
    if (!el) return;
    el.textContent = msg;
    el.style.color = isError ? "#FFB3B3" : "#9FE6A0";
  }

  function applyVisibility(config) {
    document.querySelectorAll(".tema-btn[data-tema]").forEach(function(btn) {
      if (isTeacher) { btn.style.display = ""; return; }
      var k = btn.dataset.tema;
      btn.style.display = (config[k] === false) ? "none" : "";
    });
  }

  function applyTeacherHints(config) {
    document.querySelectorAll(".teacher-hint[data-hint]").forEach(function(span) {
      var k = span.dataset.hint;
      var on = config[k] !== false;
      span.textContent = on ? "visible" : "oculto";
      span.className = "teacher-hint " + (on ? "on" : "off");
    });
    document.querySelectorAll("#teacher-panel-index input[type=checkbox][data-tema]").forEach(function(chk) {
      chk.checked = config[chk.dataset.tema] !== false;
    });
  }

  function initTeacherPanel() {
    document.getElementById("teacher-panel-index").hidden = false;
    applyVisibility({});
    var tokenInput = document.getElementById("gh-token");
    tokenInput.value = getToken();

    document.getElementById("gh-token-save").addEventListener("click", function() {
      setToken(tokenInput.value.trim());
      setStatus(tokenInput.value.trim() ? "Token guardado para esta sesión." : "Token borrado.");
      refreshFromGithub();
    });

    document.querySelectorAll("#teacher-panel-index input[type=checkbox][data-tema]").forEach(function(chk) {
      chk.addEventListener("change", function() {
        var token = getToken();
        if (!token) { setStatus("Pega primero tu token de GitHub.", true); chk.checked = !chk.checked; return; }
        setStatus("Guardando...");
        ghGetFile(token).then(function(current) {
          current[chk.dataset.tema] = chk.checked;
          return ghSaveFile(token, current).then(function() { return current; });
        }).then(function(current) {
          applyTeacherHints(current);
          setStatus("Guardado ✓ — el alumnado lo verá en 1-2 minutos.");
        }).catch(function(err) {
          chk.checked = !chk.checked;
          setStatus(err.message, true);
        });
      });
    });

    refreshFromGithub();

    function refreshFromGithub() {
      var token = getToken();
      if (!token) { fetchConfig().then(applyTeacherHints); return; }
      setStatus("Cargando estado actual...");
      ghGetFile(token).then(function(current) {
        applyTeacherHints(current);
        setStatus("Conectado. Puedes marcar/desmarcar temas.");
      }).catch(function(err) { setStatus(err.message, true); fetchConfig().then(applyTeacherHints); });
    }
  }

  function reveal(teacherMode) {
    isTeacher = teacherMode;
    document.getElementById("gate").style.display = "none";
    document.getElementById("page").style.display = "flex";
    if (teacherMode) {
      initTeacherPanel();
    } else {
      fetchConfig().then(applyVisibility).catch(function() {});
    }
    try { sessionStorage.setItem(SESSION_KEY, teacherMode ? "teacher" : "1"); } catch (e) {}
  }

  function tryUnlock() {
    var val = document.getElementById("pw").value;
    sha256Hex(val).then(function(hex) {
      if (hex === TEACHER_HASH) { reveal(true); return; }
      if (hex === HASH) { reveal(false); return; }
      document.getElementById("err").textContent = "Contraseña incorrecta.";
    });
  }

  document.getElementById("enter").addEventListener("click", tryUnlock);
  document.getElementById("pw").addEventListener("keydown", function(e) { if (e.key === "Enter") tryUnlock(); });

  try {
    var saved = sessionStorage.getItem(SESSION_KEY);
    if (saved === "teacher") reveal(true);
    else if (saved === "1") reveal(false);
  } catch (e) {}
})();
</script>
</body>
</html>`;
}

// ---- Topic configuration ----
// "exists" = el material existe de verdad (hay fichero) y por tanto tiene botón/subvista construidos.
// La visibilidad real para el alumnado vive en tX/config.json (editable en vivo desde el modo profesora).
const TEMAS = [
  { dir: 'u0', numLabel: 'UNIDAD 0', titleShort: 'Presentación', titleFull: 'Unidad 0 · Presentación y ecosistema de herramientas', kicker: 'Unidad 0 · Presentación y ecosistema de herramientas',
    viewOrder: ["manual_interactivo", "principal", "practica", "mp5"],
    views: {
      manual: { exists: true, file: 'manual.pdf' },
      manual_interactivo: { exists: true, kind: 'interactive_manual', label: 'Manual teórico', icon: '✨',
        desc: 'Manual interactivo, navegable por paneles', dataFile: 'manual_interactivo.json' },
      principal: { exists: true, kind: 'download', label: 'Cuaderno principal guiado', icon: '📘',
        desc: 'Documento guiado de la sesión (Word), no es un cuaderno de código', file: 'cuaderno_principal.pdf' },
      evaluable: { exists: false },
      practica: { exists: true, items: [{ id: 'unica', label: 'Práctica (no evaluable)', file: 'practica.pdf' }] },
      mp5: { exists: true, kind: 'interactive_5mp', label: 'Reto relámpago', icon: '⚡',
        desc: 'Cuestionario interactivo de repaso, a pantalla completa', dataFile: '5mp.json' },
    } },
  { dir: 'u1', numLabel: 'UNIDAD 1', titleShort: 'Introducción', titleFull: 'Unidad 1 · Introducción al análisis de datos masivos', kicker: 'Unidad 1 · Introducción al análisis de datos masivos',
    caseLabel: 'Caso: Vector Lingüístico / Ágora FM',
    viewOrder: ["video_historia", "manual_interactivo", "video_teoria", "principal", "practica", "mp5"],
    views: {
      manual: { exists: true, file: 'manual.pdf' },
      manual_interactivo: { exists: true, kind: 'interactive_manual', label: 'Manual teórico', icon: '✨',
        desc: 'Manual interactivo, navegable por paneles', dataFile: 'manual_interactivo.json' },
      video_historia: { exists: true, kind: 'video', label: 'Vídeo: el caso', icon: '🎞️',
        desc: 'El caso profesional de la unidad, contado en vídeo', file: 'video_historia.mp4' },
      video_teoria: { exists: true, kind: 'video', label: 'Vídeo: marco teórico', icon: '🎬',
        desc: 'Resumen narrado del marco teórico de la unidad', file: 'video_teoria.mp4' },
      principal: { exists: true, file: 'cuaderno_principal.ipynb' },
      evaluable: { exists: false },
      practica: { exists: true, items: [{ id: 'unica', label: 'Práctica', file: 'practica.pdf' }],
        extraDownload: { file: 'materiales_practica.zip', label: 'Descargar los materiales de la práctica (2 catálogos CSV)' } },
      mp5: { exists: true, kind: 'interactive_5mp', label: 'Reto relámpago', icon: '⚡',
        desc: 'Cuestionario interactivo de repaso, a pantalla completa', dataFile: '5mp.json' },
    } },
  { dir: 'u2', numLabel: 'UNIDAD 2', titleShort: 'Preparación y limpieza', titleFull: 'Unidad 2 · Preparación, limpieza y transformación de datos', kicker: 'Unidad 2 · Preparación, limpieza y transformación de datos',
    caseLabel: 'Caso: LexiData Observatorio',
    viewOrder: ["video_historia", "manual_interactivo", "video_teoria", "principal", "practica", "mp5"],
    views: {
      manual: { exists: true, file: 'manual.pdf' },
      manual_interactivo: { exists: true, kind: 'interactive_manual', label: 'Manual teórico', icon: '✨',
        desc: 'Manual interactivo, navegable por paneles', dataFile: 'manual_interactivo.json' },
      video_historia: { exists: true, kind: 'video', label: 'Vídeo: el caso', icon: '🎞️',
        desc: 'El caso profesional de la unidad, contado en vídeo', file: 'video_historia.mp4' },
      video_teoria: { exists: true, kind: 'video', label: 'Vídeo: marco teórico', icon: '🎬',
        desc: 'Resumen narrado del marco teórico de la unidad', file: 'video_teoria.mp4' },
      principal: { exists: true, file: 'cuaderno_principal.ipynb' },
      evaluable: { exists: false },
      practica: { exists: true, items: [{ id: 'unica', label: 'Práctica', file: 'practica.pdf' }],
        extraDownload: { file: 'materiales_practica.zip', label: 'Descargar el material de la práctica (JSON de tweets brutos)' } },
      mp5: { exists: true, kind: 'interactive_5mp', label: 'Reto relámpago', icon: '⚡',
        desc: 'Cuestionario interactivo de repaso, a pantalla completa', dataFile: '5mp.json' },
    } },
  { dir: 'u3', numLabel: 'UNIDAD 3', titleShort: 'Exploración visual', titleFull: 'Unidad 3 · Exploración y visualización de datos masivos', kicker: 'Unidad 3 · Exploración y visualización de datos masivos',
    caseLabel: 'Caso: Mirador DataLab',
    viewOrder: ["video_historia", "manual_interactivo", "video_teoria", "recurso", "principal", "practica", "mp5"],
    views: {
      manual: { exists: true, file: 'manual.pdf' },
      manual_interactivo: { exists: true, kind: 'interactive_manual', label: 'Manual teórico', icon: '✨',
        desc: 'Manual interactivo, navegable por paneles', dataFile: 'manual_interactivo.json' },
      video_historia: { exists: true, kind: 'video', label: 'Vídeo: el caso', icon: '🎞️',
        desc: 'El caso profesional de la unidad, contado en vídeo', file: 'video_historia.mp4' },
      video_teoria: { exists: true, kind: 'video', label: 'Vídeo: marco teórico', icon: '🎬',
        desc: 'Resumen narrado del marco teórico de la unidad', file: 'video_teoria.mp4' },
      recurso: { exists: true, kind: 'interactive_resource', label: 'El Mirador', icon: '🕵️',
        desc: 'Estación de repaso interactiva, en el navegador', file: 'recurso.html' },
      principal: { exists: true, file: 'cuaderno_principal.ipynb' },
      evaluable: { exists: false },
      practica: { exists: true, items: [{ id: 'unica', label: 'Práctica', file: 'practica.pdf' }],
        extraDownload: { file: 'materiales_practica.zip', label: 'Descargar el material de la práctica (CSV de tweets preparados)' } },
      mp5: { exists: true, kind: 'interactive_5mp', label: 'Reto relámpago', icon: '⚡',
        desc: 'Cuestionario interactivo de repaso, a pantalla completa', dataFile: '5mp.json' },
    } },
  { dir: 'u4', numLabel: 'UNIDAD 4', titleShort: 'Corpus documentales', titleFull: 'Unidad 4 · Corpus y colecciones documentales extensas', kicker: 'Unidad 4 · Corpus y colecciones documentales extensas',
    caseLabel: 'Caso: Corpus y Contexto / Fundación Orellana',
    viewOrder: ["video_historia", "manual_interactivo", "video_teoria", "principal", "practica", "mp5"],
    views: {
      manual: { exists: true, file: 'manual.pdf' },
      manual_interactivo: { exists: true, kind: 'interactive_manual', label: 'Manual teórico', icon: '✨',
        desc: 'Manual interactivo, navegable por paneles', dataFile: 'manual_interactivo.json' },
      video_historia: { exists: true, kind: 'video', label: 'Vídeo: el caso', icon: '🎞️',
        desc: 'El caso profesional de la unidad, contado en vídeo', file: 'video_historia.mp4' },
      video_teoria: { exists: true, kind: 'video', label: 'Vídeo: marco teórico', icon: '🎬',
        desc: 'Resumen narrado del marco teórico de la unidad', file: 'video_teoria.mp4' },
      principal: { exists: true, file: 'cuaderno_principal.ipynb' },
      evaluable: { exists: false },
      practica: { exists: true, items: [{ id: 'unica', label: 'Práctica', file: 'practica.pdf' }],
        extraDownload: { file: 'materiales_practica.zip', label: 'Descargar los materiales de la práctica (colección de recortes)' } },
      mp5: { exists: true, kind: 'interactive_5mp', label: 'Reto relámpago', icon: '⚡',
        desc: 'Cuestionario interactivo de repaso, a pantalla completa', dataFile: '5mp.json' },
    } },
  { dir: 'u5', numLabel: 'UNIDAD 5', titleShort: 'Bases de datos', titleFull: 'Unidad 5 · Almacenamiento y acceso a datos a gran escala', kicker: 'Unidad 5 · Almacenamiento y acceso a datos a gran escala',
    caseLabel: 'Caso: Términos y Trama',
    viewOrder: ["video_historia", "manual_interactivo", "video_teoria", "recurso", "principal", "practica", "mp5"],
    views: {
      manual: { exists: true, file: 'manual.pdf' },
      manual_interactivo: { exists: true, kind: 'interactive_manual', label: 'Manual teórico', icon: '✨',
        desc: 'Manual interactivo, navegable por paneles', dataFile: 'manual_interactivo.json' },
      video_historia: { exists: true, kind: 'video', label: 'Vídeo: el caso', icon: '🎞️',
        desc: 'El caso profesional de la unidad, contado en vídeo', file: 'video_historia.mp4' },
      video_teoria: { exists: true, kind: 'video', label: 'Vídeo: marco teórico', icon: '🎬',
        desc: 'Resumen narrado del marco teórico de la unidad', file: 'video_teoria.mp4' },
      recurso: { exists: true, kind: 'interactive_resource', label: 'El Expediente', icon: '🕵️',
        desc: 'Estación de repaso interactiva, en el navegador', file: 'recurso.html' },
      principal: { exists: true, file: 'cuaderno_principal.ipynb' },
      evaluable: { exists: false },
      practica: { exists: true, items: [{ id: 'unica', label: 'Práctica', file: 'practica.pdf' }],
        extraDownload: { file: 'materiales_practica.zip', label: 'Descargar los materiales de la práctica (glosario y base de datos)' } },
      mp5: { exists: true, kind: 'interactive_5mp', label: 'Reto relámpago', icon: '⚡',
        desc: 'Cuestionario interactivo de repaso, a pantalla completa', dataFile: '5mp.json' },
    } },
  { dir: 'u6', numLabel: 'UNIDAD 6', titleShort: 'Automatización', titleFull: 'Unidad 6 · Automatización y comunicación de resultados', kicker: 'Unidad 6 · Automatización y comunicación de resultados',
    caseLabel: 'Caso: Bitácora de Datos',
    viewOrder: ["video_historia", "manual_interactivo", "video_teoria", "recurso", "principal", "practica", "mp5"],
    views: {
      manual: { exists: true, file: 'manual.pdf' },
      manual_interactivo: { exists: true, kind: 'interactive_manual', label: 'Manual teórico', icon: '✨',
        desc: 'Manual interactivo, navegable por paneles', dataFile: 'manual_interactivo.json' },
      video_historia: { exists: true, kind: 'video', label: 'Vídeo: el caso', icon: '🎞️',
        desc: 'El caso profesional de la unidad, contado en vídeo', file: 'video_historia.mp4' },
      video_teoria: { exists: true, kind: 'video', label: 'Vídeo: marco teórico', icon: '🎬',
        desc: 'Resumen narrado del marco teórico de la unidad', file: 'video_teoria.mp4' },
      recurso: { exists: true, kind: 'interactive_resource', label: 'La Rotativa', icon: '🕵️',
        desc: 'Estación de repaso interactiva, en el navegador', file: 'recurso.html' },
      principal: { exists: true, file: 'cuaderno_principal.ipynb' },
      evaluable: { exists: false },
      practica: { exists: true, items: [{ id: 'unica', label: 'Práctica', file: 'practica.pdf' }],
        extraDownload: { file: 'materiales_practica.zip', label: 'Descargar el material de la práctica (CSV de neologismos de marzo)' } },
      mp5: { exists: true, kind: 'interactive_5mp', label: 'Reto relámpago', icon: '⚡',
        desc: 'Cuestionario interactivo de repaso, a pantalla completa', dataFile: '5mp.json' },
    } },
];

module.exports = { TEMAS, buildTopicHtml, buildIndexHtml, existingViews, TEACHER_PASSWORD, STUDENT_PASSWORD };

if (require.main === module) {
  for (const tema of TEMAS) {
    const html = buildTopicHtml(tema);
    fs.writeFileSync(path.join(ROOT, tema.dir, 'index.html'), html, 'utf8');

    // Only (re)seed config.json if it doesn't already exist, so live teacher toggles
    // made via GitHub are never clobbered by a later `node build.js` run.
    const configPath = path.join(ROOT, tema.dir, 'config.json');
    if (!fs.existsSync(configPath)) {
      const seed = {};
      existingViews(tema).forEach(v => { seed[v] = v === 'manual'; });
      fs.writeFileSync(configPath, JSON.stringify(seed, null, 2) + '\n', 'utf8');
      console.log('seeded config for', tema.dir, seed);
    }
    console.log('built', tema.dir);
  }
  fs.writeFileSync(path.join(ROOT, 'index.html'), buildIndexHtml(TEMAS), 'utf8');
  console.log('built index.html');

  // Root-level config.json controls whether each topic's card/link is shown at all.
  // Only seeded if missing, so it never clobbers a live teacher toggle.
  const rootConfigPath = path.join(ROOT, 'config.json');
  if (!fs.existsSync(rootConfigPath)) {
    const rootSeed = {};
    TEMAS.forEach(t => { rootSeed[t.dir] = true; });
    fs.writeFileSync(rootConfigPath, JSON.stringify(rootSeed, null, 2) + '\n', 'utf8');
    console.log('seeded root config.json', rootSeed);
  }

  console.log('\nContraseña del alumnado (todas las páginas):', STUDENT_PASSWORD);
  console.log('Contraseña de profesora (todas las páginas):', TEACHER_PASSWORD);
}
