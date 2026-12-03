export const syllabus = {
  title: "ISTQB CT-GenAI Syllabus v1.1",
  version: "1.1",
  url: "https://istqb.org/?sdm_process_download=1&download_id=6295",
  attribution: "© ISTQB. Autores: Abbas Ahmad, Gualtiero Bazzana, Alessandro Collino, Olivier Denoo e Bruno Legeard.",
};

export function syllabusPage(page: number) {
  return `${syllabus.url}#page=${page}`;
}

export const references = [
  { title: syllabus.title, description: "Documento de referência em inglês, edição de 27/04/2026.", url: syllabus.url },
  { title: "Syllabus v1.1 em português", description: "Tradução disponibilizada pelo BSTQB.", url: "https://bstqb.qa/files/syllabus_ct-genai_1.1br.pdf" },
  { title: "Certificação no Brasil", description: "Informações e materiais do BSTQB.", url: "https://bstqb.qa/ct-genai" },
  { title: "Certificação internacional", description: "Informações e materiais do ISTQB.", url: "https://istqb.org/certifications/gen-ai/" },
  { title: "Glossário ISTQB", description: "Terminologia oficial de testes de software.", url: "https://glossary.istqb.org/" },
];
