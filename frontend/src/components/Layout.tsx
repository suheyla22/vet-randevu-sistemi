import { Link, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Layout() {
  const { user, logout } = useAuth();

  const ownerLinks = [
    { to: "/pets", label: "Hayvanlarım" },
    { to: "/vets", label: "Veteriner Seç" },
    { to: "/appointments", label: "Randevularım" },
  ];

  const vetLinks = [
    { to: "/vet/calendar", label: "Takvim" },
    { to: "/vet/availability", label: "Müsaitlik Ayarları" },
    { to: "/vet/pet-history", label: "Hayvan Geçmişi" },
  ];

  const links = user?.role === "pet_owner" ? ownerLinks : user?.role === "vet_admin" ? vetLinks : [];

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="font-semibold text-gray-800">🐾 Vet Randevu</span>
          {links.map((link) => (
            <Link key={link.to} to={link.to} className="text-sm text-gray-600 hover:text-blue-600">
              {link.label}
            </Link>
          ))}
        </div>
        {user && (
          <div className="flex items-center gap-4 text-sm">
            <span className="text-gray-500">{user.fullName}</span>
            <button onClick={logout} className="text-red-600 hover:underline">
              Çıkış Yap
            </button>
          </div>
        )}
      </nav>
      <main className="p-6">
        <Outlet />
      </main>
    </div>
  );
}
