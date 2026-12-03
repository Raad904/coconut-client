"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { startKalapa } from "./engine";
import { authClient, API } from "@/lib/auth-client";

const CALL = ["Pandan-scented", "No preservatives", "Fresh coconut milk", "Free-range eggs", "Four ingredients"];
const Chev = ({ d }) => <svg viewBox="0 0 16 16"><path d={d} /></svg>;

export default function Kalapa() {
  const router = useRouter();
  useEffect(() => {
    return startKalapa({
      apiUrl: API,
      onMenu: () => router.push("/account"),
      onAdd: async (flavourId) => {
        const s = await authClient.getSession();
        if (!s?.data) return router.push("/sign-in");
        await fetch(`${API}/api/basket`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ flavourId, qty: 1 }) });
        router.push("/account");
      },
    });
  }, [router]);

  return (
    <div id="stage">
      <div id="bg" />
      <img id="heroImg" alt="" />
      <canvas id="heroCv" />
      <div id="story"><video id="storyVid" muted loop playsInline crossOrigin="anonymous" /></div>
      <canvas id="dissA" />
      <div id="glow" />
      <div id="orbitBack"><svg><circle fill="none" stroke="#51372B" strokeOpacity=".38" strokeWidth="1.3" strokeDasharray="1.2 6.5" strokeLinecap="round" /></svg></div>
      <canvas id="gl" />
      <div id="orbit">
        <div className="c serif t" id="oT">Coconut Kaya</div>
        <div className="c script s" id="oS">stirred for four slow hours</div>
        {CALL.map((t, i) => <div className="co script" key={i} data-co={i}><span>{t}</span><b /></div>)}
      </div>
      <div id="chunks">{[0, 1, 2, 3, 4].map((i) => <div className="ch" key={i} />)}</div>
      <canvas id="dissB" />
      <div id="car">
        <div className="c serif t" id="cT">Made by the spoon</div>
        <div className="c script s" id="cS">one clay pot at a time</div>
        <div className="c script n" id="cN" />
        <div className="c d" id="cD" />
        <div className="c row" id="cR">
          <button className="arr" id="prev" aria-label="Previous flavour"><Chev d="M10 3 5 8l5 5" /></button>
          <button className="pill" id="add">Add to basket</button>
          <button className="arr" id="next" aria-label="Next flavour"><Chev d="m6 3 5 5-5 5" /></button>
        </div>
      </div>
      <div id="storyUI">
        <div id="storyText">
          <div className="serif t" data-t>From a hawker<br />stall</div>
          <div className="script s" data-i="0">to your weekend table</div>
          <p data-i="1">A traditional recipe, passed down through generations. Made with simple, natural ingredients, for a rich, creamy taste that brings people together.</p>
          <hr data-i="2" />
          <div className="stats">
            <div data-i="3"><strong>5</strong><span>ingredients</span></div>
            <div data-i="4"><strong>30</strong><span>jars a batch</span></div>
            <div data-i="5"><strong>250g</strong><span>every jar</span></div>
          </div>
          <button className="pill" data-i="6">Shop now</button>
        </div>
      </div>
      <div id="nav">
        <div className="l">EN / ID</div>
        <button className="r" id="menu">MENU<i /></button>
        <div className="m">
          <svg viewBox="0 0 40 30"><path d="M6 27C14 21 22 13 33 4M13 21l-1-6M13 21l5 1M19 16l-1-6M19 16l6 1M25 11l-1-6M25 11l6 1M31 6l-1-4" /></svg>
          <span className="serif">Kalapa</span>
        </div>
      </div>
      <div id="hint">SCROLL</div>
    </div>
  );
}
