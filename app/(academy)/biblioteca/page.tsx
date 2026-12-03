import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { chapters } from "@/lib/curriculum/lessons";
import { references, syllabus, syllabusPage } from "@/lib/curriculum/sources";

export const metadata: Metadata = { title: "Biblioteca" };

export default function LibraryPage() {
  return (
    <>
      <div className="page-heading"><h1>Biblioteca</h1><p>Consulte as fontes oficiais e encontre as aulas por capítulo.</p></div>
      <section aria-labelledby="referencias">
        <h2 id="referencias" className="section-heading">Referências oficiais</h2>
        <ul className="indicator-grid">
          {references.map(({ title, description, url }) => (
            <li key={url}>
              <a className="panel module-link library-link" href={url}>
                <ArrowUpRight className="module-arrow" size={18} aria-hidden="true" />
                <h3>{title}</h3><p>{description}</p>
              </a>
            </li>
          ))}
        </ul>
        <p className="source-credit">{syllabus.attribution} As aulas são autorais e independentes.</p>
      </section>
      <section aria-labelledby="indice">
        <h2 id="indice" className="section-heading">Índice do syllabus v{syllabus.version}</h2>
        <ul className="panel lesson-list">
          {chapters.map(({ number, page, title }) => (
            <li className="library-chapter" key={number}>
              <h3>{number}. {title}</h3>
              <div>
                <Link className="inline-link" href={`/aulas#capitulo-${number}`} aria-label={`Ver aulas do capítulo ${number}`}>Ver aulas</Link>
                <a className="inline-link" href={syllabusPage(page)} aria-label={`Consultar capítulo ${number} no syllabus`}>Consultar syllabus</a>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
