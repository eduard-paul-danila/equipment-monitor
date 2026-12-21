"use client"; // error boundaries must be Client Components

export default function EquipmentError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <>
      <h1>Something went wrong</h1>
      <p className="error">{error.message || "The equipment API is not reachable."}</p>
      <button onClick={reset}>Try again</button>
    </>
  );
}
