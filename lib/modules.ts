import { BookOpen, ClipboardList, Layers, ChartNoAxesColumnIncreasing, LibraryBig } from "lucide-react";

export const modules = [
  {
    slug: "aulas", title: "Aulas", icon: BookOpen, color: "violet",
    description: "Explore a trilha de estudos por objetivo de aprendizagem.",
    empty: "Nenhuma aula disponível", detail: "As aulas da trilha aparecerão aqui quando forem publicadas.",
  },
  {
    slug: "simulados", title: "Simulados", icon: ClipboardList, color: "blue",
    description: "Pratique e familiarize-se com o formato de avaliação.",
    empty: "Nenhum simulado disponível", detail: "Os simulados aparecerão aqui quando houver questões revisadas.",
  },
  {
    slug: "flashcards", title: "Flashcards", icon: Layers, color: "amber",
    description: "Revise conceitos e definições com cartões de estudo.",
    empty: "Nenhum flashcard disponível", detail: "Os cartões aparecerão aqui quando forem publicados.",
  },
  {
    slug: "desempenho", title: "Desempenho", icon: ChartNoAxesColumnIncreasing, color: "green",
    description: "Acompanhe sua evolução ao longo dos estudos.",
    empty: "Sem dados de desempenho", detail: "Seu histórico aparecerá aqui quando houver atividades registradas.",
  },
  {
    slug: "biblioteca", title: "Biblioteca", icon: LibraryBig, color: "pink",
    description: "Consulte as fontes oficiais da certificação.",
    empty: "Nenhum material adicional disponível", detail: "Consulte as referências oficiais abaixo.",
  },
] as const;

export function findModule(slug: string) {
  return modules.find((module) => module.slug === slug);
}
