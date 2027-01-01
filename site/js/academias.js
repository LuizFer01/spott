/* ============================================================
   SPOTT | dados das academias
   Cada academia é um bloco deste arquivo. A página é a mesma para
   todas (academia.html): ela lê o bloco certo e se monta sozinha,
   com as cores, unidades, planos e aulas de cada academia.
   As três academias abaixo são FICTÍCIAS, feitas para demonstração.
   ============================================================ */
window.SPOTT = window.SPOTT || {};

/* Modo demonstração: os botões de WhatsApp e de rota mostram uma
   prévia do que aconteceria, em vez de abrir números e endereços
   que não existem. Na página de uma academia real, fica false. */
SPOTT.demo = true;

/* Horários de treino da Forja (musculação liberada o horário todo).
   Centro e Black: horário estendido. Bairros e Forja Ela: horário de bairro. */
const HORARIO_ESTENDIDO = [
  { rotulo: "Seg a Sáb", dias: [1, 2, 3, 4, 5, 6], abre: "05:00", fecha: "24:00" },
  { rotulo: "Domingo", dias: [0], abre: "14:00", fecha: "17:00" }
];
const HORARIO_BAIRRO = [
  { rotulo: "Seg a Sex", dias: [1, 2, 3, 4, 5], abre: "05:00", fecha: "23:00" },
  { rotulo: "Sábado", dias: [6], abre: "05:00", fecha: "12:00" }
];

SPOTT.academias = {

  /* ---------------- FORJA ACADEMIA (rede com 5 unidades) ---------------- */
  forja: {
    nome: "Forja Academia",
    sigla: "F",
    slogan: "Onde a força toma forma.",
    logo: "emblema", // img/forja/emblema.jpg (quadradinho da marca)
    logoCompleta: "logo", // img/forja/logo.jpg (cartão de apresentação e transição)
    perfil: "classico", // visual da página: "classico", "leve", "grafite", "poster" ou "mosaico"
    extras: { // recursos extras: cada um liga ou desliga no painel
      professores: { ligado: true, lista: [{ nome: "Carlos Mendes", funcao: "Musculação e avaliação física" }, { nome: "Juliana Prado", funcao: "Funcional e HIIT" }, { nome: "Rafael Torres", funcao: "Muay Thai, faixa preta" }] },
      primeiraAula: { ligado: true, texto: "Não precisa ter experiência. O professor monta o treino com você.", itens: ["Chegue 10 minutos antes para a avaliação rápida.", "Venha com roupa confortável, tênis e uma garrafa de água.", "Avise o professor se tiver alguma dor ou lesão.", "No fim, você sai com o seu treino montado."] },
      comodidades: { ligado: true, lista: ["estacionamento", "vestiario", "armarios", "ar", "wifi", "avaliacao"], beneficios: ["wellhub", "totalpass"], obsBeneficios: "Consulte o plano mínimo de cada aplicativo na unidade." },
      avaliacao: { ligado: true, nota: "4,8", total: "612", link: "" },
      numeros: { ligado: true, lista: [{ valor: "5", rotulo: "unidades pela cidade" }, { valor: "2.400", rotulo: "alunos treinando" }, { valor: "10", rotulo: "modalidades" }, { valor: "12", rotulo: "anos de academia" }] },
      diaria: { ligado: true, preco: "35,00", texto: "Para visitantes e para quem quer conhecer a academia antes de fechar um plano." },
      lotacao: { ligado: true, inicio: 5, niveis: [1, 2, 3, 3, 2, 1, 1, 1, 2, 1, 1, 1, 2, 3, 3, 3, 2, 1, 0] },
      turmas: { ligado: true, filtro: true, lista: [{ aula: "HIIT", nivel: "Intermediário" }, { aula: "Funcional", nivel: "Iniciante" }, { aula: "Muay Thai", publico: "Adulto", nivel: "Todos os níveis" }, { aula: "Aulão de funcional", nivel: "Todos os níveis" }] }
    },
    botaoTopo: "planos", // botão do canto superior direito: "planos", "eventos" ou "rota"
    capa: "musculacao", // foto que aparece desfocada no fundo da abertura
    capaPosicao: "center 88%", // parte da foto que aparece (mostra os aparelhos, não o teto)
    capaBrilho: 1.15, // mais claro ou mais escuro (1 = normal)
    texto: "Musculação, cardio e aulas coletivas em cinco unidades pela cidade. Escolha a mais perto de você e venha treinar.",
    cidade: "Cidade Exemplo",
    cores: { principal: "#B5482A", fundo: "#0D1117", fundo2: "#161B22", texto: "#E6EDF3", suave: "#E8B8A6" },
    instagram: "forja.exemplo",
    pico: { horas: "6h às 8h e 18h às 20h", dica: "Para treinar com mais tranquilidade, prefira entre 9h e 16h." },
    unidades: [
      {
        id: "centro", nome: "Centro", foto: "musculacao", endereco: "Av. Brasil, 1200, Centro", whatsapp: "5500000000001",
        horarios: HORARIO_ESTENDIDO,
        excecoes: [{ data: "2026-12-25", fechado: true, motivo: "Natal" }, { data: "2026-12-31", abre: "06:00", fecha: "14:00", motivo: "Véspera de Ano Novo" }, { data: "2027-01-01", fechado: true, motivo: "Ano Novo" }],
        modalidades: ["musculacao", "cardio", "funcional", "hiit", "spinning", "lutas"],
        planos: "padrao"
      },
      {
        id: "vila-nova", nome: "Vila Nova", foto: "pesos_livres", endereco: "Rua das Palmeiras, 85, Vila Nova", whatsapp: "5500000000002",
        horarios: HORARIO_BAIRRO,
        modalidades: ["musculacao", "cardio", "funcional", "hiit", "corrida"],
        planos: "padrao"
      },
      {
        id: "jardim", nome: "Jardim das Flores", foto: "maquinas", endereco: "Rua dos Ipês, 410, Jardim das Flores", whatsapp: "5500000000003",
        horarios: HORARIO_BAIRRO,
        modalidades: ["musculacao", "cardio", "spinning", "pilates"],
        planos: "padrao"
      },
      {
        id: "ela", nome: "Forja Ela", foto: "ela", endereco: "Rua Sete de Setembro, 77, Centro", whatsapp: "5500000000004",
        sobre: "Unidade só para mulheres: ambiente, equipe e horários pensados para elas, com aulas de glúteos, funcional e dança.",
        horarios: HORARIO_BAIRRO,
        modalidades: ["musculacao", "funcional", "pilates", "danca"],
        planos: "padrao"
      },
      {
        id: "black", nome: "Forja Black", foto: "black", endereco: "Av. das Américas, 2500, Bairro Alto", whatsapp: "5500000000005",
        sobre: "Unidade premium: equipamentos de linha superior, personal incluso, massagem, área de recuperação, toalha e estacionamento.",
        horarios: HORARIO_ESTENDIDO,
        modalidades: ["musculacao", "cardio", "funcional", "pilates", "recuperacao"],
        planos: "black"
      }
    ],
    /* O que a academia oferece em cada modalidade (aparece ao tocar na modalidade).
       No futuro, a própria academia edita estes textos no painel. */
    sobreModalidades: {
      musculacao: "Área completa com máquinas articuladas, pesos livres e racks de agachamento. Professor no salão em todos os horários e treino montado depois da avaliação física.",
      cardio: "Esteiras, bicicletas e elípticos com vista para a rua. Liberado em todo o horário de treino, sem precisar reservar.",
      funcional: "Treino em circuito com kettlebell, caixa de salto, corda naval e peso do corpo. Turmas de até 15 alunos, para todos os níveis.",
      hiit: "Aulas curtas e intensas, de 30 minutos, com intervalos de esforço e descanso. Boa opção para quem tem pouco tempo.",
      spinning: "Sala escura com luz e música, bicicletas reguladas para cada aluno e professor conduzindo o ritmo. Aulas de 45 minutos.",
      lutas: "Muay Thai no tatame do Centro, com sacos de pancada e luvas da academia para a aula experimental. Iniciantes são bem vindos.",
      danca: "Aulas de dança na Forja Ela, com coreografias simples e muita energia. Não precisa saber dançar.",
      pilates: "Pilates de solo e com bola, focado em postura, mobilidade e fortalecimento do abdômen. Turmas pequenas.",
      recuperacao: "Exclusiva da Forja Black: massagem, rolos de liberação, poltronas de descanso e toalha. Para recuperar bem depois do treino."
    },
    planos: {
      padrao: [
        { nome: "Mensal", preco: "99,90", obs: "Sem fidelidade. Cancele quando quiser.", itens: ["Musculação e cardio", "Aulas coletivas da unidade", "Avaliação física inicial"] },
        { nome: "Trimestral", preco: "89,90", obs: "Plano de 3 meses.", economia: "R$ 10 a menos por mês que o Mensal", destaque: true, itens: ["Tudo do Mensal", "Acesso às outras unidades", "1 reavaliação física"] },
        { nome: "Anual", preco: "79,90", obs: "Plano de 12 meses.", economia: "R$ 20 a menos por mês que o Mensal", itens: ["Tudo do Trimestral", "Camiseta Forja", "Trancamento de até 30 dias"] },
        { nome: "Família", preco: "249,90", grupo: 3, obs: "Para 3 pessoas da mesma família, sem fidelidade.", itens: ["Tudo do Mensal para cada pessoa", "Um só pagamento por mês", "Avaliação física para todos"] }
      ],
      black: [
        { nome: "Black Mensal", preco: "249,90", obs: "Sem fidelidade. Cancele quando quiser.", itens: ["Personal incluso", "Massagem 2 vezes por mês", "Toalha e estacionamento"] },
        { nome: "Black Anual", preco: "199,90", obs: "Plano de 12 meses.", economia: "R$ 50 a menos por mês que o Black Mensal", destaque: true, itens: ["Tudo do Black Mensal", "Acesso a todas as unidades", "Avaliação com nutricionista"] }
      ]
    },
    grade: {
      centro: {
        1: [["06:30", "HIIT"], ["07:00", "Funcional"], ["18:30", "Spinning"], ["19:30", "Muay Thai"]],
        2: [["06:30", "Funcional"], ["07:00", "Spinning"], ["19:00", "HIIT"]],
        3: [["06:30", "HIIT"], ["07:00", "Funcional"], ["18:30", "Spinning"], ["19:30", "Muay Thai"]],
        4: [["06:30", "Funcional"], ["07:00", "Spinning"], ["19:00", "HIIT"]],
        5: [["07:00", "Funcional"], ["18:30", "Spinning"]],
        6: [["09:00", "Aulão de funcional"]],
        0: [["15:00", "Spinning"]]
      },
      "vila-nova": {
        1: [["06:30", "Treino de corrida"], ["19:00", "Funcional"]], 2: [["19:00", "HIIT"]],
        3: [["06:30", "Treino de corrida"], ["19:00", "Funcional"]], 4: [["19:00", "HIIT"]],
        5: [["19:00", "Funcional"]], 6: [["07:00", "Treino de corrida"]]
      },
      jardim: {
        1: [["08:00", "Pilates"]], 2: [["18:30", "Spinning"]], 3: [["08:00", "Pilates"]],
        4: [["18:30", "Spinning"]], 5: [["08:00", "Pilates"]], 6: [["09:00", "Spinning"]]
      },
      ela: {
        1: [["08:00", "Glúteos"], ["19:00", "Dança"]], 2: [["08:00", "Pilates"], ["19:00", "Funcional"]],
        3: [["08:00", "Glúteos"], ["19:00", "Dança"]], 4: [["08:00", "Pilates"], ["19:00", "Funcional"]],
        5: [["19:00", "Dança"]], 6: [["09:00", "Aulão Ela"]]
      },
      black: {
        1: [["06:30", "Funcional"], ["18:00", "Pilates"]], 2: [["06:30", "HIIT"], ["18:00", "Mobilidade"]],
        3: [["06:30", "Funcional"], ["18:00", "Pilates"]], 4: [["06:30", "HIIT"], ["18:00", "Mobilidade"]],
        5: [["06:30", "Funcional"]], 6: [["09:00", "Treino em grupo"]], 0: [["15:00", "Mobilidade"]]
      }
    },
    estrutura: [
      { titulo: "Área de musculação", imagem: "musculacao" },
      { titulo: "Pesos livres e espelhos", imagem: "pesos_livres" },
      { titulo: "Máquinas de musculação", imagem: "maquinas" },
      { titulo: "Cardio com vista", imagem: "cardio" },
      { titulo: "Sala de funcional e HIIT", imagem: "funcional" },
      { titulo: "Sala de spinning", imagem: "spinning" },
      { titulo: "Tatame de lutas (Centro)", imagem: "lutas" },
      { titulo: "Forja Ela", imagem: "ela" },
      { titulo: "Forja Black", imagem: "black" },
      { titulo: "Recuperação (Black)", imagem: "recuperacao" }
    ],
    /* Eventos (opcional): mostrar = false esconde a seção e o aviso no topo.
       Cada evento usa "data" (AAAA-MM-DD) ou, só na demonstração, "daqui" (dias a partir de hoje). */
    /* Promoção (opcional): aparece entre as datas de início e fim */
    promocoes: [
      { ativa: true, titulo: "Matrícula grátis em janeiro", texto: "Feche o plano Trimestral ou Anual até 31 de janeiro e não pague a matrícula.", inicio: "2026-12-20", fim: "2027-01-31" },
      { ativa: true, titulo: "Black Friday Forja", texto: "Matrícula grátis e o primeiro mês pela metade no plano Anual.", inicio: "2026-11-20", fim: "2026-11-30" }
    ],
    eventos: {
      mostrar: true,
      lista: [
        { titulo: "Aulão de Verão", daqui: 3, hora: "09:00", unidade: "Centro", texto: "Aula aberta de funcional e HIIT no estacionamento da unidade, com música ao vivo. Pode levar um amigo." },
        { titulo: "Avaliação física gratuita", daqui: 8, hora: "08:00", unidade: "Forja Ela", texto: "Bioimpedância e conversa com a professora para montar o seu treino. Vagas limitadas." },
        { titulo: "Desafio 30 dias", daqui: 12, hora: "06:00", unidade: "Todas as unidades", texto: "Começa o desafio de constância: quem treinar 20 dias no mês ganha uma camiseta da Forja." },
        { titulo: "Treino com o personal convidado", daqui: 19, hora: "18:00", unidade: "Forja Black", texto: "Treino de força em pequenos grupos, com dicas de técnica para agachamento e levantamento terra." }
      ]
    },
    depoimentos: [
      { nome: "Mariana", unidade: "Forja Ela", texto: "Me sinto à vontade para treinar todos os dias. As aulas de glúteos são as melhores." },
      { nome: "Rafael", unidade: "Centro", texto: "Treino antes do trabalho, às 5h já está aberta. Os professores sempre ajudam." },
      { nome: "Cláudia", unidade: "Forja Black", texto: "O personal incluso faz toda a diferença. E a massagem depois do treino, nem se fala." }
    ],
    perguntas: [
      ["Qual é o horário de treino?", "Centro e Forja Black: de segunda a sábado, das 5h às 00h, e aos domingos, das 14h às 17h. Vila Nova, Jardim das Flores e Forja Ela: de segunda a sexta, das 5h às 23h, e aos sábados, das 5h às 12h. A musculação fica liberada o horário todo; as aulas coletivas seguem a grade."],
      ["Como funciona a aula experimental?", "É gratuita e você escolhe a unidade e o horário. Um professor acompanha o seu treino e tira as dúvidas. Toque em Agendar aula experimental grátis, no início da página, e mande a mensagem."],
      ["Posso treinar em mais de uma unidade?", "Sim. Nos planos Trimestral e Anual você treina em qualquer unidade padrão. Os planos Black dão acesso a todas, inclusive a Black."],
      ["Quais são os tipos de plano?", "Mensal, Trimestral e Anual nas unidades padrão, e Black Mensal e Black Anual na unidade premium. Quanto maior o plano, menor o valor por mês."],
      ["O que tem na estrutura?", "Musculação completa, cardio, salas de funcional, spinning e pilates, tatame de lutas no Centro e área de recuperação na Black. Todas têm vestiário e bebedouro."],
      ["A Forja Ela é só para mulheres?", "Sim. Alunas da Forja Ela também podem usar as unidades padrão, conforme o plano."],
      ["Menores de idade podem treinar?", "A partir de 14 anos, com autorização do responsável e avaliação física."],
      ["Quais são os próximos projetos da Forja?", "Uma nova unidade na zona norte e um espaço kids para os filhos dos alunos treinarem tranquilos."]
    ]
  },

  /* ---------------- RITMO FUNCIONAL (estúdio, uma unidade) ---------------- */
  ritmo: {
    nome: "Ritmo Funcional",
    sigla: "R",
    slogan: "Treino em grupo, resultado de verdade.",
    logo: "emblema",
    logoCompleta: "logo",
    perfil: "leve",
    extras: { // recursos extras: cada um liga ou desliga no painel
      professores: { ligado: true, lista: [{ nome: "Bianca Rocha", funcao: "Pilates e mobilidade" }, { nome: "Diego Alves", funcao: "Funcional e corrida" }] },
      primeiraAula: { ligado: true, itens: ["Escolha a turma e agende pelo WhatsApp.", "Venha com roupa leve. No pilates, use meias antiderrapantes.", "As turmas são pequenas, então o professor ajusta cada exercício para você."] },
      comodidades: { ligado: true, lista: ["vestiario", "ar", "agua", "bicicletario"], beneficios: ["totalpass"] },
      avaliacao: { ligado: true, nota: "4,9", total: "184", link: "" },
      numeros: { ligado: false, lista: [] },
      diaria: { ligado: false },
      lotacao: { ligado: false },
      turmas: { ligado: true, filtro: true, lista: [{ aula: "Funcional", nivel: "Todos os níveis" }, { aula: "Pilates", nivel: "Iniciante" }, { aula: "HIIT", nivel: "Avançado" }, { aula: "Mobilidade", publico: "Acima de 50 anos" }, { aula: "Treino de corrida", nivel: "Intermediário" }, { aula: "Aulão funcional", publico: "Pais e filhos" }] }
    },
    botaoTopo: "planos",
    capa: "funcional",
    capaPosicao: "center 70%",
    capaBrilho: 0.6,
    texto: "Estúdio de musculação, funcional, pilates e mobilidade, com turmas pequenas e professor sempre perto. Treine no seu horário ou escolha a aula que cabe na sua rotina.",
    cidade: "Cidade Exemplo",
    cores: { principal: "#2D6CB5", fundo: "#17191C", fundo2: "#202327", texto: "#E6EDF3", suave: "#A9C4E6" },
    instagram: "ritmo.exemplo",
    pico: { horas: "6h às 7h30 e 18h às 19h30", dica: "Entre 9h e 17h o estúdio fica mais tranquilo." },
    unidades: [
      {
        id: "estudio", nome: "Estúdio", foto: "funcional", endereco: "Rua Tiradentes, 318, Centro", whatsapp: "5500000000006",
        horarios: [
          { rotulo: "Seg a Sex", dias: [1, 2, 3, 4, 5], abre: "06:00", fecha: "22:00" },
          { rotulo: "Sábado", dias: [6], abre: "08:00", fecha: "13:00" }
        ],
        modalidades: ["musculacao", "funcional", "pilates", "mobilidade", "hiit", "corrida"],
        planos: "estudio"
      }
    ],
    sobreModalidades: {
      musculacao: "Sala de musculação compacta e bem equipada, com o professor por perto. O treino é montado para você depois da avaliação.",
      funcional: "Treino em grupo com kettlebell, caixa de salto, elásticos e peso do corpo. Turmas de até 12 alunos e o professor corrigindo cada movimento.",
      pilates: "Pilates com aparelhos reformer, em turmas de até 4 alunos. Trabalha postura, força e flexibilidade.",
      mobilidade: "Aula de alongamento e mobilidade com tapetes, rolos e bolas. Ajuda a soltar o corpo e a prevenir dores.",
      hiit: "Treino intervalado de alta intensidade, de 30 minutos, em turma pequena. Adaptado a cada nível.",
      corrida: "Grupo de corrida com planilha e orientação do professor, saindo do estúdio. Do primeiro quilômetro à primeira prova."
    },
    planos: {
      estudio: [
        { nome: "Musculação", preco: "109,00", obs: "Sem fidelidade.", itens: ["Musculação no horário todo", "Treino montado pelo professor", "Avaliação inicial"] },
        { nome: "2 vezes por semana", preco: "129,00", obs: "Sem fidelidade.", itens: ["Funcional ou HIIT", "Turmas de até 12 alunos", "Avaliação inicial"] },
        { nome: "3 vezes por semana", preco: "159,00", obs: "Sem fidelidade.", destaque: true, itens: ["Todas as aulas em grupo", "Turmas de até 12 alunos", "Reavaliação a cada 2 meses"] },
        { nome: "Livre", preco: "189,00", obs: "Sem fidelidade.", itens: ["Musculação e todas as aulas", "Pilates incluso", "Prioridade na agenda"] },
        { nome: "Turma de amigos", preco: "520,00", grupo: 4, obs: "Para 4 pessoas treinando juntas, sem fidelidade.", itens: ["Plano 3 vezes por semana para cada um", "Aulas no mesmo horário", "Reavaliação a cada 2 meses"] }
      ]
    },
    grade: {
      estudio: {
        1: [["06:30", "Funcional"], ["07:30", "Pilates"], ["12:00", "HIIT"], ["18:00", "Funcional"], ["19:00", "Mobilidade"]],
        2: [["06:30", "HIIT"], ["08:00", "Pilates"], ["18:00", "Treino de corrida"], ["19:00", "Funcional"]],
        3: [["06:30", "Funcional"], ["07:30", "Pilates"], ["12:00", "HIIT"], ["18:00", "Funcional"], ["19:00", "Mobilidade"]],
        4: [["06:30", "HIIT"], ["08:00", "Pilates"], ["18:00", "Treino de corrida"], ["19:00", "Funcional"]],
        5: [["06:30", "Funcional"], ["12:00", "HIIT"], ["18:00", "Funcional"]],
        6: [["08:30", "Aulão funcional"], ["10:00", "Mobilidade"]]
      }
    },
    estrutura: [
      { titulo: "Sala de funcional", imagem: "funcional" },
      { titulo: "Turma de HIIT", imagem: "hiit" },
      { titulo: "Studio de pilates", imagem: "pilates" },
      { titulo: "Espaço de mobilidade", imagem: "mobilidade" },
      { titulo: "Materiais do estúdio", imagem: "materiais" },
      { titulo: "Recepção", imagem: "recepcao" },
      { titulo: "Vestiário", imagem: "vestiario" }
    ],
    eventos: {
      mostrar: true,
      lista: [
        { titulo: "Corrida em grupo de 5 km", daqui: 4, hora: "07:00", unidade: "Saída do estúdio", texto: "Percurso leve pela cidade, com o professor acompanhando cada ritmo. Aberto para alunos e convidados." },
        { titulo: "Pilates para iniciantes", daqui: 10, hora: "10:00", unidade: "Estúdio", texto: "Aula aberta e gratuita para conhecer os aparelhos. Turma de até 4 pessoas." },
        { titulo: "Workshop de mobilidade", daqui: 17, hora: "09:00", unidade: "Estúdio", texto: "Uma hora de exercícios para soltar quadril, ombros e coluna, com dicas para fazer em casa." }
      ]
    },
    depoimentos: [
      { nome: "Bruno", unidade: "Funcional das 6h30", texto: "A turma pequena faz o professor corrigir cada movimento. Nunca treinei tão bem." },
      { nome: "Letícia", unidade: "Pilates", texto: "Minha dor nas costas melhorou muito em dois meses de pilates." },
      { nome: "André", unidade: "Treino de corrida", texto: "Corri minha primeira prova de 5 km com o grupo do estúdio." }
    ],
    perguntas: [
      ["Qual é o horário de treino?", "De segunda a sexta, das 6h às 22h, e aos sábados, das 8h às 13h. A musculação fica liberada o horário todo; as aulas seguem a grade."],
      ["Como funciona a aula experimental?", "Você escolhe a modalidade e o horário na grade e faz uma aula gratuita. Toque em Agendar aula experimental grátis, no início da página, e mande a mensagem."],
      ["Preciso ter experiência?", "Não. Os professores adaptam cada exercício ao seu nível, do iniciante ao avançado."],
      ["Quais são os tipos de plano?", "Musculação, 2 vezes por semana, 3 vezes por semana e Livre. O plano Livre inclui musculação, todas as aulas e o pilates."],
      ["O que tem na estrutura?", "Sala de musculação, sala de funcional equipada, studio de pilates com aparelhos, espaço de mobilidade, recepção e vestiário."],
      ["Quantos alunos por turma?", "No máximo 12 no funcional e no HIIT, e 4 no pilates com aparelhos."],
      ["Quais são os próximos projetos do estúdio?", "Uma turma de funcional para a terceira idade e uma assessoria de corrida aos sábados."]
    ]
  },

  /* ---------------- VÉRTICE ACADEMIA (uma unidade, alto rendimento) ---------------- */
  vertice: {
    nome: "Vértice Academia",
    sigla: "V",
    slogan: "Superando limites.",
    logo: "emblema",
    logoCompleta: "logo",
    perfil: "poster",
    extras: { // recursos extras: cada um liga ou desliga no painel
      professores: { ligado: true, lista: [{ nome: "Marina Lopes", funcao: "Musculação e hipertrofia" }, { nome: "Thiago Reis", funcao: "Spinning e HIIT" }, { nome: "Paula Nunes", funcao: "Yoga e pilates" }] },
      primeiraAula: { ligado: true, itens: ["Agende pelo WhatsApp e diga qual modalidade quer experimentar.", "Traga roupa de treino, tênis e toalha.", "Um professor acompanha você na primeira aula inteira."] },
      comodidades: { ligado: true, lista: ["estacionamento", "vestiario", "armarios", "ar", "wifi", "acessivel", "lanchonete"], beneficios: ["wellhub"] },
      avaliacao: { ligado: true, nota: "4,7", total: "298", link: "" },
      numeros: { ligado: true, lista: [{ valor: "1.200", rotulo: "metros quadrados de treino" }, { valor: "80", rotulo: "aparelhos novos" }, { valor: "6", rotulo: "modalidades" }, { valor: "18h", rotulo: "aberta por dia" }] },
      diaria: { ligado: true, preco: "40,00" },
      lotacao: { ligado: true, inicio: 5, niveis: [1, 2, 3, 2, 2, 1, 1, 1, 2, 1, 1, 1, 2, 3, 3, 2, 2, 1, 0] },
      turmas: { ligado: true, filtro: false, lista: [{ aula: "HIIT", nivel: "Intermediário" }, { aula: "Yoga", nivel: "Todos os níveis" }] }
    },
    botaoTopo: "planos",
    capa: "maquinas",
    capaPosicao: "center 55%",
    capaBrilho: 0.95,
    texto: "Musculação, funcional e treinos de alto rendimento no centro da cidade. Equipamentos novos, professores em todos os horários e um espaço pensado para você evoluir.",
    cidade: "Cidade Exemplo",
    cores: { principal: "#0A7C89", fundo: "#0C1A22", fundo2: "#12252F", texto: "#E6EDF3", suave: "#6FE3EF" },
    instagram: "vertice.exemplo",
    pico: { horas: "6h às 8h e 18h às 20h30", dica: "Entre 10h e 16h o salão fica mais tranquilo para treinar." },
    unidades: [
      {
        id: "centro", nome: "Centro", foto: "maquinas", endereco: "Rua das Flores, 120, Centro", whatsapp: "5500000000007",
        horarios: [
          { rotulo: "Seg a Sex", dias: [1, 2, 3, 4, 5], abre: "05:30", fecha: "23:00" },
          { rotulo: "Sábado", dias: [6], abre: "07:00", fecha: "17:00" },
          { rotulo: "Domingo", dias: [0], abre: "08:00", fecha: "13:00" }
        ],
        excecoes: [{ data: "2026-12-25", fechado: true, motivo: "Natal" }, { data: "2026-12-31", abre: "06:00", fecha: "12:00", motivo: "Véspera de Ano Novo" }, { data: "2027-01-01", fechado: true, motivo: "Ano Novo" }],
        modalidades: ["musculacao", "funcional", "spinning", "yoga", "hiit", "pilates"],
        planos: "padrao"
      }
    ],
    sobreModalidades: {
      musculacao: "Salão com máquinas novas, pesos livres e racks, com iluminação própria e professor em todos os horários. O treino é montado depois da avaliação física.",
      funcional: "Treino em circuito com kettlebell, corda naval, caixa de salto e peso do corpo. Turmas de até 14 alunos.",
      spinning: "Sala com luz, música e bicicletas reguladas para cada aluno. Aulas de 45 minutos, conduzidas pelo professor.",
      yoga: "Aulas para respirar, alongar e ganhar força, com tapetes e blocos da academia. Boa para recuperar depois de treinos pesados.",
      hiit: "Treino intervalado de 30 minutos, com esforço alto e descanso curto. Ideal para quem tem pouco tempo.",
      pilates: "Pilates de solo com bola e elásticos, focado em postura, abdômen e mobilidade. Turmas pequenas."
    },
    planos: {
      padrao: [
        { nome: "Mensal", preco: "99,90", obs: "Sem fidelidade.", itens: ["Musculação livre", "Avaliação física inicial", "App de treino"] },
        { nome: "Trimestral", preco: "89,90", obs: "Plano de 3 meses.", economia: "R$ 10 a menos por mês que o Mensal", destaque: true, itens: ["Tudo do Mensal", "Aulas coletivas", "1 reavaliação física"] },
        { nome: "Anual", preco: "74,90", obs: "Plano de 12 meses.", economia: "R$ 25 a menos por mês que o Mensal", itens: ["Tudo do Trimestral", "Camiseta Vértice", "Trancamento de até 30 dias"] },
        { nome: "Dupla", preco: "169,90", grupo: 2, obs: "Para 2 pessoas, sem fidelidade.", itens: ["Tudo do Mensal para cada um", "Aulas coletivas", "Treino em dupla montado pelo professor"] }
      ]
    },
    grade: {
      centro: {
        1: [["07:00", "Funcional"], ["12:15", "HIIT"], ["18:30", "Spinning"], ["19:30", "Yoga"]],
        2: [["07:00", "Pilates"], ["18:30", "Funcional"], ["19:30", "HIIT"]],
        3: [["07:00", "Funcional"], ["12:15", "HIIT"], ["18:30", "Spinning"], ["19:30", "Yoga"]],
        4: [["07:00", "Pilates"], ["18:30", "Funcional"], ["19:30", "HIIT"]],
        5: [["07:00", "Funcional"], ["18:30", "Spinning"]],
        6: [["09:00", "Aulão de funcional"], ["10:30", "Yoga"]],
        0: [["09:00", "Spinning"]]
      }
    },
    estrutura: [
      { titulo: "Recepção", imagem: "recepcao" },
      { titulo: "Máquinas de musculação", imagem: "maquinas" },
      { titulo: "Pesos livres", imagem: "pesos_livres" },
      { titulo: "Sala de musculação clara", imagem: "musculacao" }
    ],
    promocoes: [
      { ativa: true, titulo: "Matrícula grátis", texto: "Feche o plano Trimestral ou Anual até 31 de janeiro e não pague a matrícula.", inicio: "2026-12-20", fim: "2027-01-31" },
      { ativa: true, titulo: "Semana do amigo", texto: "Traga um amigo para treinar de graça a semana toda.", inicio: "2027-02-08", fim: "2027-02-14" },
      { ativa: false, titulo: "Volta às aulas", texto: "Desconto para estudantes no plano Trimestral.", inicio: "", fim: "" }
    ],
    eventos: {
      mostrar: true,
      lista: [
        { titulo: "Desafio Vértice", daqui: 5, hora: "08:00", unidade: "Centro", texto: "Circuito de força e resistência em duplas, com marcação de tempo e premiação para quem completar." },
        { titulo: "Aulão de yoga ao ar livre", daqui: 14, hora: "07:30", unidade: "Praça em frente à academia", texto: "Aula aberta para alunos e convidados. Leve a sua toalha, os tapetes ficam por nossa conta." }
      ]
    },
    depoimentos: [
      { nome: "Gustavo", unidade: "Musculação", texto: "Equipamento novo, sem fila e professor atento. Evoluí mais em três meses aqui do que em um ano em outro lugar." },
      { nome: "Paula", unidade: "Funcional das 7h", texto: "A turma da manhã é animada e o treino passa voando." },
      { nome: "Renato", unidade: "Spinning", texto: "As aulas de spinning da noite são as melhores da cidade." }
    ],
    perguntas: [
      ["Qual é o horário de treino?", "De segunda a sexta, das 5h30 às 23h. Aos sábados, das 7h às 17h, e aos domingos, das 8h às 13h. A musculação fica liberada o horário todo; as aulas seguem a grade."],
      ["Como funciona a aula experimental?", "É gratuita: você escolhe o dia e o horário, e um professor acompanha o seu treino. Toque em Agendar aula experimental grátis, no início da página, e mande a mensagem."],
      ["As aulas coletivas estão em todos os planos?", "Estão nos planos Trimestral e Anual. No Mensal, a musculação é livre e as aulas podem ser contratadas à parte."],
      ["Precisa de avaliação física?", "Sim, a primeira avaliação é gratuita e serve para montar o seu treino."],
      ["Tem estacionamento?", "Tem convênio com o estacionamento ao lado, com 2 horas gratuitas para alunos."]
    ]
  }
};

/* Nomes e ícones das modalidades (usados por todas as academias) */
/* Catálogo de modalidades (o painel escolhe quais cada unidade oferece) */
SPOTT.modalidades = {
  musculacao: "Musculação", cardio: "Cardio", funcional: "Funcional", hiit: "HIIT", cross: "Cross training",
  spinning: "Spinning", corrida: "Corrida", lutas: "Muay Thai", boxe: "Boxe", jiujitsu: "Jiu Jitsu",
  danca: "Dança", localizada: "Localizada", gluteos: "Glúteos", pilates: "Pilates", yoga: "Yoga",
  mobilidade: "Mobilidade", natacao: "Natação", hidro: "Hidroginástica", kids: "Kids", melhoridade: "Melhor idade",
  personal: "Personal trainer", recuperacao: "Recuperação"
};
