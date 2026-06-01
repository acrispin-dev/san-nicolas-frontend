import { createBrowserRouter } from "react-router-dom";
import { useQuery } from '@tanstack/react-query';
import { ContenedorControllerApi, GastoControllerApi, IngresoControllerApi, ProveedorControllerApi } from '@/api';
import { globalApiConfig } from '@/api/config';
import { createPaginationQuery } from '@/lib/helpers';
import Protected from "./Protected";
import AppLayout from "@/layouts/AppLayout";

// Auth
import LoginPage from "@/features/auth/LoginPage";
import AccountSettings from "@/features/auth/AccountSettings";

// Main features
import ContenedoresPage from "@/features/contenedores/ContenedoresPage";
import ProveedoresPage from "@/features/proveedores/ProveedoresPage";
import GastosPage from "@/features/gastos/GastosPage";
import IngresosPage from "@/features/ingresos/IngresosPage";
import InventarioPage from "@/features/inventario/InventarioPage";
import PagosPage from "../../features/pagos/PagosPage";

// Catalogos
import NavierasPage from "@/features/catalogos/NavierasPage";

// Páginas de optimizaciones y demo
import OptimizacionesDemo from "../../pages/OptimizacionesDemo";
import RefreshTokenDemo from "../../components/RefreshTokenDemo";

// Dashboard with API-driven metrics
const DashboardPage = () => {
    const contApi = new ContenedorControllerApi(globalApiConfig);
    const gastoApi = new GastoControllerApi(globalApiConfig);
    const ingresoApi = new IngresoControllerApi(globalApiConfig);
    const provApi = new ProveedorControllerApi(globalApiConfig);

    // Fetch only meta totals by requesting 1 item per page
    const { data: contenedoresRes, isLoading: loadingCont } = useQuery({
        queryKey: ['dashboard', 'contenedores'],
        queryFn: () => contApi.list6(createPaginationQuery(1, 1)),
    });
    const { data: gastosRes, isLoading: loadingGasto } = useQuery({
        queryKey: ['dashboard', 'gastos'],
        queryFn: () => gastoApi.list5(createPaginationQuery(1, 1)),
    });
    const { data: ingresosRes, isLoading: loadingIngreso } = useQuery({
        queryKey: ['dashboard', 'ingresos'],
        queryFn: () => ingresoApi.list4(createPaginationQuery(1, 1)),
    });
    const { data: proveedoresRes, isLoading: loadingProv } = useQuery({
        queryKey: ['dashboard', 'proveedores'],
        queryFn: () => provApi.list(createPaginationQuery(1, 1)),
    });

    const isLoading = loadingCont || loadingGasto || loadingIngreso || loadingProv;
    const totals = {
        contenedores: contenedoresRes?.data?.meta?.total ?? 0,
        gastos: gastosRes?.data?.meta?.total ?? 0,
        ingresos: ingresosRes?.data?.meta?.total ?? 0,
        proveedores: proveedoresRes?.data?.meta?.total ?? 0,
    };

    return (
        <div className="p-6 animate-fade-in">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Dashboard</h1>
                <p className="text-gray-600 dark:text-gray-400">Resumen del sistema de gestión San Nicolás</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {[
                    { label: 'Contenedores', value: totals.contenedores, color: 'text-blue-600 dark:text-blue-400' },
                    { label: 'Gastos (registros)', value: totals.gastos, color: 'text-red-600 dark:text-red-400' },
                    { label: 'Ingresos (registros)', value: totals.ingresos, color: 'text-green-600 dark:text-green-400' },
                    { label: 'Proveedores', value: totals.proveedores, color: 'text-gray-600 dark:text-gray-400' },
                ].map((card) => (
                    <div key={card.label} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg dark:shadow-gray-700/20 border border-gray-200 dark:border-gray-700 transition-all duration-200 hover:scale-105">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{card.label}</h3>
                                <p className={`text-3xl font-bold mt-2 ${card.color}`}>{isLoading ? '…' : card.value}</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Total</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg dark:shadow-gray-700/20 border border-gray-200 dark:border-gray-700 animate-slide-in">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Actividad Reciente</h3>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                        Conecta tus módulos para ver actividad reciente aquí.
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg dark:shadow-gray-700/20 border border-gray-200 dark:border-gray-700 animate-slide-in">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Accesos Rápidos</h3>
                    <div className="grid grid-cols-2 gap-3">
                        <button className="p-3 text-left bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition-colors border border-blue-200 dark:border-blue-800">
                            <div className="text-blue-600 dark:text-blue-400 font-medium text-sm">Nuevo Contenedor</div>
                        </button>
                        <button className="p-3 text-left bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-colors border border-green-200 dark:border-green-800">
                            <div className="text-green-600 dark:text-green-400 font-medium text-sm">Registrar Ingreso</div>
                        </button>
                        <button className="p-3 text-left bg-red-50 dark:bg-red-900/20 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors border border-red-200 dark:border-red-800">
                            <div className="text-red-600 dark:text-red-400 font-medium text-sm">Nuevo Gasto</div>
                        </button>
                        <button className="p-3 text-left bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded-lg transition-colors border border-purple-200 dark:border-purple-800">
                            <div className="text-purple-600 dark:text-purple-400 font-medium text-sm">Ver Reportes</div>
                        </button>
                    </div>
                </div>
                
                {/* Refresh Token Demo */}
                <RefreshTokenDemo />
            </div>
        </div>
    );
};

export const router = createBrowserRouter([
    { 
        path: "/login", 
        element: <LoginPage /> 
    },
    {
        element: <Protected />,
        children: [
            {
                element: <AppLayout />,
                children: [
                    { 
                        path: "/", 
                        element: <DashboardPage /> 
                    },
                    
                    // Operaciones principales
                    { 
                        path: "/contenedores", 
                        element: <ContenedoresPage /> 
                    },
                    { 
                        path: "/gastos", 
                        element: <GastosPage /> 
                    },
                    { 
                        path: "/ingresos", 
                        element: <IngresosPage /> 
                    },
                    
                    // Gestión
                    { 
                        path: "/proveedores", 
                        element: <ProveedoresPage /> 
                    },
                    
                    // Inventario
                    { 
                        path: "/inventario", 
                        element: <InventarioPage /> 
                    },
                    
                    // Pagos
                    { 
                        path: "/pagos", 
                        element: <PagosPage /> 
                    },
                    
                    // Catalogos
                    { 
                        path: "/catalogos/navieras", 
                        element: <NavierasPage /> 
                    },
                    
                    // Optimizaciones y Demo
                    { 
                        path: "/optimizaciones", 
                        element: <OptimizacionesDemo /> 
                    },
                    
                    // Reportes (placeholder)
                    { 
                        path: "/reportes", 
                        element: <div className="p-6"><h1 className="text-2xl font-bold">Reportes (En desarrollo)</h1></div> 
                    },
                    
                    // Account Settings
                    { 
                        path: "/account", 
                        element: <AccountSettings /> 
                    },
                ],
            },
        ],
    },
    { 
        path: "*", 
        element: (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <h1 className="text-4xl font-bold text-gray-900 mb-4">404</h1>
                    <p className="text-gray-600">Página no encontrada</p>
                </div>
            </div>
        ) 
    },
]);
