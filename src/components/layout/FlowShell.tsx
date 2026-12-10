"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, X } from "lucide-react";
import type { ReactNode } from "react";
import { STEPS } from "@/content/id";
import { Umang, UmangAvatar, type Pose } from "@/components/umang/Umang";
import { SCENE, SceneDecor, type Step } from "./SceneDecor";

function Stepper({ current }: { current: Step }) {
  return (
    <ol aria-label="Langkah" className="flex items-center gap-1.5 sm:gap-2">
      {STEPS.map((label, i) => {
        const n = (i + 1) as Step;
        const done = n < current, here = n === current;
        return (
          <li key={label} className="flex items-center gap-1.5 sm:gap-2" aria-current={here ? "step" : undefined}>
            {i > 0 && (
              <span aria-hidden className={`h-0 w-2.5 border-t-2 sm:w-7 ${n <= current ? "border-ombak" : "border-dashed border-white/40"}`} />
            )}
            <span className={`flex items-center gap-2 rounded-full ${here ? "bg-black/25 p-1 sm:pr-3" : ""}`}>
              <span className={`grid size-7 shrink-0 place-items-center rounded-full text-sm font-extrabold ${
                done ? "border-2 border-tinta bg-ombak text-tinta" : here ? "border-2 border-tinta bg-mentari text-tinta" : "border-2 border-white/70 text-white"}`}>
                {done ? <Check aria-hidden size={16} strokeWidth={3.5} /> : n}
              </span>
              <span className={`text-sm font-extrabold text-white ${here ? "hidden sm:inline" : "hidden xl:inline"}`}>
                {label}<span className="sr-only">{done ? " (selesai)" : here ? " (sekarang)" : ""}</span>
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

const SquareBtn = "touchable grid size-11 place-items-center rounded-[12px] bg-white text-tinta";

/**
 * Flow screens 02–10 (Figma "Web · 02…10"): full-width scene band with back, stepper, ✕,
 * title, Umang; work area on the step's base colour; fixed bottom bar with hint + one primary.
 */
export function FlowShell({
  step, title, subtitle, pose, hint, hintPose = "ngintip", action, back, children, banner,
}: {
  step: Step;
  title: string;
  subtitle?: string;
  pose: Pose;
  hint: ReactNode;
  hintPose?: Pose;
  action: ReactNode;
  back?: string;
  banner?: ReactNode;
  children: ReactNode;
}) {
  const router = useRouter();
  const s = SCENE[step];
  return (
    <div className="flex min-h-dvh flex-col" style={{ background: s.base }}>
      <header className="relative h-[186px] shrink-0 overflow-hidden" style={{ background: s.band }}>
        <SceneDecor step={step} />
        <div className="relative mx-auto flex h-full max-w-[1280px] flex-col px-5 pt-4 sm:px-10">
          <div className="flex items-center justify-between gap-3">
            {back ? (
              <Link href={back} aria-label="Kembali" className={SquareBtn}><ArrowLeft aria-hidden size={22} strokeWidth={2.5} /></Link>
            ) : (
              <button type="button" aria-label="Kembali" onClick={() => router.back()} className={SquareBtn}>
                <ArrowLeft aria-hidden size={22} strokeWidth={2.5} />
              </button>
            )}
            <Stepper current={step} />
            <Link href="/beranda" aria-label="Tutup, kembali ke Beranda" className={SquareBtn}><X aria-hidden size={22} strokeWidth={2.5} /></Link>
          </div>
          <div className="mt-4 flex items-end justify-between">
            <div className="min-w-0">
              <h1 className="truncate text-[26px] font-extrabold leading-tight text-white sm:text-[34px]">{title}</h1>
              {subtitle && <p className="mt-1 truncate text-base font-bold text-white/85">{subtitle}</p>}
            </div>
          </div>
          <Umang pose={pose} size={118} className="absolute bottom-3 right-6 hidden sm:block lg:right-[110px]" />
        </div>
      </header>

      <main className="dotted mx-auto w-full max-w-[1280px] flex-1 px-4 pb-32 pt-6 sm:px-10">
        <p className="mb-4 flex items-start gap-2 text-sm font-bold sm:hidden"><UmangAvatar pose={hintPose} size={32} /> <span className="pt-1">{hint}</span></p>
        {banner && <div className="mb-5">{banner}</div>}
        {children}
      </main>

      <footer className="fixed inset-x-0 bottom-0 z-20 border-t-2 border-tinta bg-white pb-[env(safe-area-inset-bottom)]">
        <div className="mx-auto flex max-w-[1280px] items-center gap-4 px-5 py-3 sm:px-10 sm:py-4">
          <span className="hidden sm:inline-flex"><UmangAvatar pose={hintPose} /></span>
          <p className="hidden min-w-0 flex-1 text-base font-bold sm:line-clamp-2">{hint}</p>
          <div className="flex-1 sm:flex-none [&>*]:w-full sm:[&>*]:w-auto">{action}</div>
        </div>
      </footer>
    </div>
  );
}
