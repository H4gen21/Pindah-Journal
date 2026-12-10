import { CangkangClient } from "./CangkangClient";

export const metadata = { title: "Pilih cangkang baru · Pindah Jurnal" };

export default async function Page({ searchParams }: { searchParams: Promise<{ naskah?: string }> }) {
  const { naskah } = await searchParams;
  return <CangkangClient manuscriptId={naskah ?? ""} />;
}
