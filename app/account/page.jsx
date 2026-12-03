"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authClient, API } from "@/lib/auth-client";

export default function Account() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [basket, setBasket] = useState([]);
  const [names, setNames] = useState({});
  useEffect(() => { document.body.classList.add("page"); return () => document.body.classList.remove("page"); }, []);
  useEffect(() => {
    if (!isPending && !session) router.replace("/sign-in");
    if (!session) return;
    fetch(`${API}/api/basket`, { credentials: "include" }).then((r) => (r.ok ? r.json() : [])).then(setBasket).catch(() => {});
    fetch(`${API}/api/flavours`).then((r) => r.json()).then((l) => setNames(Object.fromEntries(l.map((x) => [x.id, x.name])))).catch(() => {});
  }, [session, isPending, router]);
  if (!session) return null;
  const remove = (id) => fetch(`${API}/api/basket/${id}`, { method: "DELETE", credentials: "include" }).then((r) => r.json()).then(setBasket);
  return (
    <div className="card">
      <h1>Your basket</h1>
      <div className="script">{session.user.name || session.user.email}</div>
      {basket.length === 0 ? <p>Your basket is empty. Pick a flavour on the home page.</p> : (
        <ul>{basket.map((i) => (
          <li key={i.flavourId}>{i.qty} × {names[i.flavourId] ?? i.flavourId}{" "}
            <button className="lnk" onClick={() => remove(i.flavourId)}>Remove</button></li>
        ))}</ul>
      )}
      <p style={{ marginTop: 18 }}>
        <a href="/">Back to the jars</a>{" · "}
        <button className="lnk" onClick={() => authClient.signOut().then(() => router.push("/"))}>Sign out</button>
      </p>
    </div>
  );
}
