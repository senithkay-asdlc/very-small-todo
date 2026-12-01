import { useEffect, useState } from "react";
import { currentUser } from "../authz/session";

export function useUserIdentity(): { name: string; email: string } {
  const [identity, setIdentity] = useState({ name: "", email: "" });
  useEffect(() => {
    let live = true;
    void currentUser().then((user) => {
      if (!live || !user) return;
      const p = user.profile;
      setIdentity({
        name: (p.name as string | undefined) ?? (p.email as string | undefined) ?? p.sub,
        email: (p.email as string | undefined) ?? "",
      });
    });
    return () => {
      live = false;
    };
  }, []);
  return identity;
}
