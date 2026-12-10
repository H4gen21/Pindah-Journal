import { KirimClient } from "./KirimClient";

export const metadata = { title: "Kemas dan kirim · Pindah Jurnal" };

export default async function Page({ params }: { params: Promise<{ id: string; prepId: string }> }) {
  const { id, prepId } = await params;
  return <KirimClient manuscriptId={id} prepId={prepId} />;
}
