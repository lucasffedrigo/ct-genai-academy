import { lessons } from "./lessons";

type Guide = {
  focus: [string, string];
  example: string;
  question: string;
  answer: string;
};

export const studyGuides: Record<string, Guide> = {
  "1.1.1": {
    focus: ["Reconheça de onde vem a decisão: regras explícitas ou padrões aprendidos a partir de dados.", "Diferencie previsão de rótulos e geração de novos artefatos. Aprendizado profundo e IA generativa podem se sobrepor."],
    example: "Uma regra marca pedidos duplicados quando os IDs são iguais. Um classificador treinado agrupa falhas por categoria. Um modelo generativo redige um resumo das falhas. O objetivo de teste de cada solução muda com o tipo de saída que ela entrega.",
    question: "O que distingue um sistema simbólico de um classificador treinado com exemplos?",
    answer: "O simbólico aplica regras explícitas. O classificador aprende um padrão a partir dos exemplos de treinamento.",
  },
  "1.1.2": {
    focus: ["Explique a diferença entre token, palavra e janela de contexto.", "Relacione a geração probabilística à necessidade de verificar fatos, regras e resultados esperados."],
    example: "Ao enviar uma história longa, reserve parte da janela para a saída e priorize regras e critérios de aceitação. Se um requisito for omitido, um teste sugerido pode parecer válido sem ter base naquele contexto.",
    question: "Por que contar palavras não basta para saber se uma entrada cabe no LLM?",
    answer: "O limite é expresso em tokens, e a divisão de palavras, símbolos e texto varia com o tokenizador do modelo.",
  },
  "1.1.3": {
    focus: ["Diferencie pré-treinamento geral, ajuste para seguir instruções e capacidade voltada ao raciocínio.", "Escolha um modelo com base na tarefa e avalie qualidade, latência e custo em amostras representativas."],
    example: "Um resumo de log em campos fixos favorece um modelo que segue instruções. A análise de regras conflitantes pode justificar testar um modelo voltado a raciocínio, desde que ele mostre ganhos verificáveis.",
    question: "O que muda quando um modelo de fundação é ajustado para instruções?",
    answer: "Ele recebe treinamento adicional para responder melhor a comandos e formatos solicitados, em vez de apenas continuar texto.",
  },
  "1.1.4": {
    focus: ["Separe o que uma imagem comprova do que você precisa obter da regra de negócio.", "Combine uma entrada visual com texto, tarefa e formato de saída em um prompt de teste."],
    example: "Mostre um wireframe de cadastro e forneça a regra de obrigatoriedade. Peça que o modelo liste campos visíveis e identifique condições de teste. Uma indicação visual na imagem não comprova que a validação funciona.",
    question: "Que informação o prompt deve fornecer além da captura, ao pedir testes de um formulário?",
    answer: "A regra de negócio e o resultado desejado, indicando que o modelo deve separar observações da imagem de hipóteses sobre o comportamento.",
  },
  "1.2.1": {
    focus: ["Associe geração, transformação ou síntese à tarefa de teste adequada.", "Exija um critério verificável para aceitar cada artefato gerado."],
    example: "Ao pedir casos a partir de um requisito de limite de saque, revise se cada caso tem dados executáveis e um oráculo que realmente decorre da regra.",
    question: "Que checagem transforma um rascunho de script em um candidato útil para a suíte?",
    answer: "Revisar as asserções contra a base de teste e executar o script em um ambiente controlado.",
  },
  "1.2.2": {
    focus: ["Compare o controle manual de um chat com a padronização de uma integração.", "Considere quem fornece contexto, aprova a saída e controla acesso em cada formato."],
    example: "Um testador pode explorar uma falha isolada no chat. A análise diária de falhas favorece uma integração que use entradas padronizadas, filtros de dados e revisão registrada.",
    question: "O que uma integração de IA exige além do que se faz em um chat exploratório?",
    answer: "Definição de permissões, entradas e saídas padronizadas, monitoramento e responsabilidades de revisão.",
  },
  "2.1.1": {
    focus: ["Identifique papel, contexto, instrução, entrada, restrições e formato da resposta.", "Delimite o material de referência e declare o que fazer quando faltar uma regra."],
    example: "Peça a um assistente de testes que derive condições a partir de uma regra de desconto, cite o trecho correspondente e use uma tabela. Instrua-o a listar perguntas quando o requisito for ambíguo.",
    question: "Que parte do prompt evita que o modelo entregue uma lista livre quando você precisa de uma tabela?",
    answer: "O formato de saída, com colunas especificadas e, se necessário, um exemplo curto.",
  },
  "2.1.2": {
    focus: ["Identifique few-shot pelos exemplos e encadeamento pela passagem de resultados entre etapas.", "Reconheça meta-prompting quando o modelo ajuda a criar ou refinar a própria instrução."],
    example: "Para uniformizar títulos de defeitos, mostre títulos bem escritos. Para analisar uma história, separe a identificação de regras da geração de casos e revise as regras antes da segunda chamada.",
    question: "Qual técnica você está usando quando fornece três modelos de saída para imitação?",
    answer: "Few-shot prompting. Os exemplos mostram o padrão esperado para a resposta.",
  },
  "2.1.3": {
    focus: ["Diferencie as regras gerais da aplicação do pedido do usuário para aquele momento.", "Trate relatórios e anexos como dados e imponha permissões fora do modelo."],
    example: "A aplicação define que relatórios devem omitir identificadores pessoais. O usuário pede um resumo desta semana. Um anexo usado como entrada não altera as restrições da aplicação.",
    question: "Em qual camada você define a regra persistente de não divulgar dados pessoais?",
    answer: "Na configuração de sistema, acompanhada de controles da aplicação para filtrar e limitar o acesso aos dados.",
  },
  "2.2.1": {
    focus: ["Na análise de teste, identifique o que deve ser testado e quais informações faltam.", "Vincule condições a evidências da base de teste e encaminhe ambiguidades para validação."],
    example: "Para o cancelamento em até 24 horas, identifique o momento inicial da contagem, a fronteira e os estados de pedido permitidos. Se não houver regra sobre feriados, registre a dúvida em vez de criar um resultado esperado.",
    question: "Como tratar um caso no limite quando o requisito não diz se o limite é inclusivo?",
    answer: "Preserve a condição de fronteira e peça esclarecimento sobre o resultado esperado antes de implementar o teste.",
  },
  "2.2.2": {
    focus: ["Transforme condições aprovadas em casos com dados, passos e resultado esperado.", "Confira particionamento, valores-limite, rastreabilidade e asserções antes de incorporar os casos."],
    example: "Em um cadastro que aceita de 1 a 5 anexos, use casos nos valores 0, 1, 5 e 6. Informe ao modelo a origem do limite e peça que cada resultado cite a regra aplicada.",
    question: "Que informação deve acompanhar o caso gerado para tornar seu oráculo auditável?",
    answer: "A regra da base de teste que justifica o resultado esperado e os dados que acionam aquela regra.",
  },
  "2.2.3": {
    focus: ["Forneça operações permitidas e exemplos de scripts para apoiar a regressão automatizada.", "Execute, confira as asserções e verifique dependências. Na análise de resultados, confirme as causas propostas."],
    example: "Se a suíte oferece criar pedido e consultar estado, peça que o modelo use somente essas operações e verifique o estado final. A execução demonstra se a saída respeita a interface real.",
    question: "Por que um script gerado que executa sem erro ainda precisa de revisão?",
    answer: "Ele pode não verificar o resultado esperado, cobrir a regra errada ou depender de estado não controlado.",
  },
  "2.2.4": {
    focus: ["Defina período, unidade e estado das execuções antes de pedir um indicador.", "Confira denominador, contagens e evidência da tendência antes de tomar uma ação de controle."],
    example: "Se 30 testes passaram e 5 falharam, a proporção de aprovação entre testes com resultado é 30/35. Bloqueados e pendentes precisam ser informados separadamente para explicar o andamento.",
    question: "Por que 30 aprovações em 50 testes planejados não indicam, por si, a taxa de aprovação entre os testes com resultado?",
    answer: "O total planejado pode conter testes bloqueados e pendentes. O denominador deve refletir a população definida para a métrica.",
  },
  "2.2.5": {
    focus: ["Escolha a técnica pela dificuldade da tarefa, necessidade de padronização e custo de erro.", "Use pontos intermediários de revisão quando uma saída errada comprometer etapas posteriores."],
    example: "Use few-shot para padronizar Gherkin. Para analisar requisitos interdependentes, prefira separar análise e projeto em etapas, com revisão humana antes da geração de casos.",
    question: "Quando vale encadear prompts em vez de passar exemplos em uma única chamada?",
    answer: "Quando a tarefa tem subetapas dependentes e você precisa revisar um resultado intermediário antes de usá-lo.",
  },
  "2.3.1": {
    focus: ["Diferencie precisão, revocação, correção geral e adequação ao contexto.", "Escolha métricas específicas para o artefato e inclua custo de verificação humana quando medir eficiência."],
    example: "Se 6 de 8 alertas estão corretos e a referência contém 10 problemas, a precisão é 6/8 e a revocação é 6/10. Um sistema pode melhorar uma medida sem necessariamente melhorar a outra.",
    question: "Qual é a diferença entre precisão e revocação na busca de defeitos?",
    answer: "Precisão é a proporção de sugestões corretas entre as feitas. Revocação é a proporção dos defeitos reais encontrados.",
  },
  "2.3.2": {
    focus: ["Fixe a referência, os dados de teste e as métricas antes de comparar variantes.", "Registre modelo, configuração e repetição necessária para interpretar resultados variáveis."],
    example: "Compare dois prompts de cobertura com o mesmo conjunto de histórias. Conte critérios de aceitação cobertos, suposições sem fonte e esforço de revisão. Documente quais resultados motivaram o próximo ajuste.",
    question: "O que deve permanecer constante quando você quer atribuir uma diferença à redação do prompt?",
    answer: "A base de teste, a referência de avaliação, as métricas e a configuração do modelo. A redação é a variável comparada.",
  },
  "3.1.1": {
    focus: ["Reconheça afirmação sem fonte, dedução inválida e favorecimento sistemático de casos.", "Identifique qual erro ocorre no cenário antes de sugerir uma mitigação."],
    example: "Citar uma regra inexistente é uma alucinação. Aplicar um operador de limite de forma incorreta é erro de raciocínio. Gerar apenas cenários para um perfil pode revelar viés ou lacuna sistemática de cobertura.",
    question: "Qual é a diferença entre uma regra inventada e uma fronteira calculada incorretamente?",
    answer: "A regra inventada carece de evidência. A fronteira errada resulta de uma dedução incompatível com uma regra existente.",
  },
  "3.1.2": {
    focus: ["Crie uma trilha de verificação entre afirmações do modelo e a base de teste.", "Recalcule limites e investigue omissões de classes, perfis ou interações relevantes."],
    example: "Em uma proposta de testes de formulário, destaque resultados esperados sem requisito associado e confira se teclado, toque e leitores de tela são representados quando pertinentes.",
    question: "Que evidência permite distinguir um requisito genuíno de uma citação alucinada?",
    answer: "A localização do trecho correspondente em uma fonte autorizada, com versão e contexto compatíveis.",
  },
  "3.1.3": {
    focus: ["Apoie a geração em fontes aprovadas e valide as saídas com checagens independentes.", "Use decomposição para raciocínio complexo e uma revisão de diversidade para investigar viés."],
    example: "Use a especificação como entrada, confirme referências e recalcule limites com uma checagem determinística. Em seguida, verifique se a proposta inclui perfis e dados que representem o escopo real.",
    question: "Como reduzir o risco de adoção de um caso de teste com resultado esperado inventado?",
    answer: "Exija rastreabilidade ao requisito e compare o resultado com a base aprovada antes de aceitar o caso.",
  },
  "3.1.4": {
    focus: ["Padronize entradas e parâmetros e fixe a versão do modelo durante comparações.", "Use repetições para observar instabilidade e mantenha checagens determinísticas."],
    example: "Rode várias vezes a classificação do mesmo defeito. Se o rótulo varia sem mudança no relatório, dimensione a instabilidade antes de automatizar o roteamento.",
    question: "Reduzir a variabilidade do modelo elimina a necessidade de revisar a saída?",
    answer: "Não. Uma saída pode ser consistente e continuar incorreta. Valide fatos e oráculos independentemente.",
  },
  "3.2.1": {
    focus: ["Reconheça dados sensíveis em logs, capturas, prompts e artefatos de teste.", "Avalie retenção, acesso do provedor, origem das entradas e limites de permissão da aplicação."],
    example: "Antes de compartilhar registros de falha com um serviço, inventarie dados pessoais e tokens, confira quem pode acessar o conteúdo e determine os campos indispensáveis para análise.",
    question: "Por que o risco já existe antes de o modelo gerar uma resposta?",
    answer: "O envio pode expor informações ao provedor, à infraestrutura ou ao registro de logs, independentemente do que sair.",
  },
  "3.2.2": {
    focus: ["Identifique a exposição acidental de informações em entradas de teste.", "Reconheça que texto de origem não confiável pode influenciar uma integração com permissões excessivas."],
    example: "Uma integração para resumir anexos precisa ler apenas os relatórios autorizados. Permitir edição do sistema de defeitos cria um risco adicional que não é necessário para a tarefa.",
    question: "Que risco surge quando um leitor de relatórios também recebe autorização para excluir dados?",
    answer: "A ferramenta acumula uma permissão desnecessária. Uma ação induzida por entrada não confiável ou um erro pode causar alterações indevidas.",
  },
  "3.2.3": {
    focus: ["Minimize ou substitua dados antes de enviar a serviços externos.", "Combine controle de acesso, retenção e aprovação humana para ações que alterem dados."],
    example: "Gere logs candidatos sintéticos para testar a triagem. Em dados operacionais permitidos, remova identificadores locais e registre somente os metadados necessários para auditoria.",
    question: "Onde a remoção de um identificador sensível deve ocorrer: na entrada ou na resposta?",
    answer: "Na entrada, antes do envio ao serviço. Remover só na resposta não impede a primeira exposição.",
  },
  "3.3.1": {
    focus: ["Relacione volume de chamadas e tokens, tamanho do modelo e infraestrutura ao consumo.", "Diferencie consumo de energia de emissões, que dependem também da fonte de eletricidade."],
    example: "Compare gerar um resumo por teste com agregar por execução. Mantenha um patamar de qualidade e meça volume e tempo de processamento antes de estimar ganho ambiental.",
    question: "Por que o número de chamadas não permite calcular, sozinho, as emissões?",
    answer: "As chamadas podem usar modelos, tamanhos de entrada, hardware e fontes de energia diferentes.",
  },
  "3.4.1": {
    focus: ["Associe EU AI Act a regulação, ISO/IEC 42001 a sistema de gestão e NIST AI RMF a gestão de riscos.", "Reconheça exemplos e finalidades. Determine aplicabilidade conforme o contexto organizacional."],
    example: "Uma equipe pode consultar o NIST AI RMF para organizar riscos e usar uma norma de gestão para estruturar responsabilidades. A avaliação de obrigações legais depende do uso e da jurisdição.",
    question: "Qual referência é um framework de risco: EU AI Act, ISO/IEC 42001 ou NIST AI RMF?",
    answer: "NIST AI RMF. O EU AI Act é uma regulação, e a ISO/IEC 42001 é uma norma de sistema de gestão.",
  },
  "4.1.1": {
    focus: ["Identifique interface, camada de aplicação, fontes, modelo, validação e saída.", "Localize pontos para controlar dados, rastrear versões e observar falhas."],
    example: "O testador pede um resumo. A aplicação carrega apenas relatórios autorizados, monta o contexto e chama o modelo. Uma validação confere o formato antes da apresentação para revisão.",
    question: "Em que etapa uma solução deve limitar quais relatórios podem chegar ao modelo?",
    answer: "Na camada de aplicação que recupera as fontes e monta o contexto, antes de chamar o modelo.",
  },
  "4.1.2": {
    focus: ["Descreva a recuperação de trechos seguida de geração condicionada ao contexto.", "Avalie qualidade, versão e relevância das fontes. Separe RAG de ajuste fino."],
    example: "Ao analisar um reembolso, recupere a regra de uma especificação versionada e peça que a resposta a cite. Se a busca não encontrar a regra, encaminhe a dúvida em vez de completar com uma suposição.",
    question: "A recuperação de um documento no RAG altera os parâmetros do LLM?",
    answer: "Não. Ela acrescenta trechos ao contexto da chamada, sem retreinar o modelo.",
  },
  "4.1.3": {
    focus: ["Explique que um agente usa resultados para planejar próximas ações e pode usar ferramentas.", "Defina permissões, aprovação, critérios de parada e rastreabilidade."],
    example: "Um agente de triagem lê resultados e prepara uma proposta de agrupamento. A criação ou atualização de registros fica sujeita à revisão, com a evidência de cada agrupamento.",
    question: "Qual controle preserva a função humana quando um agente propõe alterar casos de teste?",
    answer: "Use permissões de leitura e exija aprovação antes de escrever, além de registrar a proposta e sua justificativa.",
  },
  "4.2.1": {
    focus: ["Reconheça que o ajuste fino altera parâmetros a partir de exemplos.", "Separe treino e avaliação e compare com prompt ou RAG antes de decidir pela adaptação."],
    example: "Para classificar mensagens em categorias internas estáveis, avalie exemplos rotulados que não participaram do treino. Compare com a qualidade e o custo de um prompt contendo alguns exemplos.",
    question: "Por que avaliar o fine-tuning com os mesmos exemplos do treino é insuficiente?",
    answer: "O resultado pode refletir memorização em vez de generalização. Use exemplos separados e representativos.",
  },
  "4.2.2": {
    focus: ["Versione modelo, prompts e critérios de avaliação e monitore a produção.", "Defina como detectar regressões de qualidade, custo ou latência e quando reverter uma mudança."],
    example: "Antes de trocar o modelo de resumo, rode um conjunto fixo de relatórios e compare referências inventadas, tempo e custo. Prepare uma configuração anterior que possa ser restaurada.",
    question: "Que evidência sustentaria reverter uma atualização do modelo usado para gerar testes?",
    answer: "Queda em métricas acordadas, como cobertura de requisitos, execução bem-sucedida ou adequação dos oráculos, medida em cenários representativos.",
  },
  "5.1.1": {
    focus: ["Reconheça o uso de soluções de IA fora do processo autorizado.", "Associe shadow AI a risco de retenção, auditoria, exposição e falta de revisão."],
    example: "Uma equipe envia logs internos a uma conta pessoal de IA por conveniência. A organização perde controle sobre retenção e compartilhamento. Um canal de aprovação pode oferecer uma alternativa autorizada para o mesmo trabalho.",
    question: "Por que o uso de uma conta pessoal para analisar relatório interno pode ser shadow AI?",
    answer: "Porque ocorre fora das ferramentas e controles aprovados, comprometendo governança sobre os dados e as decisões.",
  },
  "5.1.2": {
    focus: ["Defina problema, linha de base, indicadores, restrições e responsáveis.", "Vincule expansão do piloto a evidências e a um critério explícito de interrupção."],
    example: "Para um piloto de triagem, compare tempo total incluindo revisão e proporção de agrupamentos aceitos. Suspenda a expansão se houver exposição de dados ou aumento de retrabalho além do limite combinado.",
    question: "Por que medir só o tempo de geração de um caso de teste é insuficiente para avaliar o piloto?",
    answer: "A equipe também gasta tempo preparando entradas, revisando saídas, corrigindo erros e executando os casos.",
  },
  "5.1.3": {
    focus: ["Compare desempenho no contexto de teste, tamanho de janela, licenças, operação e suporte.", "Estime custo recorrente e considere privacidade e possibilidade de ajuste."],
    example: "Para classificar falhas repetitivas, compare um modelo menor e um maior no mesmo conjunto revisado. Inclua latência, custo, privacidade e esforço de correção para avaliar a decisão completa.",
    question: "Qual evidência justificaria escolher um modelo menor para classificação?",
    answer: "Ele atende aos limites de qualidade, acesso e suporte em dados representativos, com custo ou latência mais adequados.",
  },
  "5.1.4": {
    focus: ["Reconheça descoberta, definição de uso e utilização iterativa.", "Identifique a fase de cada caso de uso pelas atividades e decisões que estão ocorrendo."],
    example: "Uma oficina com testes simples representa descoberta. Um piloto com metas e infraestrutura decididas representa definição do uso. Um fluxo integrado com medição recorrente representa uso iterativo.",
    question: "Em qual fase a equipe integra a IA ao processo e mede continuamente os resultados?",
    answer: "Utilização e iteração. A equipe acompanha os efeitos e ajusta ferramentas e práticas.",
  },
  "5.2.1": {
    focus: ["Combine fundamentos de teste, domínio, elaboração de prompts e leitura crítica.", "Saiba avaliar resultados gerados, proteger dados e encaminhar incertezas."],
    example: "Ao revisar um caso para checkout, verifique limite de compra, dados representativos, relação com o requisito e impacto sobre clientes. Saber usar o modelo é apenas uma das competências.",
    question: "Que competências são necessárias para aceitar um teste de negócio gerado por IA?",
    answer: "Entender o domínio e técnicas de teste, avaliar a saída contra a base e identificar riscos e lacunas que exigem revisão.",
  },
  "5.2.2": {
    focus: ["Reconheça oficinas, mentoria, revisão em pares e comunidades de prática.", "Compartilhe exemplos aprovados com limites e critérios que funcionaram."],
    example: "Uma oficina pode pedir que equipes comparem dois prompts em dados fictícios, cruzem resultados e registem exemplos que se mostraram úteis e as condições em que foram avaliados.",
    question: "O que deve acompanhar um prompt compartilhado pela equipe para facilitar o aprendizado?",
    answer: "A tarefa, exemplos autorizados, critérios de avaliação, limites observados e contexto de uso.",
  },
  "5.2.3": {
    focus: ["Identifique como geração de rascunhos, revisão, execução e monitoramento alteram responsabilidades.", "Preserve a aprovação humana dos artefatos e esclareça quem mantém dados, modelos e ferramentas."],
    example: "A IA rascunha casos. O testador revisa critérios e aprova casos. A automação executa os aprovados e a equipe monitora resultados, falsos alertas e custos.",
    question: "A quem cabe aceitar a evidência de teste depois que uma ferramenta de IA escreve o rascunho?",
    answer: "À pessoa ou equipe responsável pela revisão e aprovação, com base nas regras e evidências da organização.",
  },
};

export const cards = lessons.map((lesson) => ({
  id: lesson.slug,
  lesson,
  ...studyGuides[lesson.section],
}));

export function findCard(id: string) {
  return cards.find((card) => card.id === id);
}
