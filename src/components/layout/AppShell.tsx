"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Home, Plus, ShieldCheck, User } from "lucide-react";
import { Umang } from "@/components/umang/Umang";
import { Segera } from "@/components/ui/bits";
import { buttonClass } from "@/components/ui/Button";

const NAV = [
  { href: "/beranda", label: "Beranda", icon: Home, ready: true },
  { href: "/naskah", label: "Naskah", icon: FileText, ready: false },
  { href: "/profil", label: "Profil", icon: User, ready: false },
];

function NavItem({ href, label, icon: Icon, ready, active }: (typeof NAV)[number] & { active: boolean }) {
  const base = "flex h-11 items-center gap-3 rounded-[12px] px-3 font-bold";
  if (!ready)
    return (
      <span aria-disabled className={`${base} cursor-not-allowed text-white/60`}>
        <Icon aria-hidden size={20} /> {label} <Segera className="ml-auto" />
      </span>
    );
  return (
    <Link href={href} aria-current={active ? "page" : undefined}
      className={`${base} ${active ? "bg-mentari text-tinta" : "text-white hover:bg-white/10"}`}>
      <Icon aria-hidden size={20} /> {label}
    </Link>
  );
}

/** Desktop: Tinta sidebar ≈232 px. Mobile: bottom tab bar. (Figma "Web · 01 Beranda") */
export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div className="min-h-dvh lg:pl-[232px]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[232px] flex-col bg-tinta px-4 py-5 lg:flex">
        <Link href="/beranda" className="mb-7 flex items-center gap-3 px-1">
          <span className="grid size-11 place-items-center overflow-hidden rounded-[12px] border-2 border-white/80 bg-laut">
            <Umang pose="ngintip" size={40} className="translate-y-1" />
          </span>
          <span className="text-lg font-extrabold text-white">Pindah Jurnal</span>
        </Link>
        <nav aria-label="Utama" className="flex flex-col gap-1.5">
          {NAV.map((n) => <NavItem key={n.href} {...n} active={path.startsWith(n.href)} />)}
        </nav>
        <Link href="/unggah" className={buttonClass("primary", "md", "mt-6 w-full !border-white")}>
          <Plus aria-hidden size={20} strokeWidth={3} /> Ayo pindah
        </Link>
        <span aria-disabled className="mt-auto flex h-11 cursor-not-allowed items-center gap-3 px-3 font-bold text-white/60">
          <ShieldCheck aria-hidden size={20} /> Privasi <Segera className="ml-auto" />
        </span>
      </aside>

      <div className="pb-20 lg:pb-0">{children}</div>

      <nav aria-label="Utama" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-3 border-t-2 border-tinta bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        {NAV.map(({ href, label, icon: Icon, ready }) => {
          const active = path.startsWith(href);
          return ready ? (
            <Link key={href} href={href} aria-current={active ? "page" : undefined}
              className="flex h-16 flex-col items-center justify-center gap-0.5 text-xs font-bold">
              <span className={`grid h-7 w-12 place-items-center rounded-full ${active ? "bg-mentari" : ""}`}><Icon aria-hidden size={20} /></span>
              {label}
            </Link>
          ) : (
            <span key={href} aria-disabled className="flex h-16 flex-col items-center justify-center gap-0.5 text-xs font-bold text-tinta-soft">
              <Icon aria-hidden size={20} /> {label}
            </span>
          );
        })}
      </nav>
    </div>
  );
}
