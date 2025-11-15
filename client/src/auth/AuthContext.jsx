import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import * as api from "../api/auth.js";

const Ctx = createContext();
export function AuthProvider({ children }){
  const [token,setToken] = useState(localStorage.getItem('cc3_token') || '');
  const [user,setUser] = useState(null);

  useEffect(()=>{ // decode token payload (no external lib)
    if(!token){ setUser(null); return; }
    try{
      const [,p] = token.split('.');
      const payload = JSON.parse(atob(p.replace(/-/g,'+').replace(/_/g,'/')));
      setUser({ id:payload.id, role:payload.role, email:payload.email, firstName:payload.firstName, lastName:payload.lastName });
      localStorage.setItem('cc3_token', token);
    }catch{ setUser(null); localStorage.removeItem('cc3_token'); }
  },[token]);

  const value = useMemo(()=>({
    token, user,
    login: async (email,password)=>{
      const r = await api.login({email,password});
      setToken(r.token); return r;
    },
    logout: ()=>{ setToken(''); localStorage.removeItem('cc3_token'); window.location.href='/login'; }
  }),[token,user]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export const useAuth = ()=> useContext(Ctx);
