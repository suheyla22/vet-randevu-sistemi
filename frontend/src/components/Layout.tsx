import { Link, Outlet, useLocation } from "react-router-dom";
import {
  PawPrint,
  Stethoscope,
  CalendarDays,
  Clock,
  Search,
  LogOut,
  User,
  Map,
  ShieldCheck,
  BookOpen,
  LayoutDashboard,
  BellRing,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

interface NavLink {
  to: string;
  label: string;
  icon: typeof PawPrint;
  exact?: boolean;
}

const ownerLinks: NavLink[] = [
  { to: "/", label: "Anasayfa", icon: LayoutDashboard, exact: true },
  { to: "/pets", label: "Hayvanlarım", icon: PawPrint },
  { to: "/vets", label: "Veteriner Seç", icon: Stethoscope },
  { to: "/vets/map", label: "Harita", icon: Map },
  { to: "/appointments", label: "Randevularım", icon: CalendarDays },
  { to: "/care-reminders", label: "Bakım Hatırlatıcıları", icon: BellRing },
  { to: "/care-guide", label: "Bakım Rehberi", icon: BookOpen },
];

const vetLinks: NavLink[] = [
  { to: "/", label: "Anasayfa", icon: LayoutDashboard, exact: true },
  { to: "/vet/calendar", label: "Takvim", icon: CalendarDays },
  { to: "/vet/availability", label: "Müsaitlik Ayarları", icon: Clock },
  { to: "/vet/pet-history", label: "Hayvan Geçmişi", icon: Search },
];

const adminLinks: NavLink[] = [{ to: "/admin/pending-vets", label: "Onay Bekleyenler", icon: ShieldCheck }];

export function Layout() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const links = user?.isAdmin
    ? adminLinks
    : user?.role === "pet_owner"
      ? ownerLinks
      : user?.role === "vet_admin"
        ? vetLinks
        : [];

  return (
    <div className="min-h-screen bg-emerald-50/40 flex">
      <aside className="w-64 bg-white border-r border-emerald-100 flex flex-col shrink-0">
        <div className="flex items-center gap-2 px-6 py-5 border-b border-emerald-100">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center">
            <PawPrint className="w-5 h-5 text-white" strokeWidth={2.5} />
          </div>
          <div>
            <p className="font-semibold text-gray-800 leading-tight">Vet Randevu</p>
            <p className="text-xs text-gray-400 leading-tight">
              {user?.isAdmin
                ? "Klinik Yöneticisi"
                : user?.role === "vet_admin"
                  ? "Veteriner Paneli"
                  : "Hayvan Sahibi"}
            </p>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            const active = link.exact
              ? location.pathname === link.to
              : location.pathname.startsWith(link.to);
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                  active
                    ? "bg-emerald-600 text-white shadow-sm shadow-emerald-200"
                    : "text-gray-600 hover:bg-emerald-50 hover:text-emerald-700"
                }`}
              >
                <Icon size={18} />
                {link.label}
              </Link>
            );
          })}
        </nav>

        {user && (
          <div className="px-3 py-4 border-t border-emerald-100">
            <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-emerald-50 mb-2">
              <div className="w-8 h-8 rounded-full bg-emerald-200 flex items-center justify-center shrink-0">
                <User className="w-4 h-4 text-emerald-700" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{user.fullName}</p>
                <p className="text-xs text-gray-400 truncate">{user.email}</p>
              </div>
            </div>
            <button
              onClick={logout}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-red-50 hover:text-red-600 transition"
            >
              <LogOut className="w-4 h-4" />
              Çıkış Yap
            </button>
          </div>
        )}
      </aside>

      <main className="flex-1 p-8 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
