import React, { useEffect, useRef, useState } from "react";
import { Fireworks } from "fireworks-js";
import "./index.css";

const HOSTED_BG_MUSIC =
  "https://cdn.pixabay.com/download/audio/2022/03/15/audio_0c4b2d7b0b.mp3?filename=happy-upbeat-112813.mp3";

const FIRECRACKER_SOUNDS = [
  "https://www.soundjay.com/button/sounds/button-16.mp3",
  "https://www.soundjay.com/button/sounds/button-10.mp3",
  "https://www.soundjay.com/button/sounds/button-7.mp3",
];

const WISHES = [
  "May your year shine with happiness and prosperity!",
  "Wishing your home warmth, light and family joy this year.",
  "Let this new year bring new hopes and beautiful beginnings!",
  "May each day be filled with love, laughter and celebration.",
  "Dream big, act kindly, and celebrate every milestone.",
  "Sweets, laughter, and endless meetups — enjoy every moment!",
  "May your playlists be joyful and your snacks never-ending.",
  "Sparkle brighter and laugh louder this new year!",
];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function App() {
  const [name, setName] = useState("");
  const [wish, setWish] = useState("");
  const [copied, setCopied] = useState(false);
  const containerRef = useRef(null);
  const fireworksRef = useRef(null);
  const bgAudioRef = useRef(null);
  const soundRefs = useRef([]);

  useEffect(() => {
    // preload music and firecracker sounds
    bgAudioRef.current = new Audio(HOSTED_BG_MUSIC);
    bgAudioRef.current.loop = true;
    bgAudioRef.current.volume = 0.35;

    soundRefs.current = FIRECRACKER_SOUNDS.map((url) => {
      const a = new Audio(url);
      a.preload = "auto";
      return a;
    });

    return () => {
      if (bgAudioRef.current) bgAudioRef.current.pause();
      if (fireworksRef.current) fireworksRef.current.stop();
    };
  }, []);

  const playFirecrackers = () => {
    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        const snd =
          soundRefs.current[
            Math.floor(Math.random() * soundRefs.current.length)
          ];
        if (snd) {
          const clone = snd.cloneNode();
          clone.volume = 1;
          clone.play().catch(() => {});
        }
      }, i * 200);
    }
  };

  const handleWish = () => {
    if (!name.trim()) return;

    // start background music
    bgAudioRef.current.play().catch(() => {});

    // 🔥 start new fireworks on every click
    if (fireworksRef.current) {
      try {
        fireworksRef.current.stop();
      } catch {}
    }

    const fw = new Fireworks(containerRef.current, {
      autoresize: true,
      opacity: 0.9,
      acceleration: 1.05,
      friction: 0.97,
      gravity: 1.2,
      particles: 150,
      traceLength: 3,
      traceSpeed: 10,
      explosion: 6,
      intensity: 45,
      flickering: 55,
      hue: { min: 20, max: 60 },
      delay: { min: 4, max: 12 },
    });
    fireworksRef.current = fw;
    fw.start();
    setTimeout(() => fw.stop(), 3000);

    // play firecracker sounds each time
    playFirecrackers();

    const shuffled = shuffle(WISHES);
    const text = shuffled[0];
    const fullWish = `જય શ્રી કૃષ્ણ! 🙏\nનૂતન વર્ષની હાર્દિક શુભકામનાઓ!\n\nDear ${name},\n${text}`;
    setWish(fullWish);

    // 🎤 voice announcement
    try {
      const msg = new SpeechSynthesisUtterance(
        `Happy Gujarati New Year ${name}! ${text}`
      );
      msg.lang = "en-IN";
      msg.rate = 1;
      msg.pitch = 1;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(msg);
    } catch {}
  };

  const copyWish = async () => {
    if (!wish) return;
    await navigator.clipboard.writeText(wish);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="ny-root">
      <div id="fireworks" ref={containerRef}></div>

      <main className="card">
        <h1 className="title">
          જય શ્રી કૃષ્ણ!
          <br />
          નૂતન વર્ષની હાર્દિક શુભકામનાઓ! 🪔
        </h1>
        <p className="subtitle">
          Step into a bright and joyful Gujarati New Year filled with light and
          warmth
        </p>

        <input
          type="text"
          placeholder="Enter your name"
          className="nameInput"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <pre className={`wishText ${wish ? "show" : ""}`}>
          {wish ||
            `Welcome ${name || "Friend"}! Click 'Wish Me' to receive your New Year wish.`}
        </pre>

        <div className="buttons">
          <button
            className="btn btn-wish"
            onClick={handleWish}
            disabled={!name.trim()}
          >
            Wish Me
          </button>
          <button className="btn btn-copy" onClick={copyWish} disabled={!wish}>
            {copied ? "Copied!" : "Copy Wish"}
          </button>
        </div>

        <footer className="footer">
          © 2025 <span>Madhav</span> • All rights reserved
        </footer>
      </main>
    </div>
  );
}
