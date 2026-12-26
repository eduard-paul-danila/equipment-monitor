import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LiveReadings } from "@/components/live-readings";
import { StatusButtons } from "@/components/status-buttons";
import { getEquipment } from "@/lib/api";

// Next deduplicates identical fetches within one render, so the metadata and the
// page share a single request to the API.
export async function generateMetadata({ params }: PageProps<"/equipment/[id]">): Promise<Metadata> {
  const { id } = await params;
  const equipment = await getEquipment(id);
  return { title: equipment?.name ?? "Not found" };
}

export default async function EquipmentDetailPage({ params }: PageProps<"/equipment/[id]">) {
  const { id } = await params;
  const equipment = await getEquipment(id);
  if (!equipment) notFound();

  return (
    <>
      <Link href="/equipment">← All equipment</Link>
      <h1>
        {equipment.name} <span className={`status ${equipment.status}`}>{equipment.status}</span>
      </h1>
      <p className="muted">
        Line {equipment.line} · limit {equipment.maxTemperature} °C
      </p>

      {/* Server Component renders the static part; only these two islands ship JS. */}
      <StatusButtons id={equipment.id} current={equipment.status} />
      <LiveReadings key={equipment.id} id={equipment.id} maxTemperature={equipment.maxTemperature} />
    </>
  );
}
