"use client";

import { useEffect, useState } from "react";
import type { Reading } from "@/lib/types";

const WINDOW = 20;

/**
 * Live temperature over Server-Sent Events. The browser connects to the Next origin
 * (/backend is rewritten to the Nest API), so there is no CORS to configure.
 * The page sets key={id}, so another equipment starts with empty readings. The effect's
 * cleanup closes the EventSource when the id changes or the page is left:
 * the React equivalent of switchMap + toSignal in the Angular version.
 */
export function LiveReadings({ id, maxTemperature }: { id: string; maxTemperature: number }) {
  const [readings, setReadings] = useState<Reading[]>([]);
  const [disconnected, setDisconnected] = useState(false);

  useEffect(() => {
    const source = new EventSource(`/backend/equipment/${id}/readings`);
    source.onmessage = (event) => {
      const reading: Reading = JSON.parse(event.data);
      setReadings((previous) => [...previous, reading].slice(-WINDOW));
    };
    source.onerror = () => setDisconnected(true);

    return () => source.close();
  }, [id]);

  // Derived values are plain calculations during render: no extra state to keep in sync.
  const latest = readings.at(-1);
  const average = readings.length ? readings.reduce((sum, r) => sum + r.temperature, 0) / readings.length : null;
  const overLimit = readings.filter((r) => r.overLimit).length;

  return (
    <>
      <section className="stats">
        <div>
          <strong>{latest?.temperature ?? "—"}</strong> °C now
        </div>
        <div>
          <strong>{average?.toFixed(1) ?? "—"}</strong> °C avg (last {readings.length})
        </div>
        <div>
          <strong>{overLimit}</strong> over limit
        </div>
      </section>

      {disconnected ? (
        <p className="error">Live readings disconnected.</p>
      ) : (
        latest?.overLimit && (
          <p className="alert" role="alert">
            Temperature above the {maxTemperature} °C limit!
          </p>
        )
      )}

      <ol className="readings">
        {readings.map((r) => (
          <li
            key={r.at}
            className={r.overLimit ? "over" : undefined}
            style={{ height: `${(r.temperature / maxTemperature) * 70}%` }}
            title={`${r.temperature} °C`}
          />
        ))}
      </ol>
    </>
  );
}
