import { Link, NavLink, Outlet } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "@/lib/hooks/useAuth";
import { useTheme } from "@/app/providers/ThemeProvider";
import { SkipLink } from "@/lib/accessibility";
import { Avatar } from "@/components/ui";
import { authService } from "@/lib/services/authService";

interface NavItemProps {
    readonly to: string;
    readonly children: React.ReactNode;
    readonly end?: boolean;
    readonly icon?: React.ReactNode;
}

function NavItem({ to, children, end = false, icon }: NavItemProps) {
    return (
        <NavLink 
            to={to} 
            end={end}
            className={({ isActive }) => 
                isActive 
                    ? "flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl shadow-lg font-medium transition-all duration-200 transform translate-x-1"
                    : "flex items-center gap-3 px-4 py-3 text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-xl font-medium transition-all duration-200 hover:translate-x-1"
            }
        >
            {icon && <span className="w-4 h-4 flex-shrink-0">{icon}</span>}
            <span>{children}</span>
        </NavLink>
    );
}

interface NavSectionProps {
    readonly title: string;
    readonly children: React.ReactNode;
}

function NavSection({ title, children }: NavSectionProps) {
    return (
        <div className="space-y-2">
            <div className="px-4 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                {title}
            </div>
            {children}
        </div>
    );
}

// Icons components
const DashboardIcon = () => (
    <svg fill="currentColor" viewBox="0 0 20 20" className="w-4 h-4">
        <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
    </svg>
);

const ContainerIcon = () => (
    <svg fill="currentColor" viewBox="0 0 20 20" className="w-4 h-4">
        <path d="M4 3a2 2 0 100 4h12a2 2 0 100-4H4z" />
        <path fillRule="evenodd" d="M3 8h14v7a2 2 0 01-2 2H5a2 2 0 01-2-2V8zm5 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" clipRule="evenodd" />
    </svg>
);

const MoneyIcon = () => (
    <svg fill="currentColor" viewBox="0 0 20 20" className="w-4 h-4">
        <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
    </svg>
);

const UsersIcon = () => (
    <svg fill="currentColor" viewBox="0 0 20 20" className="w-4 h-4">
        <path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z" />
    </svg>
);

const InventoryIcon = ContainerIcon;

const SettingsIcon = () => (
    <svg fill="currentColor" viewBox="0 0 20 20" className="w-4 h-4">
        <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
    </svg>
);

const ReportsIcon = () => (
    <svg fill="currentColor" viewBox="0 0 20 20" className="w-4 h-4">
        <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
    </svg>
);

const UserIcon = () => (
    <svg fill="currentColor" viewBox="0 0 20 20" className="w-4 h-4">
        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
    </svg>
);

// Token Status Component
function TokenStatus() {
    const [isExpiringSoon, setIsExpiringSoon] = useState(false);
    const [timeUntilExpiry, setTimeUntilExpiry] = useState<string>('');

    useEffect(() => {
        const updateTokenStatus = () => {
            const expiring = authService.isTokenExpiringSoon();
            setIsExpiringSoon(expiring);
            
            // Calculate time until expiry
            const token = authService.getAccessToken();
            if (token) {
                try {
                    const payload = JSON.parse(atob(token.split('.')[1]));
                    const expiryDate = new Date(payload.exp * 1000);
                    const now = new Date();
                    const diff = expiryDate.getTime() - now.getTime();
                    
                    if (diff > 0) {
                        const minutes = Math.floor(diff / (1000 * 60));
                        const hours = Math.floor(minutes / 60);
                        
                        if (hours > 0) {
                            setTimeUntilExpiry(`${hours}h ${minutes % 60}m`);
                        } else {
                            setTimeUntilExpiry(`${minutes}m`);
                        }
                    } else {
                        setTimeUntilExpiry('Expirado');
                    }
                } catch {
                    setTimeUntilExpiry('N/A');
                }
            }
        };

        updateTokenStatus();
        const interval = setInterval(updateTokenStatus, 30000); // Update every 30 seconds
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="px-3 py-2 mx-4 mb-3 rounded-lg bg-white/20 dark:bg-white/5 border border-white/30 dark:border-white/10">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${isExpiringSoon ? 'bg-orange-400 animate-pulse' : 'bg-green-400'}`} />
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                        Token
                    </span>
                </div>
                <span className="text-xs text-gray-600 dark:text-gray-400">
                    {timeUntilExpiry}
                </span>
            </div>
        </div>
    );
}

export default function AppLayout() {
    const { user, logout } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const [mobileOpen, setMobileOpen] = useState(false);
    const themeLabel = theme === 'light' ? 'oscuro' : 'claro';

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 transition-all duration-300">
            <SkipLink targetId="main-content">Saltar al contenido principal</SkipLink>
            
            {/* Desktop Layout */}
            <div className="hidden lg:grid lg:grid-cols-[280px_1fr] min-h-screen">
                {/* Sidebar */}
                <aside className="relative glass backdrop-blur-xl border-r border-white/20 dark:border-white/10 shadow-2xl">
                    {/* Logo */}
                    <div className="p-6 border-b border-white/20 dark:border-white/10">
                        <Link 
                            to="/" 
                            className="flex items-center gap-3 group transition-all duration-200 hover:scale-105"
                            aria-label="Inicio - Sistema de gestión San Nicolás"
                        >
                            <div className="relative">
                                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-shadow duration-200">
                                    <span className="text-white font-bold text-lg">SN</span>
                                </div>
                                <div className="absolute -inset-1 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl opacity-30 group-hover:opacity-50 transition-opacity duration-200 -z-10 blur"></div>
                            </div>
                            <div>
                                <div className="text-xl font-display font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors duration-200">
                                    San Nicolás
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                    Contenedores
                                </div>
                            </div>
                        </Link>
                    </div>
                    
                    {/* Navigation */}
                    <nav className="p-4 space-y-6 overflow-y-auto flex-1" aria-label="Navegación principal">
                        <NavSection title="Principal">
                            <NavItem to="/" end icon={<DashboardIcon />}>
                                Dashboard
                            </NavItem>
                            <NavItem to="/contenedores" icon={<ContainerIcon />}>
                                Contenedores
                            </NavItem>
                        </NavSection>
                        
                        <NavSection title="Finanzas">
                            <NavItem to="/gastos" icon={<MoneyIcon />}>
                                Gastos
                            </NavItem>
                            <NavItem to="/ingresos" icon={<MoneyIcon />}>
                                Ingresos
                            </NavItem>
                            <NavItem to="/pagos" icon={<MoneyIcon />}>
                                Pagos a Proveedores
                            </NavItem>
                        </NavSection>
                        
                        <NavSection title="Gestión">
                            <NavItem to="/proveedores" icon={<UsersIcon />}>
                                Proveedores
                            </NavItem>
                            <NavItem to="/inventario" icon={<InventoryIcon />}>
                                Inventario
                            </NavItem>
                        </NavSection>
                        
                        <NavSection title="Configuración">
                            <NavItem to="/catalogos/navieras" icon={<SettingsIcon />}>
                                Navieras
                            </NavItem>
                            <NavItem to="/reportes" icon={<ReportsIcon />}>
                                Reportes
                            </NavItem>
                            <NavItem to="/account" icon={<UserIcon />}>
                                Mi Cuenta
                            </NavItem>
                        </NavSection>
                    </nav>

                    {/* Token Status */}
                    <TokenStatus />

                    {/* User section */}
                    <div className="p-4 border-t border-white/20 dark:border-white/10">
                        <div className="flex items-center gap-3 p-3 rounded-xl bg-white/30 dark:bg-white/5 backdrop-blur-sm">
                            <Avatar 
                                fallback={user?.email?.charAt(0).toUpperCase() || 'U'} 
                                size="sm"
                            />
                            <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                    {user?.email?.split('@')[0]}
                                </div>
                                <div className="text-xs text-gray-600 dark:text-gray-400">
                                    Conectado
                                </div>
                            </div>
                        </div>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="flex flex-col min-h-screen" id="main-content">
                    {/* Header */}
                    <header className="glass backdrop-blur-xl border-b border-white/20 dark:border-white/10 shadow-lg">
                        <div className="px-6 py-4 flex justify-between items-center">
                            <div className="flex items-center gap-4">
                                <h1 className="text-2xl font-display font-bold bg-gradient-to-r from-gray-900 to-blue-600 dark:from-white dark:to-blue-400 bg-clip-text text-transparent">
                                    Sistema de Gestión
                                </h1>
                            </div>
                            
                            <div className="flex items-center gap-4">
                                {/* Theme toggle */}
                                <button
                                    onClick={toggleTheme}
                                    className="p-3 rounded-xl bg-white/50 dark:bg-white/10 hover:bg-white/70 dark:hover:bg-white/20 text-gray-600 dark:text-gray-300 transition-all duration-200 hover:scale-105 backdrop-blur-sm"
                                    aria-label={`Cambiar a tema ${themeLabel}`}
                                >
                                    {theme === 'light' ? (
                                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                            <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                                        </svg>
                                    ) : (
                                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                            <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                                        </svg>
                                    )}
                                </button>
                                
                                {/* Logout button */}
                                <button 
                                    onClick={logout} 
                                    className="px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900"
                                    aria-label="Cerrar sesión"
                                >
                                    Cerrar Sesión
                                </button>
                            </div>
                        </div>
                    </header>
                    
                    {/* Page content */}
                    <div className="flex-1 overflow-auto">
                        <div className="p-6">
                            <Outlet />
                        </div>
                    </div>
                </main>
            </div>

            {/* Mobile Layout */}
            <div className="lg:hidden">
                {/* Mobile Header */}
                <header className="glass backdrop-blur-xl border-b border-white/20 dark:border-white/10 shadow-lg sticky top-0 z-40">
                    <div className="px-4 py-3 flex items-center justify-between">
                        <button
                            onClick={() => setMobileOpen(true)}
                            className="p-2 rounded-xl bg-white/50 dark:bg-white/10 hover:bg-white/70 dark:hover:bg-white/20 text-gray-600 dark:text-gray-300 transition-all duration-200"
                            aria-label="Abrir menú"
                        >
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM3 15a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                            </svg>
                        </button>
                        
                        <div className="flex items-center gap-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
                                <span className="text-white font-bold text-sm">SN</span>
                            </div>
                            <h1 className="text-lg font-display font-bold text-gray-900 dark:text-white">
                                San Nicolás
                            </h1>
                        </div>
                        
                        <button 
                            onClick={logout}
                            className="px-3 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white font-medium rounded-lg text-sm shadow-lg hover:shadow-xl transition-all duration-200"
                        >
                            Salir
                        </button>
                    </div>
                </header>

                {/* Mobile Sidebar Overlay */}
                {mobileOpen && (
                    <>
                        <div
                            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 animate-fade-in"
                            onClick={() => setMobileOpen(false)}
                            aria-hidden="true"
                        />
                        <aside className={`fixed z-50 inset-y-0 left-0 w-80 glass backdrop-blur-xl border-r border-white/20 dark:border-white/10 shadow-2xl overflow-y-auto transition-transform duration-300 animate-slide-in-right ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                            {/* Mobile Header */}
                            <div className="flex items-center justify-between p-6 border-b border-white/20 dark:border-white/10">
                                <Link 
                                    to="/" 
                                    className="flex items-center gap-3" 
                                    onClick={() => setMobileOpen(false)}
                                >
                                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                                        <span className="text-white font-bold">SN</span>
                                    </div>
                                    <div>
                                        <div className="text-lg font-display font-bold text-gray-900 dark:text-white">
                                            San Nicolás
                                        </div>
                                        <div className="text-xs text-gray-600 dark:text-gray-400">
                                            Contenedores
                                        </div>
                                    </div>
                                </Link>
                                <button
                                    onClick={() => setMobileOpen(false)}
                                    className="p-2 rounded-lg text-gray-600 dark:text-gray-300 hover:bg-white/20 dark:hover:bg-white/10 transition-colors duration-200"
                                    aria-label="Cerrar menú"
                                >
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                </button>
                            </div>

                            {/* Mobile Navigation */}
                            <nav className="p-4 space-y-6" aria-label="Navegación principal">
                                <NavSection title="Principal">
                                    <NavItem to="/" end icon={<DashboardIcon />}>Dashboard</NavItem>
                                    <NavItem to="/contenedores" icon={<ContainerIcon />}>Contenedores</NavItem>
                                </NavSection>
                                <NavSection title="Finanzas">
                                    <NavItem to="/gastos" icon={<MoneyIcon />}>Gastos</NavItem>
                                    <NavItem to="/ingresos" icon={<MoneyIcon />}>Ingresos</NavItem>
                                    <NavItem to="/pagos" icon={<MoneyIcon />}>Pagos a Proveedores</NavItem>
                                </NavSection>
                                <NavSection title="Gestión">
                                    <NavItem to="/proveedores" icon={<UsersIcon />}>Proveedores</NavItem>
                                    <NavItem to="/inventario" icon={<InventoryIcon />}>Inventario</NavItem>
                                </NavSection>
                                <NavSection title="Configuración">
                                    <NavItem to="/catalogos/navieras" icon={<SettingsIcon />}>Navieras</NavItem>
                                    <NavItem to="/reportes" icon={<ReportsIcon />}>Reportes</NavItem>
                                    <NavItem to="/account" icon={<UserIcon />}>Mi Cuenta</NavItem>
                                </NavSection>
                            </nav>

                            {/* Mobile User Section */}
                            <div className="p-4 border-t border-white/20 dark:border-white/10 mt-auto">
                                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/30 dark:bg-white/5">
                                    <Avatar 
                                        fallback={user?.email?.charAt(0).toUpperCase() || 'U'} 
                                        size="sm"
                                    />
                                    <div>
                                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                                            {user?.email?.split('@')[0]}
                                        </div>
                                        <div className="text-xs text-gray-600 dark:text-gray-400">
                                            Conectado
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </aside>
                    </>
                )}

                {/* Mobile Main Content */}
                <main id="main-content" className="min-h-screen">
                    <div className="p-4">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
