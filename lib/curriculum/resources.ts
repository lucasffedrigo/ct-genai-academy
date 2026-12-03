type Resource = {
  title: string;
  url: string;
  kind: "Aula com vídeo" | "Leitura";
  publisher: string;
  language: "inglês";
  sections: string[];
};

const microsoftCourse = "https://github.com/microsoft/generative-ai-for-beginners/tree/main/";

const resources: Resource[] = [
  { title: "Introdução à IA generativa e aos LLMs", url: microsoftCourse + "01-introduction-to-genai", kind: "Aula com vídeo", publisher: "Microsoft", language: "inglês", sections: ["1.1.1", "1.1.2", "1.1.3", "1.2.1"] },
  { title: "Fundamentos de engenharia de prompts", url: microsoftCourse + "04-prompt-engineering-fundamentals", kind: "Aula com vídeo", publisher: "Microsoft", language: "inglês", sections: ["2.1.1", "2.1.2", "2.1.3", "2.2.5", "2.3.2"] },
  { title: "Uso responsável de IA generativa", url: microsoftCourse + "03-using-generative-ai-responsibly", kind: "Aula com vídeo", publisher: "Microsoft", language: "inglês", sections: ["3.1.1", "3.1.2", "3.1.3", "5.1.1", "5.1.2"] },
  { title: "Segurança em aplicações com IA generativa", url: microsoftCourse + "13-securing-ai-applications", kind: "Aula com vídeo", publisher: "Microsoft", language: "inglês", sections: ["3.2.1", "3.2.2", "3.2.3"] },
  { title: "RAG e bases vetoriais", url: microsoftCourse + "15-rag-and-vector-databases", kind: "Leitura", publisher: "Microsoft", language: "inglês", sections: ["4.1.2"] },
  { title: "Agentes de IA", url: microsoftCourse + "17-ai-agents", kind: "Aula com vídeo", publisher: "Microsoft", language: "inglês", sections: ["4.1.3"] },
  { title: "Ajuste fino de LLMs", url: microsoftCourse + "18-fine-tuning", kind: "Aula com vídeo", publisher: "Microsoft", language: "inglês", sections: ["4.2.1", "5.1.3"] },
  { title: "Ciclo de vida de uma aplicação generativa", url: microsoftCourse + "14-the-generative-ai-application-lifecycle", kind: "Aula com vídeo", publisher: "Microsoft", language: "inglês", sections: ["4.1.1", "4.2.2", "5.1.4", "5.2.3"] },
  { title: "O que é governança de IA?", url: "https://www.ibm.com/think/topics/ai-governance", kind: "Leitura", publisher: "IBM", language: "inglês", sections: ["3.4.1", "5.1.1", "5.1.2", "5.1.4", "5.2.1", "5.2.2", "5.2.3"] },
  { title: "O que são modelos de linguagem?", url: "https://www.ibm.com/think/topics/large-language-models", kind: "Leitura", publisher: "IBM", language: "inglês", sections: ["1.1.2", "1.1.3", "1.1.4"] },
  { title: "O que é engenharia de prompts?", url: "https://www.ibm.com/think/topics/prompt-engineering", kind: "Leitura", publisher: "IBM", language: "inglês", sections: ["2.1.1", "2.1.2", "2.2.1", "2.2.2", "2.2.3", "2.2.4", "2.3.1"] },
  { title: "O que é geração aumentada por recuperação?", url: "https://www.ibm.com/think/topics/retrieval-augmented-generation", kind: "Leitura", publisher: "IBM", language: "inglês", sections: ["4.1.1", "4.1.2"] },
];

export function resourcesFor(section: string) {
  return resources.filter((resource) => resource.sections.includes(section));
}
