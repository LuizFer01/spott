/* SPOTT | modo apresentação do cadastro: slides em 16:9 para notebook, TV ou projetor.
   Mesma ideia do telão do WorkTech: troca sozinha, pausa, setas, tela cheia e ajuste para caber.
   Usa só a academia fictícia Vértice. */
(function () {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const ic = (n, t) => (window.SPOTT && SPOTT.icone ? SPOTT.icone(n, t) : "");
  const dois = (n) => String(n).padStart(2, "0");
  const ap = $("#ap");
  if (!ap) return;
  const alvo = $("#ap-slide"), barra = $("#ap-barra"), palco = $("#ap-palco");

  /* ---------- peças visuais da Vértice (lado direito das etapas) ---------- */
  // caminho até a pasta do site: "../" no painel, "" na página só para assistir
  const BASE = ap.dataset.base != null ? ap.dataset.base : "../";
  const ASSISTIR = ap.dataset.modo === "assistir";
  const IMG = BASE + "img/vertice/";
  const logoV = '<span class="ap-v com-logo"><img src="' + IMG + 'emblema.jpg" alt=""></span>';
  const VIS = {
    identidade:
      '<div class="ap-card ap-id">' +
        '<div class="ap-logo-troca"><div class="ap-logo-vazio"><b>+</b>Sua logo<br>aqui</div><img class="ap-logo-img" src="' + IMG + 'logo.jpg" alt="Logo da Vértice Academia"></div>' +
        '<div class="ap-id-nome"><b>Vértice Academia</b><small>@vertice.exemplo</small></div>' +
        '<p class="ap-id-frase">Superando limites.</p>' +
        '<div class="ap-cores"><span style="--c:#0A7C89"><i></i>Principal</span><span style="--c:#0C1A22"><i></i>Fundo</span><span style="--c:#6FE3EF"><i></i>Destaque</span></div>' +
        '<p class="ap-onde"><span>A academia envia a logo e ela entra na página inteira:</span><i>Topo da página</i><i>Transição de entrada</i><i>Cartão da academia</i><i>Eventos</i></p>' +
      "</div>",
    unidades:
      '<div class="ap-card">' +
        '<p class="ap-card-tit">' + ic("mapa", 18) + "Unidade Centro | Rua das Flores, 120</p>" +
        '<div class="ap-linhas">' +
          "<div><i>Segunda a sexta</i><b>6h às 22h</b></div>" +
          "<div><i>Sábado</i><b>8h às 13h</b></div>" +
          "<div><i>Domingo</i><b>Fechada</b></div>" +
          '<div class="ap-esp"><i>25/12 | Natal</i><b>Fechada</b></div>' +
          '<div class="ap-esp"><i>31/12 | Véspera de Ano Novo</i><b>6h às 12h</b></div>' +
        "</div>" +
        '<p class="ap-wpp">' + ic("whatsapp", 18) + "WhatsApp da recepção</p>" +
      "</div>",
    modalidades:
      '<div class="ap-card">' +
        '<p class="ap-card-tit">Modalidades</p>' +
        '<div class="ap-mods">' + ["musculacao:Musculação", "funcional:Funcional", "spinning:Spinning", "yoga:Yoga", "hiit:HIIT", "pilates:Pilates"]
          .map((m) => { const [i, n] = m.split(":"); return "<span>" + ic(i, 16) + n + "</span>"; }).join("") + "</div>" +
        '<p class="ap-card-tit" style="margin-top:calc(var(--u) * 2)">Aulas de segunda</p>' +
        '<div class="ap-linhas ap-grade"><div><b>07:00</b><i>Funcional</i></div><div><b>18:30</b><i>Spinning</i></div><div><b>19:30</b><i>Yoga</i></div></div>' +
      "</div>",
    planos:
      '<div class="ap-card">' +
        '<div class="ap-planos">' +
          "<div><i>Mensal</i><b>R$ 99<small>,90</small></b><span>Musculação livre</span></div>" +
          '<div class="ap-dest"><em>Mais escolhido</em><i>Trimestral</i><b>R$ 89<small>,90</small></b><span>Tudo do mensal e aulas coletivas</span></div>' +
        "</div>" +
        '<p class="ap-promo">' + ic("calendario", 18) + "<span><b>Matrícula grátis</b> | de 20/12 a 31/01</span></p>" +
      "</div>",
    fotos:
      '<div class="ap-card"><div class="ap-fotos">' +
        [["maquinas", "Musculação"], ["recepcao", "Recepção"], ["pesos_livres", "Pesos livres"], ["musculacao", "Sala clara"]]
          .map((f) => '<span class="com-foto"><img src="' + IMG + f[0] + '.jpg" alt=""><small>' + f[1] + "</small></span>").join("") +
        ['<span class="vaga"><b>+</b><small>Mais uma foto</small></span>', '<span class="vaga"><b>+</b><small>Espaço livre</small></span>'].join("") +
      "</div></div>",
    noar:
      '<div class="ap-card ap-noar">' +
        '<div class="ap-bio">' + logoV + '<div><b>vertice.exemplo</b><small>Superando limites.</small><span class="ap-link">' + ic("seta", 14) + "link da página da Vértice</span></div></div>" +
        '<p class="ap-ok">' + ic("check", 22) + "<span><b>Página no ar</b>Quem toca no link da bio já cai na página da academia.</span></p>" +
      "</div>",
  };

  /* ---------- as 6 etapas, com o que a academia envia em cada uma ---------- */
  const ETAPAS = [
    { t: "Identidade", p: "A cara da academia: a logo, o nome, a frase e as cores. É o que aparece primeiro para quem abre a página.", v: VIS.identidade,
      l: ["Nome e frase da academia", "Texto curto de apresentação", "Logo em boa qualidade", "Cores da marca e o @ do Instagram"] },
    { t: "Unidades e horários", p: "Cada unidade com o seu endereço, o seu WhatsApp e o seu horário, inclusive feriados.", v: VIS.unidades,
      l: ["Endereço de cada unidade", "WhatsApp da recepção", "Horário de cada dia da semana", "Feriados e horários de pico"] },
    { t: "Modalidades e aulas", p: "O que cada unidade oferece, com ícone e descrição, e a grade das aulas coletivas.", v: VIS.modalidades,
      l: ["Modalidades de cada unidade", "Uma descrição curta de cada uma", "Grade das aulas, com dia e horário"] },
    { t: "Planos e promoções", p: "Preços claros, o que cada plano inclui e promoções que entram e saem sozinhas na data certa.", v: VIS.planos,
      l: ["Nome e preço de cada plano", "O que está incluso em cada um", "Qual plano destacar", "Promoções com data de início e fim"] },
    { t: "Fotos", p: "Os espaços da academia em fotos que abrem em tela cheia. Elas passam por revisão antes de entrar, e as vagas em branco mostram onde cabem mais.", v: VIS.fotos,
      l: ["De 6 a 10 fotos dos espaços", "Na horizontal e com boa luz", "Sem rostos de alunos", "Uma delas para a capa"] },
    { t: "Página no ar", p: "A academia confere a prévia e, aprovada, a página é ativada e o link vai para a bio.", v: VIS.noar,
      l: ["A academia confere a prévia", "Ajustes finais combinados", "Link na bio do Instagram", "Mudanças depois, pelo Spott"] },
  ];

  /* ---------- slides: [html, segundos] ---------- */
  const slides = [];
  slides.push([
    '<div class="ap-capa"><p class="ap-rotulo">Spott | páginas para academias</p>' +
    '<h1 class="ap-h">Como é o cadastro da sua academia</h1>' +
    '<p class="ap-p">Do envio das informações à página no ar, em 6 etapas. O exemplo usa a Vértice Academia, uma academia fictícia.</p>' +
    '<div class="ap-fatos"><div><small>Etapas</small><strong>6</strong></div><div><small>Feita para</small><strong>Celular</strong></div>' +
    "<div><small>Também em</small><strong>Tablet e notebook</strong></div><div><small>Onde fica o link</small><strong>Bio do Instagram</strong></div></div></div>", 10]);

  const FLUXO = [["A academia envia", "a lista do que precisa"], ["O Spott cadastra", "tudo no painel"], ["Fotos e logo", "passam por revisão"], ["A academia confere", "a prévia da página"], ["Página no ar", "com o link na bio"]];
  slides.push([
    '<p class="ap-rotulo">Como funciona</p><h1 class="ap-h ap-h-media">Do envio à página no ar</h1>' +
    '<ol class="ap-fluxo">' + FLUXO.map((f, i) => '<li style="--i:' + i + '"><span>' + dois(i + 1) + "</span><b>" + f[0] + "</b><small>" + f[1] + "</small></li>").join("") + "</ol>" +
    '<p class="ap-p">A academia não precisa mexer em nada técnico: ela envia as informações e aprova o resultado.</p>', 11]);

  ETAPAS.forEach((e, i) => {
    const prox = ETAPAS[i + 1];
    slides.push([
      '<div class="ap-etapa"><div class="ap-etapa-txt">' +
        '<div class="ap-num" aria-hidden="true">' + dois(i + 1) + "</div>" +
        '<p class="ap-rotulo">Etapa ' + dois(i + 1) + " de 06</p><h1 class=\"ap-h ap-h-media\">" + e.t + "</h1>" +
        '<p class="ap-p">' + e.p + "</p>" +
        '<p class="ap-envia">O que a academia envia</p><ul class="ap-lista">' + e.l.map((x) => "<li>" + x + "</li>").join("") + "</ul>" +
        '<p class="ap-prox">' + (prox ? "Depois: <b>Etapa " + dois(i + 2) + "</b> | " + prox.t : "Última etapa do cadastro") + "</p>" +
      '</div><div class="ap-etapa-vis">' + e.v + "</div></div>", 12]);
  });

  // os 5 perfis: a mesma Vértice em cada visual (imagens tiradas da própria página)
  const PERFIS = [
    ["classico", "Clássico", "Escuro, nas cores da academia, com a foto ao fundo."],
    ["leve", "Leve", "Branco, títulos com serifa e tudo arredondado."],
    ["grafite", "Grafite", "Cinza, outra fonte, cantos retos e foto emoldurada."],
    ["poster", "Pôster", "Na cor da academia, foto em duas cores e letras altas."],
    ["mosaico", "Mosaico", "Claro, em quadros de tamanhos diferentes, cantos retos."],
  ];
  slides.push([
    '<div class="ap-perfis-txt"><p class="ap-rotulo">Perfis de página</p><h1 class="ap-h ap-h-media">Cinco perfis, a mesma academia</h1>' +
    '<p class="ap-p">A academia escolhe o visual da página. As informações são as mesmas, e dá para trocar de perfil quando quiser.</p></div>' +
    '<div class="ap-perfis">' + PERFIS.map((f, i) =>
      '<figure style="--i:' + i + '"><div class="ap-tel"><img src="' + BASE + "img/apresentacao/perfil-" + f[0] + '.jpg" alt="Vértice Academia no perfil ' + f[1] + '"></div>' +
      "<figcaption><b>" + f[1] + "</b><small>" + f[2] + "</small></figcaption></figure>").join("") + "</div>", 14]);

  // divulgação: o aluno tira foto com a moldura da academia e posta nos Stories
  slides.push([
    '<div class="ap-etapa"><div class="ap-etapa-txt"><p class="ap-rotulo">Divulgação | foto com a moldura</p>' +
    '<h1 class="ap-h ap-h-media">Cada aluno vira divulgação</h1>' +
    '<p class="ap-p">Na página da academia, o aluno abre a câmera, tira a foto com a moldura e posta nos Stories marcando o @.</p>' +
    '<ul class="ap-lista"><li>A câmera abre na própria página</li><li>Moldura com a logo, o nome e o @ da academia</li><li>Salva no celular ou compartilha direto no Instagram</li><li>A foto não sai do celular de quem tirou</li></ul></div>' +
    '<div class="ap-etapa-vis"><div class="ap-molduras">' + ["forja", "vertice", "ritmo"].map((g, i) =>
      '<div class="ap-mold' + (i === 1 ? " ap-mold-meio" : "") + '" style="--i:' + i + '"><img src="' + BASE + "img/apresentacao/moldura-" + g + '.jpg" alt="Foto de exemplo com a moldura">' + (i === 1 ? '<span class="ap-mold-flash"></span>' : "") + "</div>").join("") +
    "</div></div></div>", 12]);

  slides.push([
    '<div class="ap-etapa"><div class="ap-etapa-txt"><p class="ap-rotulo">Celular, tablet e notebook</p>' +
    '<h1 class="ap-h ap-h-media">Pensada para o celular. Pronta para tablet e notebook.</h1>' +
    '<p class="ap-p">A maioria dos alunos chega pelo link na bio do Instagram, então a página nasce no celular. A mesma página se ajusta sozinha ao tablet e ao notebook, sem versão separada.</p></div>' +
    '<div class="ap-etapa-vis"><div class="ap-aparelhos">' +
      '<div class="ap-ap ap-note"><div class="ap-mini"></div><small>Notebook</small></div>' +
      '<div class="ap-ap ap-tab"><div class="ap-mini"></div><small>Tablet</small></div>' +
      '<div class="ap-ap ap-cel"><div class="ap-mini"></div><small>Celular | foco</small></div>' +
    "</div></div></div>", 11]);

  slides.push([
    '<div class="ap-capa"><p class="ap-rotulo">Spott | páginas para academias</p>' +
    '<h1 class="ap-h">Quer ver a sua academia aqui?</h1>' +
    '<p class="ap-p">Peça a lista do que enviar e montamos uma prévia com a cara da sua academia, sem compromisso.</p>' +
    '<p class="ap-assina">spott<i></i></p></div>', 10]);

  /* ---------- controle ---------- */
  let atual = 0, pausado = false, ligado = false, timer = 0, troca = 0;
  const calma = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function mostrar(i) {
    atual = (i + slides.length) % slides.length;
    clearTimeout(timer); clearTimeout(troca);
    const seg = slides[atual][1], espera = calma() ? 0 : 420;
    alvo.classList.add("saindo");
    troca = setTimeout(() => {
      alvo.innerHTML = '<div class="ap-escala">' + slides[atual][0] + "</div>";
      caber();
      alvo.classList.remove("saindo");
      $("#ap-conta").textContent = dois(atual + 1) + " / " + dois(slides.length);
      barra.classList.remove("correndo"); void barra.offsetWidth;
      barra.style.setProperty("--dur", seg + "s");
      if (!pausado) barra.classList.add("correndo");
    }, espera);
    if (!pausado && ligado) timer = setTimeout(() => mostrar(atual + 1), seg * 1000 + espera);
  }

  // se o slide não couber na altura do palco, reduz até caber (centralizado)
  function caber() {
    const e = alvo.firstChild;
    if (!e) return;
    e.style.transform = "";
    const cs = getComputedStyle(palco);
    const livre = palco.clientHeight - 8, alto = e.scrollHeight;
    const largo = palco.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight), larg = e.scrollWidth;
    const r = Math.min(1, livre / alto, larg ? largo / larg : 1);
    if (r >= 1) return;
    e.style.transformOrigin = "left top";
    e.style.transform = "scale(" + r.toFixed(3) + ")";
    alvo.style.transition = "none"; alvo.style.transform = "none";
    const a = e.getBoundingClientRect(), b = palco.getBoundingClientRect();
    alvo.style.transform = ""; void alvo.offsetWidth; alvo.style.transition = "";
    const dy = b.top + (b.height - a.height) / 2 - a.top;
    e.style.transform = "translateY(" + dy.toFixed(1) + "px) scale(" + r.toFixed(3) + ")";
  }
  window.addEventListener("resize", () => { if (ligado) caber(); });

  function pausar() {
    pausado = !pausado;
    ap.classList.toggle("pausado", pausado);
    $("#ap-pausa").textContent = pausado ? "Continuar" : "Pausar";
    if (pausado) clearTimeout(timer); else mostrar(atual);
  }
  function telaCheia() {
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else ap.requestFullscreen().catch(() => {});
    } catch (e) {}
  }
  document.addEventListener("fullscreenchange", () => {
    $("#ap-cheia").textContent = document.fullscreenElement === ap ? "Sair da tela cheia" : "Tela cheia";
    setTimeout(caber, 120);
  });
  $("#ap-prox").addEventListener("click", () => mostrar(atual + 1));
  $("#ap-ant").addEventListener("click", () => mostrar(atual - 1));
  $("#ap-pausa").addEventListener("click", pausar);
  $("#ap-cheia").addEventListener("click", telaCheia);
  document.addEventListener("keydown", (e) => {
    if (!ligado || e.target.closest("input, textarea, select")) return;
    if (ASSISTIR) { if (e.key === "f" || e.key === "F") telaCheia(); return; } // só assistir: sem trocar de slide
    if (e.key === "ArrowRight") mostrar(atual + 1);
    else if (e.key === "ArrowLeft") mostrar(atual - 1);
    else if (e.key === " ") { e.preventDefault(); pausar(); }
    else if (e.key === "f" || e.key === "F") telaCheia();
  });

  // em tela cheia, controles e cursor somem depois de 3 segundos parado
  let quieto = 0;
  const acordar = () => {
    ap.classList.remove("quieto");
    clearTimeout(quieto);
    if (document.fullscreenElement === ap || ASSISTIR) quieto = setTimeout(() => ap.classList.add("quieto"), 3000);
  };
  ["mousemove", "touchstart", "keydown"].forEach((ev) => ap.addEventListener(ev, acordar, { passive: true }));
  document.addEventListener("fullscreenchange", acordar);

  // relógio no canto
  const hora = () => { const d = new Date(); $("#ap-hora").textContent = dois(d.getHours()) + ":" + dois(d.getMinutes()); };
  let relogio = 0;

  window.SPOTT_AP = {
    total: slides.length,
    abrir() {
      ligado = true; pausado = false; ap.classList.remove("pausado"); $("#ap-pausa").textContent = "Pausar";
      hora(); clearInterval(relogio); relogio = setInterval(hora, 15000);
      mostrar(0);
    },
    parar() {
      ligado = false; clearTimeout(timer); clearTimeout(troca); clearInterval(relogio);
      if (document.fullscreenElement === ap) { try { document.exitFullscreen(); } catch (e) {} }
    },
    ir(i) { mostrar(i); },
  };
  if (ASSISTIR) { ap.classList.add("so-assistir"); SPOTT_AP.abrir(); acordar(); }
})();
