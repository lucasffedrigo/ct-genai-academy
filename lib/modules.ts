import { BookOpen, ClipboardList, Layers, ChartNoAxesColumnIncreasing, LibraryBig } from "lucide-react";

export const modules = [
  {
    slug: "aulas", title: "Aulas", icon: BookOpen, color: "violet",
    description: "Explore a trilha de estudos por objetivo de aprendizagem.",
  },
  {
    slug: "simulados", title: "Simulados", icon: ClipboardList, color: "blue",
    description: "Pratique e familiarize-se com o formato de avaliação.",
  },
  {
    slug: "flashcards", title: "Flashcards", icon: Layers, color: "amber",
    description: "Revise conceitos e definições com cartões de estudo.",
  },
  {
    slug: "desempenho", title: "Desempenho", icon: ChartNoAxesColumnIncreasing, color: "green",
    description: "Acompanhe sua evolução ao longo dos estudos.",
  },
  {
    slug: "biblioteca", title: "Biblioteca", icon: LibraryBig, color: "pink",
    description: "Consulte as fontes oficiais da certificação.",
  },
] as const;
