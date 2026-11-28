"use client";
import { useEffect, useState } from "react";

const JOINED_LINES = [
  "You're in. Try to contain your excitement.",
  "Done. Wow, that was so hard, wasn't it?",
  "On the list. The bar was low and you cleared it.",
];
const CAPTIONS = [
  "Folding a very serious paper plane…",
  "Asking the database nicely…",
  "Pretending this takes effort…",
  "Plane is doing a loop. Show-off.",
];
const COLORS = ["#2f5bff", "#ff4d6d", "#ffc300", "#22c55e", "#a855f7"];

const WIDE = { vb: "0 0 1000 600", d: "M-80 450 C150 450 250 400 330 330 C420 250 380 150 300 170 C220 190 240 330 340 350 C500 385 600 300 700 250 C800 200 950 140 1100 60" };
const TALL = { vb: "0 0 400 800", d: "M-60 650 C80 650 150 560 200 480 C260 380 220 280 140 300 C70 320 110 440 200 430 C300 420 330 300 460 120" };

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function makeConfetti() {
  return Array.from({ length: 48 }, (_, i) => {
    const a = Math.random() * Math.PI * 2;
    const dist = 120 + Math.random() * 260;
    return { id: i, dx: Math.cos(a) * dist, dy: Math.sin(a) * dist - 140, rot: Math.random() * 720 - 360, c: COLORS[i % COLORS.length], delay: 0.45 + Math.random() * 0.15, w: 7 + Math.random() * 8 };
  });
}

function Flight({ portrait }) {
  const { vb, d } = portrait ? TALL : WIDE;
  return (
    <div className="sky" aria-hidden="true">
      <svg viewBox={vb} preserveAspectRatio="xMidYMid meet">
        <path className="trail" d={d} pathLength="1" />
        <g style={{ color: "var(--accent)" }}>
          <animateMotion dur="2.2s" rotate="auto" fill="freeze" path={d} />
          <g transform={`scale(${portrait ? 1.6 : 1.5})`}>
            <path d="M34 0 L-30 -18 L-14 0Z" fill="currentColor" />
            <path d="M34 0 L-30 18 L-14 0Z" fill="currentColor" opacity="0.6" />
            <path d="M-14 0 L-30 -18 L-24 0 L-30 18Z" fill="currentColor" opacity="0.85" />
          </g>
        </g>
      </svg>
    </div>
  );
}

export default function Home() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle"); // idle | loading | joined | already
  const [error, setError] = useState("");
  const [line, setLine] = useState("");
  const [portrait, setPortrait] = useState(false);
  const [caption, setCaption] = useState(0);
  const [confetti, setConfetti] = useState([]);

  useEffect(() => {
    if (state !== "loading") return;
    setCaption(0);
    const t = setInterval(() => setCaption((c) => (c + 1) % CAPTIONS.length), 650);
    return () => clearInterval(t);
  }, [state]);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setPortrait(window.innerWidth < window.innerHeight);
    setState("loading");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try {
      const [res] = await Promise.all([
        fetch("/api/waitlist", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ email }),
        }),
        sleep(reduced ? 0 : 2400), // let the plane finish its flight
      ]);
      const text = await res.text();
      let data;
      try { data = JSON.parse(text); } catch { throw new Error("Server error. Check the terminal running `npm run dev`."); }
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      if (data.status === "joined") {
        setLine(JOINED_LINES[Math.floor(Math.random() * JOINED_LINES.length)]);
        setConfetti(makeConfetti());
      }
      setState(data.status);
    } catch (err) {
      setError(err.message);
      setState("idle");
    }
  }

  const done = state === "joined" || state === "already";
  const joined = state === "joined";

  return (
    <main className="wrap">
      {state === "loading" && <Flight portrait={portrait} />}
      {joined && (
        <div className="confetti" aria-hidden="true">
          {confetti.map((p) => (
            <i key={p.id} style={{ "--dx": p.dx + "px", "--dy": p.dy + "px", "--rot": p.rot + "deg", background: p.c, width: p.w, height: p.w * 0.5, animationDelay: p.delay + "s" }} />
          ))}
        </div>
      )}
      <div className="panel">
        {done ? (
          <div className="done" role="status">
            <div className={joined ? "stamp" : "stamp bad"}>{joined ? "On the list" : "Duplicate"}</div>
            <h1>{joined ? line : "Again? You're already on the list. 🙄"}</h1>
            <p className="lead">
              {joined
                ? `${email} is in. Go touch some grass, we'll find you when we launch.`
                : `${email} is already in. We admire the enthusiasm, but there's nothing more to do.`}
            </p>
          </div>
        ) : (
          <>
            <h1>Be first in line.</h1>
            <p className="lead">Join the waitlist and we'll email you the moment we open up.</p>
            <form onSubmit={submit} noValidate>
              <input
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="you@example.com"
                aria-label="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={state === "loading"}
              />
              <button type="submit" disabled={state === "loading"}>
                {state === "loading" ? "Take off…" : "Join the waitlist"}
              </button>
            </form>
            <p className={error ? "msg err" : "msg"} role="alert">
              {state === "loading" ? CAPTIONS[caption] : error}
            </p>
          </>
        )}
      </div>
    </main>
  );
}
