import Link from "next/link";

export function ProgressMessage({ status }: { status: "demo" | "signed-out" | "unavailable" }) {
  if (status === "unavailable") {
    return <p role="status">O progresso está temporariamente indisponível. Atualize a página para tentar novamente.</p>;
  }

  if (status === "signed-out") {
    return <p><Link className="inline-link" href="/entrar">Entre na sua conta</Link> para salvar e acompanhar suas conclusões.</p>;
  }

  return <p>O modo demonstrativo permite ler as aulas. Configure o Supabase para salvar suas conclusões.</p>;
}
