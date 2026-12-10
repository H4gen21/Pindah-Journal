import { LaporanClient } from "./LaporanClient";

export const metadata = { title: "Laporan Kesiapan · Pindah Jurnal" };

export default async function Page({ params }: { params: Promise<{ id: string; prepId: string }> }) {
  const { id, prepId } = await params;
  return <LaporanClient manuscriptId={id} prepId={prepId} />;
}
