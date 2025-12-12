import { createContext, useContext, useMemo, useState } from 'react'

type AuthState = { user: string | null }
type AuthCtx = {
  user: string | null
  login: (u: string, p: string) => Promise<boolean>
  logout: () => void
}

const Ctx = createContext<AuthCtx | null>(null)

import { api } from '../services/api'

export function AuthProvider({ children }: { children: any }) {
  const [state, setState] = useState<AuthState>({ user: null })
  const login = async (u: string, p: string) => {
    try {
      const res = await api.login(u, p);
      if (res && res.data) {
        setState({ user: res.data.user });
        return true;
      }
      return false;
    } catch (e) {
      console.error(e);
      return false;
    }
  }
  const logout = () => setState({ user: null })
  const value = useMemo(() => ({ user: state.user, login, logout }), [state.user])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useAuth() {
  const v = useContext(Ctx)
  if (!v) throw new Error('AuthContext')
  return v
}