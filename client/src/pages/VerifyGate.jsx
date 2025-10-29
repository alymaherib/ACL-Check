import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { apiVerify } from "../api/auth";
import { useAuth } from "../context/AuthContext";

export default function VerifyGate(){
  const [sp] = useSearchParams();
  const token = sp.get("token");
  const { reload } = useAuth();
  const [msg, setMsg] = useState("Verifying...");

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await apiVerify(token);
        if (!mounted) return;
        setMsg(res?.message || "Verified!");
        await reload();
      } catch (e) {
        if (!mounted) return;
        setMsg(e?.response?.data?.message || "Verification failed");
      }
    })();
    return () => { mounted = false; };
  }, [token]);

  return <div className="container"><div className="card"><h2 className="h2">Verify</h2><p>{msg}</p></div></div>;
}
