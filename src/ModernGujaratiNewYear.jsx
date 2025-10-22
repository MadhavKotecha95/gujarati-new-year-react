import React, { useEffect, useRef, useState } from "react";
import { Fireworks } from "fireworks-js";

/**
 * Modern Gujarati New Year - Golden theme
 * - Fireworks & firecracker sounds only on button click
 * - Name required, wishes rotate (no repeat until exhausted)
 * - Copy Wish
 * - Optimized for mobile (limited particles & short duration)
 */

const HOSTED_BG_MUSIC =
  "https://cdn.pixabay.com/download/audio/2022/03/15/audio_0c4b2d7b0b.mp3?filename=happy-upbeat-112813.mp3";

const FIRECRACKER_SOUNDS = [
  "https://www.soundjay.com/button/sounds/button-16.mp3",
  "https://www.soundjay.com/button/sounds/button-10.mp3",
  "https://www.soundjay.com/button/sounds/button-7.mp3",
];

const WISH_SETS = [
  // Set A - Festive
  [
    "May your year shine with happiness and prosperity!",
    "Wishing your home warmth, light and family joy this year.",
    "Let this new year bring new hopes and beautiful beginnings!",
    "May each day be filled with love, laughter and celebration.",
  ],
  // Set B - Inspirational
  [
    "Embrace fresh starts—may this year bring progress and peace.",
    "May you find clarity in goals and joy in little wins.",
    "Dream big, act kindly, and celebrate every milestone.",
    "A year of growth, gratitude and bright opportunities ahead.",
  ],
  // Set C - Playful/Friends
  [
    "Sweets, laughter, and endless meetups — enjoy every moment!",
    "May your playlists be joyful and your snacks never-ending.",
    "Here’s to good memories, fun plans and fabulous days.",
    "Sparkle brighter and laugh louder this new year!"
  ]
];

function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function ModernGujaratiNewYear() {
  const [name, setName] = useState("");
  const [wishText, setWishText] = useState("");
  const [copied, setCopied] = useState(false);
  const fireworksRef = useRef(null);
  const containerRef = useRef(null);
  const audioRef = useRef(null);
  const preloadedSounds = useRef([]);
  const [currentSet, setCurrentSet] = useState(0);
  const [shuffledWishes, setShuffledWishes] = useState([]);
  const [nextIdx, setNextIdx] = useState(0);
  const wishAnimateRef = useRef(false);

  // choose a random wish set at mount and prepare shuffled list
  useEffect(() => {
    const setIndex = Math.floor(Math.random() * WISH_SETS.length);
    setCurrentSet(setIndex);
    const list = shuffleArray(WISH_SETS[setIndex]);
    setShuffledWishes(list);
    setNextIdx(0);

    // preload background music
    try {
      audioRef.current = new Audio(HOSTED_BG_MUSIC);
      audioRef.current.loop = true;
      audioRef.current.volume = 0.35;
      audioRef.current.preload = "auto";
    } catch (e) {
      console.warn("Audio init error", e);
    }

    // preload firecracker sounds
    preloadedSounds.current = FIRECRACKER_SOUNDS.map((s) => {
      const a = new Audio(s);
      a.preload = "auto";
      return a;
    });

    // cleanup on unmount
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (fireworksRef.current) {
        try { fireworksRef.current.stop(); } catch(e) {}
        fireworksRef.current = null;
      }
    };
  }, []);

  // prepare next wish (shuffled order, reshuffle when exhausted)
  function pickNextWish() {
    if (!shuffledWishes.length) return null;
    let idx = nextIdx;
    let w = shuffledWishes[idx];
    idx++;
    if (idx >= shuffledWishes.length) {
      // reshuffle
      const resh = shuffleArray(WISH_SETS[currentSet]);
      setShuffledWishes(resh);
      idx = 0;
    }
    setNextIdx(idx);
    return w;
  }

  function playFirecrackers() {
    // short bursts of small firecracker sounds
    preloadedSounds.current.forEach((snd, i) => {
      setTimeout(() => {
        try {
          const clone = snd.cloneNode();
          clone.volume = 0.95;
          clone.play().catch(() => {});
        } catch (e) {}
      }, i * 220);
    });
  }

 function handleWishClick() {
  if (!name.trim()) return;

  // start background music once (user interaction)
  try {
    audioRef.current && audioRef.current.play().catch(() => {});
  } catch (e) {}

  // fireworks (light config for performance)
  try {
    if (containerRef.current) {
      if (fireworksRef.current) {
        try { fireworksRef.current.stop(); } catch(e) {}
        fireworksRef.current = null;
      }

      fireworksRef.current = new Fireworks(containerRef.current, {
        autoresize: true,
        opacity: 0.92,
        acceleration: 1.01,
        friction: 0.98,
        gravity: 0.7,
        particles: 100,
        traceLength: 3,
        explosion: 4,
        intensity: 30,
        flickering: 40,
        hue: { min: 20, max: 52 },
        delay: { min: 8, max: 18 },
      });

      fireworksRef.current.start();
      setTimeout(() => {
        try { fireworksRef.current.stop(); } catch(e) {}
        fireworksRef.current = null;
      }, 2400);
    }
  } catch (e) {
    console.warn("Fireworks error", e);
    fireworksRef.current = null;
  }

  // play synchronized firecrackers
  playFirecrackers();

  // pick wish
  const next = pickNextWish() || "Wishing you a bright new year!";
  const composed = `જય શ્રી કૃષ્ણ! 🙏\nનૂતન વર્ષની હાર્દિક શુભકામનાઓ!\n\nDear ${name},\n${next}`;

  // animate
  wishAnimateRef.current = false;
  setWishText("");
  setTimeout(() => {
    setWishText(composed);
    wishAnimateRef.current = true;
  }, 120);

  // ✅ Speech (includes name)
  try {
    if ("speechSynthesis" in window) {
      const message = `Happy Gujarati New Year ${name}! ${next}`;
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.lang = "en-IN"; // Indian English accent
      utterance.rate = 1;
      utterance.pitch = 1;
      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    }
  } catch (e) {
    console.warn("Speech synthesis failed:", e);
  }
}


  async function handleCopy() {
    if (!wishText) return;
    try {
      await navigator.clipboard.writeText(wishText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch (e) {
      // fallback: select text - not ideal but rarely needed
      alert("Copy failed — please select and copy manually.");
    }
  }

  return (
    <div className="ny-root">
      {/* fireworks canvas container */}
      <div id="fireworks" ref={containerRef} />

      {/* centered glass card */}
      <main className="card">
        <header>
          <h1 className="title">જય શ્રી કૃષ્ણ!<br/>નૂતન વર્ષની હાર્દિક શુભકામનાઓ! 🪔</h1>
          <p className="subtitle">Step into a bright and joyful Gujarati New Year filled with light and warmth</p>
        </header>

        <div className="controls">
          <input
            aria-label="Enter your name"
            className="nameInput"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <section className={`wishDisplay ${wishText ? "show" : ""}`}>
          <pre className="wishText">{wishText || `Welcome ${name || "Friend"}! Click 'Wish Me' to get your personalized New Year wish.`}</pre>
        </section>

        <div className="actions">
          <button
            className={`btn btn-wish ${name.trim() ? "" : "disabled"}`}
            onClick={handleWishClick}
            disabled={!name.trim()}
          >
            Wish Me
          </button>

          <button className="btn btn-copy" onClick={handleCopy} disabled={!wishText}>
            {copied ? "Copied!" : "Copy Wish"}
          </button>
        </div>

        <footer className="cardFooter">© 2025 <span className="owner">Madhav</span> • All rights reserved</footer>
      </main>

      {/* subtle diyas/sparkles */}
      <div className="sparkles" aria-hidden="true"></div>
    </div>
  );
}
