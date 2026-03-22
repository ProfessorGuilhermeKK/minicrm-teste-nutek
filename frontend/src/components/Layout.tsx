import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate("/login");
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-3 flex justify-between items-center">
        <nav className="flex gap-4">
          <Link to="/contacts" className="text-gray-700 hover:text-gray-900 font-medium">
            Contatos
          </Link>
          <Link to="/contacts/new" className="text-gray-700 hover:text-gray-900 font-medium">
            Novo contato
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">{user?.email}</span>
          <button
            type="button"
            onClick={handleLogout}
            className="text-sm text-red-600 hover:text-red-800"
          >
            Sair
          </button>
        </div>
      </header>
      <main className="max-w-4xl mx-auto p-4">{children}</main>
    </div>
  );
}
