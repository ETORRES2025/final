import React, { createContext, useContext, useState, useEffect } from 'react';

export interface ClientUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  password?: string; // In a real app, never store password in plain text/state like this
}

interface ClientAuthContextType {
  client: ClientUser | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (data: Omit<ClientUser, 'id'>) => Promise<boolean>;
  logout: () => void;
  updateProfile: (data: Partial<ClientUser>) => void;
}

const ClientAuthContext = createContext<ClientAuthContextType | null>(null);

export const useClientAuth = () => {
  const context = useContext(ClientAuthContext);
  if (!context) {
    throw new Error('useClientAuth must be used within a ClientAuthProvider');
  }
  return context;
};

export const ClientAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [client, setClient] = useState<ClientUser | null>(() => {
    const storedClient = localStorage.getItem('client_user');
    return storedClient ? JSON.parse(storedClient) : null;
  });

  // Effect to sync state changes to localStorage (optional, but we handle it in actions)
  // We keep the manual setItem in actions for more control, so we don't need an effect here
  // unless we want to react to external localStorage changes (storage event).

  const login = async (email: string, password: string) => {
    // Mock login - in a real app, this would call an API
    // For now, we'll check against localStorage "database" or just allow if it matches the stored user
    const storedClient = localStorage.getItem('client_user');
    if (storedClient) {
      const parsed = JSON.parse(storedClient);
      if (parsed.email === email && parsed.password === password) {
        setClient(parsed);
        return true;
      }
    }
    // Allow login if it matches the current session (mock)
    if (client?.email === email && client?.password === password) {
        return true;
    }
    
    return false;
  };

  const register = async (data: Omit<ClientUser, 'id'>) => {
    const newUser: ClientUser = {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
    };
    setClient(newUser);
    localStorage.setItem('client_user', JSON.stringify(newUser));
    return true;
  };

  const logout = () => {
    setClient(null);
    // Optional: clear from local storage if you want logout to be permanent across reloads
    // localStorage.removeItem('client_user'); 
  };

  const updateProfile = (data: Partial<ClientUser>) => {
    if (client) {
      const updated = { ...client, ...data };
      setClient(updated);
      localStorage.setItem('client_user', JSON.stringify(updated));
    }
  };

  return (
    <ClientAuthContext.Provider value={{ client, login, register, logout, updateProfile }}>
      {children}
    </ClientAuthContext.Provider>
  );
};
