# Genera demo/gestio-curriculum-demo.html: un sol fitxer que funciona sense servidor.
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
css = (root/'public/style.css').read_text()
app = (root/'public/app.js').read_text()
mock = (root/'demo/supabase-config.js').read_text() + '\n' + (root/'demo/mock-api.js').read_text()
viewer = (root/'demo/peu.js').read_text()
start = app.index('async function api(path, opts = {})')
end = app.index('\n}\n', start) + 3
app = app[:start] + mock + app[end:]
app = app.replace('\nwindow.addEventListener(\'hashchange\', route);', '\n' + viewer + '\nwindow.addEventListener(\'hashchange\', route);')
app = re.sub(r'href="/api/merits/\$\{(m\.codi)\}/document" target="_blank" rel="noopener"', r'href="javascript:obreDoc(${\1})"', app)
html = (root/'public/index.html').read_text()
html = html.replace('<link rel="stylesheet" href="/style.css">', '<style>\n' + css + '\n</style>')
html = html.replace('<script src="/carrera-core.js"></script>', '<script>\n' + (root/'public/carrera-core.js').read_text() + '\n</script>')
html = html.replace('<script src="/borsa-core.js"></script>', '<script>\n' + (root/'public/borsa-core.js').read_text() + '\n</script>')
html = html.replace('<script src="/conv-core.js"></script>', '<script>\n' + (root/'public/conv-core.js').read_text() + '\n</script>')
html = html.replace('<script src="/form-core.js"></script>', '<script>\n' + (root/'public/form-core.js').read_text() + '\n</script>')
html = html.replace('<script src="/tras-core.js"></script>', '<script>\n' + (root/'public/tras-core.js').read_text() + '\n</script>')
html = html.replace('<script src="/cita-core.js"></script>', '<script>\n' + (root/'public/cita-core.js').read_text() + '\n</script>')
html = html.replace('<script src="/cv-pdf.js"></script>', '<script>\n' + (root/'public/cv-pdf.js').read_text() + '\n</script>')
html = html.replace('<script src="/app.js"></script>', '<script>\n' + app + '\n</script>')
html = html.replace('Prototip no oficial · no està vinculat a cap institució.', 'Versió de demostració · <span id="bdmode"></span><span id="bdesb"> · <a href="javascript:if(confirm(\'Esborrar totes les dades de la demostració?\')){localStorage.removeItem(DEMO_KEY);location.hash=\'#/login\';location.reload()}">Esborrar dades</a></span>')
html = html.replace('<title>Portal RRHH · Gestió de currículum (prototip)</title>', '<title>Gestió de currículum · demostració</title>')
avis = ('<div class="alert err" style="margin-bottom:16px"><b>Web de demostració.</b> No hi escriguis la clau real '
        'de cap sistema de la teva feina ni dades personals reals: inventa-les.</div>')
html = html.replace('<p class="page-sub" style="margin-bottom:18px">Si ja t\'has registrat abans, identifica\'t per iniciar la sessió.</p>',
                    '<p class="page-sub" style="margin-bottom:18px">Si ja t\'has registrat abans, identifica\'t per iniciar la sessió.</p>' + avis.replace("'", "\\'"))
(root/'demo/gestio-curriculum-demo.html').write_text(html)
(root/'docs').mkdir(exist_ok=True)
(root/'docs/index.html').write_text(html)
(root/'index.html').write_text(html)  # GitHub Pages servit des de l'arrel
print('ok', len(html))
