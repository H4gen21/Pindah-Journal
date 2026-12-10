import { TemuanClient } from "./TemuanClient";

export const metadata = { title: "Tinjau temuan · Pindah Jurnal" };

export default async function Page({ params }: { params: Promise<{ id: string; prepId: string; findingId: string }> }) {
  const { id, prepId, findingId } = await params;
  return <TemuanClient manuscriptId={id} prepId={prepId} findingId={findingId} />;
}
