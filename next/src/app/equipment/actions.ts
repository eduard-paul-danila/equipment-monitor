"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createEquipment, updateStatus } from "@/lib/api";
import { EQUIPMENT_STATUSES, type EquipmentStatus } from "@/lib/types";

export interface FormState {
  errors: string[];
  values: { name: string; line: string; maxTemperature: string };
}

/**
 * Server Action used by the create form (with useActionState).
 * Runs only on the server, so the API key never reaches the browser.
 * The API's ValidationPipe stays the real gate; its messages are shown in the form.
 */
export async function createEquipmentAction(_previous: FormState, formData: FormData): Promise<FormState> {
  const values = {
    name: String(formData.get("name") ?? "").trim(),
    line: String(formData.get("line") ?? "").trim(),
    maxTemperature: String(formData.get("maxTemperature") ?? ""),
  };

  const result = await createEquipment({ ...values, maxTemperature: Number(values.maxTemperature) });
  if (!result.ok) {
    return { errors: result.errors, values };
  }

  revalidatePath("/equipment");
  redirect(`/equipment/${result.data.id}`); // throws, so nothing after it runs
}

export async function setStatusAction(id: string, status: EquipmentStatus): Promise<void> {
  if (!EQUIPMENT_STATUSES.includes(status)) return;
  await updateStatus(id, status);
  revalidatePath(`/equipment/${id}`);
  revalidatePath("/equipment");
}
