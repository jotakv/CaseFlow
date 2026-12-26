"""Applies the CaseFlow changes to the compiled Power Pages SPA ("CaseFlow 3"), whose source code is not in this repository.

Usage: python3 -I patch_portal_bundle.py <input_dir> <output_dir>
  input_dir  holds the files downloaded from the site: index.html, assets index-*.js and index-*.css (original build)
  output_dir receives the patched files with the same names, ready to upload

Changes (run it on the original build; it refuses files that are already patched):
  1. New requests save al_sourcechannel = Power Pages (120910000).
  2. Every visible text in English (CaseFlow UI rule), dates in en-GB, <html lang="en">.
  3. UX layer: boot spinner, top progress bar while data loads, spinner on loading panels and busy buttons,
     page-enter transitions, sticky header, hover/focus states; respects prefers-reduced-motion.
"""
import sys, os, glob
if len(sys.argv) != 3: sys.exit(__doc__)
IN, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
one = lambda pat: (glob.glob(os.path.join(IN, pat)) or sys.exit('missing ' + pat))[0]
js_path, css_path, html_path = one('index-*.js'), one('index-*.css'), one('index.html')
js = open(js_path, encoding='utf-8').read()
MARK = '/* CaseFlow UX layer'
if MARK in js: sys.exit('input already patched: use the original build')
cut = js.find('function bo(){')
if cut < 0: sys.exit('unexpected bundle: anchor function not found (the site was rebuilt? update this script)')
lib, app = js[:cut], js[cut:]
SRC_OLD = 'return JS("al_requests",{al_name:i.subject,'
SRC_NEW = 'return JS("al_requests",{al_sourcechannel:120910000,al_name:i.subject,'
if SRC_NEW not in app:
    if SRC_OLD not in app: sys.exit('create-request call not found')
    app = app.replace(SRC_OLD, SRC_NEW)
T = [  # (Spanish, English) exact literals in the app code, longest first where they overlap
 ('"No se ha podido abrir el inicio de sesión. Inténtalo de nuevo."', '"We couldn\'t open the sign-in page. Please try again."'),
 ('"Necesitas una sesión para presentar o consultar tus solicitudes."', '"You need to sign in to submit or view your requests."'),
 ('"Un portal sencillo para presentar solicitudes y consultar su estado."', '"A simple portal to submit requests and check their status."'),
 ('"Tu sesión ha caducado. Copia tu texto antes de iniciar sesión: no se conservará."', '"Your session has expired. Copy your text before signing in: it will not be kept."'),
 ('"Tu sesión ha caducado. Vuelve a iniciar sesión."', '"Your session has expired. Please sign in again."'),
 ('"Tu cuenta no tiene acceso a las solicitudes. Pide que te lo activen."', '"Your account does not have access to requests. Ask for access to be enabled."'),
 ('"No hemos podido confirmar si el borrador se ha guardado. Antes de repetirlo, compruébalo en"', '"We couldn\'t confirm whether the draft was saved. Before trying again, check"'),
 ('"Mis solicitudes (se abre en otra pestaña)"', '"My requests (opens in a new tab)"'),
 ('"Tu cuenta no tiene permiso para crear solicitudes. El borrador no se ha guardado."', '"Your account is not allowed to create requests. The draft was not saved."'),
 ('"El borrador no se ha guardado. Revisa los datos e inténtalo de nuevo."', '"The draft was not saved. Check the details and try again."'),
 ('"Ahora mismo no hay ningún tipo de solicitud disponible."', '"There are no request types available right now."'),
 ('"Comprueba el enlace o busca la solicitud en tu listado."', '"Check the link or find the request in your list."'),
 ('"Proveedor de identidad no disponible"', '"Identity provider not available"'),
 ('`Token no disponible (${i.status})`', '`Token not available (${i.status})`'),
 ('"Token no disponible"', '"Token not available"'),
 ('"Enlace de página no válido"', '"Invalid page link"'),
 ('"Abriendo…"', '"Opening…"'),
 ('"Iniciar sesión"', '"Sign in"'),
 ('"Cerrar sesión"', '"Sign out"'),
 ('"Inicia sesión para continuar"', '"Sign in to continue"'),
 ('"Presenta tu solicitud"', '"Submit your request"'),
 ('"La revisamos"', '"We review it"'),
 ('"Consulta el resultado"', '"Check the outcome"'),
 ('"Tus solicitudes, en un solo lugar"', '"Your requests, all in one place"'),
 ('"Nueva solicitud"', '"New request"'),
 ('"Mis solicitudes"', '"My requests"'),
 ('"Principal"', '"Main"'),
 ('"Usuario"', '"User"'),
 ('"Reintentar"', '"Try again"'),
 ('"Guardado como borrador"', '"Saved as draft"'),
 ('12091e4:"Borrador"', '12091e4:"Draft"'),
 ('"Enviada"', '"Submitted"'),
 ('"En revisión"', '"In review"'),
 ('"Pendiente de tu información"', '"Waiting for your information"'),
 ('"Aprobada"', '"Approved"'),
 ('"Rechazada"', '"Rejected"'),
 ('"Cerrada"', '"Closed"'),
 ('"En tramitación"', '"In progress"'),
 ('"Referencia"', '"Reference"'),
 ('"Asunto"', '"Subject"'),
 ('"Tipo"', '"Type"'),
 ('"Estado"', '"Status"'),
 ('"Fecha de envío"', '"Submitted on"'),
 ('"Última actualización"', '"Last updated"'),
 ('"Cargando tus solicitudes…"', '"Loading your requests…"'),
 ('"No se han podido cargar tus solicitudes."', '"We couldn\'t load your requests."'),
 ('"Todavía no tienes solicitudes."', '"You don\'t have any requests yet."'),
 ('"No hay más solicitudes."', '"There are no more requests."'),
 ('"Paginación"', '"Pagination"'),
 ('"Anterior"', '"Previous"'),
 ('"Página "', '"Page "'),
 ('"Siguiente"', '"Next"'),
 ('"Elige un tipo de solicitud."', '"Choose a request type."'),
 ('`El asunto tiene ${i.subject.length} caracteres; el máximo es ${oo}.`', '`The subject has ${i.subject.length} characters; the maximum is ${oo}.`'),
 ('"Escribe el asunto."', '"Enter a subject."'),
 ('`La descripción tiene ${i.description.length} caracteres; el máximo es ${so}.`', '`The description has ${i.description.length} characters; the maximum is ${so}.`'),
 ('"Escribe la descripción."', '"Enter a description."'),
 ('"Cargando el formulario…"', '"Loading the form…"'),
 ('"No se ha podido cargar el formulario."', '"We couldn\'t load the form."'),
 ('"Todos los campos son obligatorios."', '"All fields are required."'),
 ('"Elige un tipo"', '"Choose a type"'),
 ('"Máximo "', '"Maximum "'),
 ('" caracteres."', '" characters."'),
 ('"Descripción"', '"Description"'),
 ('"Guardando…"', '"Saving…"'),
 ('"Guardar borrador"', '"Save draft"'),
 ('"Página no encontrada"', '"Page not found"'),
 ('"Volver al inicio"', '"Back to home"'),
 ('"Solicitud no disponible"', '"Request not available"'),
 ('"Detalle de la solicitud"', '"Request details"'),
 ('"Cargando la solicitud…"', '"Loading the request…"'),
 ('"No se ha podido cargar la solicitud."', '"We couldn\'t load the request."'),
 ('"Volver a Mis solicitudes"', '"Back to My requests"'),
 ('new Intl.DateTimeFormat("es-ES"', 'new Intl.DateTimeFormat("en-GB"'),
 ('document.documentElement.lang="es-ES"', 'document.documentElement.lang="en"'),
]
for es, en in T:
    n = app.count(es)
    if n == 0: sys.exit('not found: ' + es)
    app = app.replace(es, en)

UX_JS = r'''
;(()=>{/* CaseFlow UX layer: top progress bar while data loads */
const bar=document.createElement("div");bar.className="cf-progress";bar.setAttribute("aria-hidden","true");
let n=0,t=0,h=0;const on=()=>{clearTimeout(h);if(!bar.isConnected)document.body.appendChild(bar);t=setTimeout(()=>bar.classList.add("is-active"),120)};
const off=()=>{clearTimeout(t);if(bar.classList.contains("is-active")){bar.classList.add("is-done");h=setTimeout(()=>bar.classList.remove("is-active","is-done"),320)}};
const f=window.fetch.bind(window);window.fetch=(...a)=>{if(n++===0)on();return f(...a).finally(()=>{if(--n===0)off()})};
document.addEventListener("submit",e=>{if(e.target&&e.target.action&&/\/Account\/Login\//.test(e.target.action))on()},true);
const head=()=>{const el=document.querySelector(".site-header");el&&el.classList.toggle("is-scrolled",window.scrollY>4)};
window.addEventListener("scroll",head,{passive:true});
})();
'''
open(os.path.join(OUT, os.path.basename(js_path)), 'w', encoding='utf-8').write(lib + app + UX_JS)

UX_CSS = r'''
/* ---- CaseFlow UX layer: motion, loading states, polish ---- */
html{scrollbar-gutter:stable;scroll-behavior:smooth}
@keyframes cf-enter{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes cf-fade{from{opacity:0}to{opacity:1}}
@keyframes cf-spin{to{transform:rotate(360deg)}}
@keyframes cf-progress{0%{transform:translateX(-100%) scaleX(.3)}50%{transform:translateX(30%) scaleX(.6)}100%{transform:translateX(100%) scaleX(.3)}}
main>*{animation:cf-enter .28s cubic-bezier(.2,.7,.2,1) both}
main>*:nth-child(2){animation-delay:.03s}main>*:nth-child(3){animation-delay:.06s}main>*:nth-child(n+4){animation-delay:.09s}
.requests tbody tr{animation:cf-fade .3s ease both}
.site-header{position:sticky;top:0;z-index:20;background:color-mix(in srgb,var(--color-surface) 88%,transparent);-webkit-backdrop-filter:saturate(1.4) blur(10px);backdrop-filter:saturate(1.4) blur(10px);transition:box-shadow .2s ease}
.site-header.is-scrolled{box-shadow:0 1px 12px rgb(20 35 31/.08)}
.site-nav a{transition:color .15s ease,border-color .2s ease}
.button{transition:background-color .15s ease,border-color .15s ease,color .15s ease,box-shadow .15s ease,transform .1s ease}
.button:hover{text-decoration:none}
.button:not(.button-secondary):not(:disabled):hover{background:#095a49;border-color:#095a49}
.button-secondary:not(:disabled):not([aria-disabled=true]):hover{background:var(--color-accent-soft)}
.button:not(:disabled):not([aria-disabled=true]):hover{box-shadow:0 2px 8px rgb(11 107 87/.18)}
.button:not(:disabled):not([aria-disabled=true]):active{transform:translateY(1px)}
.button:disabled{display:inline-flex;align-items:center;gap:.6rem}
.button:disabled:before{content:"";inline-size:1em;block-size:1em;border:2px solid currentColor;border-inline-end-color:transparent;border-radius:50%;animation:cf-spin .7s linear infinite}
.panel[role=status]{display:flex;align-items:center;gap:.875rem;color:var(--color-text-muted);animation:cf-fade .2s ease .15s both}
.panel[role=status]:before{content:"";flex:none;inline-size:1.5rem;block-size:1.5rem;border:3px solid var(--color-accent-soft);border-block-start-color:var(--color-accent);border-radius:50%;animation:cf-spin .8s linear infinite}
.notice{animation:cf-enter .3s ease both}
.cf-progress{position:fixed;inset:0 0 auto;z-index:100;block-size:3px;overflow:hidden;pointer-events:none;opacity:0;transition:opacity .25s ease}
.cf-progress.is-active{opacity:1}
.cf-progress:before{content:"";position:absolute;inset:0;background:var(--color-accent);transform-origin:left;animation:cf-progress 1.1s ease-in-out infinite}
.cf-progress.is-done{opacity:0}
.requests tbody tr{transition:background-color .15s ease}
@media(min-width:60rem){.requests tbody tr:hover{background:var(--color-accent-soft)}}
.field input,.field select,.field textarea{transition:border-color .15s ease,box-shadow .15s ease}
.field input:focus,.field select:focus,.field textarea:focus{border-color:var(--color-accent);box-shadow:0 0 0 3px rgb(11 107 87/.15);outline:none}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}html{scroll-behavior:auto}.button:disabled:before,.panel[role=status]:before{animation:cf-spin 1.6s linear infinite!important}}
'''
open(os.path.join(OUT, os.path.basename(css_path)), 'w', encoding='utf-8').write(open(css_path, encoding='utf-8').read() + UX_CSS)

html = open(html_path, encoding='utf-8').read()
html = html.replace('lang="es-ES"', 'lang="en"')
boot = ('<style>.cf-boot{display:grid;place-items:center;gap:1rem;min-height:100vh;font-family:"Segoe UI",system-ui,sans-serif;color:#47584f;background:#f7faf9}'
        '.cf-boot i{width:2.25rem;height:2.25rem;border:3px solid #e0f0eb;border-top-color:#0b6b57;border-radius:50%;animation:cf-b .8s linear infinite}'
        '@keyframes cf-b{to{transform:rotate(360deg)}}</style>')
html = html.replace('  </head>', '    ' + boot + '\n  </head>')
html = html.replace('<div id="root"></div>', '<div id="root"><div class="cf-boot" role="status" aria-label="Loading"><i></i></div></div>')
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html)

left = [w for w in ['solicitud', 'sesión', 'Cargando', 'Guardar', 'Página', 'Volver', 'caracteres', 'borrador'] if w in (app.replace('nueva-solicitud', '').replace('mis-solicitudes', '').replace('solicitudes/', ''))]
print('Spanish leftovers:', left)
