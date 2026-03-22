import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { Contact } from "../api/contacts";
import { listContacts, deleteContact } from "../api/contacts";

export default function ContactList() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function load() {
    setError("");
    try {
      const data = await listContacts();
      setContacts(data);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { error?: string } } })?.response?.data?.error;
      setError(msg ?? "Erro ao carregar contatos");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Excluir este contato?")) return;
    setDeletingId(id);
    try {
      await deleteContact(id);
      setContacts((prev) => prev.filter((c) => c.id !== id));
    } catch {
      setError("Erro ao excluir contato");
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) return <p className="text-gray-600">Carregando contatos...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-semibold text-gray-900">Contatos</h1>
        <Link
          to="/contacts/new"
          className="bg-blue-600 text-white px-4 py-2 rounded font-medium hover:bg-blue-700"
        >
          Novo contato
        </Link>
      </div>
      {contacts.length === 0 ? (
        <p className="text-gray-500">Nenhum contato. Crie o primeiro.</p>
      ) : (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Nome</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">E-mail</th>
                <th className="text-left py-3 px-4 font-medium text-gray-700">Telefone</th>
                <th className="w-24" />
              </tr>
            </thead>
            <tbody>
              {contacts.map((c) => (
                <tr key={c.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">{c.name}</td>
                  <td className="py-3 px-4 text-gray-600">{c.email ?? "—"}</td>
                  <td className="py-3 px-4 text-gray-600">{c.phone ?? "—"}</td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id)}
                      disabled={deletingId === c.id}
                      className="text-red-600 hover:text-red-800 text-sm disabled:opacity-50"
                    >
                      {deletingId === c.id ? "Excluindo..." : "Excluir"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
