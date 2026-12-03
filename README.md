# CT-GenAI Academy

Plataforma independente de preparação para a certificação ISTQB CT-GenAI v1.1, em português brasileiro.

## Executar localmente

Instale o Node.js 22 ou superior e use o npm.

```bash
npm ci
npm run dev
```

Acesse [localhost:3000](http://localhost:3000). Com as variáveis do Supabase vazias, a aplicação abre em modo demonstrativo. A navegação e as referências oficiais ficam disponíveis, e os indicadores exibem estados vazios.

## Habilitar autenticação com Supabase

1. Copie `.env.example` para `.env.local`. Preencha `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` com a URL e a chave publicável do projeto. Mantenha chaves secretas e de serviço fora do frontend e do repositório.
2. Aplique [a migração](supabase/migrations/20261203000000_create_lesson_progress.sql) pelo SQL Editor ou, com a CLI do Supabase instalada e autenticada, use a CLI v3 e execute `supabase link --project-ref <referencia>` seguido de `supabase db push --remote` no projeto de desenvolvimento. A migração cria a tabela de conclusões com RLS. Cada usuário autenticado pode ler e registrar suas próprias conclusões.
3. Habilite o provedor de e-mail e crie um usuário de teste em **Authentication → Users**, com e-mail confirmado e senha. Reinicie o servidor e use **Entrar**. Depois, use **Sair** para encerrar a sessão deste navegador.

A Sprint 1 prepara a autenticação e o banco. O registro de aulas e a exibição de progresso entram na Sprint 2. Teste login, logout e isolamento entre contas em um projeto de desenvolvimento antes de usar dados reais.

## Validação

```bash
npm run lint
npm run typecheck
npm test
npx playwright install chromium
npm run test:e2e
npm run build
```

Em Linux, caso faltem dependências do navegador, instale-as com `npx playwright install --with-deps chromium` em um ambiente com permissão para instalar pacotes do sistema. O Playwright inicia o app na porta 3100 em modo demonstrativo e cobre a navegação em desktop e celular. Para iniciar o build de produção, use `npm start`.

## Documentação

- [Especificação do produto](docs/PRODUCT.md)
- [Instruções para agentes de desenvolvimento](AGENTS.md)

## Referências oficiais

- [BSTQB](https://bstqb.qa/ct-genai)
- [ISTQB](https://istqb.org/certifications/gen-ai/)
- [Glossário ISTQB](https://glossary.istqb.org/)

Projeto independente, sem vínculo oficial com ISTQB ou BSTQB. Questões autorais de treinamento não são questões reais de exame.
