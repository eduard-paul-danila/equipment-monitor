"use client";

import { useActionState } from "react";
import { createEquipmentAction, type FormState } from "@/app/equipment/actions";

const initialState: FormState = { errors: [], values: { name: "", line: "", maxTemperature: "80" } };

/**
 * Progressive enhancement: the form posts to a Server Action and works even before
 * JavaScript loads. HTML attributes give instant client-side checks; the API's
 * ValidationPipe is still the real gate, and its messages come back through the action state.
 */
export function EquipmentForm() {
  const [state, formAction, pending] = useActionState(createEquipmentAction, initialState);

  return (
    <form action={formAction} className="form">
      <label>
        Name
        <input name="name" required maxLength={60} defaultValue={state.values.name} />
      </label>
      <label>
        Line
        <input name="line" required maxLength={20} placeholder="L1" defaultValue={state.values.line} />
      </label>
      <label>
        Max temperature (°C)
        <input name="maxTemperature" type="number" required min={20} max={150} step={1} defaultValue={state.values.maxTemperature} />
      </label>

      {state.errors.map((message) => (
        <p key={message} className="error">
          {message}
        </p>
      ))}

      <button type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save"}
      </button>
    </form>
  );
}
