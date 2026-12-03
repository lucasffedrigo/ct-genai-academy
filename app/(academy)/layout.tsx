import Link from "next/link";
import { LogIn, LogOut } from "lucide-react";
import { Navigation } from "@/components/navigation";
import { createSupabaseClient } from "@/lib/supabase/server";
import { signOut } from "@/app/entrar/actions";

export default async function AcademyLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const supabase = await createSupabaseClient();
  const session = supabase ? (await supabase.auth.getClaims()).data?.claims : null;

  return (
    <div className="shell">
      <a className="skip-link" href="#conteudo">Pular para o conteúdo</a>
      <Navigation />
      <div className="workspace">
        <header className="topbar">
          <span className="topbar-title">Área de estudos</span>
          <div className="session-controls">
            {!supabase && <span className="demo-status">Modo demonstrativo</span>}
            {session ? (
              <form action={signOut}>
                <button className="account-button" type="submit"><LogOut size={17} aria-hidden="true" /> Sair</button>
              </form>
            ) : (
              <Link href="/entrar" className="account-button"><LogIn size={17} aria-hidden="true" /> Entrar</Link>
            )}
          </div>
        </header>
        <main id="conteudo" className="content" tabIndex={-1}>{children}</main>
      </div>
    </div>
  );
}
