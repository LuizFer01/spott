"""Monta as pastas de cada academia (forja/, ritmo/...) a partir do modelo academia.html.
Assim cada academia tem o próprio endereço: spott.app/forja, spott.app/ritmo.
Rode depois de mudar academia.html ou de cadastrar uma academia nova em js/academias.js."""
import pathlib, re

SITE = pathlib.Path(__file__).parent / "site"
modelo = (SITE / "academia.html").read_text(encoding="utf-8")
dados = (SITE / "js" / "academias.js").read_text(encoding="utf-8")
ids = re.findall(r"^  (\w[\w-]*): \{$", dados, flags=re.M)

for ident in ids:
    pasta = SITE / ident
    pasta.mkdir(exist_ok=True)
    # caminhos um nível acima (sem <base>, para os links de âncora #planos continuarem na mesma página)
    html = (modelo.replace('href="css/', 'href="../css/').replace('src="js/', 'src="../js/')
                  .replace('href="img/', 'href="../img/').replace('href="index.html"', 'href="../"'))
    html = html.replace('<script src="../js/icones.js"></script>', '<script>window.SPOTT_ACADEMIA = "%s";</script>\n<script src="../js/icones.js"></script>' % ident, 1)
    (pasta / "index.html").write_text(html, encoding="utf-8")
    print("montada:", ident + "/index.html")

# Painel administrativo das academias (admin/): o mesmo painel, no modo academia.
# É gerado a partir de painel/index.html para os dois nunca ficarem diferentes.
painel = (SITE / "painel" / "index.html").read_text(encoding="utf-8")
admin = (painel.replace("<title>Spott · painel de controle</title>", "<title>Spott · painel administrativo</title>")
               .replace('<span class="p-titulo">Painel de controle</span>', '<span class="p-titulo">Painel administrativo</span>')
               .replace('<script src="../js/painel.js"></script>', '<script>window.SPOTT_MODO = "academia";</script>\n<script src="../js/painel.js"></script>'))
assert "SPOTT_MODO" in admin, "não achei o painel.js em painel/index.html"
(SITE / "admin").mkdir(exist_ok=True)
(SITE / "admin" / "index.html").write_text(admin, encoding="utf-8")
print("montado: admin/index.html")
