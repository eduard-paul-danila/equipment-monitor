"use client";

import { useTransition } from "react";
import { setStatusAction } from "@/app/equipment/actions";
import { EQUIPMENT_STATUSES, type EquipmentStatus } from "@/lib/types";

export function StatusButtons({ id, current }: { id: string; current: EquipmentStatus }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="toolbar">
      {EQUIPMENT_STATUSES.map((status) => (
        <button
          key={status}
          type="button"
          disabled={status === current || pending}
          onClick={() => startTransition(() => setStatusAction(id, status))}
        >
          Set {status}
        </button>
      ))}
    </div>
  );
}
