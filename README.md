# Spott

A página da academia, pronta para o celular. Um link só para a bio do Instagram, com unidades, horários, planos, grade de aulas e aula experimental direto no WhatsApp.

Versão 29: página do Spott e apresentação no visual novo (preto, verde limão, tudo reto), perfis Pôster e Mosaico no lugar do Impacto, leitura revisada em todos os perfis e recursos extras que ligam no painel (professores, primeira aula, comodidades e benefícios, nota no Google, números, diária, movimento por horário e turmas com filtro).

Versão 28: modo dono no painel administrativo (o dono escolhe a academia e vê o painel como ela, sem o e-mail nem a senha dela); atalho "Abrir no painel administrativo" em cada cartão; Nova senha (link para a academia ou senha provisória nova) e Trocar e-mail. Versão 27: câmera no meio da barra de baixo, com Salvar na galeria e Compartilhar; segurança para o GitHub (e-mail do dono fora do código e das regras, dono reconhecido por donos/{uid}, .gitignore, publicação só da pasta site e guia SEGURANCA.md); painel administrativo das academias (admin/), com acesso criado pelo dono com senha provisória, senha nova no primeiro acesso e edição só do que é da academia. Versão 26: painel com planos em tabelas que abrem (cada plano com Editar e Excluir) e promoções em lista com a situação (No ar agora, Agendada, Encerrada, Desligada); plano em grupo (número de pessoas, preço do grupo e valor por pessoa na página); painel em preto, branco e cinza; faixa correndo com as modalidades liga e desliga pelo painel, com estilo próprio em cada perfil; feriados e manutenções em destaque (tipo, motivo, faixa listrada na semana e aviso); foto com a moldura da academia pela câmera, com salvar e compartilhar; slide de divulgação na apresentação. Versão 25: Vértice Academia como terceira demonstração (logo e fotos próprias, perfil Impacto); 4 perfis bem diferentes (Clássico escuro, Impacto escuro intenso com Oswald, Leve branco com Fraunces, Grafite cinza com Space Grotesk e seções em colunas); site e painel mais largos no computador; rodapé com "© ano academia · Página criada com Spott" centralizado, sem a barra tampar; apresentação com a logo entrando no lugar de "Sua logo aqui", fotos com vagas em branco e slide dos 4 perfis; página `apresentacao.html` só para assistir, ligada na página do Spott. Versão 24: botão do topo com Ver planos (sem Aula grátis); barra de baixo com WhatsApp e Instagram; "Como é o cadastro" com duas formas de ver: No celular (com a nota sobre tablet e notebook) e Apresentação (slides em 16:9 com tela cheia, como o telão do WorkTech). Versão 23: painel com "Como é o cadastro" (apresentação animada com a academia fictícia Vértice); seção "Acompanhe" com Instagram e WhatsApp nas páginas e botão do Instagram no cartão da academia; "Página criada com Spott" no canto do rodapé; rodapé da página do Spott avisando que Forja e Ritmo são fictícias. Versão 22: perfis com layout e animações próprias (Impacto: foto viva, nome animado, números contando, planos em carrossel; Leve: foto em cartão, títulos com serifa, modalidades em etiquetas, fotos em grade); site e perfis responsivos (celular, tablet e computador). Versão 21: painel com unidades (modalidades, horário por dia, feriados), planos e preços, promoção, fotos e layout de computador; 22 modalidades com ícones; contraste do Leve. Versão 20: painel com tela inicial e botão Início, cores originais salvas, eventos em lista (editar, novo, excluir, encerrados), editor avançado bloqueado por senha, login sem primeiro acesso; seletor de perfil só no painel. Versão 19: painel de controle (painel/) com Firebase: login só do dono, primeiro acesso com confirmação de e-mail, criar, editar, ativar e excluir academias, e-mail de acesso de cada uma; páginas lendo do Firestore. Versão 18: 3 perfis de página (Clássico, Impacto e Leve), seletor nas demonstrações e chamada na página do Spott. Versão 17: horário de treino em linha do tempo por dia (sem madrugada vazia, com marca de agora), legenda centralizada, pico justificado, barra de baixo com WhatsApp e Ver planos, botão do topo configurável. Versão 16: apresentação da academia sem o slogan, texto justificado e mais largo, botão de destaque "Falar no WhatsApp". Versão 15: transição com a logo completa; toque no logo ou nome do topo abre a apresentação da academia com o próximo evento. Versão 14: logos das academias no lugar das letras (topo, rodapé, cartões, transição e eventos); eventos mostrados de 2 em 2. Versão 13: eventos opcionais com calendário e aviso de próximo evento; riscos mais marcados nos botões brancos; PAINEL.md com o planejamento do painel. Versão 12: "Quero este plano" em branco com desgaste escuro em todos os planos. Versão 11: botões retangulares, sem contorno, com desgaste leve (riscos finos); Ver rota e WhatsApp da unidade continuam arredondados. Versão 10: título de unidades centralizado, endereço e horário de funcionamento em destaque, horários de pico explicados, nomes dos planos sem caixa alta e sem listras desenhadas. Versão 9: modalidades com descrição, unidades e horários ao toque; preços dos planos em destaque, com o que está incluso e a economia; textos dos cartões do Spott justificados. Versão 8: resposta ao toque (onda, vibração curta), transição da página do Spott para as academias, envio com carregamento e mensagem com tiques azuis. Versão 7: ponto da marca preto com listras, cartões das academias com foto e animação, foto em cada unidade, galeria em tela cheia e capa ajustável (posição e brilho). Versão 6: foto desfocada no fundo da abertura de cada academia; página do Spott em preto e branco, com retícula de quadrinho e o nome na fonte Bangers. Versão 5: fotos de exemplo nas duas academias, horário diferente por unidade, setas para arrastar unidades e fotos, e musculação no Ritmo. Versão 4: 10 fotos de exemplo por academia (veja FOTOS.md). Versão 3: página da plataforma mais curta e explicativa, horário de treino e aulas coletivas em seções separadas, e espaço pronto para as fotos de exemplo (veja FOTOS.md).

## O que tem aqui

| Pasta ou arquivo | Para que serve |
|---|---|
| `site/index.html` | Página da plataforma Spott |
| `site/forja/` | Forja Academia (fictícia): rede com 5 unidades |
| `site/ritmo/` | Ritmo Funcional (fictício): estúdio com grade de aulas |
| `site/vertice/` | Vértice Academia (fictícia): uma unidade de alto rendimento |
| `site/apresentacao.html` | Apresentação do cadastro só para assistir (aberta pela página do Spott) |
| `site/academia.html` | Modelo único que desenha qualquer academia |
| `site/js/academias.js` | Os dados de cada academia (é aqui que se cadastra uma nova) |
| `site/js/toque.js` | Onda do toque, vibração e transição entre páginas |
| `site/js/academia.js` | O código que monta a página a partir dos dados |
| `site/js/moldura.js` | Foto com a moldura da academia: câmera na página, moldura automática, salvar e compartilhar |
| `site/js/apresentacao.js` | Slides da apresentação (no painel e na página só para assistir) |
| `site/css/apresentacao.css` | Visual da apresentação (palco 16:9 que escala) |
| `site/css/perfis.css` | Os 5 perfis de página: Clássico, Leve, Grafite, Pôster e Mosaico (o Impacto saiu; quem tinha ele salvo abre no Pôster) |
| `site/fontes/` | Fontes locais (Bangers, Oswald, Fraunces e Space Grotesk, com as licenças) |
| `site/img/apresentacao/` | Imagens da Vértice em cada perfil, usadas no slide dos perfis |
| `site/css/academia.css` | O visual (as cores mudam por academia) |
| `montar.py` | Cria as pastas `forja/`, `ritmo/`... a partir do modelo, e o `admin/` a partir do painel |
| `fundo_spott.py` | Gera o fundo de retícula da página do Spott (`site/img/fundo-spott.svg`) |
| `desgaste.py` | Gera a textura de desgaste dos botões (`site/img/desgaste*.svg`) |
| `PAINEL.md` | O que cada academia vai poder editar no futuro painel administrativo |
| `FOTOS.md` | Nomes e descrições das fotos de exemplo de cada academia |
| `site/painel/` | Painel de controle (só o dono do Spott) |
| `site/admin/` | Painel administrativo das academias (gerado pelo `montar.py` a partir do painel) |
| `SEGURANCA.md` | Passo a passo de segurança antes de publicar no GitHub |
| `.gitignore` | O que nunca vai para o GitHub (capturas, zips, chaves) |
| `.github/workflows/pages.yml` | Publica só a pasta `site/` no GitHub Pages |
| `site/js/painel.js` | Código do painel |
| `site/js/spott-dados.js` | Conversões do banco e leitura das academias no Firestore |
| `site/js/firebase-config.js` | Configuração pública do Firebase e e-mail do dono |
| `firestore.rules` | Regras de segurança do Firestore (cole no console e publique) |
| `testes/teste_painel.py` | Teste do painel de controle e do painel administrativo, com Firebase falso (126 verificações) |
| `testes/teste_spott.py` | Teste automático do site (126 verificações, com câmera falsa) |

## Antes de publicar no GitHub

Leia e siga o `SEGURANCA.md`, na ordem. Os dois primeiros passos (criar `donos/<seu UID>` no Firestore e publicar o `firestore.rules` novo) precisam vir antes de enviar o código da versão 27, senão o painel de controle não reconhece o dono.

## Como abrir

Abra a pasta `site` com o Live Server do VS Code. As páginas são feitas primeiro para o celular e também se ajustam ao tablet e ao computador, usando a largura da tela.

## Cadastrar uma academia nova

1. Em `site/js/academias.js`, copie o bloco `ritmo: { ... }`, troque o identificador (por exemplo `target`) e preencha nome, cores, unidades, planos e grade.
2. Rode `python3 montar.py`. Ele cria `site/target/index.html`.
3. Pronto: a página fica em `.../target/`.

## Antes de usar com uma academia de verdade

* Em `site/js/academias.js`, mude `SPOTT.demo = true` para `false`. Assim os botões abrem o WhatsApp e o mapa de verdade, em vez da janela de demonstração.
* Coloque os números reais de WhatsApp de cada unidade (só números, com 55 e DDD).
* Coloque em `site/img/<academia>/` as fotos da própria academia, com os nomes de FOTOS.md. Use apenas fotos da própria academia e depoimentos reais, autorizados pelos alunos. Tire as marcas de "exemplo".
* Em `site/index.html`, preencha `CONTATO_SPOTT` com o seu número para o botão "Falar com a Spott".
* Nome: antes de investir na marca, faça uma busca no INPI (busca.inpi.gov.br) pelo nome Spott.

## Teste

```
pip install playwright && playwright install chromium
python3 testes/teste_spott.py
```

## Publicar no GitHub Pages
1. Suba a pasta `site` para o repositório e ative o GitHub Pages.
2. No Firebase, em Authentication > Configurações > Domínios autorizados, adicione o seu endereço `seuusuario.github.io`.
3. Sempre que `firestore.rules` mudar, cole no Firestore > Regras e clique em Publicar.
4. Faça o Primeiro acesso do painel logo depois de publicar.
