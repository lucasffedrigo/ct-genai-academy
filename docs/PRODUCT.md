# CT-GenAI Academy — Produto v0.1
Plataforma independente de estudos em pt-BR, responsiva e extensível.
## Escopo
Dashboard com progresso, aulas por objetivo oficial, simulados de 10/20/40 questões conforme disponibilidade, gabarito após encerramento, pontuação ponderada, flashcards com revisão espaçada, histórico por capítulo e nível cognitivo, biblioteca oficial e importação JSON validada. Banco planejado de 200 questões autorais revisadas. Dados ausentes não equivalem a zero. Recomendações priorizam lacunas, erros e revisões vencidas.
## Arquitetura
Next.js, TypeScript, Tailwind, Supabase, Vercel, Vitest, Playwright. Conteúdo versionado; dados individuais privados com RLS e autenticação. Correção de simulados no servidor. Sem API paga de IA no MVP.
## Roadmap
1. Fundação: scaffold, layout, navegação, dashboard com estados vazios, configuração Supabase e migrações RLS, testes básicos.
2. Aulas e progresso: trilha baseada no syllabus oficial, referências e registro de conclusão.
3. Simulados: banco, seleção, pesos, cronômetro, correção e histórico. Verificar blueprint oficial antes de oferecer modo prova.
4. Flashcards e recomendações adaptativas.
5. Testes, CI e publicação autorizada.
## Critérios Sprint 1
Aplicação executa localmente com README atualizado; navegação acessível e responsiva; login e logout quando Supabase configurado; sem segredos; estados vazios honestos; isolamento de usuários por RLS; lint, typecheck, testes e build documentados. Sem inventar progresso.
## Referências
https://bstqb.qa/ct-genai
https://istqb.org/certifications/gen-ai/
https://glossary.istqb.org/
