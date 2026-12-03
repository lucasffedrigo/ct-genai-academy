import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { findModule, modules } from "@/lib/modules";

const references = [
  { title: "BSTQB", description: "Página da certificação no Brasil", url: "https://bstqb.qa/ct-genai" },
  { title: "ISTQB", description: "Certificação e syllabus", url: "https://istqb.org/certifications/gen-ai/" },
  { title: "Glossário ISTQB", description: "Terminologia de testes de software", url: "https://glossary.istqb.org/" },
];

export function generateStaticParams() {
  return modules.map(({ slug }) => ({ modulo: slug }));
}

export async function generateMetadata({ params }: PageProps<"/[modulo]">): Promise<Metadata> {
  return { title: findModule((await params).modulo)?.title };
}

export default async function ModulePage({ params }: PageProps<"/[modulo]">) {
  const studyModule = findModule((await params).modulo);
  if (!studyModule) notFound();
  const { title, description, empty, detail, icon: Icon, color, slug } = studyModule;

  return (
    <>
      <div className="page-heading"><h1>{title}</h1><p>{description}</p></div>
      <section className="panel empty-state" aria-labelledby="estado">
        <span className={`tile-icon ${color}`}><Icon size={23} aria-hidden="true" /></span>
        <h2 id="estado">{empty}</h2>
        <p>{detail}</p>
      </section>
      {slug === "biblioteca" && (
        <section aria-labelledby="referencias">
          <h2 id="referencias" className="section-heading">Referências oficiais</h2>
          <ul className="indicator-grid">
            {references.map(({ title, description, url }) => (
              <li key={url}>
                <a className="panel module-link" href={url}>
                  <ArrowUpRight className="module-arrow" size={18} aria-hidden="true" />
                  <h3>{title}</h3><p>{description}</p>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
