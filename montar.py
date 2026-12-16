#!/usr/bin/env python3
import base64
import hashlib
import re
from pathlib import Path

RAIZ = Path(__file__).resolve().parent
FONTE = RAIZ / 'fonte'
DIST = RAIZ / 'dist'

CSP = ("default-src 'none'; script-src {scripts}; style-src 'unsafe-inline' https://fonts.googleapis.com; "
       "font-src https://fonts.gstatic.com; img-src data: blob:; connect-src https://api.bcb.gov.br; "
       "base-uri 'none'; form-action 'none'; object-src 'none'")

SEM_MOLDURA = ("<script>if (window.top !== window.self && location.protocol !== 'file:') "
               "document.documentElement.style.display = 'none';</script>\n")

EMBUTIDO = re.compile(r'<script>(.*?)</script>', re.DOTALL)


def ler(nome: str) -> str:
    return (FONTE / nome).read_text(encoding='utf-8')


def resumos(pagina: str) -> list[str]:
    return ["'sha256-" + base64.b64encode(hashlib.sha256(t.encode('utf-8')).digest()).decode('ascii') + "'"
            for t in EMBUTIDO.findall(pagina)]


def politica(pagina: str) -> str:
    achados = resumos(pagina)
    if not achados:
        raise SystemExit('nenhum script embutido encontrado para assinar na CSP')
    return CSP.format(scripts=' '.join(achados))


def montar(csp: str) -> str:
    cabecalho = ler('cabecalho.html')
    for marcador in ('{{CSP}}', '{{ESTILO}}'):
        if cabecalho.count(marcador) != 1:
            raise SystemExit(f'cabecalho.html precisa ter {marcador} exatamente uma vez')
    script = ler('app.js')
    if '</script' in script.lower():
        raise SystemExit('app.js não pode conter "</script"')
    return (cabecalho.replace('{{CSP}}', csp).replace('{{ESTILO}}', ler('estilo.css'))
            + ler('corpo.html') + '<script>\n' + script + '</script>\n</body>\n</html>\n')


def main() -> None:
    DIST.mkdir(exist_ok=True)
    csp = politica(montar(SEM_MOLDURA))
    avulso = montar(f'<meta http-equiv="Content-Security-Policy" content="{csp}">\n{SEM_MOLDURA}')
    if resumos(avulso) != resumos(montar(SEM_MOLDURA)):
        raise SystemExit('os resumos dos scripts embutidos não bateram com a CSP gerada')
    saidas = {DIST / 'Index.html': montar(''), DIST / 'bolso-em-dia.html': avulso}
    for caminho, conteudo in saidas.items():
        caminho.write_text(conteudo, encoding='utf-8')
        print(f'Gerado: {caminho.relative_to(RAIZ)}')


if __name__ == '__main__':
    main()
