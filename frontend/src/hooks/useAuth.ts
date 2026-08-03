import { useAuthStore } from '../store/authStore';

export const useAuth = () => {
  const { user, accessToken, isAuthenticated, setAuth, logout } = useAuthStore();
  
  return {
    user,
    accessToken,
    isAuthenticated,
    setAuth,
    logout,
    role: user?.roles?.[0] || 'ROLE_CITIZEN'
  };
};
