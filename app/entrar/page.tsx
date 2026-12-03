import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Brand } from "@/components/brand";
import { createSupabaseClient } from "@/lib/supabase/server";
import { signIn, signOut } from "./actions";

export const metadata: Metadata = { title: "Entrar" };

export default async function SignInPage({ searchParams }: PageProps<"/entrar">) {
  const { erro } = await searchParams;
  const supabase = await createSupabaseClient();
  const session = supabase ? (await supabase.auth.getClaims()).data?.claims : null;
  if (session && erro !== "saida") redirect("/");

  return (
    <main className="auth-page">
      <div className="auth-card panel">
        <Brand />
        <h1>{session ? "Encerrar sessão" : "Entrar"}</h1>
        {session ? (
          <form action={signOut}>
            <p role="alert">Não foi possível sair. Tente novamente.</p>
            <button className="primary-button" type="submit">Sair</button>
          </form>
        ) : supabase ? (
          <form action={signIn}>
            <label htmlFor="email">E-mail</label>
            <input id="email" name="email" type="email" autoComplete="username" required />
            <label htmlFor="password">Senha</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required />
            {erro === "login" && <p role="alert">Não foi possível entrar. Confira seus dados e tente novamente.</p>}
            {erro === "campos" && <p role="alert">Preencha o e-mail e a senha.</p>}
            <button className="primary-button" type="submit">Entrar</button>
          </form>
        ) : (
          <p>Modo demonstrativo. Configure o Supabase para habilitar o login.</p>
        )}
        <Link className="text-link" href="/">Voltar ao dashboard</Link>
      </div>
    </main>
  );
}
