import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/SudhaWish.css";

export default function SudhaBirthdayWish() {
    // --- audio files (place both in public/) ---
    const TRACK_A = "/birthday_song1.mp3"; // primary/base
    const TRACK_B = "/birthday_song2.mp3"; // secondary/ambient (optional)

    const audioARef = useRef(null);
    const audioBRef = useRef(null);
    const fadeIntervalRef = useRef(null);

    // Photo sources (change names if needed)
    const photos = ["/sudha1.jpg", "/sudha2.jpg", "/sudha3.jpg"];

    // --- FOCUS MAP (object-position values) ---
    // Format: "/filename.jpg": "x% y%" where x% is horizontal focus, y% is vertical focus.
    // Tweak these values per-photo so Sudha's face stays centered in the slideshow/thumbnails.
    const focusMap = {
        "/sudha1.jpg": "50% 28%",
        "/sudha2.jpg": "48% 30%",
        "/sudha3.jpg": "52% 26%",
    };

    const placeholder =
        "data:image/svg+xml;utf8," +
        encodeURIComponent(
            `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 24 24' fill='none'><rect width='100%' height='100%' fill='#fff6fb'/><g transform='translate(2,2)'><path d='M10.6 3.2c1.3-1.6 3.8-1.6 5.1 0 1.3 1.6 1.1 4.2-.4 5.7l-4.7 4.5-4.7-4.5c-1.5-1.5-1.7-4.1-.4-5.7 1.3-1.6 3.8-1.6 5.1 0l.6.7.6-.7z' fill='%23ff7aa6' stroke='%23ff4d6d' stroke-width='0.6'/></g></svg>`
        );

    // states
    const [portalOpen, setPortalOpen] = useState(false);
    const [revealPanel, setRevealPanel] = useState(false);
    const [typing, setTyping] = useState(false);
    const [typedText, setTypedText] = useState("");
    const [useShort, setUseShort] = useState(false);
    const [particles, setParticles] = useState([]);
    const [photoParticles, setPhotoParticles] = useState([]);
    const [thumbsVisible, setThumbsVisible] = useState(false);
    const [muted, setMuted] = useState(false);
    const [musicPlaying, setMusicPlaying] = useState(false);

    const navigate = useNavigate();

    // messages
    const fullMessage = `From the moment you walked into my life, everything changed —
The days became brighter, the nights became warmer,
and every small thing suddenly felt meaningful.

You are the calm in my chaos,
the smile behind my strength,
and the heartbeat that keeps me going.

On this special day, I don’t just celebrate your birthday,
I celebrate you — your laughter, your kindness, your beautiful soul.
May your path always be filled with love, joy, and endless light,
because someone as precious as you deserves nothing less.

You are not just a chapter in my story, Sudha...
you are the whole book I never want to end. 💫

Forever yours,
Kiran ❤️`;

    const shortMessage = `Happy Birthday, Sudha 💖

You are my calm, my joy, and the reason I smile.
Wishing you endless love and bright days ahead.

Forever,
Kiran ❤️`;

    // ----- Typewriter effect -----
    useEffect(() => {
        if (!typing) return;
        const message = useShort ? shortMessage : fullMessage;
        let idx = 0;
        setTypedText("");
        const t = setInterval(() => {
            idx++;
            setTypedText(message.slice(0, idx));
            if (idx >= message.length) clearInterval(t);
        }, 30);
        return () => clearInterval(t);
    }, [typing, useShort]);

    // ---- Audio helpers: fade in/out single audio element ----
    function fade(audioEl, from, to, duration = 1200) {
        if (!audioEl) return;
        clearInterval(fadeIntervalRef.current);
        const steps = 30;
        const stepTime = Math.max(10, Math.floor(duration / steps));
        let currentStep = 0;
        const delta = (to - from) / steps;
        audioEl.volume = Math.max(0, Math.min(1, from));
        fadeIntervalRef.current = setInterval(() => {
            currentStep++;
            const next = Math.max(0, Math.min(1, audioEl.volume + delta));
            audioEl.volume = next;
            if (currentStep >= steps) {
                clearInterval(fadeIntervalRef.current);
                audioEl.volume = Math.max(0, Math.min(1, to));
            }
        }, stepTime);
    }

    function startPrimaryAudio() {
        const a = audioARef.current;
        if (!a) return;
        try {
            a.volume = 0;
            a.currentTime = 0;
            a.muted = muted;
            a.play().catch(() => { });
            fade(a, 0, muted ? 0 : 0.75, 1800);
            setMusicPlaying(true);
        } catch (e) {
            /* ignore */
        }
    }

    function startSecondaryAudio() {
        const b = audioBRef.current;
        if (!b) return;
        try {
            b.volume = 0;
            b.currentTime = 0;
            b.muted = muted;
            b.play().catch(() => { });
            fade(b, 0, muted ? 0 : 0.55, 2000);
        } catch (e) {
            /* ignore */
        }
    }

    function stopAllAudio() {
        const a = audioARef.current;
        const b = audioBRef.current;
        if (a) {
            fade(a, a.volume, 0, 700);
            setTimeout(() => {
                try {
                    a.pause();
                    a.currentTime = 0;
                } catch (e) { }
            }, 750);
        }
        if (b) {
            fade(b, b.volume, 0, 700);
            setTimeout(() => {
                try {
                    b.pause();
                    b.currentTime = 0;
                } catch (e) { }
            }, 750);
        }
        setMusicPlaying(false);
    }

    // ---- decorative particle helpers ----
    function createParticles(count = 20) {
        const arr = Array.from({ length: count }).map(() => ({
            id: Math.random().toString(36).slice(2, 9),
            left: 50 + (Math.random() - 0.5) * 8,
            delay: Math.random() * 0.8,
            size: 8 + Math.random() * 12,
            rot: Math.random() * 360,
            duration: 2200 + Math.random() * 1200,
        }));
        setParticles(arr);
        setTimeout(() => setParticles([]), 4200);
    }

    function spawnPhotoParticles() {
        const start = photos.map((src, i) => {
            const leftPercent = 30 + i * 18;
            return {
                id: Math.random().toString(36).slice(2, 9),
                src,
                left: 50 + (Math.random() - 0.5) * 6,
                delay: i * 140,
                size: 36 + Math.random() * 46,
                rot: (Math.random() - 0.5) * 40,
                duration: 1200 + i * 200 + Math.random() * 600,
                targetLeft: leftPercent,
            };
        });
        setPhotoParticles(start);
        setTimeout(() => {
            setPhotoParticles([]);
            setThumbsVisible(true);
        }, 1800 + photos.length * 180);
    }

    // ---- portal open: start primary, reveal, spawn visuals, then layer secondary ----
    function handleOpenPortal() {
        if (portalOpen) return;
        setPortalOpen(true);

        setTimeout(() => {
            setRevealPanel(true);
            createParticles(18);
            spawnPhotoParticles();
            setTimeout(() => setTyping(true), 500);

            // start primary track
            startPrimaryAudio();

            // after a delay, layer the secondary track for ambience (only if file exists)
            setTimeout(() => {
                startSecondaryAudio();
            }, 5000);
        }, 600);
    }

    function handleToggleShort() {
        setTyping(false);
        setTypedText("");
        setUseShort((s) => !s);
        setTimeout(() => setTyping(true), 250);
    }

    // navigate to final page — stops audio first
    function handleNext() {
        try {
            stopAllAudio();
        } catch (e) {
            console.warn("Error stopping audio:", e);
        }
        setTimeout(() => {
            try {
                navigate("/final");
            } catch (e) {
                console.warn("Navigation failed (no router). Replace navigate with your callback if needed.", e);
            }
        }, 850);
    }

    function handleReset() {
        setTyping(false);
        setTypedText("");
        setRevealPanel(false);
        setPortalOpen(false);
        setParticles([]);
        setPhotoParticles([]);
        setThumbsVisible(false);
        setUseShort(false);
        stopAllAudio();
    }

    // mute/unmute both tracks instantly (keeps playing state)
    function toggleMute() {
        const newMuted = !muted;
        setMuted(newMuted);
        const a = audioARef.current;
        const b = audioBRef.current;
        if (a) a.muted = newMuted;
        if (b) b.muted = newMuted;
    }

    // cleanup intervals on unmount
    useEffect(() => () => clearInterval(fadeIntervalRef.current), []);

    // image fallback
    function handleImgError(e) {
        e.currentTarget.onerror = null;
        e.currentTarget.src = placeholder;
    }

    // helper: compute objectPosition for a src
    function getObjectPosition(src) {
        return focusMap[src] || "50% 30%";
    }

    return (
        <div className="portal-page">
            {/* two audio elements (secondary optional) */}
            <audio ref={audioARef} src={TRACK_A} loop preload="auto" />
            <audio ref={audioBRef} src={TRACK_B} loop preload="auto" />

            <div className="audio-controls" style={{ position: "fixed", right: 18, top: 18, zIndex: 60 }}>
                <button
                    className="btn small"
                    onClick={() => {
                        if (!musicPlaying) {
                            startPrimaryAudio();
                            setMusicPlaying(true);
                        } else {
                            toggleMute();
                        }
                    }}
                    aria-label="music control"
                >
                    {muted ? "Unmute" : "Mute"}
                </button>
            </div>

            <div className="hearts-bg" aria-hidden="true">
                {Array.from({ length: 18 }).map((_, i) => (
                    <div
                        key={i}
                        className="bg-heart"
                        style={{
                            left: `${3 + (i * 5.6) % 96}%`,
                            animationDelay: `${(i % 6) * 0.7}s`,
                            transform: `scale(${0.82 + (i % 4) * 0.14})`,
                        }}
                    />
                ))}
            </div>

            <header className="portal-header">
                <h1>Happy Birthday, Sudha ✨</h1>
                <p className="sub">Tap the magical portal to reveal your wish</p>
            </header>

            <main className="portal-main">
                <div className="portal-wrapper">
                    <div
                        className={`portal ${portalOpen ? "open" : ""}`}
                        onClick={handleOpenPortal}
                        role="button"
                        aria-label="Open magic portal"
                    >
                        <div className="portal-center" />
                        <div className="portal-rings">
                            <span />
                            <span />
                            <span />
                        </div>
                        <div className="portal-glow" />
                        <div className="sparkles">
                            <i />
                            <i />
                            <i />
                            <i />
                        </div>
                    </div>

                    <div className="particle-layer" aria-hidden="true">
                        {particles.map((p) => (
                            <div
                                key={p.id}
                                className="particle"
                                style={{
                                    left: `${p.left}%`,
                                    width: `${p.size}px`,
                                    height: `${p.size}px`,
                                    animationDelay: `${p.delay}s`,
                                    animationDuration: `${p.duration}ms`,
                                    transform: `rotate(${p.rot}deg)`,
                                }}
                            />
                        ))}

                        {photoParticles.map((pp) => (
                            <img
                                key={pp.id}
                                src={pp.src}
                                onError={handleImgError}
                                alt="sudha-fly"
                                className="photo-particle"
                                style={{
                                    left: `${pp.left}%`,
                                    width: `${pp.size}px`,
                                    height: `${pp.size}px`,
                                    animationDelay: `${pp.delay}ms`,
                                    animationDuration: `${pp.duration}ms`,
                                    transform: `rotate(${pp.rot}deg)`,
                                    ["--target-left"]: `${pp.targetLeft}%`,
                                    objectPosition: getObjectPosition(pp.src),
                                }}
                            />
                        ))}
                    </div>

                    <div className={`reveal-panel ${revealPanel ? "visible" : ""}`}>
                        <div className="panel-inner">
                            <h2>To my dearest Sudha 💖</h2>
                            <pre className="typed-message" aria-live="polite">
                                {typedText}
                            </pre>

                            <div className="panel-actions">
                                <button className="btn small" onClick={handleToggleShort}>
                                    {useShort ? "Show Full" : "Show Short"}
                                </button>
                                <button className="btn small" onClick={handleReset}>
                                    Reset
                                </button>
                            </div>
                        </div>
                    </div>

                    <div
                        className="photos-row"
                        style={{ marginTop: 18, opacity: thumbsVisible ? 1 : 0, transition: "opacity 300ms ease" }}
                    >
                        {photos.map((src, i) => (
                            <img
                                key={i}
                                src={src}
                                alt={`sudha-${i}`}
                                className="photo-thumb"
                                onError={handleImgError}
                                style={{ objectPosition: getObjectPosition(src) }}
                            />
                        ))}
                    </div>

                    {/* NEXT button - appears below thumbnails once thumbs are visible */}
                    <div style={{ marginTop: 16, display: "flex", justifyContent: "center", opacity: thumbsVisible ? 1 : 0, transition: "opacity 300ms ease" }}>
                        <button className="enter-btn" onClick={handleNext} aria-label="Next surprise">
                            ✨ Next ✨
                        </button>
                    </div>
                </div>
            </main>

            <footer className="portal-footer">
                <small>Made with ❤️ — Kiran</small>
            </footer>
        </div>
    );
}
