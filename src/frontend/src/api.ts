import type {Item, ItemLookupResult} from "./types"

const API_BASE_URL= "http://localhost:8000"

export async function getAllItems(): Promise<Item[]>
{
    const response = await fetch(`${API_BASE_URL}/items`);
    if (!response.ok)
    {
        throw new Error(`Failed to fetch all items. status: ${response.status}`)
    }

    return response.json()
}

export async function getItem(key: string): Promise<ItemLookupResult> {
  const start = performance.now();
  const response = await fetch(
    `${API_BASE_URL}/items/${encodeURIComponent(key)}`
  );
  const latencyMs = performance.now() - start;

  if (response.status === 404) {
    throw new Error(`Key "${key}" not found`);
  }

  if (!response.ok) {
    throw new Error(`Failed to fetch item (status ${response.status})`);
  }

  const item: Item = await response.json();
  return { item, latencyMs };
}

export async function upsertItem(item: Item): Promise<Item> {
  const response = await fetch(`${API_BASE_URL}/items`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(item),
  });

  if (!response.ok) {
    throw new Error(`Failed to save item (status ${response.status})`);
  }

  return response.json();
}