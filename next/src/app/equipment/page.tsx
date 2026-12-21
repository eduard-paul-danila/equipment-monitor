import type { Metadata } from "next";
import Link from "next/link";
import { listEquipment } from "@/lib/api";

export const metadata: Metadata = { title: "Equipment" };

// Server Component: async, runs only on the server, ships no JS for itself.
// Reading `searchParams` makes the route dynamic (SSR).
export default async function EquipmentPage({ searchParams }: PageProps<"/equipment">) {
  const { search } = await searchParams; // a Promise since Next 15
  const term = typeof search === "string" ? search : undefined;
  const items = await listEquipment(term);

  return (
    <>
      <h1>Equipment</h1>
      <p>
        <Link href="/equipment/new">+ Add equipment</Link>
      </p>
      <form>
        <input name="search" defaultValue={term} placeholder="Name or line" aria-label="Search" />
        <button>Search</button>
      </form>
      <ul>
        {items.map((e) => (
          <li key={e.id}>
            <Link href={`/equipment/${e.id}`}>{e.name}</Link>
            <span className={`status ${e.status}`}>{e.status}</span>
            <small>{e.line}</small>
          </li>
        ))}
      </ul>
      {items.length === 0 && <p>Nothing found.</p>}
    </>
  );
}
