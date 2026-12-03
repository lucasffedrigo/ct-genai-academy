import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { findModule, modules } from "@/lib/modules";

const remainingModules = modules.filter(({ slug }) => slug === "simulados" || slug === "flashcards");

export function generateStaticParams() {
  return remainingModules.map(({ slug }) => ({ modulo: slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/[modulo]">): Promise<Metadata> {
  return { title: findModule((await params).modulo)?.title };
}

export default async function ModulePage({ params }: PageProps<"/[modulo]">) {
  const studyModule = findModule((await params).modulo);
  if (!studyModule) notFound();
  const { title, description, empty, detail, icon: Icon, color } = studyModule;

  return (
    <>
      <div className="page-heading"><h1>{title}</h1><p>{description}</p></div>
      <section className="panel empty-state" aria-labelledby="estado">
        <span className={`tile-icon ${color}`}><Icon size={23} aria-hidden="true" /></span>
        <h2 id="estado">{empty}</h2>
        <p>{detail}</p>
      </section>
    </>
  );
}
