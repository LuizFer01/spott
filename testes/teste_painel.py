"""Teste do painel de controle do Spott, com um Firebase falso (testes/firebase_falso.js).
Rode na pasta do projeto: python3 testes/teste_painel.py"""
import json, pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
SITE = RAIZ / "site"
FALSO = (RAIZ / "testes" / "firebase_falso.js").read_text(encoding="utf-8")
PORTA = 8798
URL = f"http://localhost:{PORTA}/"
DONO = "dono@exemplo.com"  # e-mail inventado: o e-mail de verdade não fica no código
SENHA_TESTE = "senha de teste 123"  # senha inventada, só existe dentro deste teste
ok = falhas = 0

def checar(nome, cond):
    global ok, falhas
    if cond: ok += 1; print("OK     ", nome)
    else: falhas += 1; print("FALHOU ", nome)

def rest(valor):
    """objeto comum -> formato da API REST do Firestore"""
    if isinstance(valor, bool): return {"booleanValue": valor}
    if isinstance(valor, (int, float)): return {"integerValue": str(valor)} if isinstance(valor, int) else {"doubleValue": valor}
    if isinstance(valor, str): return {"stringValue": valor}
    if valor is None: return {"nullValue": None}
    if isinstance(valor, list): return {"arrayValue": {"values": [rest(v) for v in valor]}}
    return {"mapValue": {"fields": {k: rest(v) for k, v in valor.items()}}}

srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORTA), "-d", str(SITE)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    with sync_playwright() as p:
        nav = p.chromium.launch()
        ctx = nav.new_context(viewport={"width": 1280, "height": 900}, reduced_motion="reduce")  # painel: feito para computador
        # SDK do Firebase trocado pelo falso (a última rota registrada tem prioridade)
        ctx.route("https://www.gstatic.com/firebasejs/**", lambda r: r.fulfill(body="", content_type="application/javascript"))
        ctx.route("https://www.gstatic.com/firebasejs/**/firebase-app-compat.js", lambda r: r.fulfill(body=FALSO, content_type="application/javascript"))
        erros = []
        pg = ctx.new_page(); pg.on("pageerror", lambda e: erros.append(str(e)))

        # entrada pelo tracinho
        ctx.route("https://firestore.googleapis.com/**", lambda r: r.fulfill(status=403, body="{}", content_type="application/json"))
        pg.goto(URL); pg.wait_for_timeout(300)
        checar("rodapé do Spott tem o tracinho que leva ao painel", pg.get_attribute(".rodape .tracinho", "href") == "painel/")
        pg.click(".rodape .tracinho"); pg.wait_for_url("**/painel/"); pg.wait_for_timeout(300)
        checar("painel abre na tela de login", pg.is_visible("#tela-login"))
        checar("painel não aparece em buscadores", pg.get_attribute('meta[name="robots"]', "content") == "noindex, nofollow")

        # só o e-mail do dono
        checar("nenhum e-mail de verdade no código do painel", "@gmail.com" not in pg.evaluate("document.documentElement.outerHTML") and pg.evaluate("typeof window.SPOTT_DONO") == "undefined")
        pg.evaluate("window.__falso.usuarios['outro@exemplo.com'] = { senha: 'qualquer1', verificado: true }")
        pg.fill("#l-email", "outro@exemplo.com"); pg.fill("#l-senha", "qualquer1"); pg.click("#form-login button[type=submit]"); pg.wait_for_timeout(300)
        checar("quem não tem o documento donos/{uid} é recusado e sai", "não tem acesso" in pg.inner_text("#l-erro") and "donos/uid-outro@exemplo.com" in pg.inner_text("#l-erro") and pg.evaluate("window.__falso.atual") is None)
        pg.fill("#l-email", DONO); pg.fill("#l-senha", "errada"); pg.click("#form-login button[type=submit]"); pg.wait_for_timeout(150)
        checar("senha errada mostra mensagem clara", "incorretos" in pg.inner_text("#l-erro"))

        checar("login sem Primeiro acesso nem Esqueci a senha", pg.locator("#ir-primeiro, #esqueci, #tela-primeiro").count() == 0)
        # conta do dono já existe, mas com e-mail ainda não confirmado
        pg.evaluate(f"window.__falso.usuarios['{DONO}'] = {{ senha: '{SENHA_TESTE}', verificado: false }}; window.__falso.docs.donos['uid-{DONO}'] = {{ desde: '2026-12-23' }}")
        pg.fill("#l-email", DONO); pg.fill("#l-senha", SENHA_TESTE); pg.click("#form-login button[type=submit]"); pg.wait_for_timeout(300)
        checar("e-mail não confirmado não abre o painel", pg.is_visible("#tela-confirmar"))
        pg.click("#ja-confirmei"); pg.wait_for_timeout(200)
        checar("continua pedindo a confirmação", "Ainda não" in pg.inner_text("#c-erro"))
        pg.evaluate(f"window.__falso.verificar('{DONO}')"); pg.click("#ja-confirmei"); pg.wait_for_timeout(300)
        checar("com o e-mail confirmado, abre a tela inicial", pg.is_visible("#tela-inicio") and "Nenhuma academia" in pg.inner_text("#op-resumo"))
        pg.click("#op-cadastro"); pg.wait_for_timeout(300)
        checar("apresentação do cadastro abre no passo 1", pg.is_visible("#tela-cadastro") and pg.get_attribute("#cad-celular", "data-passo") == "1")
        pg.click('#cad-passos li[data-passo="4"]'); pg.wait_for_timeout(200)
        checar("tocar num passo leva a ele", pg.get_attribute("#cad-celular", "data-passo") == "4" and "ativo" in pg.get_attribute('#cad-passos li[data-passo="4"]', "class"))
        checar("modo celular mostra a nota sobre celular, tablet e notebook", pg.is_visible("#cad-nota") and "tablet" in pg.inner_text("#cad-nota") and "notebook" in pg.inner_text("#cad-nota"))
        pg.click("#modo-apresentacao"); pg.wait_for_timeout(900)
        checar("modo apresentação troca o celular pelos slides", pg.is_visible("#ap") and not pg.is_visible("#cad-celular-vista") and pg.get_attribute("#modo-apresentacao", "aria-pressed") == "true")
        checar("apresentação começa no slide 1 de 12", pg.inner_text("#ap-conta").strip() == "01 / 12" and "cadastro" in pg.inner_text("#ap-slide"))
        pg.click("#ap-prox"); pg.wait_for_timeout(700); pg.click("#ap-prox"); pg.wait_for_timeout(700)
        checar("Próximo avança para a etapa 01", pg.inner_text("#ap-conta").strip() == "03 / 12" and "Identidade" in pg.inner_text("#ap-slide"))
        pg.keyboard.press("ArrowLeft"); pg.wait_for_timeout(700)
        checar("seta do teclado volta um slide", pg.inner_text("#ap-conta").strip() == "02 / 12")
        pg.click("#ap-pausa"); pg.wait_for_timeout(100)
        checar("Pausar vira Continuar", pg.inner_text("#ap-pausa").strip() == "Continuar")
        pg.evaluate("SPOTT_AP.ir(8)"); pg.wait_for_timeout(900)
        checar("slide dos 5 perfis, com as 5 imagens carregadas", pg.locator("#ap-slide .ap-perfis figure").count() == 5 and pg.evaluate("[...document.querySelectorAll('#ap-slide .ap-tel img')].every(i => i.complete && i.naturalWidth > 0)"))
        pg.evaluate("SPOTT_AP.ir(9)"); pg.wait_for_timeout(900)
        checar("slide da foto com a moldura, com as 3 academias", pg.locator("#ap-slide .ap-mold img").count() == 3 and pg.evaluate("[...document.querySelectorAll('#ap-slide .ap-mold img')].every(i => i.complete && i.naturalWidth > 0)"))
        pg.evaluate("SPOTT_AP.ir(10)"); pg.wait_for_timeout(700)
        checar("slide dos aparelhos fala de celular, tablet e notebook", all(x in pg.inner_text("#ap-slide") for x in ("celular", "tablet", "notebook")))
        caixa = pg.evaluate("(() => { const p = document.querySelector('#ap-palco').getBoundingClientRect(), e = document.querySelector('#ap-slide .ap-escala').getBoundingClientRect(); return e.top >= p.top - 1 && e.bottom <= p.bottom + 1 })()")
        checar("o slide cabe no palco", caixa)
        pg.click("#modo-celular"); pg.wait_for_timeout(300)
        checar("voltar para No celular mostra o celular no passo 1", pg.is_visible("#cad-celular-vista") and not pg.is_visible("#ap") and pg.get_attribute("#cad-celular", "data-passo") == "1")
        pg.click("#ir-inicio"); pg.wait_for_timeout(200)
        pg.click("#op-academias"); pg.wait_for_timeout(200)
        checar("Academias cadastradas abre a lista, com botão Início", pg.is_visible("#tela-painel") and pg.is_visible("#ir-inicio") and "Nenhuma academia" in pg.inner_text("#lista"))
        checar("painel em preto, branco e cinza (botão principal claro)", pg.evaluate("getComputedStyle(document.querySelector('#nova')).backgroundColor") == "rgb(242, 242, 242)" and pg.evaluate("getComputedStyle(document.body).backgroundColor") == "rgb(0, 0, 0)")

        # importar exemplos
        pg.click("#importar"); pg.wait_for_timeout(300)
        checar("importar exemplos cria a Forja, o Ritmo e a Vértice ativos", pg.locator(".p-academia").count() == 3 and pg.evaluate("window.__falso.docs.academias.forja.ativa && window.__falso.docs.academias.ritmo.ativa && window.__falso.docs.academias.vertice.ativa"))
        checar("a grade vai para o banco sem lista dentro de lista", pg.evaluate("typeof window.__falso.docs.academias.forja.grade.centro['1'][0]") == "object")
        checar("botão de importar some depois", pg.is_hidden("#importar"))

        # acesso da academia ao painel administrativo
        card = '.p-academia[data-id="forja"]'
        pg.fill(card + " [data-email]", "sem arroba"); pg.click(card + " [data-criar-acesso]"); pg.wait_for_timeout(100)
        checar("e-mail inválido é recusado", "válido" in pg.inner_text("#toast"))
        pg.fill(card + " [data-email]", DONO); pg.click(card + " [data-criar-acesso]"); pg.wait_for_timeout(100)
        checar("o e-mail do dono não pode ser de academia", "dono" in pg.inner_text("#toast"))
        pg.fill(card + " [data-email]", "Contato@Forja.com"); pg.fill(card + " [data-senha]", "curta"); pg.click(card + " [data-criar-acesso]"); pg.wait_for_timeout(100)
        checar("senha provisória fraca é recusada", "Senha provisória" in pg.inner_text("#toast"))
        pg.click(card + " [data-gerar]")
        gerada = pg.input_value(card + " [data-senha]")
        checar("Gerar cria uma senha provisória boa", len(gerada) == 10 and any(c.isdigit() for c in gerada) and any(c.isalpha() for c in gerada))
        pg.click(card + " [data-criar-acesso]"); pg.wait_for_timeout(300)
        checar("acesso criado: conta da academia no Firebase e e-mail em minúsculas", pg.evaluate("window.__falso.docs.contas.forja.email") == "contato@forja.com" and "contato@forja.com" in pg.evaluate("window.__falso.criadosNoSecundario"))
        checar("o dono continua logado depois de criar o acesso", pg.evaluate("window.__falso.atual && window.__falso.atual.email") == DONO)
        checar("a academia vai trocar a senha no primeiro acesso", pg.evaluate("window.__falso.docs.contas.forja.trocarSenha") is True and "Aguardando o primeiro acesso" in pg.inner_text(card))
        checar("nenhuma senha fica guardada no banco", "senha" not in json.dumps(pg.evaluate("window.__falso.docs.contas")).lower().replace("trocarsenha", "").replace("senhatrocadaem", ""))
        pg.fill('.p-academia[data-id="ritmo"] [data-email]', "contato@forja.com"); pg.fill('.p-academia[data-id="ritmo"] [data-senha]', "Outra1234"); pg.click('.p-academia[data-id="ritmo"] [data-criar-acesso]'); pg.wait_for_timeout(100)
        checar("um e-mail não pode ser de duas academias", "já é da academia" in pg.inner_text("#toast"))
        checar("cartão tem o atalho para o painel administrativo da academia", pg.get_attribute(card + " .p-ac-admin", "href") == "../admin/?academia=forja")
        pg.click(card + " [data-nova-senha]"); pg.wait_for_timeout(100)
        checar("Nova senha abre a janela com os dois caminhos", pg.is_visible("#j-link") and pg.is_visible("#j-recriar") and "authentication/users" in pg.get_attribute("#janela-caixa a", "href"))
        pg.click("#j-link"); pg.wait_for_timeout(150)
        checar("Enviar o link manda o e-mail para a academia", pg.evaluate("window.__falso.resetEnviado") == "contato@forja.com" and pg.is_hidden("#janela"))
        pg.click(card + " [data-nova-senha]"); pg.wait_for_timeout(100)
        pg.click("#j-gerar"); pg.click("#j-recriar"); pg.wait_for_timeout(150)
        checar("senha provisória nova pede para excluir o login antigo antes", "ainda existe" in pg.inner_text("#j-erro"))
        pg.evaluate("delete window.__falso.usuarios['contato@forja.com']")
        nova_prov = pg.input_value("#j-senha")
        pg.click("#j-recriar"); pg.wait_for_timeout(200)
        checar("depois de excluir no console, a senha provisória nova é criada", pg.evaluate("window.__falso.usuarios['contato@forja.com'].senha") == nova_prov and pg.evaluate("window.__falso.docs.contas.forja.trocarSenha") is True)
        pg.click(card + " [data-trocar-email]"); pg.wait_for_timeout(100)
        pg.fill("#j-email", "contato@forja.com"); pg.click("#j-gerar"); pg.click("#j-trocar"); pg.wait_for_timeout(100)
        checar("trocar para o mesmo e-mail é recusado", "já é o e-mail atual" in pg.inner_text("#j-erro"))
        pg.fill("#j-email", "Recepcao@Forja.com"); pg.click("#j-trocar"); pg.wait_for_timeout(200)
        checar("trocar e-mail: o novo ganha login e o antigo perde o acesso", pg.evaluate("window.__falso.docs.contas.forja.email") == "recepcao@forja.com" and "recepcao@forja.com" in pg.evaluate("window.__falso.criadosNoSecundario") and "recepcao@forja.com" in pg.inner_text(card))
        pg.click(card + " [data-pausar]"); pg.wait_for_timeout(150)
        checar("Pausar acesso marca a conta como bloqueada", pg.evaluate("window.__falso.docs.contas.forja.bloqueada") is True and "Acesso pausado" in pg.inner_text(card))
        pg.click(card + " [data-pausar]"); pg.wait_for_timeout(150)
        pg.click(card + " [data-tirar-email]"); pg.wait_for_timeout(100); pg.click("#j-ok"); pg.wait_for_timeout(200)
        checar("remover o acesso corta a academia", "forja" not in pg.evaluate("Object.keys(window.__falso.docs.contas)"))

        # ativar e desativar
        pg.click(card + " [data-ativa]"); pg.wait_for_timeout(200)
        checar("desativar tira a página do ar", pg.evaluate("window.__falso.docs.academias.forja.ativa") is False and "Desativada" in pg.inner_text(card))
        pg.click(card + " [data-ativa]"); pg.wait_for_timeout(200)
        checar("ativar põe a página no ar de novo", pg.evaluate("window.__falso.docs.academias.forja.ativa") is True)

        pg.click("#ir-inicio"); pg.wait_for_timeout(200)
        checar("Início volta para a tela inicial com o resumo", pg.is_visible("#tela-inicio") and "3 academias" in pg.inner_text("#op-resumo"))
        pg.click("#op-academias"); pg.wait_for_timeout(200)

        # editor
        pg.click(card + " [data-editar]"); pg.wait_for_timeout(200)
        checar("editor avançado começa bloqueado e vazio na tela", pg.is_hidden("#e-avancado-caixa") and pg.input_value("#e-avancado") == "")
        pg.fill("#e-senha-trava", "errada"); pg.click("#e-destravar"); pg.wait_for_timeout(200)
        checar("senha errada não desbloqueia", pg.is_hidden("#e-avancado-caixa") and "incorretos" in pg.inner_text("#e-trava-erro"))
        checar("eventos aparecem em lista fechada", pg.locator("#e-eventos .p-evento").count() == 4 and pg.locator("#e-eventos .p-evento.aberto").count() == 0)
        pg.click("#e-cor"); pg.evaluate("document.querySelector('#e-cor').value = '#00ff00'")
        pg.click("[data-cores-originais]"); pg.wait_for_timeout(100)
        checar("Usar cores originais devolve a cor da Forja", pg.input_value("#e-cor").lower() == "#b5482a")
        checar("editor abre com os dados da academia", pg.is_visible("#tela-editor") and pg.input_value("#e-nome") == "Forja Academia")
        pg.fill("#e-slogan", "Força todo dia."); pg.select_option("#e-perfil", "poster")
        pg.fill("#e-mod-spinning", "Spinning com luz e música.")
        pg.locator("#e-eventos .p-evento").first.locator("[data-tirar-evento]").click(); pg.wait_for_timeout(100)
        checar("excluir evento tira da lista", pg.locator("#e-eventos .p-evento").count() == 3)
        pg.click("#e-ev-novo"); pg.locator("#e-eventos .p-evento").last.locator('[data-ev="titulo"]').fill("Festa de fim de ano")
        pg.locator("#e-eventos .p-evento").last.locator('[data-ev="data"]').fill("2027-01-10")
        checar("texto de exemplo com hífen no lugar de ponto", "(ex - center 80%)" in pg.inner_text("#sec-visual"))
        # unidades: modalidades, horário e data especial
        un = "#e-unidades .p-unidade >> nth=0"
        pg.locator(un).locator('[data-mod-u="yoga"]').check()
        checar("marcar modalidade nova cria o campo de descrição", pg.locator("#e-mod-yoga").count() == 1)
        pg.locator(un).locator('[data-dia-semana="0"] [data-h="aberto"]').uncheck()
        pg.locator(un).locator("[data-nova-excecao]").click()
        ex = pg.locator(un).locator(".p-excecao").last
        ex.locator('[data-x="data"]').fill("2027-04-21"); ex.locator('[data-x="motivo"]').fill("Tiradentes")
        # planos: preço inválido, depois válido; promoção; fotos
        checar("planos: tabela abre como as unidades, com os planos em linhas", pg.locator('#e-planos details.p-tabela[data-tab="padrao"][open]').count() == 1 and pg.locator('#e-planos .p-tabela[data-tab="padrao"] .p-plano').count() == 4 and not pg.is_visible('#e-planos .p-tabela[data-tab="padrao"] .p-plano >> nth=0 >> [data-pl="preco"]'))
        checar("planos: o plano em grupo aparece com o selo e o valor por pessoa", "Em grupo" in pg.inner_text('#e-planos .p-tabela[data-tab="padrao"] .p-plano >> nth=3') and "83,30 cada" in pg.inner_text('#e-planos .p-tabela[data-tab="padrao"] .p-plano >> nth=3'))
        pl = pg.locator('#e-planos .p-tabela[data-tab="padrao"] .p-plano').first
        pl.locator("[data-abrir-item]").click()
        checar("planos: Editar abre os campos do plano", pl.locator('[data-pl="preco"]').is_visible() and pl.locator("[data-abrir-item]").inner_text() == "Fechar")
        pl.locator('[data-pl="preco"]').fill("noventa")
        pg.click("#form-editor button[type=submit]"); pg.wait_for_timeout(150)
        checar("preço fora do formato não salva", "formato 99,90" in pg.inner_text("#e-erro"))
        pl.locator('[data-pl="preco"]').fill("109,90")
        import datetime
        hoje = datetime.date.today().isoformat()
        sit_bf = "Encerrada" if hoje > "2026-11-30" else ("Agendada" if hoje < "2026-11-20" else "No ar agora")
        checar("promoções em lista, com a situação de cada uma", pg.locator("#e-promos .p-promo").count() == 2 and sit_bf in pg.inner_text("#e-promos .p-promo >> nth=1"))
        pg.click("#e-promo-nova"); pg.wait_for_timeout(100)
        npr = pg.locator("#e-promos .p-promo").last
        checar("Nova promoção abre já com os campos", npr.locator('[data-pr="titulo"]').is_visible())
        npr.locator('[data-pr="titulo"]').fill("Semana do amigo"); npr.locator('[data-pr="inicio"]').fill("2027-02-10"); npr.locator('[data-pr="fim"]').fill("2027-02-01")
        pg.click("#form-editor button[type=submit]"); pg.wait_for_timeout(150)
        checar("promoção que termina antes de começar não salva", "termina antes" in pg.inner_text("#e-erro"))
        npr.locator('[data-pr="fim"]').fill("2027-02-17")
        checar("o resumo da promoção acompanha o que é digitado", "Semana do amigo" in npr.locator("[data-pr-resumo]").inner_text() and ("Agendada" if hoje < "2027-02-10" else "") in npr.locator("[data-pr-resumo]").inner_text())
        checar("faixa correndo: prévia no painel, que apaga ao desligar", pg.locator("#e-faixa-previa").count() == 1)
        pg.locator("#e-faixa").set_checked(True); pg.wait_for_timeout(50)
        checar("faixa ligada: prévia acesa", "desligada" not in (pg.get_attribute("#e-faixa-previa", "class") or ""))
        primeira_foto = pg.locator('#e-fotos [data-f="imagem"]').first.input_value()
        pg.locator("#e-fotos .p-foto").first.locator('[data-mover="1"]').click()
        pg.locator("#e-fotos .p-foto").last.locator("[data-tirar-linha]").click()
        pg.fill("#e-nome-tabela", "Promo Verão"); pg.click("#e-nova-tabela"); pg.wait_for_timeout(100)
        checar("nova tabela de planos criada com nome limpo", pg.locator('#e-planos .p-tabela[data-tab="promoverao"]').count() == 1)
        tv = '#e-planos .p-tabela[data-tab="promoverao"]'
        pg.locator(tv + ' [data-pl="nome"]').fill("Verão"); pg.locator(tv + ' [data-pl="preco"]').fill("79,90")
        pg.locator(tv + " [data-novo-plano]").click(); pg.wait_for_timeout(100)
        trio = pg.locator(tv + " .p-plano").last
        trio.locator('[data-pl="nome"]').fill("Trio"); trio.locator('[data-pl="tipo"]').select_option("grupo")
        checar("plano em grupo: aparece o número de pessoas", trio.locator('[data-pl="grupo"]').is_visible())
        trio.locator('[data-pl="grupo"]').fill("3"); trio.locator('[data-pl="preco"]').fill("199,90")
        checar("plano em grupo: o painel mostra quanto sai por pessoa", "66,63" in trio.inner_text())
        pg.click("#form-editor button[type=submit]"); pg.wait_for_timeout(300)
        salvo = pg.evaluate("window.__falso.docs.academias.forja")
        centro = salvo["unidades"][0]
        checar("modalidade nova salva na unidade", "yoga" in centro["modalidades"])
        checar("domingo fechado sai do horário da unidade", all(0 not in h["dias"] for h in centro["horarios"]))
        checar("meia noite continua 24:00 no banco", any(h["fecha"] == "24:00" for h in centro["horarios"]))
        checar("data especial salva como fechada", any(x["data"] == "2027-04-21" and x.get("fechado") and x["motivo"] == "Tiradentes" for x in centro["excecoes"]))
        checar("preço do plano salvo", salvo["planos"]["padrao"][0]["preco"] == "109,90")
        checar("tabela nova salva", salvo["planos"]["promoverao"][0]["nome"] == "Verão")
        checar("promoções salvas em lista, com as datas", len(salvo["promocoes"]) == 3 and any(x["titulo"] == "Semana do amigo" and x["fim"] == "2027-02-17" for x in salvo["promocoes"]) and "promocao" not in salvo)
        checar("plano em grupo salvo com o número de pessoas", any(x.get("nome") == "Trio" and x.get("grupo") == 3 and x.get("preco") == "199,90" for x in salvo["planos"]["promoverao"]))
        checar("faixa e foto com moldura salvas", salvo.get("faixa") is True and salvo.get("fotoMoldura") is True)
        checar("fotos: ordem mudada e última excluída", len(salvo["estrutura"]) == 9 and salvo["estrutura"][1]["imagem"] == primeira_foto)
        checar("recursos extras: seção no editor e gravados ao salvar", salvo.get("extras", {}).get("professores", {}).get("ligado") is True and len(salvo["extras"]["lotacao"]["niveis"]) == 19)
        checar("salvar grava slogan, perfil e descrição da modalidade", salvo["slogan"] == "Força todo dia." and salvo["perfil"] == "poster" and salvo["sobreModalidades"]["spinning"] == "Spinning com luz e música.")
        checar("evento novo gravado com data", any(e.get("titulo") == "Festa de fim de ano" and e.get("data") == "2027-01-10" for e in salvo["eventos"]["lista"]))
        checar("salvar mantém a academia ativa", salvo["ativa"] is True)
        checar("evento excluído some do banco", len(salvo["eventos"]["lista"]) == 4 and not any(e.get("titulo") == "Aulão de Verão" for e in salvo["eventos"]["lista"]))
        checar("cores originais guardadas no banco", salvo["coresOriginais"]["principal"].lower() == "#b5482a")
        pg.click(card + " [data-editar]"); pg.wait_for_timeout(200)
        pg.fill("#e-senha-trava", SENHA_TESTE); pg.click("#e-destravar"); pg.wait_for_timeout(200)
        checar("com a senha certa, o editor avançado abre", pg.is_visible("#e-avancado-caixa") and '"grade"' in pg.input_value("#e-avancado") and '"unidades"' not in pg.input_value("#e-avancado"))
        pg.fill("#e-avancado", "{ isto não é json"); pg.click("#form-editor button[type=submit]"); pg.wait_for_timeout(150)
        checar("editor avançado com erro não salva", "erro de escrita" in pg.inner_text("#e-erro") and pg.is_visible("#tela-editor"))
        pg.fill("#e-avancado", "[]"); pg.click("#form-editor button[type=submit]"); pg.wait_for_timeout(150)
        checar("editor avançado que não é objeto não salva", "precisa ser um objeto" in pg.inner_text("#e-erro"))
        pg.click("#e-cancelar"); pg.wait_for_timeout(100)
        pg.click(card + " [data-editar]"); pg.wait_for_timeout(200)
        checar("ao sair e voltar, o editor avançado está bloqueado de novo", pg.is_hidden("#e-avancado-caixa"))
        pg.click("#e-cancelar"); pg.wait_for_timeout(100)

        # academia nova (pela tela inicial)
        pg.click("#ir-inicio"); pg.wait_for_timeout(100); pg.click("#op-nova"); pg.wait_for_timeout(150)
        pg.fill("#n-nome", "Target Academia"); pg.wait_for_timeout(50)
        checar("endereço da página sai do nome, sem acento e sem hífen", pg.input_value("#n-id") == "targetacademia")
        pg.fill("#n-id", "forja"); pg.click("#n-criar"); pg.wait_for_timeout(100)
        checar("endereço repetido é recusado", "em uso" in pg.inner_text("#n-erro"))
        pg.fill("#n-id", "target"); pg.click("#n-criar"); pg.wait_for_timeout(300)
        checar("academia nova criada desativada e o editor abre", pg.evaluate("window.__falso.docs.academias.target.ativa") is False and pg.is_visible("#tela-editor"))
        pg.click("#form-editor button[type=submit]"); pg.wait_for_timeout(300)
        checar("academia nova aparece na lista", pg.locator(".p-academia").count() == 4)

        # excluir
        pg.click('.p-academia[data-id="target"] [data-excluir]'); pg.wait_for_timeout(100)
        checar("excluir só libera depois de digitar o endereço", pg.is_disabled("#j-ok"))
        pg.fill("#j-digitar", "target"); pg.click("#j-ok"); pg.wait_for_timeout(300)
        checar("academia excluída do banco", "target" not in pg.evaluate("Object.keys(window.__falso.docs.academias)") and pg.locator(".p-academia").count() == 3)

        # sair
        pg.click("#sair"); pg.wait_for_timeout(200)
        checar("sair volta para o login", pg.is_visible("#tela-login"))
        pg.fill("#l-email", DONO); pg.fill("#l-senha", SENHA_TESTE); pg.click("#form-login button[type=submit]"); pg.wait_for_timeout(300)
        checar("entrar de novo abre a tela inicial", pg.is_visible("#tela-inicio"))

        # painel administrativo da academia (admin/)
        pa = ctx.new_page(); pa.on("pageerror", lambda e: erros.append(str(e)))
        pa.goto(URL); pa.wait_for_timeout(300)
        checar("página do Spott leva ao painel administrativo pelo topo", pa.locator('.topo a[href="admin/"]').count() == 1)
        pa.goto(URL + "admin/"); pa.wait_for_timeout(400)
        checar("painel administrativo abre no login próprio, com Esqueci a senha", "Painel administrativo" in pa.inner_text("#l-titulo") and pa.is_visible("#l-esqueci") and pa.get_attribute('meta[name="robots"]', "content") == "noindex, nofollow")
        ACAD = "contato@forja.com"
        pa.evaluate(f"""(() => {{ const F = window.__falso;
          F.usuarios['{ACAD}'] = {{ senha: 'Prov1234x', verificado: false }};
          F.docs.contas.forja = {{ email: '{ACAD}', trocarSenha: true, criadaEm: '2026-12-23T10:00:00Z' }};
          F.docs.academias.forja = Object.assign(SPOTT.paraBanco(SPOTT.academias.forja), {{ ativa: true }});
          F.usuarios['solta@exemplo.com'] = {{ senha: 'Solta1234', verificado: true }}; }})()""")
        pa.click("#l-esqueci"); pa.wait_for_timeout(100)
        checar("Esqueci a senha sem e-mail pede o e-mail", "Digite o seu e-mail" in pa.inner_text("#l-erro"))
        pa.fill("#l-email", ACAD); pa.click("#l-esqueci"); pa.wait_for_timeout(150)
        checar("Esqueci a senha manda o link", pa.evaluate("window.__falso.resetEnviado") == ACAD)
        pa.fill("#l-email", "solta@exemplo.com"); pa.fill("#l-senha", "Solta1234"); pa.click("#form-login button[type=submit]"); pa.wait_for_timeout(300)
        checar("e-mail sem academia ligada não entra", "não está ligado" in pa.inner_text("#l-erro") and pa.evaluate("window.__falso.atual") is None)
        pa.fill("#l-email", ACAD); pa.fill("#l-senha", "Prov1234x"); pa.click("#form-login button[type=submit]"); pa.wait_for_timeout(300)
        checar("primeiro acesso pede para criar a senha", pa.is_visible("#tela-senha"))
        pa.fill("#s-nova", "abcdefgh"); pa.fill("#s-repete", "abcdefgh"); pa.click("#form-senha button[type=submit]"); pa.wait_for_timeout(100)
        checar("senha sem número é recusada", "8 caracteres" in pa.inner_text("#s-erro"))
        pa.fill("#s-nova", "Forja2027ok"); pa.fill("#s-repete", "Forja2027ok"); pa.wait_for_timeout(50)
        checar("as regras da senha ficam marcadas", pa.locator("#s-regras li.ok").count() == 4)
        pa.click("#form-senha button[type=submit]"); pa.wait_for_timeout(400)
        checar("senha criada: trocada no login e marcada na conta", pa.evaluate(f"window.__falso.usuarios['{ACAD}'].senha") == "Forja2027ok" and pa.evaluate("window.__falso.docs.contas.forja.trocarSenha") is False)
        checar("depois da senha, abre a tela da academia", pa.is_visible("#tela-academia") and "Forja Academia" in pa.inner_text("#a-ola") and "no ar" in pa.inner_text("#a-estado"))
        antes = pa.evaluate("JSON.stringify({ perfil: window.__falso.docs.academias.forja.perfil, cores: window.__falso.docs.academias.forja.cores, estrutura: window.__falso.docs.academias.forja.estrutura, grade: window.__falso.docs.academias.forja.grade })")
        pa.click("#a-editar"); pa.wait_for_timeout(400)
        checar("a academia não vê visual, fotos nem editor avançado", not pa.is_visible("#sec-visual") and not pa.is_visible("#sec-fotos") and not pa.is_visible("#sec-avancado") and pa.is_visible("#sec-planos") and pa.is_visible("#sec-promo"))
        checar("o nome fica só para leitura", pa.evaluate("document.querySelector('#e-nome').readOnly"))
        pa.fill("#e-slogan", "Slogan novo da academia")
        p1 = pa.locator('#e-planos .p-tabela[data-tab="padrao"] .p-plano').first
        p1.locator("[data-abrir-item]").click(); p1.locator('[data-pl="preco"]').fill("104,90")
        pa.click("#form-editor button[type=submit]"); pa.wait_for_timeout(400)
        salvoA = pa.evaluate("window.__falso.docs.academias.forja")
        checar("a academia salva os textos e os planos dela", salvoA["slogan"] == "Slogan novo da academia" and salvoA["planos"]["padrao"][0]["preco"] == "104,90")
        checar("salvar marca quem alterou e quando", salvoA.get("alteradoPor") == ACAD and bool(salvoA.get("alteradoEm")))
        depois = pa.evaluate("JSON.stringify({ perfil: window.__falso.docs.academias.forja.perfil, cores: window.__falso.docs.academias.forja.cores, estrutura: window.__falso.docs.academias.forja.estrutura, grade: window.__falso.docs.academias.forja.grade })")
        checar("o que é do dono fica igual (perfil, cores, fotos e grade)", antes == depois and salvoA["ativa"] is True)
        checar("depois de salvar, volta para a tela da academia", pa.is_visible("#tela-academia"))
        pa.click("#a-trocar"); pa.fill("#t-atual", "errada1"); pa.fill("#t-nova", "Nova2028ok"); pa.fill("#t-repete", "Nova2028ok"); pa.click("#form-trocar button[type=submit]"); pa.wait_for_timeout(200)
        checar("trocar a senha confere a senha atual", "não confere" in pa.inner_text("#t-erro"))
        pa.fill("#t-atual", "Forja2027ok"); pa.click("#form-trocar button[type=submit]"); pa.wait_for_timeout(300)
        checar("trocar a senha funciona com a senha atual certa", pa.evaluate(f"window.__falso.usuarios['{ACAD}'].senha") == "Nova2028ok" and pa.is_visible("#tela-academia"))
        pa.click("#sair"); pa.wait_for_timeout(200)
        # o dono entra no painel administrativo sem o e-mail nem a senha da academia
        pa.evaluate(f"""(() => {{ const F = window.__falso; F.usuarios['{DONO}'] = {{ senha: 'Dono1234x', verificado: true }}; F.docs.donos['uid-{DONO}'] = {{}};
          F.docs.academias.ritmo = Object.assign(SPOTT.paraBanco(SPOTT.academias.ritmo), {{ ativa: true }}); }})()""")
        pa.fill("#l-email", DONO); pa.fill("#l-senha", "Dono1234x"); pa.click("#form-login button[type=submit]"); pa.wait_for_timeout(400)
        checar("dono no painel administrativo escolhe a academia", pa.is_visible("#tela-escolher") and pa.locator("#escolher-lista [data-ver-academia]").count() == 2)
        pa.click('#escolher-lista [data-ver-academia="ritmo"]'); pa.wait_for_timeout(300)
        checar("modo dono: vê a academia como ela vê, com o aviso e sem trocar senha", pa.is_visible("#tela-academia") and pa.is_visible("#a-dono") and "Ritmo" in pa.inner_text("#a-ola") and not pa.is_visible("#a-trocar"))
        pa.click("#a-editar"); pa.wait_for_timeout(300)
        pa.fill("#e-slogan", "Mudado pelo dono"); pa.click("#form-editor button[type=submit]"); pa.wait_for_timeout(300)
        checar("modo dono: salva e registra o e-mail do dono", pa.evaluate("window.__falso.docs.academias.ritmo.slogan") == "Mudado pelo dono" and pa.evaluate("window.__falso.docs.academias.ritmo.alteradoPor") == DONO)
        checar("modo dono: não mexe no último acesso da academia", "ultimoAcesso" not in json.dumps(pa.evaluate("window.__falso.docs.contas.ritmo || {}")))
        pa.click("#a-outra"); pa.wait_for_timeout(300)
        checar("Trocar de academia volta para a lista", pa.is_visible("#tela-escolher"))
        pa.click("#sair"); pa.wait_for_timeout(200)
        pa.evaluate("window.__falso.docs.contas.forja.bloqueada = true")
        pa.fill("#l-email", ACAD); pa.fill("#l-senha", "Nova2028ok"); pa.click("#form-login button[type=submit]"); pa.wait_for_timeout(300)
        checar("acesso pausado pelo dono não entra", "pausado" in pa.inner_text("#l-erro") and pa.evaluate("window.__falso.atual") is None)
        pa.close()

        # página pública lendo do banco
        dados = {"ativa": True, "nome": "Target Academia", "sigla": "T", "slogan": "Teste do banco", "texto": "Texto vindo do Firestore.", "cidade": "Cidade",
                 "cores": {"principal": "#C0392B", "fundo": "#0D1117", "fundo2": "#161B22", "texto": "#E6EDF3", "suave": "#F5B7B1"},
                 "unidades": [{"id": "principal", "nome": "Principal", "endereco": "Rua 1", "whatsapp": "5500000000000",
                               "horarios": [{"rotulo": "Seg a Sex", "dias": [1, 2, 3, 4, 5], "abre": "06:00", "fecha": "22:00"}], "modalidades": ["musculacao"], "planos": "padrao"}],
                 "planos": {"padrao": [{"nome": "Mensal", "preco": "99,90", "obs": "Sem fidelidade.", "itens": ["Musculação"]}]},
                 "grade": {"principal": {"1": [{"h": "07:00", "aula": "Funcional"}]}}, "estrutura": [], "depoimentos": [], "perguntas": [], "eventos": {"mostrar": False, "lista": []}}
        corpo = json.dumps({"name": "x", "fields": {k: rest(v) for k, v in dados.items()}})
        ctx.unroute("https://firestore.googleapis.com/**")
        ctx.route("https://firestore.googleapis.com/**", lambda r: r.fulfill(status=200, body=corpo, content_type="application/json") if "/academias/target" in r.request.url else r.fulfill(status=403, body="{}", content_type="application/json"))
        pg2 = ctx.new_page(); pg2.on("pageerror", lambda e: erros.append(str(e)))
        pg2.goto(URL + "academia.html?a=target"); pg2.wait_for_timeout(700)
        checar("página de academia criada no painel vem do banco", pg2.inner_text("#nome") == "Target Academia" and pg2.inner_text("#slogan") == "Teste do banco")
        pg2.click('#dias [data-dia="1"]'); pg2.wait_for_timeout(100)
        checar("grade do banco volta ao formato da página", "Funcional" in pg2.inner_text("#grade"))
        pg2.goto(URL + "academia.html?a=naoexiste"); pg2.wait_for_timeout(500)
        checar("academia desativada ou inexistente mostra página indisponível", "indisponível" in pg2.inner_text("main"))
        pg2.goto(URL + "forja/"); pg2.wait_for_timeout(500)
        checar("demonstração continua funcionando sem o banco", pg2.inner_text("#nome") == "Forja Academia")
        checar("sem erros de JavaScript", not erros)
        if erros: print(erros)
        nav.close()
finally:
    srv.kill()
print(f"\n{ok} de {ok + falhas} verificações passaram.")
sys.exit(1 if falhas else 0)
