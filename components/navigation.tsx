"use client";

import { LayoutDashboard, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { modules } from "@/lib/modules";
import { Brand } from "./brand";

const links = [
  { href: "/", title: "Dashboard", icon: LayoutDashboard },
  ...modules.map(({ slug, title, icon }) => ({ href: `/${slug}`, title, icon })),
];

export function Navigation() {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(false);

  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <Brand />
        <button
          type="button" className="menu-toggle" aria-expanded={expanded}
          aria-controls="navigation" aria-label={expanded ? "Fechar menu" : "Abrir menu"}
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>
      <nav id="navigation" aria-label="Navegação principal" className={expanded ? "nav expanded" : "nav"}>
        {links.map(({ href, title, icon: Icon }) => (
          <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}
            onClick={() => setExpanded(false)}>
            <Icon aria-hidden="true" size={19} /> {title}
          </Link>
        ))}
      </nav>
      <p className="sidebar-footer">Projeto independente<br />ISTQB CT-GenAI v1.1</p>
    </aside>
  );
}
