export interface Item {
  item_key: string;
  item_value: string;
}

export interface ItemLookupResult {
  item: Item;
  latencyMs: number;
}