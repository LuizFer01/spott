# Painel administrativo das academias (planejamento)

Lista do que cada academia poderá editar sozinha no futuro painel. Tudo isto já existe nos dados (`site/js/academias.js`) e a página já sabe mostrar. O painel só vai preencher esses campos.

## Perfil (visual da página)
- **Clássico:** escuro e sóbrio, foto desfocada ao fundo, seções que entram de leve
- **Impacto:** foto em tela cheia que se move devagar, nome entrando palavra por palavra, números contando, títulos fortes com traço animado, modalidades em cartões grandes, planos em carrossel de arrastar
- **Leve:** fundo claro, títulos com serifa, foto da academia num cartão logo abaixo do texto, modalidades em etiquetas, fotos em grade, botões arredondados, animações suaves
- Mesmos dados nos três: a academia troca quando quiser, sem perder nada

## Painel de controle (só o dono do Spott) · FEITO na versão 19
- Entrada discreta: um tracinho na frase "As academias de exemplo são fictícias", no rodapé da página do Spott
- Login aceito somente para o dono do Spott; a senha fica só no Firebase Auth (nunca no código). Desde a versão 27, o dono é reconhecido pelo documento donos/{uid} no Firestore (veja SEGURANCA.md)
- Cria, edita e exclui academias; define e troca o e-mail de acesso de cada academia (um por academia)
- Edita tudo de qualquer academia (todos os campos desta lista)
- A academia cria a própria senha no "Primeiro acesso"; apagar o e-mail dela corta o acesso na hora (regras do Firestore)

## Identidade
- Nome, sigla, slogan e texto de apresentação
- Logo: emblema quadrado (`logo`, em img/<academia>/emblema.jpg) e logo completa (img/<academia>/logo.jpg)
- Cores (principal, fundo, fundo2, suave)
- Instagram
- Foto de capa da abertura: `capa`, `capaPosicao` (que parte da foto aparece) e `capaBrilho`

## Botões fixos
- Botão do canto superior direito (`botaoTopo`), à escolha da academia:
  - `aula`: **Aula grátis** (abre o agendamento da aula experimental)
  - `planos`: **Planos** (leva à seção de planos)
  - `eventos`: **Eventos** (leva ao calendário; se não houver evento futuro, volta a ser Aula grátis)
  - `rota`: **Ver rota** (abre o mapa da unidade escolhida)
- Barra de baixo: **WhatsApp** em destaque e **Ver planos** ao lado.

## Unidades
- Nome, endereço, WhatsApp, foto, texto "sobre" (ex.: unidade só para mulheres, unidade premium)
- Horário de funcionamento por dia (com fechamento à meia noite, `24:00`)
- Modalidades oferecidas e tabela de planos da unidade

## Modalidades
- Descrição de cada modalidade (`sobreModalidades`): aparece ao tocar na modalidade

## Grade e horários
- Aulas coletivas por unidade e dia
- Horários de pico (`pico.horas`) e dica de horário tranquilo (`pico.dica`)

## Planos
- Nome, preço, condição (`obs`), economia, itens inclusos e plano "Mais escolhido"

## Eventos (opcional)
- Liga ou desliga a seção: `eventos.mostrar`
- Cada evento: título, data, hora, unidade e descrição
- Quando ligado e com evento futuro:
  - aparece o aviso **"Próximo evento: 10 de janeiro"** junto aos destaques do topo (ao lado de unidades, modalidades e aula experimental), levando ao calendário;
  - aparece a seção **Eventos**, logo depois da Estrutura, com calendário do mês, dias marcados e o botão "Quero participar" (mensagem pronta para o WhatsApp).
- Quando desligado ou sem eventos futuros: nada aparece.

## Estrutura, depoimentos e perguntas
- Fotos da estrutura com legenda
- Depoimentos (somente reais e autorizados)
- Perguntas frequentes

## Como o painel funciona (versão 19)
- Endereço: `painel/` (entrada pelo tracinho em "fictícias", no rodapé do Spott)
- Login: só o dono do Spott, com a conta já criada (Primeiro acesso e Esqueci a senha foram retirados na versão 20); sem e-mail confirmado, nada abre
- Tela inicial: Academias cadastradas, Nova academia e Ver o site; botão Início em todas as telas
- Editor: visual original guardado (Usar cores originais); eventos em lista com Editar, Novo evento e Excluir (os que já passaram aparecem como Encerrado); editor avançado bloqueado até confirmar a senha, e bloqueia de novo ao sair
- Perfil (Clássico, Impacto, Leve): escolhido só no painel; as páginas das academias não mostram mais o seletor
- Lista: academias com ativar e desativar, e-mail de acesso (salvar e remover), editar, ver página e excluir (pede para digitar o endereço)
- Importar exemplos: copia a Forja e o Ritmo para o banco
- Nova academia: nome e endereço (só letras e números); nasce desativada
- Editor: identidade, visual (perfil, botão do topo, cores, logos, capa), horários de pico, descrição das modalidades, eventos e o editor avançado (unidades, planos, grade, fotos, depoimentos e perguntas)
- Páginas públicas: `academia.html?a=<endereço>` lê do banco; se a academia estiver desativada ou não existir, mostra "Página indisponível"; Forja e Ritmo continuam funcionando com os dados locais quando não estão no banco

## Novidades da versão 21
- Unidades no painel: nome, endereço, WhatsApp, foto, texto, tabela de planos, modalidades (22 no catálogo, com ícones), horário de cada dia da semana e feriados ou dias especiais (fechada ou com horário próprio, com motivo)
- Planos e preços: tabelas de planos, cada plano com nome, preço, condição, economia, Mais escolhido e itens; nova tabela e remover tabela sem uso
- Promoção: título, detalhes, início e fim; aparece numa faixa abaixo do topo e em destaque nos planos, e some sozinha fora das datas
- Fotos da estrutura: escolher arquivo, legenda, ordem e excluir (o envio do arquivo continua pela pasta do site)
- Editor avançado ficou só para grade de aulas, depoimentos e perguntas
- Painel em layout de computador, com índice das seções ao lado

## Novidades da versão 23

- Tela inicial com "Como é o cadastro": apresentação animada, com a academia fictícia Vértice, das 6 etapas (identidade, unidades e horários, modalidades e aulas, planos e promoções, fotos, página no ar). Dá para pausar, recomeçar e clicar em cada etapa.
- "Nova academia" continua: a academia envia a lista do documento "Spott · o que a academia precisa enviar", o dono cadastra no painel, fotos e logo passam por revisão e a página é ativada depois da prévia.

## Novidades da versão 24

- "Como é o cadastro" tem duas formas de ver, escolhidas no canto de cima:
  - **No celular:** a animação do celular sendo montado, com a nota de que a página é feita primeiro para o celular e também se ajusta ao tablet e ao notebook.
  - **Apresentação:** 10 slides em 16:9 para mostrar no notebook, na TV ou no projetor: capa, do envio à página no ar, as 6 etapas (com o que a academia envia e um exemplo da Vértice), celular, tablet e notebook, e o convite final. Troca sozinha, tem pausa, setas do teclado, espaço para pausar e F para tela cheia. Em tela cheia, os controles somem depois de 3 segundos parado.
- Botão do canto superior: Ver planos (padrão), Eventos ou Ver rota. A opção Aula grátis saiu, porque o convite para a aula experimental já fica no início da página. Academias salvas com a opção antiga passam a mostrar Ver planos.
- Barra de baixo das páginas: WhatsApp e Instagram. Se a academia não tiver Instagram, o segundo botão volta a ser Ver planos.

## Novidades da versão 25

- Perfil da página com 4 opções, bem diferentes entre si (não só na cor):
  - **Clássico (escuro):** nas cores da academia, foto desfocada ao fundo da abertura.
  - **Pôster (na cor da academia):** a página inteira na cor principal, foto da abertura em duas cores, nome em letras altas (Oswald), quadros pretos com sombra chapada, faixa correndo, seções numeradas e modalidades em lista.
  - **Mosaico (claro, em quadros):** fundo cinza claro, cada seção num quadro branco, letra forte e apertada, cantos retos; no computador as seções ficam lado a lado em tamanhos diferentes.
  - O Impacto saiu. Quem tinha ele salvo abre no Pôster.
  - **Leve (branco):** fundo branco, títulos com serifa (Fraunces), foto em cartão arredondado e modalidades em etiquetas.
  - **Grafite (cinza):** fonte Space Grotesk, cantos retos, foto emoldurada com legenda e, no computador, cada seção em duas colunas (título à esquerda, conteúdo à direita).
- Importar exemplos traz a Forja (Clássico), o Ritmo (Leve) e a Vértice (Pôster).
- Painel mais largo no computador (até 1440 px), no mesmo padrão do site. O futuro painel administrativo de cada academia segue o mesmo padrão.
- Apresentação: a logo da academia entra no lugar de "Sua logo aqui", as fotos mostram vagas em branco e há um slide com os 4 perfis. A mesma apresentação, só para assistir, fica em `apresentacao.html`, ligada na página do Spott.

## Novidades da versão 26

- **Planos e preços:** cada tabela abre e fecha como as unidades. Cada plano aparece numa linha (nome, preço e selos) com Editar e Excluir; Novo plano já abre os campos.
- **Plano em grupo:** em Tipo de plano, escolha Em grupo e informe o número de pessoas (2 a 20). O preço é do grupo todo. O painel e a página mostram quanto sai por pessoa, e o botão da página vira "Quero para o meu grupo". O futuro painel administrativo de cada academia segue o mesmo formato.
- **Promoções:** lista como a dos eventos, com a situação de cada uma: No ar agora, Agendada, Encerrada ou Desligada. Fica no ar a primeira promoção ligada que está dentro das datas.
- **Faixa correndo com as modalidades:** liga e desliga no Visual, com prévia no próprio painel. Funciona em todos os perfis (sem escolha salva, aparece só no Pôster).
- **Foto com a moldura:** liga e desliga no Visual. A moldura automática usa a logo, o nome, as cores e o Instagram da academia. Se a academia tiver uma moldura própria, informe o nome do arquivo PNG (com transparência de verdade, 1080 x 1920).
- **Datas especiais:** nada muda no cadastro. A página mostra o tipo (Feriado, Manutenção ou Aviso), deduzido do motivo escrito, com destaque na semana, no cartão da unidade e num aviso quando a semana tem data diferente. Escreva motivos claros: "Natal", "Manutenção do ar condicionado".
- O painel tem paleta própria em preto, branco e cinza, separada das cores do site.

## Novidades da versão 27: painel administrativo das academias

- Endereço: `admin/` (gerado pelo `montar.py` a partir de `painel/index.html`, no modo academia). A página do Spott leva até ele pelo topo e pela abertura.
- **Criar o acesso (painel de controle):** no cartão da academia, digite o e-mail dela e uma senha provisória (ou toque em Gerar) e toque em Criar acesso. Envie os dois para a academia por um canal seguro (WhatsApp direto, por exemplo).
- **Primeiro acesso (painel administrativo):** a academia entra com a senha provisória e o painel pede na hora "Crie a sua senha" (8 caracteres, letra e número). Só depois disso ela edita a página.
- **O que a academia edita:** textos, horários de pico, unidades (com horários e feriados), planos e preços (com planos em grupo), promoções e eventos. **Fica com o dono:** ativar a página, nome, perfil, cores, logos, capa, fotos, moldura, faixa, grade de aulas, depoimentos e perguntas. As regras do Firestore conferem isso no servidor.
- **O que o dono acompanha:** situação do acesso (aguardando o primeiro acesso, ativo ou pausado), quando a academia criou a senha, o último acesso e a última alteração feita por ela (com o e-mail de quem alterou).
- **O que o dono pode fazer:** enviar um link de senha nova para o e-mail da academia, pausar e liberar o acesso, e remover o acesso.
- **Senhas:** nenhuma senha fica no banco ou no código. A senha que a academia cria fica só no Firebase Auth, guardada de forma que ninguém consegue ler, nem o dono. Para ajudar uma academia que esqueceu a senha, use Enviar link de senha nova.

## Novidades da versão 28: o dono no painel administrativo

- **Modo dono:** entrando em `admin/` com a conta de dono, o painel pede a academia e mostra exatamente o que ela vê, com o aviso "Modo dono" no topo. Não precisa do e-mail nem da senha da academia. As alterações ficam registradas com o e-mail do dono, e o último acesso da academia não muda.
- **Atalho:** cada cartão do painel de controle tem "Abrir no painel administrativo", que abre direto a academia certa em outra aba.
- **Nova senha:** dois caminhos. (1) Enviar o link: a academia cria a senha sozinha. (2) Senha provisória nova: o Firebase não deixa um site trocar a senha de outra pessoa, então primeiro exclua o login antigo em Authentication no console (o painel mostra o link), depois gere e crie a senha provisória no painel. A academia troca de novo no próximo acesso.
- **Trocar e-mail:** o e-mail antigo perde o acesso na hora, e o novo começa com uma senha provisória. O login antigo fica no Firebase sem acesso a nada (pode ser excluído em Authentication).
- Editar tudo, inclusive visual, fotos e grade, continua no painel de controle, em Editar.

## Próximas partes
- Formulário próprio para a grade de aulas (hoje no editor avançado)
- Painel da academia (cada academia edita só a sua página)
- Envio de fotos pelo painel (o Firebase Storage pede o plano pago Blaze; por enquanto as fotos vão na pasta do site)
- Textos da página do Spott editáveis pelo painel (a regra `config` já está pronta)

## Ainda a decidir para o painel
- Login de cada academia e quem pode editar
- Onde ficam os dados (por exemplo, Firebase, como no WorkTech)
- Envio de fotos pelo próprio painel


## Versão 29: recursos extras

No editor, a seção **Recursos extras** liga ou desliga cada recurso. Desligado, ele some da página sem perder o que foi escrito. A academia também pode editar.

- **Professores:** um por linha, no formato Nome | O que ensina. Aparece com as iniciais num quadradinho.
- **Sua primeira aula:** frase de abertura e itens do que levar e do que esperar, com o botão da aula experimental.
- **Comodidades e benefícios:** estacionamento, vestiário, ar condicionado, acessibilidade e outros, mais os selos Wellhub e TotalPass.
- **Nota no Google:** nota, número de avaliações e link da página no Google, logo abaixo dos destaques da abertura.
- **A academia em números:** até 4 números verdadeiros.
- **Diária para visitantes:** preço e botão que abre o WhatsApp da unidade.
- **Movimento ao longo do dia (opcional):** como a academia costuma ficar das 5h às 23h, em quatro níveis. Aparece no horário de treino, com a hora atual marcada.
- **Turmas por público e nível:** etiquetas nas aulas da grade (Kids, Iniciante, Avançado...) e, se marcado, um filtro acima da grade.

Nas academias de exemplo, esses dados são de exemplo e aparecem marcados assim na página.
