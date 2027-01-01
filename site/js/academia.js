/* ============================================================
   SPOTT | página da academia
   Uma página só para todas as academias: descobre qual academia
   mostrar (pelo endereço), aplica as cores dela e monta as seções.
   ============================================================ */
/* pasta do site (as páginas das academias ficam uma pasta abaixo) */
const SPOTT_BASE = document.currentScript.src.replace(/js\/academia\.js.*$/, "");
SPOTT.montar = function () {
  "use strict";
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  const DIAS_LONGOS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
  const DIAS_NOMES = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  const iso = (dt) => dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
  const BASE = SPOTT_BASE;

  /* Qual academia? spott.app/forja (pasta) ou academia.html?a=forja */
  const daPasta = location.pathname.split("/").filter(Boolean).slice(-2)[0];
  const id = window.SPOTT_ACADEMIA || new URLSearchParams(location.search).get("a") || daPasta;
  const A = SPOTT.academias[id];
  const varias = A.unidades.length > 1;
  let uni = A.unidades[0];
  let diaEscolhido = new Date().getDay();
  let filtroAula = "";

  /* ---------- perfil (visual) da página: clássico, leve, grafite, pôster ou mosaico ---------- */
  const PERFIS = { classico: "Clássico", leve: "Leve", grafite: "Grafite", poster: "Pôster", mosaico: "Mosaico" };
  const ANTIGOS = { impacto: "poster" }; // o Impacto saiu: quem tinha ele salvo passa para o Pôster
  const qual = (p) => (PERFIS[p] ? p : ANTIGOS[p]);
  const pedido = new URLSearchParams(location.search).get("perfil");
  const perfil = qual(pedido) || qual(A.perfil) || "classico";
  document.documentElement.classList.add("perfil-" + perfil);

  /* ---------- cores e textos da academia ---------- */
  const raiz = document.documentElement.style;
  const fundos = {
    classico: [A.cores.fundo, A.cores.fundo2, A.cores.suave],
    poster: [A.cores.principal, "#0A0A0A", "#FFFFFF"],
    mosaico: ["#E6E8EB", "#FFFFFF", "color-mix(in srgb, " + A.cores.principal + " 80%, #000)"],
    leve: ["#FFFFFF", "#FFFFFF", "color-mix(in srgb, " + A.cores.principal + " 78%, #000)"],
    grafite: ["#474C53", "#52575E", "color-mix(in srgb, " + A.cores.principal + " 22%, #fff)"]
  }[perfil];
  raiz.setProperty("--cor", A.cores.principal);
  raiz.setProperty("--fundo", fundos[0]);
  raiz.setProperty("--fundo2", fundos[1]);
  raiz.setProperty("--suave", fundos[2]);
  document.querySelector('meta[name="theme-color"]').setAttribute("content", fundos[0]);
  document.title = A.nome + " | " + A.slogan;
  const LOGO = A.logo ? BASE + "img/" + id + "/" + A.logo + ".jpg" : "";
  ["#sigla", "#sigla-rodape"].forEach((s) => {
    if (LOGO) { $(s).innerHTML = '<img src="' + LOGO + '" alt="">'; $(s).classList.add("com-logo"); }
    else $(s).textContent = A.sigla;
  });
  ["#nome-topo", "#nome", "#nome-rodape"].forEach((s) => { $(s).textContent = A.nome; });
  $("#rodape-direitos").textContent = "© " + new Date().getFullYear() + " " + A.nome;
  $("#slogan").textContent = A.slogan;
  if (A.capa) {
    $("#inicio").style.setProperty("--capa", 'url("' + BASE + "img/" + id + "/" + A.capa + '.jpg")');
    if (A.capaPosicao) $("#inicio").style.setProperty("--capa-pos", A.capaPosicao);
    if (A.capaBrilho) $("#inicio").style.setProperty("--capa-brilho", A.capaBrilho);
    $("#inicio").classList.add("com-capa");
  }
  $("#texto").textContent = A.texto;
  $("#ic-wpp").innerHTML = SPOTT.icone("whatsapp", 20);
  $(".folha-x").innerHTML = SPOTT.icone("fechar", 22);
  $("#insta").innerHTML = SPOTT.icone("instagram", 20) + "<span>@" + esc(A.instagram) + "</span>";
  /* seção de redes: Instagram e WhatsApp em destaque */
  $("#redes-titulo").textContent = "Acompanhe a " + A.nome;
  $("#ic-rede-insta").innerHTML = SPOTT.icone("instagram", 24);
  $("#ic-rede-wpp").innerHTML = SPOTT.icone("whatsapp", 24);
  $("#ic-rede-cam").innerHTML = SPOTT.icone("camera", 24);
  $("#ic-barra-cam").innerHTML = SPOTT.icone("camera", 26);
  if (A.fotoMoldura === false) { $("#rede-cam").hidden = true; $("#barra-cam").remove(); $(".barra-fixa").classList.add("sem-cam"); } // o painel pode desligar a foto com a moldura
  $("#ic-barra-insta").innerHTML = SPOTT.icone("instagram", 20);
  if (A.instagram) { $("#rede-insta-arroba").textContent = "@" + A.instagram; $("#barra-insta").setAttribute("aria-label", "Instagram @" + A.instagram); }
  else {
    $("#rede-insta").hidden = true; $("#insta").hidden = true;
    // sem Instagram, a barra de baixo volta a levar aos planos
    const b = $("#barra-insta"); b.innerHTML = "Ver planos"; delete b.dataset.acao; b.dataset.ir = "#planos"; b.removeAttribute("id");
  }
  if (SPOTT.demo) {
    ["#selo-demo", "#aviso-precos", "#aviso-fotos", "#aviso-depoimentos"].forEach((s) => { $(s).hidden = false; });
    $("#insta").removeAttribute("href");
  } else {
    $("#insta").href = "https://instagram.com/" + A.instagram;
  }

  const modalidadesTodas = Array.from(new Set(A.unidades.flatMap((u) => u.modalidades)));
  $("#fatos").innerHTML = [
    varias ? A.unidades.length + " unidades" : "1 unidade",
    modalidadesTodas.length + " modalidades",
    "Aula experimental grátis"
  ].map((f) => "<li>" + esc(f) + "</li>").join("");

  /* ---------- promoção (opcional, com data de início e fim) ---------- */
  // a academia pode ter várias promoções (ligadas ou não); vale a primeira ligada que está dentro das datas
  const PROMO = (() => {
    const hoje = iso(new Date());
    const lista = Array.isArray(A.promocoes) ? A.promocoes : (A.promocao ? [A.promocao] : []);
    return lista.find((p) => p && p.ativa && p.titulo && !(p.inicio && hoje < p.inicio) && !(p.fim && hoje > p.fim)) || null;
  })();
  if (PROMO) {
    const ate = PROMO.fim ? "até " + PROMO.fim.slice(8) + "/" + PROMO.fim.slice(5, 7) : "";
    document.body.classList.add("com-promo");
    $(".topo").insertAdjacentHTML("afterend", '<button type="button" class="faixa-promo" data-promo><span class="promo-selo">Promoção</span><b>' + esc(PROMO.titulo) + "</b>" + (ate ? "<small>" + ate + "</small>" : "") + "</button>");
    $("#lista-planos").insertAdjacentHTML("beforebegin", '<div class="promo-planos"><p class="promo-selo">Promoção ' + esc(ate) + "</p><h3>" + esc(PROMO.titulo) + "</h3>" +
      (PROMO.texto ? "<p>" + esc(PROMO.texto) + "</p>" : "") + '<button type="button" class="botao" data-promo>Quero aproveitar</button></div>');
  }

  /* ---------- eventos (opcional) ---------- */
  const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const hojeZero = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const chave = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const eventos = ((A.eventos && A.eventos.mostrar && A.eventos.lista) || []).map((e) => {
    let d;
    if (e.data) { const [y, m, dd] = e.data.split("-").map(Number); d = new Date(y, m - 1, dd); }
    else { d = hojeZero(); d.setDate(d.getDate() + (e.daqui || 0)); }
    return Object.assign({}, e, { dia: d });
  }).filter((e) => e.dia >= hojeZero()).sort((a, b) => a.dia - b.dia);

  if (eventos.length) {
    const prox = eventos[0];
    const quando = chave(prox.dia) === chave(hojeZero()) ? "hoje" : prox.dia.getDate() + " de " + MESES[prox.dia.getMonth()];
    $("#fatos").insertAdjacentHTML("beforeend",
      '<li class="fato-evento"><a href="#eventos">' + SPOTT.icone("calendario", 14) + "<span>Próximo evento: " + esc(quando) + "</span></a></li>");
  }

  /* ---------- horário: aberto agora? ---------- */
  const min = (h) => { const [a, b] = h.split(":").map(Number); return a * 60 + b; };
  /* horário de um dia de verdade: feriados e dias especiais (excecoes) vencem o horário da semana */
  function horarioDe(u, dt) {
    const ex = (u.excecoes || []).find((x) => x.data === iso(dt));
    if (ex) return ex.fechado ? { fechado: true, motivo: ex.motivo || "Dia especial" } : { abre: ex.abre, fecha: ex.fecha, especial: true, motivo: ex.motivo || "Horário especial" };
    return u.horarios.find((h) => h.dias.includes(dt.getDay())) || null;
  }
  const abertoNo = (h) => h && !h.fechado;
  function situacao(u) {
    const agora = new Date(), m = agora.getHours() * 60 + agora.getMinutes();
    const hoje = horarioDe(u, agora);
    if (abertoNo(hoje) && m >= min(hoje.abre) && m < min(hoje.fecha)) return { aberto: true, texto: "Aberta agora | fecha às " + hora(hoje.fecha) + (hoje.especial ? " (" + hoje.motivo + ")" : "") };
    // próxima abertura
    for (let i = 0; i < 15; i++) {
      const dt = new Date(agora); dt.setDate(dt.getDate() + i);
      const h = horarioDe(u, dt);
      if (abertoNo(h) && (i > 0 || m < min(h.abre))) return { aberto: false, texto: (hoje && hoje.fechado ? "Fechada hoje (" + hoje.motivo + ")" : "Fechada agora") + " | abre " + (i === 0 ? "hoje" : i === 1 ? "amanhã" : DIAS_LONGOS[dt.getDay()]) + " às " + hora(h.abre) };
    }
    return { aberto: false, texto: "Fechada agora" };
  }
  /* datas especiais dos próximos 30 dias, para avisar no cartão da unidade */
  function proximasEspeciais(u) {
    const hoje = iso(new Date()), limite = new Date(); limite.setDate(limite.getDate() + 30);
    return (u.excecoes || []).filter((x) => x.data >= hoje && x.data <= iso(limite)).sort((a, b) => a.data.localeCompare(b.data));
  }
  const faixa = (h) => hora(h.abre) + " às " + hora(h.fecha);
  /* o tipo da data especial sai do motivo que a academia escreveu: feriado, manutenção ou aviso */
  function tipoMotivo(motivo) {
    const t = (motivo || "").toLowerCase();
    if (/manuten|reforma|obra|limpeza|dedetiza|pintura|conserto|instala/.test(t)) return { nome: "Manutenção", icone: "ferramenta", cls: "manutencao" };
    if (/natal|ano novo|feriado|carnaval|p[aá]scoa|tiradentes|independ|finados|proclama|corpus|consci|trabalh|aparecida|santa|v[eé]spera|anivers[aá]rio da cidade/.test(t)) return { nome: "Feriado", icone: "calendario", cls: "feriado" };
    return { nome: "Aviso", icone: "alerta", cls: "aviso" };
  }
  const DIAS_CURTOS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  const diaData = (isoData) => { const [a, m, d] = isoData.split("-").map(Number); const dt = new Date(a, m - 1, d); return DIAS_CURTOS[dt.getDay()] + ", " + isoData.slice(8) + "/" + isoData.slice(5, 7); };
  // "06:30" vira "6h30"; "24:00" (fecha à meia noite) vira "00h"
  const hora = (h) => { if (h === "24:00") return "00h"; const [a, b] = h.split(":"); return Number(a) + "h" + (b === "00" ? "" : b); };

  /* ---------- unidades ---------- */
  $("#titulo-unidades").textContent = varias ? "Unidades" : "Onde fica";
  function desenharChips() {
    $("#chips-unidades").hidden = !varias;
    $("#chips-unidades").innerHTML = A.unidades.map((u) =>
      '<button type="button" role="tab" data-uni="' + u.id + '" aria-selected="' + (u === uni) + '">' + esc(u.nome) + "</button>").join("");
  }
  function desenharUnidade() {
    const s = situacao(uni);
    $("#unidade").innerHTML =
      (uni.foto ? '<div class="uni-foto"><img src="' + BASE + "img/" + id + "/" + uni.foto + '.jpg" alt="' + esc((varias ? "Unidade " : "") + uni.nome) + '" width="1152" height="864">' +
        (varias ? "<h3>" + esc(uni.nome) + "</h3>" : "") + "</div>" : (varias ? "<h3>" + esc(uni.nome) + "</h3>" : "")) +
      (uni.sobre ? '<p class="sobre">' + esc(uni.sobre) + "</p>" : "") +
      '<p class="situacao ' + (s.aberto ? "aberta" : "fechada") + '"><i></i>' + esc(s.texto) + "</p>" +
      '<div class="local"><span class="local-icone">' + SPOTT.icone("mapa", 20) + "</span><p><b>" + esc(uni.endereco) + "</b><small>" + esc(A.cidade) + "</small></p></div>" +
      '<div class="funcionamento"><p class="func-titulo">' + SPOTT.icone("relogio", 16) + "Horário de funcionamento</p><dl>" +
        uni.horarios.map((h) => "<div><dt>" + esc(h.rotulo) + "</dt><dd>" + faixa(h) + "</dd></div>").join("") + "</dl>" +
        (proximasEspeciais(uni).length ? '<p class="esp-titulo">' + SPOTT.icone("alerta", 15) + "Datas com horário diferente</p>" +
          '<ul class="datas-especiais">' + proximasEspeciais(uni).map((x) => {
            const tp = tipoMotivo(x.motivo);
            return '<li class="esp-item ' + tp.cls + (x.fechado ? " fechado" : " horario") + '"><span class="esp-icone">' + SPOTT.icone(tp.icone, 18) + "</span>" +
              "<span class=\"esp-txt\"><b>" + diaData(x.data) + "</b><small>" + tp.nome + " | " + esc(x.motivo || "Dia especial") + "</small></span>" +
              '<em class="esp-estado">' + (x.fechado ? "Fechada" : hora(x.abre) + " às " + hora(x.fecha)) + "</em></li>";
          }).join("") + "</ul>" : "") + "</div>" +
      '<div class="unidade-acoes">' +
        '<button class="botao contorno" type="button" data-acao="rota">' + SPOTT.icone("mapa", 18) + "Ver rota</button>" +
        '<button class="botao principal" type="button" data-acao="whatsapp">' + SPOTT.icone("whatsapp", 18) + "WhatsApp</button>" +
      "</div>";
  }

  /* ---------- modalidades (da unidade escolhida) ---------- */
  function desenharModalidades() {
    $("#lista-modalidades").innerHTML = uni.modalidades.map((m) =>
      '<button class="modalidade" type="button" data-mod="' + m + '" aria-label="' + esc(SPOTT.modalidades[m]) + ': ver detalhes">' +
      SPOTT.icone(m, 26) + "<span>" + esc(SPOTT.modalidades[m]) + '</span><i class="mais" aria-hidden="true">+</i></button>').join("");
  }

  /* Detalhes da modalidade: o que a academia oferece, onde e quando */
  const AULAS_DA = { funcional: /funcional|treino em grupo/i, hiit: /hiit/i, spinning: /spinning/i, lutas: /muay|luta/i, danca: /dança|zumba|ritmos/i,
    pilates: /pilates/i, mobilidade: /mobilidade|alongamento/i, corrida: /corrida/i, cross: /cross/i, boxe: /boxe/i, jiujitsu: /jiu/i,
    localizada: /localizada/i, gluteos: /glúteo/i, yoga: /yoga/i, natacao: /natação/i, hidro: /hidro/i, kids: /kids|infantil/i, melhoridade: /melhor idade|terceira idade/i };
  function detalhesModalidade(m) {
    const nome = SPOTT.modalidades[m];
    const texto = (A.sobreModalidades && A.sobreModalidades[m]) || "";
    const onde = A.unidades.filter((u) => u.modalidades.includes(m)).map((u) => u.nome);
    let quando = "";
    if (m === "musculacao" || m === "cardio" || m === "recuperacao") {
      quando = "<p>Liberado durante todo o horário de treino" + (varias ? " da unidade " + esc(uni.nome) : "") + ":</p><ul class='lista-horas'>" +
        uni.horarios.map((h) => "<li><span>" + esc(h.rotulo) + "</span><b>" + faixa(h) + "</b></li>").join("") + "</ul>";
    } else if (AULAS_DA[m]) {
      const g = (A.grade && A.grade[uni.id]) || {};
      const linhas = [1, 2, 3, 4, 5, 6, 0].map((d) => {
        const hs = (g[d] || []).filter(([, n]) => AULAS_DA[m].test(n)).map(([h]) => hora(h));
        return hs.length ? "<li><span>" + DIAS_NOMES[d] + "</span><b>" + hs.join(" | ") + "</b></li>" : "";
      }).join("");
      quando = linhas ? "<p>Aulas" + (varias ? " na unidade " + esc(uni.nome) : "") + ":</p><ul class='lista-horas'>" + linhas + "</ul>"
        : "<p>Sem turmas desta aula" + (varias ? " na unidade " + esc(uni.nome) : "") + " nesta semana. Fale com a academia para saber das próximas.</p>";
    }
    abrirFolha(
      '<div class="mod-topo">' + SPOTT.icone(m, 30) + '<div><p class="folha-rotulo">Modalidade</p><h2 id="folha-titulo">' + esc(nome) + "</h2></div></div>" +
      (texto ? '<p class="mod-texto">' + esc(texto) + "</p>" : "") +
      (varias ? '<p class="mod-onde">' + SPOTT.icone("mapa", 16) + "<span>Disponível em: " + esc(onde.join(", ")) + "</span></p>" : "") +
      '<div class="mod-quando">' + quando + "</div>" +
      '<button class="botao principal grande" type="button" data-acao="aula" data-aula="' + esc(nome) + '">Experimentar ' + esc(nome.toLowerCase() === "hiit" ? "o HIIT" : nome.toLowerCase()) + " grátis</button>");
  }

  /* ---------- horário de treino (musculação): o dia de hoje e a semana por períodos ---------- */
  const temMusculacao = () => uni.modalidades.includes("musculacao");
  const duracao = (m) => { const h = Math.floor(m / 60), r = m % 60; return h ? h + "h" + (r ? String(r).padStart(2, "0") : "") : r + " min"; };

  function desenharHorario() {
    $("#horario").hidden = !temMusculacao();
    if (!temMusculacao()) return;
    const agora = new Date(), d = agora.getDay(), m = agora.getHours() * 60 + agora.getMinutes();
    const hoje = (() => { const h = horarioDe(uni, agora); return abertoNo(h) ? h : null; })();
    const especialHoje = horarioDe(uni, agora);
    $("#sub-horario").textContent = "Musculação e cardio liberados durante todo o horário" + (varias ? " da unidade " + uni.nome : "") + ".";

    // cartão do dia
    let estado = "Fechada hoje", aberto = false;
    if (hoje) {
      if (m < min(hoje.abre)) estado = "Abre em " + duracao(min(hoje.abre) - m);
      else if (m < min(hoje.fecha)) { aberto = true; estado = "Aberta agora | fecha em " + duracao(min(hoje.fecha) - m); }
      else estado = "Já fechou hoje | " + situacao(uni).texto.replace("Fechada agora | ", "");
    }
    $("#hoje-card").innerHTML =
      '<p class="hoje-rotulo">Hoje | ' + DIAS_LONGOS[d] + (especialHoje && (especialHoje.fechado || especialHoje.especial) ? " | " + esc(especialHoje.motivo) : "") + "</p>" +
      '<p class="hoje-faixa">' + (hoje ? faixa(hoje) : "Fechada") + "</p>" +
      '<p class="situacao ' + (aberto ? "aberta" : "fechada") + '"><i></i>' + esc(estado) + "</p>";

    // semana: uma linha por dia, com a barra indo de quando abre até quando fecha
    const ordem = [1, 2, 3, 4, 5, 6, 0];
    const ini = Math.floor(Math.min(...uni.horarios.map((h) => min(h.abre))) / 60) * 60;
    const fim = Math.ceil(Math.max(...uni.horarios.map((h) => min(h.fecha))) / 60) * 60;
    const pos = (m) => ((m - ini) / (fim - ini)) * 100;
    const marcas = [ini];
    for (let h = Math.ceil(ini / 60 / 6) * 6; h * 60 < fim; h += 6) if (h * 60 - ini >= 180 && fim - h * 60 >= 180) marcas.push(h * 60); // sem marcas coladas
    marcas.push(fim);
    $("#escala-horas").innerHTML = '<span></span><div class="escala-trilho">' +
      marcas.map((m) => '<em style="left:' + pos(m).toFixed(2) + '%">' + (m === 1440 ? "00h" : m / 60 + "h") + "</em>").join("") + "</div>";
    const segunda = new Date(agora); segunda.setHours(0, 0, 0, 0); segunda.setDate(segunda.getDate() - ((d + 6) % 7));
    $("#semana").innerHTML = ordem.map((dia, i) => {
      const data = new Date(segunda); data.setDate(segunda.getDate() + i);
      const hd = horarioDe(uni, data), esp = hd && (hd.fechado || hd.especial) ? hd : null;
      const h = abertoNo(hd) ? hd : null;
      const ehHoje = dia === d;
      let barra;
      if (!h) barra = esp
        ? '<div class="trilho fechado fechado-especial"><span class="fechado-txt">' + SPOTT.icone(tipoMotivo(esp.motivo).icone, 14) + "Fechada | " + esc(esp.motivo) + " (" + String(data.getDate()).padStart(2, "0") + "/" + String(data.getMonth() + 1).padStart(2, "0") + ")</span></div>"
        : '<div class="trilho fechado"><span class="fechado-txt">Fechada</span></div>';
      else {
        const a = pos(min(h.abre)), largura = pos(min(h.fecha)) - a;
        const curta = largura < 36;
        const agoraMarca = ehHoje && m >= ini && m <= fim
          ? '<i class="agora" style="left:' + pos(m).toFixed(2) + '%"><b>agora</b></i>' : "";
        barra = '<div class="trilho"><span class="faixa' + (curta ? " curta" : "") + '" style="left:' + a.toFixed(2) + "%;width:" + largura.toFixed(2) + '%">' +
          (curta ? "" : "<small>" + hora(h.abre) + "</small><small>" + hora(h.fecha) + "</small>") + "</span>" +
          (curta ? '<small class="ao-lado" style="left:calc(' + (a + largura).toFixed(2) + '% + 6px)">' + faixa(h) + "</small>" : "") +
          agoraMarca + "</div>";
      }
      return '<li class="' + (ehHoje ? "hoje" : "") + (esp ? " especial" : "") + '"><span class="dia-nome">' + DIAS_NOMES[dia] + (ehHoje ? '<span class="selo-hoje">hoje</span>' : "") +
        (esp ? '<small class="motivo">' + tipoMotivo(esp.motivo).nome + "</small>" : "") + "</span>" +
        barra + '<span class="so-leitor">' + (h ? faixa(h) : "Fechada") + "</span></li>";
    }).join("");
    // aviso claro quando a semana tem feriado, manutenção ou horário diferente
    const especiaisSemana = ordem.map((dia, i) => { const dt = new Date(segunda); dt.setDate(segunda.getDate() + i); const hd = horarioDe(uni, dt); return hd && (hd.fechado || hd.especial) ? { dt: dt, hd: hd } : null; }).filter(Boolean);
    const avisoAntigo = $("#aviso-semana"); if (avisoAntigo) avisoAntigo.remove();
    if (especiaisSemana.length) $("#semana").insertAdjacentHTML("beforebegin", '<div class="aviso-semana" id="aviso-semana">' + SPOTT.icone("alerta", 18) +
      "<p><b>Esta semana tem horário diferente.</b> " + especiaisSemana.map((x) => DIAS_LONGOS[x.dt.getDay()] + ", " + String(x.dt.getDate()).padStart(2, "0") + "/" + String(x.dt.getMonth() + 1).padStart(2, "0") + ": " +
        (x.hd.fechado ? "fechada" : faixa(x.hd)) + " (" + esc(x.hd.motivo) + ")").join("; ") + ".</p></div>");
    $("#nota-pico").hidden = !A.pico;
    if (A.pico) $("#nota-pico").innerHTML =
      '<span class="pico-rotulo">Horários de pico</span>' +
      '<strong class="pico-horas">' + esc(A.pico.horas) + "</strong>" +
      '<span class="pico-texto">São os momentos em que a academia costuma ficar mais cheia, com mais gente esperando pelos aparelhos.' +
      (A.pico.dica ? " " + esc(A.pico.dica) : "") + "</span>";
  }

  function desenharAulas() {
    const g = (A.grade && A.grade[uni.id]) || {};
    $("#titulo-aulas").textContent = temMusculacao() ? "Aulas coletivas" : "Grade de aulas";
    $("#sub-aulas").textContent = (varias ? "Aulas da unidade " + uni.nome + ". " : "") + "Escolha o dia e veja as turmas.";
    const ordem = [1, 2, 3, 4, 5, 6, 0];
    const hoje = new Date().getDay();
    $("#dias").innerHTML = ordem.map((d) =>
      '<button type="button" role="tab" data-dia="' + d + '" aria-selected="' + (d === diaEscolhido) + '" class="' + (g[d] ? "" : "vazio") + (d === hoje ? " hoje" : "") + '">' +
      DIAS[d] + (d === hoje ? "<small>hoje</small>" : "") + "</button>").join("");
    // turmas por público e nível (opcional): etiquetas na aula e filtro acima da grade
    const EXT = A.extras || (SPOTT.academias && SPOTT.academias[id] && SPOTT.academias[id].extras) || {};
    const TURMAS = (EXT.turmas && EXT.turmas.ligado && EXT.turmas.lista) || [];
    const turma = (nome) => TURMAS.find((t) => String(t.aula || "").toLowerCase() === String(nome).toLowerCase());
    const etiquetas = (nome) => { const t = turma(nome); return t ? [t.publico, t.nivel].filter(Boolean) : []; };
    const todasEtiq = Array.from(new Set(Object.values(g).flat().flatMap(([, nome]) => etiquetas(nome))));
    const comFiltro = !!(EXT.turmas && EXT.turmas.filtro) && todasEtiq.length > 0;
    if (!todasEtiq.includes(filtroAula)) filtroAula = "";
    const filtroEl = $("#filtro-aulas");
    if (comFiltro) {
      const html = '<div class="chips filtro-aulas" id="filtro-aulas" role="group" aria-label="Filtrar turmas">' + ["", ...todasEtiq].map((f) =>
        '<button type="button" data-filtro="' + esc(f) + '" aria-pressed="' + (f === filtroAula) + '" aria-selected="' + (f === filtroAula) + '">' + (f ? esc(f) : "Todas") + "</button>").join("") + "</div>";
      if (filtroEl) filtroEl.outerHTML = html; else $("#dias").insertAdjacentHTML("afterend", html);
    } else if (filtroEl) filtroEl.remove();
    const aulas = (g[diaEscolhido] || []).filter(([, nome]) => !filtroAula || etiquetas(nome).includes(filtroAula));
    $("#grade").innerHTML = aulas.length
      ? aulas.map(([h, nome]) => '<li><b>' + hora(h) + "</b><span>" + esc(nome) + (etiquetas(nome).length ? '<span class="etiquetas">' + etiquetas(nome).map((e) => "<em>" + esc(e) + "</em>").join("") + "</span>" : "") +
        '</span><button type="button" class="link-aula" data-acao="aula" data-aula="' + esc(nome) + '" data-hora="' + h + '">Experimentar</button></li>').join("")
      : '<li class="sem-aula">' + (filtroAula ? "Sem turmas " + esc(filtroAula.toLowerCase()) + " neste dia." : "Sem aulas coletivas neste dia." + (temMusculacao() ? " A musculação segue o horário de treino." : "")) + "</li>";
  }

  /* ---------- planos ---------- */
  function desenharPlanos() {
    const lista = A.planos[uni.planos] || [];
    $("#sub-planos").textContent = varias ? "Planos da unidade " + uni.nome + "." : "Escolha o plano que cabe na sua rotina.";
    $("#lista-planos").innerHTML = lista.map((p) => {
      const grupo = Number(p.grupo) >= 2 ? Number(p.grupo) : 0;
      // plano em grupo: o preço é do grupo todo, e a página mostra quanto sai por pessoa
      const porPessoa = grupo ? (Number(String(p.preco).replace(",", ".")) / grupo).toFixed(2).replace(".", ",") : "";
      return '<article class="plano' + (p.destaque ? " destaque" : "") + (grupo ? " em-grupo" : "") + '">' +
      (p.destaque ? '<p class="tag">Mais escolhido</p>' : "") +
      "<h3>" + esc(p.nome) + "</h3>" +
      (grupo ? '<p class="grupo-selo">' + SPOTT.icone("pessoas", 16) + "Plano em grupo | " + grupo + " pessoas</p>" : "") +
      '<p class="preco"><small class="moeda">R$</small><b>' + esc(p.preco.split(",")[0]) + '</b><small class="centavos">,' + esc(p.preco.split(",")[1] || "00") + '</small><small class="mes">/mês' + (grupo ? " para o grupo" : "") + "</small></p>" +
      (grupo ? '<p class="por-pessoa">Sai <b>R$ ' + esc(porPessoa) + "</b> por pessoa</p>" : "") +
      '<p class="obs">' + esc(p.obs) + "</p>" +
      (p.economia ? '<p class="economia">' + esc(p.economia) + "</p>" : "") +
      '<p class="inclui">O que está incluso</p>' +
      "<ul>" + p.itens.map((i) => '<li><span class="ok">' + SPOTT.icone("check", 13) + "</span>" + esc(i) + "</li>").join("") + "</ul>" +
      '<button class="botao ' + (p.destaque ? "principal" : "contorno") + '" type="button" data-acao="plano" data-plano="' + esc(p.nome) + '"' + (grupo ? ' data-grupo="' + grupo + '"' : "") + ">" + (grupo ? "Quero para o meu grupo" : "Quero este plano") + "</button>" +
      "</article>"; }).join("");
  }

  /* ---------- estrutura, depoimentos, perguntas ---------- */
  /* Fotos: img/<academia>/<nome>.jpg. Enquanto o arquivo não existir, aparece um espaço reservado. */
  $("#fotos").innerHTML = A.estrutura.map((f, i) =>
    '<figure class="foto"><button class="quadro" type="button" data-ver="' + i + '" aria-label="Ampliar foto: ' + esc(f.titulo) + '"><img src="' + BASE + "img/" + id + "/" + f.imagem + '.jpg" alt="' + esc(f.titulo) + '" decoding="async" width="1200" height="900">' +
    '<span class="reservado">' + SPOTT.icone("camera", 30) + "<small>Foto em breve</small></span>" +
    '<span class="contador">' + (i + 1) + " / " + A.estrutura.length + "</span></button><figcaption>" + esc(f.titulo) + "</figcaption></figure>").join("");
  // aceita .jpg, .png ou .webp; se nenhum existir, fica o espaço reservado
  $$("#fotos img").forEach((img) => {
    const outros = [".png", ".webp"];
    const tentar = () => {
      const prox = outros.shift();
      if (prox) img.src = img.src.replace(/\.(jpg|png|webp)$/, prox);
      else img.closest(".foto").classList.add("sem-foto");
    };
    img.addEventListener("error", tentar);
    if (img.complete && !img.naturalWidth && img.src) tentar();
  });
  $("#lista-depoimentos").innerHTML = A.depoimentos.map((d) =>
    '<blockquote class="depoimento">' + SPOTT.icone("aspas", 22) + "<p>" + esc(d.texto) + "</p><footer><b>" + esc(d.nome) + "</b> | " + esc(d.unidade) +
    (SPOTT.demo ? ' <span class="exemplo">exemplo</span>' : "") + "</footer></blockquote>").join("");
  $("#perguntas").innerHTML = A.perguntas.map(([p, r]) => "<details><summary>" + esc(p) + "</summary><p>" + esc(r) + "</p></details>").join("");

  /* Calendário de eventos */
  let mesVisto = new Date(), diaVisto = null;
  mesVisto.setDate(1);
  function desenharEventos() {
    $("#eventos").hidden = !eventos.length;
    if (!eventos.length) return;
    $("#aviso-eventos").hidden = !SPOTT.demo;
    const ano = mesVisto.getFullYear(), mes = mesVisto.getMonth();
    const marcados = new Set(eventos.map((e) => chave(e.dia)));
    const primeiro = new Date(ano, mes, 1).getDay(), total = new Date(ano, mes + 1, 0).getDate();
    const hoje = chave(hojeZero());
    const atual = new Date(); atual.setDate(1); atual.setHours(0, 0, 0, 0);
    const podeVoltar = new Date(ano, mes, 1) > atual;
    let dias = "";
    for (let i = 0; i < primeiro; i++) dias += "<span></span>";
    for (let d = 1; d <= total; d++) {
      const k = chave(new Date(ano, mes, d));
      const classes = [marcados.has(k) ? "tem" : "", k === hoje ? "hoje" : "", k === diaVisto ? "escolhido" : "", k < hoje ? "passou" : ""].join(" ").trim();
      dias += marcados.has(k)
        ? '<button type="button" class="' + classes + '" data-cal-dia="' + k + '" aria-label="' + d + " de " + MESES[mes] + ', com evento">' + d + "</button>"
        : '<span class="' + classes + '">' + d + "</span>";
    }
    $("#calendario").innerHTML =
      '<div class="cal-topo"><button type="button" class="cal-nav ant" data-cal-mes="-1" aria-label="Mês anterior"' + (podeVoltar ? "" : " disabled") + ">" + SPOTT.icone("seta", 18) + "</button>" +
      "<b>" + MESES[mes].charAt(0).toUpperCase() + MESES[mes].slice(1) + " de " + ano + "</b>" +
      '<button type="button" class="cal-nav" data-cal-mes="1" aria-label="Próximo mês">' + SPOTT.icone("seta", 18) + "</button></div>" +
      '<div class="cal-semana">' + ["D", "S", "T", "Q", "Q", "S", "S"].map((l) => "<span>" + l + "</span>").join("") + "</div>" +
      '<div class="cal-dias">' + dias + "</div>";
    const lista = diaVisto ? eventos.filter((e) => chave(e.dia) === diaVisto) : eventos.slice(0, 2); // de 2 em 2: quando um passa, entra o próximo
    $("#eventos-titulo").textContent = diaVisto ? "Eventos do dia " + Number(diaVisto.slice(8)) + " de " + MESES[Number(diaVisto.slice(5, 7)) - 1] : "Próximos eventos";
    $("#eventos-lista").innerHTML = lista.map((e) =>
      '<article class="evento"><div class="evento-lado"><div class="evento-data"><b>' + e.dia.getDate() + "</b><span>" + MESES[e.dia.getMonth()].slice(0, 3) + "</span></div>" +
      (LOGO ? '<img class="evento-logo" src="' + LOGO + '" alt="' + esc(A.nome) + '">' : "") + "</div>" +
      '<div class="evento-info"><h4>' + esc(e.titulo) + "</h4>" +
      '<p class="evento-quando">' + DIAS_NOMES[e.dia.getDay()] + (e.hora ? " | " + hora(e.hora) : "") + (e.unidade ? " | " + esc(e.unidade) : "") + "</p>" +
      (e.texto ? '<p class="evento-texto">' + esc(e.texto) + "</p>" : "") +
      '<button class="botao" type="button" data-acao="evento" data-evento="' + esc(e.titulo) + '" data-quando="' + e.dia.getDate() + " de " + MESES[e.dia.getMonth()] + '">Quero participar</button></div></article>').join("");
  }

  /* Cartão de apresentação: tocar no logo ou no nome do topo */
  const LOGO_COMPLETA = A.logoCompleta ? BASE + "img/" + id + "/" + A.logoCompleta + ".jpg" : "";
  function abrirPerfil() {
    const prox = eventos[0];
    const evento = prox
      ? '<div class="perfil-evento"><p class="perfil-evento-rotulo">' + SPOTT.icone("calendario", 14) + "Próximo evento</p>" +
        '<div class="perfil-evento-corpo"><div class="evento-data"><b>' + prox.dia.getDate() + "</b><span>" + MESES[prox.dia.getMonth()].slice(0, 3) + "</span></div>" +
        "<div><h3>" + esc(prox.titulo) + "</h3><p class=\"evento-quando\">" + DIAS_NOMES[prox.dia.getDay()] + (prox.hora ? " | " + hora(prox.hora) : "") + (prox.unidade ? " | " + esc(prox.unidade) : "") + "</p>" +
        (prox.texto ? '<p class="perfil-evento-texto">' + esc(prox.texto) + "</p>" : "") + "</div></div>" +
        '<div class="perfil-acoes"><button class="botao" type="button" data-perfil-eventos>Ver eventos</button>' +
        '<button class="botao perfil-participar" type="button" data-acao="evento" data-evento="' + esc(prox.titulo) + '" data-quando="' + prox.dia.getDate() + " de " + MESES[prox.dia.getMonth()] + '">Quero participar</button></div></div>'
      : "";
    $("#perfil-conteudo").innerHTML =
      (LOGO_COMPLETA ? '<img class="perfil-logo" src="' + LOGO_COMPLETA + '" alt="Logo da ' + esc(A.nome) + '">' : '<span class="sigla perfil-sigla">' + esc(A.sigla) + "</span>") +
      '<h2 id="perfil-nome">' + esc(A.nome) + "</h2>" +
      '<p class="perfil-texto">' + esc(A.texto) + "</p>" +
      evento +
      '<div class="perfil-redes"><button class="botao grande perfil-wpp" type="button" data-acao="whatsapp">' + SPOTT.icone("whatsapp", 20) + "Falar no WhatsApp</button>" +
      (A.instagram ? '<button class="botao grande perfil-insta" type="button" data-acao="instagram" aria-label="Instagram @' + esc(A.instagram) + '">' + SPOTT.icone("instagram", 20) + "@" + esc(A.instagram) + "</button>" : "") + "</div>";
    const caixa = $("#perfil");
    caixa.classList.remove("fechando");
    caixa.hidden = false;
    document.body.classList.add("travado");
    $(".perfil-x").focus();
  }
  let repassando = false; // ação tocada dentro do cartão é repassada depois que ele fecha
  function fecharPerfil(depois) {
    const caixa = $("#perfil");
    if (caixa.hidden) return;
    caixa.classList.add("fechando");
    setTimeout(() => { caixa.hidden = true; caixa.classList.remove("fechando"); document.body.classList.remove("travado"); if (depois) depois(); },
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 200);
  }
  $(".perfil-x").innerHTML = SPOTT.icone("fechar", 22);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#perfil").hidden) fecharPerfil(); });

  /* Botão do canto superior direito: a academia escolhe qual ação ele faz */
  (function botaoTopo() {
    // padrão: Ver planos (a aula grátis já fica em destaque no início da página)
    const b = $("#botao-topo"), tipo = A.botaoTopo || "planos";
    const opcoes = { planos: ["Ver planos", { ir: "#planos" }], eventos: ["Eventos", { ir: "#eventos" }], rota: ["Ver rota", { acao: "rota" }] };
    const [rotulo, alvo] = (tipo === "eventos" && !eventos.length) ? opcoes.planos : (opcoes[tipo] || opcoes.planos);
    b.textContent = rotulo;
    delete b.dataset.acao; delete b.dataset.ir;
    if (alvo.acao) b.dataset.acao = alvo.acao; else b.dataset.ir = alvo.ir;
  })();

  /* Visor de fotos em tela cheia: arrasta para o lado, setas e Esc para fechar */
  let fotoAtual = 0;
  function abrirVisor(i) {
    const fotos = $$("#fotos .foto:not(.sem-foto) img");
    if (!fotos.length) return;
    $("#visor-lista").innerHTML = fotos.map((img) =>
      '<figure><img src="' + img.currentSrc + '" alt="' + esc(img.alt) + '"><figcaption>' + esc(img.alt) + "</figcaption></figure>").join("");
    $("#visor").hidden = false;
    document.body.classList.add("travado");
    const lista = $("#visor-lista");
    fotoAtual = Math.min(i, fotos.length - 1);
    lista.scrollLeft = fotoAtual * lista.clientWidth;
    contarVisor();
    $("#visor .visor-x").focus();
  }
  function contarVisor() {
    const lista = $("#visor-lista"), total = lista.children.length;
    fotoAtual = Math.round(lista.scrollLeft / Math.max(1, lista.clientWidth));
    $("#visor-conta").textContent = (fotoAtual + 1) + " / " + total;
    $("#visor .ant").disabled = fotoAtual === 0;
    $("#visor .prox").disabled = fotoAtual >= total - 1;
  }
  function fecharVisor() { $("#visor").hidden = true; document.body.classList.remove("travado"); }
  $("#visor-lista").addEventListener("scroll", contarVisor, { passive: true });
  $("#visor .visor-x").innerHTML = SPOTT.icone("fechar", 22);
  $("#visor .ant").innerHTML = SPOTT.icone("seta", 22);
  $("#visor .prox").innerHTML = SPOTT.icone("seta", 22);
  document.addEventListener("keydown", (e) => {
    if ($("#visor").hidden) return;
    if (e.key === "Escape") fecharVisor();
    if (e.key === "ArrowRight") $("#visor .prox").click();
    if (e.key === "ArrowLeft") $("#visor .ant").click();
  });

  /* ---------- recursos extras (versão 29): cada um liga ou desliga no painel ---------- */
  // professores, primeira aula, comodidades e benefícios, nota no Google, números, diária,
  // lotação por horário e turmas por público e nível (com filtro na grade de aulas)
  // academias de exemplo ainda sem extras salvos no banco usam os extras de exemplo
  const EX = A.extras || (SPOTT.academias && SPOTT.academias[id] && SPOTT.academias[id].extras) || {};
  const ligado = (k) => !!(EX[k] && EX[k].ligado);
  const exemplo = SPOTT.demo ? '<span class="ex-exemplo">exemplo</span>' : "";
  const secao = (idSec, titulo, sub, corpo, aviso) => '<section class="bloco extra" id="' + idSec + '"><h2>' + titulo + "</h2>" + (sub ? '<p class="sub">' + sub + "</p>" : "") + corpo +
    (aviso && SPOTT.demo ? '<p class="aviso">' + aviso + "</p>" : "") + "</section>";
  const COMODIDADES = SPOTT.comodidades || {}, BENEFICIOS = SPOTT.beneficios || {};
  if (ligado("avaliacao") && EX.avaliacao.nota) {
    const av = EX.avaliacao;
    const miolo = '<span class="nota-estrelas" aria-hidden="true">★</span><b>' + esc(av.nota) + "</b><span>no Google" + (av.total ? " | " + esc(av.total) + " avaliações" : "") + "</span>" + exemplo;
    const link = /^https:\/\//.test(av.link || "") && !SPOTT.demo;
    $("#fatos").insertAdjacentHTML("afterend", link
      ? '<a class="nota-google" href="' + esc(av.link) + '" target="_blank" rel="noopener">' + miolo + "</a>"
      : (SPOTT.demo ? '<button type="button" class="nota-google" data-acao="google">' + miolo + "</button>" : '<p class="nota-google">' + miolo + "</p>"));
  }
  const depois = (alvo, html) => { const el = $(alvo); if (el) el.insertAdjacentHTML("afterend", html); };
  if (ligado("comodidades") && ((EX.comodidades.lista || []).length || (EX.comodidades.beneficios || []).length)) {
    const c = EX.comodidades;
    depois("#unidades", secao("comodidades", "Comodidades", "O que a academia oferece além dos treinos.",
      '<ul class="comodidades">' + (c.lista || []).filter((k) => COMODIDADES[k]).map((k) => "<li>" + esc(COMODIDADES[k]) + "</li>").join("") + "</ul>" +
      ((c.beneficios || []).length ? '<div class="beneficios"><p>Aceitamos</p>' + c.beneficios.filter((k) => BENEFICIOS[k]).map((k) => '<span class="beneficio b-' + k + '">' + BENEFICIOS[k] + "</span>").join("") +
        (c.obsBeneficios ? "<small>" + esc(c.obsBeneficios) + "</small>" : "") + "</div>" : "")));
  }
  if (ligado("numeros") && (EX.numeros.lista || []).length) {
    depois("#modalidades", secao("numeros", "A academia em números", "", '<ul class="numeros">' + EX.numeros.lista.slice(0, 4).map((n) =>
      "<li><b>" + esc(n.valor) + "</b><span>" + esc(n.rotulo) + "</span></li>").join("") + "</ul>", "Números de exemplo. Na página real entram os números da própria academia."));
  }
  if (ligado("primeiraAula") && (EX.primeiraAula.itens || []).length) {
    depois("#aulas", secao("primeira-aula", "Sua primeira aula", EX.primeiraAula.texto ? esc(EX.primeiraAula.texto) : "Não precisa ter experiência. O professor acompanha você do começo ao fim.",
      '<ol class="primeira">' + EX.primeiraAula.itens.map((t) => "<li>" + esc(t) + "</li>").join("") + "</ol>" +
      '<button class="botao principal grande" type="button" data-acao="aula">Agendar aula experimental grátis</button>'));
  }
  if (ligado("professores") && (EX.professores.lista || []).length) {
    const iniciais = (n) => String(n).trim().split(/\s+/).slice(0, 2).map((x) => x.charAt(0)).join("").toUpperCase();
    const antes = $("#depoimentos");
    const html = secao("professores", "Professores", "Quem acompanha o seu treino.", '<ul class="professores">' + EX.professores.lista.map((pr) =>
      '<li><span class="prof-sigla" aria-hidden="true">' + esc(iniciais(pr.nome)) + "</span><span><b>" + esc(pr.nome) + "</b><small>" + esc(pr.funcao || "") + "</small></span></li>").join("") + "</ul>",
      "Professores de exemplo. Na página real entram os professores da própria academia.");
    if (antes) antes.insertAdjacentHTML("beforebegin", html); else depois("#aulas", html);
  }
  if (ligado("diaria") && EX.diaria.preco) {
    const lp = $("#lista-planos");
    if (lp) lp.insertAdjacentHTML("afterend", '<div class="diaria"><div><p class="diaria-rotulo">Diária</p><b>R$ ' + esc(EX.diaria.preco) + "</b><span>" +
      esc(EX.diaria.texto || "Para visitantes e para quem quer conhecer a academia antes de fechar um plano.") + '</span></div><button type="button" class="botao contorno" data-acao="diaria">Quero a diária</button></div>');
  }
  if (ligado("lotacao") && Array.isArray(EX.lotacao.niveis) && EX.lotacao.niveis.length) {
    const NOMES = ["Vazia", "Tranquila", "Movimentada", "Cheia"];
    const h0 = Number(EX.lotacao.inicio || 5), agoraH = new Date().getHours();
    const barras = EX.lotacao.niveis.map((n, i) => {
      const nv = Math.max(0, Math.min(3, Number(n) || 0)), h = h0 + i;
      return '<li class="lot-' + nv + (h === agoraH ? " lot-agora" : "") + '" style="--n:' + nv + '"><i></i><span>' + h + "h</span></li>";
    }).join("");
    depois("#nota-pico", '<div class="lotacao"><p class="lotacao-titulo">Movimento ao longo do dia</p><ol class="lotacao-barras" aria-hidden="true">' + barras + "</ol>" +
      '<p class="so-leitor">' + EX.lotacao.niveis.map((n, i) => (h0 + i) + "h " + NOMES[Math.max(0, Math.min(3, Number(n) || 0))]).join(", ") + ".</p>" +
      '<ul class="lotacao-legenda" aria-hidden="true"><li><i class="lot-1"></i>Tranquila</li><li><i class="lot-2"></i>Movimentada</li><li><i class="lot-3"></i>Cheia</li></ul>' +
      (SPOTT.demo ? '<p class="aviso">Movimento de exemplo. Na página real, a academia informa o movimento de cada horário.</p>' : "") + "</div>");
  }

  /* Seções aparecem com um leve movimento ao rolar a página */
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    document.documentElement.classList.add("anima");
    const io = new IntersectionObserver((itens) => itens.forEach((it) => {
      if (it.isIntersecting) { it.target.classList.add("visivel"); io.unobserve(it.target); }
    }), { rootMargin: "0px 0px -8% 0px" });
    $$(".bloco").forEach((b) => io.observe(b));
  }

  /* Setas para arrastar listas na horizontal (unidades e fotos) */
  function atualizarSetas(caixa) {
    const lista = caixa.querySelector(".chips, .fotos");
    const sobra = lista.scrollWidth - lista.clientWidth;
    caixa.querySelector(".seta.esq").hidden = lista.hidden || lista.scrollLeft < 8;
    caixa.querySelector(".seta.dir").hidden = lista.hidden || sobra < 8 || lista.scrollLeft > sobra - 8;
  }
  $$(".rolagem").forEach((caixa) => {
    $$(".seta", caixa).forEach((b) => { b.innerHTML = SPOTT.icone("seta", 18); });
    caixa.querySelector(".chips, .fotos").addEventListener("scroll", () => atualizarSetas(caixa), { passive: true });
  });
  const atualizarTodas = () => $$(".rolagem").forEach(atualizarSetas);
  window.addEventListener("resize", atualizarTodas);
  window.addEventListener("load", atualizarTodas);

  function desenharTudo() { $("#rede-wpp-uni").textContent = varias ? "Unidade " + uni.nome : "Fale com a recepção"; desenharChips(); desenharUnidade(); desenharModalidades(); desenharHorario(); desenharAulas(); desenharPlanos(); desenharEventos(); atualizarTodas(); }
  desenharTudo();
  setInterval(() => { desenharUnidade(); desenharHorario(); }, 60000); // mantém o "aberta agora" em dia // mantém o "aberta agora" em dia

  /* ---------- trocar unidade e dia ---------- */
  document.addEventListener("click", (ev) => {
    const u = ev.target.closest("[data-uni]");
    if (u) {
      uni = A.unidades.find((x) => x.id === u.dataset.uni); desenharTudo();
      const card = $("#unidade"); card.classList.remove("troca"); void card.offsetWidth; card.classList.add("troca");
      const ativo = $('[data-uni="' + uni.id + '"]'); if (ativo) ativo.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
      return;
    }
    const d = ev.target.closest("[data-dia]");
    if (d) { diaEscolhido = Number(d.dataset.dia); desenharAulas(); return; }
    const fa = ev.target.closest("[data-filtro]");
    if (fa) { filtroAula = fa.dataset.filtro; desenharAulas(); const b = $('[data-filtro="' + CSS.escape(filtroAula) + '"]'); if (b) b.focus(); return; }
    const v = ev.target.closest("[data-ver]");
    if (v) { const todas = $$("#fotos .foto"); const visiveis = todas.filter((f) => !f.classList.contains("sem-foto")); abrirVisor(Math.max(0, visiveis.indexOf(v.closest(".foto")))); return; }
    if (ev.target.closest("[data-visor-fechar]")) { fecharVisor(); return; }
    const vs = ev.target.closest("[data-visor]");
    if (vs) { const l = $("#visor-lista"); l.scrollTo({ left: (fotoAtual + Number(vs.dataset.visor)) * l.clientWidth, behavior: "smooth" }); return; }
    if (ev.target.closest("[data-perfil]")) { ev.preventDefault(); abrirPerfil(); return; }
    if (ev.target.closest("[data-perfil-fechar]")) { fecharPerfil(); return; }
    if (ev.target.closest("[data-perfil-eventos]")) { fecharPerfil(() => $("#eventos").scrollIntoView({ behavior: "smooth" })); return; }
    if (!repassando && ev.target.closest("#perfil [data-acao]")) {
      const alvo = ev.target.closest("[data-acao]");
      fecharPerfil(() => { repassando = true; alvo.dispatchEvent(new MouseEvent("click", { bubbles: true })); repassando = false; });
      return;
    }
    if (ev.target.closest("[data-promo]") && PROMO) {
      enviar(uni.whatsapp, "Olá! Vi a promoção \"" + PROMO.titulo + "\" e quero aproveitar. Como faço?", varias ? "a unidade " + uni.nome : "a " + A.nome);
      return;
    }
    const cd = ev.target.closest("[data-cal-dia]");
    if (cd) { diaVisto = diaVisto === cd.dataset.calDia ? null : cd.dataset.calDia; desenharEventos(); return; }
    const cm = ev.target.closest("[data-cal-mes]");
    if (cm) { mesVisto.setMonth(mesVisto.getMonth() + Number(cm.dataset.calMes)); diaVisto = null; desenharEventos(); return; }
    const ir = ev.target.closest("[data-ir]");
    if (ir) { const alvo = $(ir.dataset.ir); if (alvo) alvo.scrollIntoView({ behavior: "smooth" }); return; }
    const md = ev.target.closest("[data-mod]");
    if (md) { detalhesModalidade(md.dataset.mod); return; }
    const r = ev.target.closest("[data-rolar]");
    if (r) { const lista = r.parentElement.querySelector(".chips, .fotos"); lista.scrollBy({ left: Number(r.dataset.rolar) * lista.clientWidth * 0.7, behavior: "smooth" }); return; }
    const a = ev.target.closest("[data-acao]");
    if (a) acao(a.dataset.acao, a);
    if (ev.target.closest("[data-fechar]")) fecharFolha();
  });

  /* ---------- WhatsApp, rota e aula experimental ---------- */
  const linkWpp = (num, msg) => "https://wa.me/" + num + "?text=" + encodeURIComponent(msg);
  const linkRota = (u) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(u.endereco + ", " + A.cidade);

  function abrirFolha(html) {
    $("#folha-conteudo").innerHTML = html;
    $("#folha").hidden = false;
    document.body.classList.add("travado");
    const primeiro = $("#folha-conteudo input, #folha-conteudo select, #folha-conteudo button, #folha .folha-x");
    if (primeiro) primeiro.focus();
  }
  function fecharFolha() { $("#folha").hidden = true; document.body.classList.remove("travado"); }
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#folha").hidden) fecharFolha(); });

  /* Na demonstração, mostra a mensagem que seria enviada, em vez de abrir um número que não existe */
  function enviar(num, msg, destino) {
    if (!SPOTT.demo) { window.open(linkWpp(num, msg), "_blank", "noopener"); return; }
    abrirFolha(
      '<p class="folha-rotulo">Demonstração</p><h2 id="folha-titulo">Isso abriria o WhatsApp</h2>' +
      "<p>Na página real, o visitante cai direto na conversa com " + esc(destino) + ", já com esta mensagem escrita:</p>" +
      '<div class="balao-wpp">' + esc(msg).replace(/\n/g, "<br>") + '<span class="ticks" aria-hidden="true">' + SPOTT.icone("check", 15) + SPOTT.icone("check", 15) + "</span></div>" +
      '<button class="botao principal grande" type="button" data-fechar>Entendi</button>');
  }

  function acao(tipo, el) {
    if (tipo === "whatsapp") {
      enviar(uni.whatsapp, "Olá! Vim pela página da " + A.nome + (varias ? " e quero falar com a unidade " + uni.nome : "") + ".", varias ? "a unidade " + uni.nome : "a " + A.nome);
    } else if (tipo === "plano") {
      const grupo = el.dataset.grupo ? " para um grupo de " + el.dataset.grupo + " pessoas" : "";
      enviar(uni.whatsapp, "Olá! Tenho interesse no plano " + el.dataset.plano + grupo + (varias ? " da unidade " + uni.nome : "") + ". Pode me passar mais detalhes?", varias ? "a unidade " + uni.nome : "a " + A.nome);
    } else if (tipo === "evento") {
      enviar(uni.whatsapp, "Olá! Quero participar do evento " + el.dataset.evento + ", no dia " + el.dataset.quando + ". Como faço?", varias ? "a unidade " + uni.nome : "a " + A.nome);
    } else if (tipo === "moldura") {
      SPOTT.abrirMoldura(A, BASE, id);
    } else if (tipo === "instagram") {
      if (!SPOTT.demo) { window.open("https://instagram.com/" + A.instagram, "_blank", "noopener"); return; }
      abrirFolha('<p class="folha-rotulo">Demonstração</p><h2 id="folha-titulo">Isso abriria o Instagram</h2><p>Na página real, abre o perfil <b>@' + esc(A.instagram) +
        "</b> no aplicativo do Instagram. Como esta academia é fictícia, o perfil não existe.</p>" +
        '<button class="botao principal grande" type="button" data-fechar>Entendi</button>');
    } else if (tipo === "rota") {
      if (!SPOTT.demo) { window.open(linkRota(uni), "_blank", "noopener"); return; }
      abrirFolha('<p class="folha-rotulo">Demonstração</p><h2 id="folha-titulo">Isso abriria o mapa</h2><p>Na página real, abre o Google Maps com a rota até ' +
        esc(uni.endereco) + ". Como esta academia é fictícia, o endereço não existe.</p>" +
        '<button class="botao principal grande" type="button" data-fechar>Entendi</button>');
    } else if (tipo === "diaria") {
      enviar(uni.whatsapp, "Olá! Quero treinar com a diária" + (varias ? " na unidade " + uni.nome : "") + ". Como funciona?", varias ? "a unidade " + uni.nome : "a " + A.nome);
    } else if (tipo === "google") {
      if (!SPOTT.demo) return;
      abrirFolha('<p class="folha-rotulo">Demonstração</p><h2 id="folha-titulo">Isso abriria o Google</h2><p>Na página real, abre a página da academia no Google, com todas as avaliações dos alunos. Como esta academia é fictícia, a nota é de exemplo.</p>' +
        '<button class="botao principal grande" type="button" data-fechar>Entendi</button>');
    } else if (tipo === "aula") {
      formularioAula(el && el.dataset.aula, el && el.dataset.hora);
    }
  }

  /* Formulário curto da aula experimental: monta a mensagem pronta para o WhatsApp */
  function formularioAula(aula, horaAula) {
    const opUni = A.unidades.map((u) => '<option value="' + u.id + '"' + (u === uni ? " selected" : "") + ">" + esc(u.nome) + "</option>").join("");
    const mods = uni.modalidades.map((m) => SPOTT.modalidades[m]);
    if (aula && !mods.includes(aula)) mods.unshift(aula);
    abrirFolha(
      '<p class="folha-rotulo">Aula experimental grátis</p><h2 id="folha-titulo">Agende em 3 toques</h2>' +
      '<form class="form-aula" id="form-aula" novalidate>' +
      '<label>Seu nome<input id="fa-nome" autocomplete="given-name" required aria-describedby="fa-erro"></label>' +
      (varias ? '<label>Unidade<select id="fa-uni">' + opUni + "</select></label>" : "") +
      '<label>O que quer experimentar<select id="fa-mod">' + mods.map((m) => "<option" + (m === aula ? " selected" : "") + ">" + esc(m) + "</option>").join("") + "</select></label>" +
      '<label>Melhor período<select id="fa-per"><option>Manhã</option><option>Tarde</option><option' + (horaAula && min(horaAula) >= 18 * 60 ? " selected" : "") + ">Noite</option></select></label>" +
      '<p class="erro" id="fa-erro" aria-live="polite"></p>' +
      '<button class="botao principal grande" type="submit">' + SPOTT.icone("whatsapp", 20) + "Enviar pelo WhatsApp</button>" +
      "</form>");
    $("#form-aula").addEventListener("submit", (e) => {
      e.preventDefault();
      const nome = $("#fa-nome").value.trim();
      if (nome.length < 2) { $("#fa-erro").textContent = "Escreva o seu nome para a academia saber quem vai."; $("#fa-nome").focus(); return; }
      const u = varias ? A.unidades.find((x) => x.id === $("#fa-uni").value) : uni;
      const msg = "Olá! Meu nome é " + nome + " e quero agendar uma aula experimental grátis.\n" +
        (varias ? "Unidade: " + u.nome + "\n" : "") + "Modalidade: " + $("#fa-mod").value + (horaAula && aula ? " (" + hora(horaAula) + ")" : "") + "\nPeríodo: " + $("#fa-per").value;
      const botao = $("#form-aula button[type=submit]");
      botao.classList.add("enviando"); botao.disabled = true;
      setTimeout(() => enviar(u.whatsapp, msg, varias ? "a unidade " + u.nome : "a " + A.nome), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 450);
    });
    $("#fa-nome").addEventListener("input", () => { $("#fa-erro").textContent = ""; });
  }
  /* ---------- comportamentos próprios de cada perfil ---------- */
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (perfil === "poster") {
    // nome entra palavra por palavra
    const h1 = $("#nome");
    h1.innerHTML = A.nome.split(" ").map((p, i) => '<span class="palavra" style="--i:' + i + '"><span>' + esc(p) + "</span></span>").join(" ");
    // números dos destaques contam até o valor
    if (!calmo) $$("#fatos li").forEach((li) => {
      const m = li.textContent.match(/^(\d+)(.*)$/);
      if (!m) return;
      const alvo = Number(m[1]), resto = m[2], t0 = performance.now();
      const passo = (t) => { const k = Math.min(1, (t - t0) / 900); li.textContent = Math.round(alvo * (1 - Math.pow(1 - k, 3))) + resto; if (k < 1) requestAnimationFrame(passo); };
      li.textContent = "0" + resto; requestAnimationFrame(passo);
    });
    // planos em carrossel: aviso de arrastar
    $("#lista-planos").insertAdjacentHTML("afterend", '<p class="dica-arrastar" aria-hidden="true">Arraste para ver todos os planos</p>');
  }
  // faixa correndo com as modalidades, logo abaixo da abertura: o painel liga ou desliga
  // (sem escolha salva, ela aparece só no perfil Pôster)
  const comFaixa = typeof A.faixa === "boolean" ? A.faixa : perfil === "poster";
  const todasMods = [...new Set(A.unidades.flatMap((u) => u.modalidades || []))].map((m) => SPOTT.modalidades[m]).filter(Boolean);
  if (comFaixa && todasMods.length) {
    const itens = todasMods.concat(todasMods.length < 6 ? todasMods : []).map((n) => "<span>" + esc(n) + "</span>").join("");
    $("#inicio").insertAdjacentHTML("afterend", '<div class="correr" aria-hidden="true"><div class="correr-trilho">' + itens + itens + "</div></div>");
  }
  if ((perfil === "leve" || perfil === "grafite" || perfil === "mosaico") && A.capa) {
    // a foto sai do fundo e vira um cartão (no Leve, abaixo do texto; no Grafite, emoldurada em cima)
    const legenda = ((A.estrutura || []).find((e) => e.imagem === A.capa) || {}).titulo || A.nome;
    $("#texto").insertAdjacentHTML("afterend", '<figure class="heroi-foto" data-legenda="' + esc(legenda) + '"><img src="' + BASE + "img/" + id + "/" + A.capa + '.jpg" alt="' + esc(A.nome) + '"></figure>');
  }
  if (perfil === "grafite") {
    // cada seção ganha um cabeçalho (número, título e texto) e um corpo; no computador ficam lado a lado
    $$("main > .bloco").forEach((b) => {
      if (b.classList.contains("aviso-indisponivel")) return;
      const cabeca = document.createElement("div"), corpo = document.createElement("div");
      cabeca.className = "bloco-cabeca"; corpo.className = "bloco-corpo";
      [...b.children].forEach((el) => { (el.matches("h2, .sub") && !corpo.children.length ? cabeca : corpo).appendChild(el); });
      b.append(cabeca, corpo); b.classList.add("em-colunas");
    });
  }
};

/* Busca a academia no banco (Firestore). Se ela estiver ativa lá, usa esses dados;
   se o banco não responder, usa os dados locais (demonstração). */
(async function carregar() {
  const daPasta = location.pathname.split("/").filter(Boolean).slice(-2)[0];
  const id = window.SPOTT_ACADEMIA || new URLSearchParams(location.search).get("a") || daPasta;
  const r = SPOTT.lerAcademia ? await SPOTT.lerAcademia(id) : { falhou: true };
  if (r.dados) SPOTT.academias[id] = r.dados;
  if (!SPOTT.academias[id]) {
    document.body.classList.add("indisponivel");
    document.querySelector("main").innerHTML = '<section class="bloco aviso-indisponivel"><h1>Página indisponível</h1><p>Esta academia não está disponível no momento.</p><p><a href="' + SPOTT_BASE + 'index.html">Conhecer o Spott</a></p></section>';
    return;
  }
  SPOTT.montar();
})();
