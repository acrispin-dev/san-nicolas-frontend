import React, { useState, useEffect } from 'react';
import { useAuth } from '../../lib/hooks/useAuth';
import { authService } from '../../lib/services/authService';
import { Button, Alert } from '../../components/ui';

interface TokenInfo {
  accessToken: string | null;
  refreshToken: string | null;
  accessTokenExpiry: Date | null;
  refreshTokenExpiry: Date | null;
  isAccessTokenExpiringSoon: boolean;
}

export const AccountSettings: React.FC = () => {
  const { user, logout, refreshTokens, revokeAllSessions, clearAllTokens, debugTokenInfo } = useAuth();
  const [tokenInfo, setTokenInfo] = useState<TokenInfo>({
    accessToken: null,
    refreshToken: null,
    accessTokenExpiry: null,
    refreshTokenExpiry: null,
    isAccessTokenExpiringSoon: false
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isRevokingAll, setIsRevokingAll] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Función para decodificar JWT y obtener información
  const decodeToken = (token: string) => {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return {
        exp: payload.exp,
        iat: payload.iat,
        type: payload.type,
        sub: payload.sub,
        email: payload.email,
        roles: payload.roles
      };
    } catch {
      return null;
    }
  };

  // Actualizar información de tokens
  const updateTokenInfo = () => {
    const accessToken = authService.getAccessToken();
    const refreshToken = authService.getRefreshToken();
    
    let accessTokenExpiry = null;
    let refreshTokenExpiry = null;
    
    if (accessToken) {
      const decoded = decodeToken(accessToken);
      if (decoded?.exp) {
        accessTokenExpiry = new Date(decoded.exp * 1000);
      }
    }
    
    if (refreshToken) {
      const decoded = decodeToken(refreshToken);
      if (decoded?.exp) {
        refreshTokenExpiry = new Date(decoded.exp * 1000);
      }
    }
    
    setTokenInfo({
      accessToken,
      refreshToken,
      accessTokenExpiry,
      refreshTokenExpiry,
      isAccessTokenExpiringSoon: authService.isTokenExpiringSoon()
    });
  };

  useEffect(() => {
    updateTokenInfo();
    const interval = setInterval(updateTokenInfo, 30000); // Actualizar cada 30 segundos
    return () => clearInterval(interval);
  }, []);

  const handleRefreshTokens = async () => {
    setIsRefreshing(true);
    setMessage(null);
    try {
      await refreshTokens();
      updateTokenInfo();
      setMessage({ type: 'success', text: 'Tokens renovados exitosamente' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Error renovando tokens' });
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleRevokeAllSessions = async () => {
    if (!confirm('¿Estás seguro de que quieres cerrar todas las sesiones? Esto te desconectará de todos los dispositivos.')) {
      return;
    }
    
    setIsRevokingAll(true);
    setMessage(null);
    try {
      await revokeAllSessions();
      setMessage({ type: 'success', text: 'Todas las sesiones han sido revocadas' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Error revocando sesiones' });
    } finally {
      setIsRevokingAll(false);
    }
  };

  const formatDate = (date: Date | null) => {
    if (!date) return 'N/A';
    return date.toLocaleString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  const getTimeUntilExpiry = (expiry: Date | null) => {
    if (!expiry) return 'N/A';
    const now = new Date();
    const diff = expiry.getTime() - now.getTime();
    
    if (diff <= 0) return 'Expirado';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${minutes}m`;
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-2xl rounded-2xl p-6">
        <h1 className="text-3xl font-display font-bold bg-gradient-to-r from-gray-900 to-blue-600 dark:from-white dark:to-blue-400 bg-clip-text text-transparent">
          Configuración de Cuenta
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Gestiona tu cuenta y sesiones de seguridad
        </p>
      </div>

      {/* Mensaje de estado */}
      {message && (
        <Alert type={message.type}>
          {message.text}
        </Alert>
      )}

      {/* Información del usuario */}
      <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-2xl rounded-2xl p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Información del Usuario
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">ID</label>
            <p className="text-gray-900 dark:text-white font-mono">{user?.id}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
            <p className="text-gray-900 dark:text-white">{user?.email}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Nombre</label>
            <p className="text-gray-900 dark:text-white">{user?.name}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Roles</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {user?.roles.map((role: string) => (
                <span
                  key={role}
                  className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded-md"
                >
                  {role}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Información de tokens */}
      <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-2xl rounded-2xl p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Estado de Tokens de Seguridad
        </h2>
        
        <div className="space-y-4">
          {/* Access Token */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900 dark:text-white">Access Token</h3>
              {tokenInfo.isAccessTokenExpiringSoon && (
                <span className="px-2 py-1 bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200 text-xs rounded-md">
                  Próximo a expirar
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="block text-gray-600 dark:text-gray-400">Expira el:</label>
                <p className="font-mono text-gray-900 dark:text-white">
                  {formatDate(tokenInfo.accessTokenExpiry)}
                </p>
              </div>
              <div>
                <label className="block text-gray-600 dark:text-gray-400">Tiempo restante:</label>
                <p className="font-mono text-gray-900 dark:text-white">
                  {getTimeUntilExpiry(tokenInfo.accessTokenExpiry)}
                </p>
              </div>
            </div>
          </div>

          {/* Refresh Token */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Refresh Token</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <label className="block text-gray-600 dark:text-gray-400">Expira el:</label>
                <p className="font-mono text-gray-900 dark:text-white">
                  {formatDate(tokenInfo.refreshTokenExpiry)}
                </p>
              </div>
              <div>
                <label className="block text-gray-600 dark:text-gray-400">Tiempo restante:</label>
                <p className="font-mono text-gray-900 dark:text-white">
                  {getTimeUntilExpiry(tokenInfo.refreshTokenExpiry)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Acciones de seguridad */}
      <div className="glass backdrop-blur-xl border border-white/20 dark:border-white/10 shadow-2xl rounded-2xl p-6">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
          Gestión de Sesiones
        </h2>
        
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              onClick={handleRefreshTokens}
              loading={isRefreshing}
              variant="outline"
              className="flex-1"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Renovar Tokens
            </Button>
            
            <Button
              onClick={handleRevokeAllSessions}
              loading={isRevokingAll}
              variant="danger"
              className="flex-1"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m0 0v2m0-2h2m-2 0H10m4-8V9a4 4 0 10-8 0v2m0 0v2m0-2H4m2 0h8" />
              </svg>
              Cerrar Todas las Sesiones
            </Button>
          </div>
          
          {/* Debug buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              onClick={debugTokenInfo}
              variant="outline"
              className="flex-1"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Debug Token Info (Console)
            </Button>
            
            <Button
              onClick={() => {
                if (confirm('¿Estás seguro? Esto eliminará TODOS los tokens y te desconectará.')) {
                  clearAllTokens();
                }
              }}
              variant="danger"
              className="flex-1"
            >
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              Limpiar Todos los Tokens
            </Button>
          </div>
          
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="w-5 h-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-blue-800 dark:text-blue-200">
                  Sistema de Refresh Tokens Activo
                </h3>
                <div className="mt-2 text-sm text-blue-700 dark:text-blue-300">
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Los tokens se renuevan automáticamente</li>
                    <li>Access tokens duran 2 horas</li>
                    <li>Refresh tokens duran 7 días</li>
                    <li>Renovación transparente sin interrupciones</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountSettings;
