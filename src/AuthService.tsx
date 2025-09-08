import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface AuthState {
  isAuthenticated: boolean;
  user: null | { id: string; name: string };
  token: string | null;
}

export interface AuthServiceContextProps extends AuthState {
  setAuth: (auth: Partial<AuthState>) => void;
  clearAuth: () => void;
}

const AuthServiceContext: React.Context<AuthServiceContextProps | null> =
  React.createContext<AuthServiceContextProps | null>(null);

export const AuthServiceProvider = ({ children }: { children: ReactNode }): JSX.Element => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<AuthState['user']>(null);
  const [token, setToken] = useState<string | null>(null);

  const setAuth = (auth: Partial<AuthState>) => {
    if (auth.isAuthenticated !== undefined) setIsAuthenticated(auth.isAuthenticated);
    if (auth.user !== undefined) setUser(auth.user);
    if (auth.token !== undefined) setToken(auth.token);
  };

  const clearAuth = () => {
    setIsAuthenticated(false);
    setUser(null);
    setToken(null);
  };

  return (
    <AuthServiceContext.Provider value={{ isAuthenticated, user, token, setAuth, clearAuth }}>
      {children}
    </AuthServiceContext.Provider>
  );
};

export const useAuthService = () => {
  const context = useContext(AuthServiceContext);
  if (!context) throw new Error('useAuthService must be used within AuthServiceProvider');
  return context;
};
