import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { ROLE_LABELS } from "../auth/roleLabels";

interface NavItem {
  to: string;
  label: string;
  visible?: boolean;
}

interface NavGroupData {
  key: string;
  label: string;
  visible: boolean;
  items: NavItem[];
}

const PAGE_TITLES: { to: string; label: string }[] = [
  { to: "/pessoas", label: "Pessoas" },
  { to: "/medicos-veterinarios", label: "Médicos Veterinários" },
  { to: "/colaboradores", label: "Colaboradores" },
  { to: "/contratos", label: "Contratos" },
  { to: "/equinos", label: "Equinos" },
  { to: "/proprietarios", label: "Proprietários" },
  { to: "/tratadores", label: "Tratadores" },
  { to: "/treinadores", label: "Treinadores" },
  { to: "/competidores", label: "Competidores" },
  { to: "/itens-estoque", label: "Itens de Estoque" },
  { to: "/limpezas", label: "Limpezas" },
  { to: "/movimentacoes", label: "Movimentações" },
  { to: "/alimentacoes", label: "Alimentações" },
  { to: "/atendimentos", label: "Atendimentos" },
  { to: "/treinos", label: "Treinos" },
  { to: "/competicoes", label: "Competições" },
  { to: "/categorias", label: "Categorias" },
  { to: "/senhas", label: "Inscrições" },
  { to: "/resultados", label: "Resultados" },
];

function useDocumentTitle() {
  const location = useLocation();
  useEffect(() => {
    if (location.pathname === "/") {
      document.title = "Painel · Haras";
      return;
    }
    const match = PAGE_TITLES.filter((entry) => location.pathname.startsWith(entry.to)).sort(
      (a, b) => b.to.length - a.to.length,
    )[0];
    document.title = match ? `${match.label} · Haras` : "Haras";
  }, [location.pathname]);
}

function DashboardIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 12.5 12 5l8 7.5M6 10.5V19a1 1 0 0 0 1 1h3v-4.5a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1V20h3a1 1 0 0 0 1-1v-8.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function GroupIcon({ variant }: { variant: "cadastros" | "operacoes" | "competicoes" }) {
  if (variant === "cadastros") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="9" cy="8" r="3" stroke="currentColor" strokeWidth="1.7" />
        <path
          d="M3.5 19c0-2.9 2.5-5 5.5-5s5.5 2.1 5.5 5M15 8.5a2.5 2.5 0 1 0 0-5M17.5 19c0-2.3-1.6-4.2-3.8-4.8"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (variant === "competicoes") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 2l2.4 7.2H22l-6 4.8 2.4 7.2L12 16.4l-6.4 4.8L8 14 2 9.2h7.6z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5" y="4" width="14" height="17" rx="2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M9 3.5h6a1 1 0 0 1 1 1V6H8V4.5a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.7" />
      <path d="M8.5 11h7M8.5 14.5h7M8.5 18h4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function NavGroup({ label, items, icon }: { label: string; items: NavItem[]; icon: "cadastros" | "operacoes" | "competicoes" }) {
  const location = useLocation();
  const visibleItems = items.filter((item) => item.visible !== false);
  const isGroupActive = visibleItems.some((item) => location.pathname.startsWith(item.to));
  const [open, setOpen] = useState(isGroupActive);

  useEffect(() => {
    if (isGroupActive) setOpen(true);
  }, [isGroupActive]);

  return (
    <div className="nav-group">
      <button
        type="button"
        className={`nav-group__trigger ${isGroupActive ? "active" : ""}`}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <GroupIcon variant={icon} />
        <span className="nav-group__label">{label}</span>
        <span className={`nav-group__chevron ${open ? "open" : ""}`} aria-hidden="true">
          ▾
        </span>
      </button>
      {open && (
        <div className="nav-group__menu">
          {visibleItems.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? "active" : "")}>
              {item.label}
            </NavLink>
          ))}
        </div>
      )}
    </div>
  );
}

function UserMenu() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (!user) return null;

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  const nomeExibido = user.nome || user.email;
  const iniciais =
    (user.nome ?? user.email ?? "")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((parte) => parte[0]?.toUpperCase() ?? "")
      .join("") || "?";

  const papeis = user.roles.map((r) => ROLE_LABELS[r] ?? r.replace("ROLE_", ""));

  return (
    <div className="user-menu" ref={rootRef}>
      {open && (
        <div className="user-menu__panel" role="menu">
          <div className="user-menu__header">
            <span className="user-menu__avatar user-menu__avatar--lg">{iniciais}</span>
            <div className="user-menu__identity">
              <span className="user-menu__nome">{nomeExibido}</span>
              <span className="user-menu__email">{user.email}</span>
            </div>
          </div>
          {papeis.length > 0 && (
            <div className="user-menu__roles">
              {papeis.map((papel) => (
                <span key={papel} className="badge badge-muted">
                  {papel}
                </span>
              ))}
            </div>
          )}
          <button type="button" className="user-menu__logout" onClick={handleLogout}>
            Sair
          </button>
        </div>
      )}
      <button
        type="button"
        className="user-menu__trigger"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="user-menu__avatar">{iniciais}</span>
        <span className="user-menu__trigger-text">
          <span className="user-menu__nome">{nomeExibido}</span>
          <span className="user-menu__email">{papeis.join(", ") || "Usuário"}</span>
        </span>
        <span className={`nav-group__chevron ${open ? "open" : ""}`} aria-hidden="true">
          ▾
        </span>
      </button>
    </div>
  );
}

export function AppLayout() {
  const { hasRole } = useAuth();
  const location = useLocation();
  useDocumentTitle();

  const isGerente = hasRole("GERENTE");
  const isTratador = hasRole("TRATADOR");
  const isVeterinario = hasRole("VETERINARIO");
  const isTreinador = hasRole("TREINADOR");
  const isCompetidor = hasRole("COMPETIDOR");

  const groups: NavGroupData[] = [
    {
      key: "cadastros",
      label: "Cadastros",
      visible: isGerente,
      items: [
        { to: "/pessoas", label: "Pessoas" },
        { to: "/medicos-veterinarios", label: "Médicos Veterinários" },
        { to: "/colaboradores", label: "Colaboradores" },
        { to: "/contratos", label: "Contratos" },
        { to: "/equinos", label: "Equinos" },
        { to: "/proprietarios", label: "Proprietários" },
        { to: "/tratadores", label: "Tratadores" },
        { to: "/treinadores", label: "Treinadores" },
        { to: "/competidores", label: "Competidores" },
        { to: "/itens-estoque", label: "Itens de Estoque" },
      ],
    },
    {
      key: "operacoes",
      label: "Operações",
      visible: isGerente || isTratador || isVeterinario || isTreinador,
      items: [
        { to: "/limpezas", label: "Limpezas", visible: isGerente || isTratador },
        { to: "/movimentacoes", label: "Movimentações", visible: isGerente || isTratador },
        { to: "/alimentacoes", label: "Alimentações", visible: isGerente || isTratador },
        { to: "/atendimentos", label: "Atendimentos", visible: isGerente || isVeterinario },
        { to: "/treinos", label: "Treinos", visible: isGerente || isTreinador },
      ],
    },
    {
      key: "competicoes",
      label: "Competições",
      visible: isGerente || isCompetidor,
      items: [
        { to: "/competicoes", label: "Competições" },
        { to: "/categorias", label: "Categorias" },
        { to: "/senhas", label: "Inscrições" },
        { to: "/resultados", label: "Resultados" },
      ],
    },
  ];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar__brand">
          <img src="/favicon.svg" alt="" className="sidebar__logo" width={30} height={30} />
          <span className="sidebar__brand-text">Haras</span>
        </div>

        <nav className="sidebar__nav">
          <NavLink to="/" end className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <DashboardIcon />
            <span>Painel</span>
          </NavLink>

          {groups
            .filter((group) => group.visible)
            .map((group) => (
              <NavGroup key={group.key} label={group.label} items={group.items} icon={group.key as "cadastros" | "operacoes" | "competicoes"} />
            ))}
        </nav>

        <div className="sidebar__footer">
          <UserMenu />
        </div>
      </aside>
      <main className="app-main" key={location.pathname}>
        <Outlet />
      </main>
    </div>
  );
}
