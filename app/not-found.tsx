import Link from "next/link";

export default function NotFound() {
  return (
    <div className="panel empty-state">
      <h1>Página não encontrada</h1>
      <Link href="/" className="text-link">Voltar ao dashboard</Link>
    </div>
  );
}
