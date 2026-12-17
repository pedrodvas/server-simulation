import { useState } from 'react'
import { getAllItems, getItem, upsertItem } from './api'
import type { Item, ItemLookupResult } from './types'

function App() {
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState<boolean>(false);
  const [listError, setListError] = useState<string | null>(null);

  const [keyInput, setKeyInput] = useState<string>("");
  const [valueInput, setValueInput] = useState<string>("");
  const [saveError, setSaveError] = useState<string | null>(null);

  const [searchKey, setSearchKey] = useState<string>("");
  const [searchResult, setSearchResult] = useState<ItemLookupResult | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);

  async function loadItems() {
    try {
      setLoading(true);
      setListError(null);
      const data = await getAllItems();
      setItems(data);
    } catch (err) {
      setListError(err instanceof Error ? err.message : "Erro ao carregar itens");
    } finally {
      setLoading(false);
    }
  }
  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaveError(null);

    if (!keyInput.trim() || !valueInput.trim())
    {
      return
    }
    try {
      await upsertItem({
        item_key: keyInput.trim(),
        item_value: valueInput.trim()
      });
      setKeyInput("");
      setValueInput("");
      await loadItems();
    }
    catch (err) {
      setSaveError(err instanceof Error ? err.message : "Erro ao salvar item");
    }
  }

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    setSearchResult(null);
    setSearchError(null);

    if (!searchKey.trim()) {
      setSearchError("Digite uma chave para buscar.");
      return;
    }

    try {
      const result = await getItem(searchKey.trim());
      setSearchResult(result);
    } catch (err) {
      setSearchError(err instanceof Error ? err.message : "Erro ao buscar item");
    }
  }

  return (
    <div style={{ maxWidth: 600, margin: "2rem auto", fontFamily: "sans-serif" }}>
      <h1>Key-Value Store</h1>

      <section style={{ marginBottom: "2rem" }}>
        <h2>Salvar Item</h2>
        <form onSubmit={handleSave} style={{ display: "flex", gap: "0.5rem" }}>
          <input
            type="text"
            placeholder="Key"
            value={keyInput}
            onChange={(e) => setKeyInput(e.target.value)}
          />
          <input
            type="text"
            placeholder="Value"
            value={valueInput}
            onChange={(e) => setValueInput(e.target.value)}
          />
          <button type="submit">Salvar</button>
        </form>
        {saveError && <p style={{ color: "red" }}>{saveError}</p>}
      </section>

      <section style={{ marginBottom: "2rem" }}>
        <h2>Buscar Item</h2>
        <form onSubmit={handleSearch} style={{ display: "flex", gap: "0.5rem" }}>
          <input
            type="text"
            placeholder="Digite a key"
            value={searchKey}
            onChange={(e) => setSearchKey(e.target.value)}
          />
          <button type="submit">Buscar</button>
        </form>
        {searchResult && (
          <p>
            <strong>Valor:</strong> {searchResult.item.item_value}{" "}
            <span>({searchResult.latencyMs.toFixed(2)} ms)</span>
          </p>
        )}
        {searchError && <p style={{ color: "red" }}>{searchError}</p>}
      </section>

      <section>
        <h2>Itens Cadastrados</h2>
        <button type="button" onClick={loadItems} disabled={loading}>
          {loading ? "Carregando..." : "Atualizar lista"}
        </button>
        {listError && <p style={{ color: "red" }}>{listError}</p>}
        <ul>
          {items.map((item) => (
            <li key={item.item_key}>
              <strong>{item.item_key}:</strong> {item.item_value}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default App
