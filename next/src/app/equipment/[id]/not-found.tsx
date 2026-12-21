import Link from "next/link";

export default function EquipmentNotFound() {
  return (
    <>
      <h1>Equipment not found</h1>
      <Link href="/equipment">← Back to the list</Link>
    </>
  );
}
