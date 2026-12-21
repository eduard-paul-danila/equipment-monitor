import type { Metadata } from "next";
import Link from "next/link";
import { EquipmentForm } from "@/components/equipment-form";

export const metadata: Metadata = { title: "Add equipment" };

export default function NewEquipmentPage() {
  return (
    <>
      <Link href="/equipment">← Cancel</Link>
      <h1>Add equipment</h1>
      <EquipmentForm />
    </>
  );
}
