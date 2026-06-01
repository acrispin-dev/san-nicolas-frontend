import React, { useState, useEffect } from 'react';
import { authService } from '@/lib/services/authService';
import { useAuth } from '@/lib/hooks/useAuth';

export const RefreshTokenDemo: React.FC = () => {
  const { refreshTokens } = useAuth();
  const [tokenInfo, setTokenInfo] = useState<{
    accessToken: string | null;
    refreshToken: string | null;
    accessExpiry: Date | null;
    refreshExpiry: Date | null;
  }>({
    accessToken: null,
    refreshToken: null,
    accessExpiry: null,
    refreshExpiry: null
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [message, setMessage] = useState<string>('');

  // Función para decodificar JWT
  const decodeJWT = (token: string) => {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload;
    } catch {
      return null;
    }
  };

  // Actualizar información de tokens
  const updateTokenInfo = () => {
    const accessToken = authService.getAccessToken();
    const refreshToken = authService.getRefreshToken();
    
    let accessExpiry = null;
    let refreshExpiry = null;
    
    if (accessToken) {
      const decoded = decodeJWT(accessToken);
      if (decoded?.exp) {
        accessExpiry = new Date(decoded.exp * 1000);
      }
    }
    
    if (refreshToken) {
      const decoded = decodeJWT(refreshToken);
      if (decoded?.exp) {
        refreshExpiry = new Date(decoded.exp * 1000);
      }
    }
    
    setTokenInfo({ accessToken, refreshToken, accessExpiry, refreshExpiry });
  };

  useEffect(() => {
    updateTokenInfo();
    const interval = setInterval(updateTokenInfo, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    setMessage('');
    try {
      await refreshTokens();
      updateTokenInfo();
      setMessage('✅ Tokens renovados exitosamente');
      setTimeout(() => setMessage(''), 3000);
    } catch (error: any) {
      setMessage(`❌ Error: ${error.message}`);
      setTimeout(() => setMessage(''), 5000);
    } finally {
      setIsRefreshing(false);
    }
  };

  const formatTime = (date: Date | null) => {
    if (!date) return 'N/A';
    return date.toLocaleTimeString('es-ES');
  };

  const getTimeUntilExpiry = (expiry: Date | null) => {
    if (!expiry) return 'N/A';
    const now = new Date();
    const diff = expiry.getTime() - now.getTime();
    
    if (diff <= 0) return 'Expirado';
    
    const totalSeconds = Math.floor(diff / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${seconds}s`;
    }
  };

  const isAccessTokenExpiringSoon = authService.isTokenExpiringSoon();

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg dark:shadow-gray-700/20 border border-gray-200 dark:border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Sistema de Refresh Tokens
        </h3>
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${isAccessTokenExpiringSoon ? 'bg-orange-400 animate-pulse' : 'bg-green-400'}`} />
          <span className="text-sm text-gray-600 dark:text-gray-400">
            {isAccessTokenExpiringSoon ? 'Próximo a renovar' : 'Activo'}
          </span>
        </div>
      </div>
      
      <div className="space-y-4">
        {/* Access Token Info */}
        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
              Access Token
            </span>
            {isAccessTokenExpiringSoon && (
              <span className="px-2 py-1 bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200 text-xs rounded">
                Renovando pronto
              </span>
            )}
          </div>
          <div className="text-xs text-blue-600 dark:text-blue-400 space-y-1">
            <div>Expira: {formatTime(tokenInfo.accessExpiry)}</div>
            <div>Tiempo restante: {getTimeUntilExpiry(tokenInfo.accessExpiry)}</div>
          </div>
        </div>

        {/* Refresh Token Info */}
        <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <span className="text-sm font-medium text-green-800 dark:text-green-200 block mb-2">
            Refresh Token
          </span>
          <div className="text-xs text-green-600 dark:text-green-400 space-y-1">
            <div>Expira: {formatTime(tokenInfo.refreshExpiry)}</div>
            <div>Tiempo restante: {getTimeUntilExpiry(tokenInfo.refreshExpiry)}</div>
          </div>
        </div>

        {/* Manual Refresh Button */}
        <button
          onClick={handleManualRefresh}
          disabled={isRefreshing}
          className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg text-sm font-medium transition-colors duration-200 flex items-center justify-center gap-2"
        >
          {isRefreshing ? (
            <>
              <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Renovando...
            </>
          ) : (
            <>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              Renovar Tokens Manualmente
            </>
          )}
        </button>

        {/* Message */}
        {message && (
          <div className="p-3 rounded-lg bg-gray-50 dark:bg-gray-700 text-sm text-gray-700 dark:text-gray-300 text-center">
            {message}
          </div>
        )}

        {/* Info */}
        <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
          <div>• Auto-renovación cada 5 minutos</div>
          <div>• Renovación automática en 401 errors</div>
          <div>• Access tokens duran 2 horas</div>
          <div>• Refresh tokens duran 7 días</div>
        </div>
      </div>
    </div>
  );
};

export default RefreshTokenDemo;
