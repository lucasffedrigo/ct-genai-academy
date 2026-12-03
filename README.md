# CT-GenAI Academy

Plataforma independente de preparação para a certificação ISTQB CT-GenAI v1.1, em português brasileiro.

## Executar localmente

Instale o Node.js 22.18 ou superior e use o npm.

```bash
npm ci
npm run dev
```

Acesse [localhost:3000](http://localhost:3000). Com as variáveis do Supabase vazias, a aplicação abre em modo demonstrativo. As 37 aulas autorais e as referências oficiais ficam disponíveis. O modo demonstrativo salva conclusões neste navegador, sem conta. Esses registros ficam neste perfil e não são sincronizados com o Supabase.

## Habilitar autenticação com Supabase

1. Copie `.env.example` para `.env.local`. Preencha `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` com a URL e a chave publicável do projeto. Mantenha chaves secretas e de serviço fora do frontend e do repositório.
2. Aplique [a migração](supabase/migrations/20261203000000_create_lesson_progress.sql) pelo SQL Editor ou, com a CLI do Supabase instalada e autenticada, use a CLI v3 e execute `supabase link --project-ref <referencia>` seguido de `supabase db push --remote` no projeto de desenvolvimento. A migração cria a tabela de conclusões com RLS. Cada usuário autenticado pode ler e registrar suas próprias conclusões.
3. Habilite o provedor de e-mail e crie um usuário de teste em **Authentication → Users**, com e-mail confirmado e senha. Reinicie o servidor e use **Entrar**. Depois, use **Sair** para encerrar a sessão deste navegador.

Abra uma aula e selecione **Marcar como concluída**. Uma inscrição por aula e por conta é gravada em `lesson_progress`. O dashboard, a trilha e a página **Desempenho** mostram os registros salvos, sem simular métricas. Recarregue a página e compare duas contas de teste para validar persistência e isolamento.

## Simulados e banco de questões

O módulo **Simulados** inclui 20 questões autorais baseadas no syllabus CT-GenAI v1.1. O banco inicial permite treinos com 10 ou 20 questões. A opção de 40 fica disponível para treino quando houver questões suficientes no banco. O servidor guarda as respostas conforme são selecionadas e apresenta gabarito, comentários e pontuação só depois do encerramento manual ou do fim do prazo.

O treino distribui questões entre capítulos e prioriza itens inéditos. Uma questão passa a ser repetida após ser incluída em uma tentativa anterior do mesmo perfil. O resultado separa itens inéditos e repetidos, além de mostrar pontos por capítulo e nível cognitivo. Questões em branco valem zero.

A [tabela oficial do ISTQB v1.21](https://istqb.org/?sdm_process_download=1&download_id=3832#page=30) documenta 40 questões em 60 minutos, pesos de 1 ponto para K1/K2 e 2 para K3 e distribuição por capítulo de 7/11/10/5/7. A tabela-resumo ainda identifica o CT-GenAI como v1.0. O aplicativo usa os pesos como referência e oferece **treino autoral**, sem modo prova ou previsão de aprovação.

### Importar um banco

Use o [banco JSON incluído](content/practice-questions.json) como modelo. O importador valida a versão do formato, IDs únicos, objetivos do syllabus, pesos e quatro alternativas distintas com explicações e gabarito. Revise a qualidade do conteúdo antes de importar. Preserve o ID ao corrigir a redação da mesma questão e use um ID novo para uma questão diferente, pois o histórico de exposição usa esse identificador.

```bash
npm run questions:import -- caminho/do/banco.json
```

A importação válida substitui o banco para novas tentativas. Tentativas em andamento e correções anteriores conservam o conteúdo com que foram iniciadas. Um arquivo inválido preserva o banco anterior.

### Onde o histórico fica salvo

O SQLite embutido no Node grava os simulados em `.academy-data/`, fora do Git. Aponte `ACADEMY_QUIZ_DATA_DIR` para outro diretório privado e gravável se precisar manter os dados em um volume persistente. Use a mesma configuração no servidor e no importador. Em instalações sem volume persistente o histórico pode se perder ao reiniciar ou trocar de instância.

Sem conta, o histórico pertence ao perfil do navegador que iniciou a tentativa, identificado por um cookie HTTP-only. Com sessão Supabase, pertence à conta autenticada nesse servidor. Os históricos são independentes e não são transferidos ao entrar ou sair da conta. As telas mostram até 50 tentativas recentes.

## Hospedar e acessar de fora de casa

- [Servidor de casa com Docker e acesso privado pelo Tailscale](docs/DEPLOY-CASA.md)
- [Preparação para Vercel e requisitos de persistência](docs/DEPLOY-VERCEL.md)

## Validação

```bash
npm run lint
npm run typecheck
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```

O GitHub Actions roda a mesma suíte nos PRs e na `main`, além de testar a migração RLS com duas contas e acesso anônimo em PostgreSQL descartável. Uma suíte separada roda o fluxo de login, conclusão de aula e logout com GoTrue e PostgREST locais de teste.

Em Linux, caso faltem dependências do navegador, instale-as com `npx playwright install --with-deps chromium` em um ambiente com permissão para instalar pacotes do sistema. O Playwright inicia o app na porta 3100 em modo demonstrativo e cobre a navegação em desktop e celular. Para iniciar o build de produção, use `npm start`.

## Documentação

- [Especificação do produto](docs/PRODUCT.md)
- [Instruções para agentes de desenvolvimento](AGENTS.md)

## Conteúdo da Sprint 2

A trilha cobre os 37 objetivos teóricos dos cinco capítulos do syllabus oficial em inglês, versão 1.1 de 27/04/2026. Cada aula indica o código, nível, seção e página de referência. A biblioteca também aponta para a tradução do BSTQB. Há uma divergência na redação do objetivo GenAI-1.1.4 entre os dois documentos. A aula cobre visão e linguagem e inclui prática de instrução multimodal, seguindo a edição em inglês para o objetivo.

## Revisão e desempenho

Abra **Flashcards** para revisar um cartão por objetivo oficial. Confira a resposta e indique se lembrou. Os acertos avançam pelos intervalos de 1, 3, 7 e 14 dias; um erro volta ao intervalo de um dia. A fila mostra as revisões vencidas antes de cartões novos. Aulas também têm um link para o cartão correspondente.

Em **Desempenho**, consulte seus acertos por capítulo e nível cognitivo, com questões inéditas e repetidas separadas. A análise usa até 50 tentativas encerradas. “Sem respostas” indica falta de evidência, enquanto “0 acertos em N respostas” indica respostas registradas sem acerto. Questões em branco não contam como avaliação do objetivo. As recomendações exibem o motivo da revisão e links para aulas, cartões ou correções.

As revisões usam o mesmo SQLite e o mesmo perfil dos simulados. Sem Supabase, ficam associadas ao navegador neste servidor. Os intervalos são uma heurística de estudo, e a nota dos treinos não indica aprovação.

As 37 aulas incluem pontos para dominar, exemplo comentado, exercício, resposta de verificação e referência oficial. Tópicos selecionados têm leituras e aulas da Microsoft ou IBM como complemento em inglês. Os links abrem as páginas dos autores, que podem incluir assuntos mais amplos do que os objetivos da prova.

## Referências oficiais

- [BSTQB](https://bstqb.qa/ct-genai)
- [ISTQB](https://istqb.org/certifications/gen-ai/)
- [Glossário ISTQB](https://glossary.istqb.org/)

Projeto independente, sem vínculo oficial com ISTQB ou BSTQB. Questões autorais de treinamento não são questões reais de exame.
