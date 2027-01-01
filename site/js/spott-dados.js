/* ============================================================
   SPOTT | dados no banco (Firestore)
   - converte os dados da academia para o formato do Firestore e de volta
     (o Firestore não aceita lista dentro de lista, então a grade vira objetos)
   - lê uma academia pela API pública do Firestore (sem login, só as ativas)
   ============================================================ */
window.SPOTT = window.SPOTT || {};
(function (S) {
  "use strict";
  const copia = (o) => JSON.parse(JSON.stringify(o === undefined ? null : o));

  /* grade: { unidade: { dia: [["06:30","HIIT"]] } }  ->  { unidade: { dia: [{ h: "06:30", aula: "HIIT" }] } } */
  S.paraBanco = function (A) {
    const d = copia(A);
    if (d && d.grade) Object.keys(d.grade).forEach((u) => Object.keys(d.grade[u] || {}).forEach((dia) => {
      d.grade[u][dia] = (d.grade[u][dia] || []).map((x) => Array.isArray(x) ? { h: x[0], aula: x[1] } : x);
    }));
    /* perguntas: [["pergunta","resposta"]] -> [{ p, r }] */
    if (d && Array.isArray(d.perguntas)) d.perguntas = d.perguntas.map((x) => Array.isArray(x) ? { p: x[0], r: x[1] } : x);
    return d;
  };
  S.doBanco = function (d) {
    const A = copia(d);
    if (A && A.grade) Object.keys(A.grade).forEach((u) => Object.keys(A.grade[u] || {}).forEach((dia) => {
      A.grade[u][dia] = (A.grade[u][dia] || []).map((x) => Array.isArray(x) ? x : [x.h, x.aula]);
    }));
    if (A && Array.isArray(A.perguntas)) A.perguntas = A.perguntas.map((x) => Array.isArray(x) ? x : [x.p, x.r]);
    return A;
  };

  /* valores da API REST do Firestore -> objeto comum */
  function valor(v) {
    if ("stringValue" in v) return v.stringValue;
    if ("integerValue" in v) return Number(v.integerValue);
    if ("doubleValue" in v) return v.doubleValue;
    if ("booleanValue" in v) return v.booleanValue;
    if ("nullValue" in v) return null;
    if ("timestampValue" in v) return v.timestampValue;
    if ("mapValue" in v) return campos(v.mapValue.fields || {});
    if ("arrayValue" in v) return (v.arrayValue.values || []).map(valor);
    return null;
  }
  function campos(f) { const o = {}; Object.keys(f).forEach((k) => { o[k] = valor(f[k]); }); return o; }
  S.doRest = (documento) => campos((documento && documento.fields) || {});

  /* lê academias/{id}. Devolve { dados } se a academia está ativa no banco,
     { negado: true } se o banco recusou (inativa ou inexistente) e { falhou: true } sem conexão. */
  S.lerAcademia = async function (id, esperaMs) {
    const cfg = window.SPOTT_FIREBASE;
    if (!cfg || !window.fetch) return { falhou: true };
    const url = "https://firestore.googleapis.com/v1/projects/" + cfg.projectId + "/databases/(default)/documents/academias/" + encodeURIComponent(id) + "?key=" + cfg.apiKey;
    const ctl = window.AbortController ? new AbortController() : null;
    const relogio = setTimeout(() => ctl && ctl.abort(), esperaMs || 2500);
    try {
      const r = await fetch(url, { cache: "no-store", signal: ctl ? ctl.signal : undefined });
      if (r.ok) return { dados: S.doBanco(S.doRest(await r.json())) };
      if (r.status === 403 || r.status === 404) return { negado: true };
      return { falhou: true };
    } catch (e) {
      return { falhou: true };
    } finally {
      clearTimeout(relogio);
    }
  };

  /* recursos extras: nomes das comodidades e dos benefícios (página e painel usam os mesmos) */
  S.comodidades = { estacionamento: "Estacionamento", vestiario: "Vestiário com chuveiro", armarios: "Armários", ar: "Ar condicionado", wifi: "Wifi grátis", agua: "Água gelada",
    acessivel: "Acessível para cadeira de rodas", bicicletario: "Bicicletário", lanchonete: "Lanchonete", avaliacao: "Avaliação física", espaco_kids: "Espaço kids" };
  S.beneficios = { wellhub: "Wellhub", totalpass: "TotalPass" };

  /* modelo de academia nova (o painel parte daqui) */
  S.modeloAcademia = function (id, nome) {
    return {
      ativa: false, nome: nome, sigla: (nome || "?").trim().charAt(0).toUpperCase(),
      slogan: "", texto: "", cidade: "", instagram: "",
      perfil: "classico", botaoTopo: "planos",
      cores: { principal: "#2D6CB5", fundo: "#0D1117", fundo2: "#161B22", texto: "#E6EDF3", suave: "#A9C4E6" },
      unidades: [{ id: "principal", nome: "Unidade principal", endereco: "", whatsapp: "",
        horarios: [{ rotulo: "Seg a Sex", dias: [1, 2, 3, 4, 5], abre: "06:00", fecha: "22:00" }, { rotulo: "Sábado", dias: [6], abre: "08:00", fecha: "12:00" }],
        modalidades: ["musculacao"], planos: "padrao" }],
      planos: { padrao: [{ nome: "Mensal", preco: "99,90", obs: "Sem fidelidade.", itens: ["Musculação no horário todo"] }] },
      grade: {}, estrutura: [], depoimentos: [], perguntas: [], sobreModalidades: {},
      eventos: { mostrar: false, lista: [] }
    };
  };
})(window.SPOTT);
