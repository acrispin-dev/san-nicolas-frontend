import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService, User } from '../services/authService';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshTokens: () => Promise<void>;
  revokeAllSessions: () => Promise<void>;
  hasRole: (role: string) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
  isAdmin: () => boolean;
  canEdit: () => boolean;
  // Debug utilities
  clearAllTokens: () => void;
  debugTokenInfo: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Definir logout function primero
  const logout = async (): Promise<void> => {
    setIsLoading(true);
    try {
      await authService.logout();
    } finally {
      setUser(null);
      setIsAuthenticated(false);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setIsLoading(true);
        
        // Verificar si hay una sesión válida
        if (authService.isAuthenticated()) {
          const currentUser = authService.getCurrentUser();
          
          if (currentUser) {
            console.log('✅ Sesión válida encontrada para:', currentUser.name);
            setUser(currentUser);
            setIsAuthenticated(true);
            authService.setAuthHeaders();
            
            // Si el token está próximo a expirar, renovarlo automáticamente
            if (authService.isTokenExpiringSoon()) {
              try {
                console.log('🔄 Token próximo a expirar, renovando automáticamente');
                await authService.refreshTokens();
              } catch (error) {
                console.error('❌ Error renovando token en inicialización:', error);
                // Limpiar sesión si hay error
                await authService.logout();
                setUser(null);
                setIsAuthenticated(false);
              }
            }
          } else {
            // Limpiar sesión inválida
            await authService.logout();
          }
        } else {
          console.log('❌ No hay sesión válida');
        }
      } catch (error) {
        console.error('Error inicializando autenticación:', error);
        await authService.logout();
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  // Auto-refresh periódico del access token
  useEffect(() => {
    if (!isAuthenticated) return;

    const interval = setInterval(async () => {
      try {
        if (authService.isTokenExpiringSoon()) {
          console.log('🔄 Auto-refresh: Renovando token próximo a expirar');
          await authService.refreshTokens();
        }
      } catch (error) {
        console.error('❌ Error en auto-refresh:', error);
        await logout();
      }
    }, 5 * 60 * 1000); // Verificar cada 5 minutos

    return () => clearInterval(interval);
  }, [isAuthenticated, logout]);

  const login = async (email: string, password: string): Promise<void> => {
    try {
      setIsLoading(true);
      
      // Validar credenciales en el frontend
      const validationErrors = authService.validateCredentials(email, password);
      if (validationErrors.length > 0) {
        throw new Error(validationErrors.join(', '));
      }
      
      // Realizar login
      const loginResponse = await authService.login({ email, password });
      
      // Actualizar estado
      const userData: User = {
        id: loginResponse.user.id,
        email: loginResponse.user.email,
        name: loginResponse.user.name,
        roles: loginResponse.user.roles
      };
      
      setUser(userData);
      setIsAuthenticated(true);
      
    } catch (error: any) {
      setUser(null);
      setIsAuthenticated(false);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const refreshTokens = async (): Promise<void> => {
    try {
      await authService.refreshTokens();
    } catch (error) {
      console.error('Error refreshing tokens:', error);
      await logout();
      throw error;
    }
  };

  const revokeAllSessions = async (): Promise<void> => {
    try {
      await authService.revokeAllSessions();
      await logout();
    } catch (error) {
      console.error('Error revoking all sessions:', error);
      throw error;
    }
  };

  const hasRole = (role: string): boolean => {
    return authService.hasRole(role);
  };

  const hasAnyRole = (roles: string[]): boolean => {
    return authService.hasAnyRole(roles);
  };

  const isAdmin = (): boolean => {
    return authService.isAdmin();
  };

  const canEdit = (): boolean => {
    return authService.canEdit();
  };

  // Debug utilities
  const clearAllTokens = (): void => {
    authService.clearAllTokens();
    setUser(null);
    setIsAuthenticated(false);
  };

  const debugTokenInfo = (): void => {
    authService.debugTokenInfo();
  };

  const contextValue: AuthContextType = useMemo(() => ({
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    refreshTokens,
    revokeAllSessions,
    hasRole,
    hasAnyRole,
    isAdmin,
    canEdit,
    clearAllTokens,
    debugTokenInfo
  }), [user, isAuthenticated, isLoading]);

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook personalizado para usar el contexto de autenticación
export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  
  return context;
};

// Componente de protección de rutas
interface ProtectedRouteProps {
  children: ReactNode;
  roles?: string[];
  fallback?: ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  roles, 
  fallback 
}) => {
  const { isAuthenticated, isLoading, hasAnyRole } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Verificando autenticación...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // El redirect se maneja en useEffect
  }

  if (roles && roles.length > 0 && !hasAnyRole(roles)) {
    return (
      fallback || (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="text-6xl text-red-500 mb-4">🚫</div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Acceso Denegado</h1>
            <p className="text-gray-600">No tienes permisos para acceder a esta página.</p>
            <button
              onClick={() => window.history.back()}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Volver
            </button>
          </div>
        </div>
      )
    );
  }

  return <>{children}</>;
};

// Componente condicional basado en roles
interface RoleGuardProps {
  children: ReactNode;
  roles: string[];
  fallback?: ReactNode;
}

export const RoleGuard: React.FC<RoleGuardProps> = ({ 
  children, 
  roles, 
  fallback = null 
}) => {
  const { hasAnyRole } = useAuth();
  
  return hasAnyRole(roles) ? <>{children}</> : <>{fallback}</>;
};

export default AuthContext;
