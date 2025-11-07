import React, { useEffect, useRef, useState } from "react";
import "../styles/EntryWithPhotos.css";

export default function EntryWithPhotos({ onEnter, fadeOut }) {
    const photos = ["/sudha1.jpg", "/sudha2.jpg", "/sudha3.jpg"];
    const placeholder =
        "data:image/svg+xml;utf8," +
        encodeURIComponent(
            `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600' viewBox='0 0 24 24' fill='none'><rect width='100%' height='100%' fill='#fff6fb'/><path d='M12 21C10 18 4 13.5 4 8.5C4 5.5 6.5 3 9.5 3C11 3 12.4 3.7 13.2 4.8C14 3.7 15.4 3 16.9 3C19.9 3 22.4 5.5 22.4 8.5C22.4 13.5 16 18 14 21H12Z' fill='%23ff7aa6'/></svg>`
        );

    const [index, setIndex] = useState(0);
    const audioRef = useRef(null);
    const audioCtxRef = useRef(null);
    const analyserRef = useRef(null);
    const dataArrayRef = useRef(null);
    const fadeRef = useRef(null);
    const lastBeatRef = useRef(0);

    const [autoplayFailed, setAutoplayFailed] = useState(false);
    const [musicPlaying, setMusicPlaying] = useState(false);

    // slideshow fallback interval
    useEffect(() => {
        const t = setInterval(() => setIndex((i) => (i + 1) % photos.length), 6000);
        return () => clearInterval(t);
    }, [photos.length]);

    // fade-in helper
    function fadeInAudio(audio, duration = 1400) {
        if (!audio) return;
        let vol = audio.volume || 0;
        clearInterval(fadeRef.current);
        const steps = 30;
        const stepTime = Math.max(10, Math.floor(duration / steps));
        const delta = (0.8 - vol) / steps;
        let step = 0;
        fadeRef.current = setInterval(() => {
            step++;
            vol = Math.min(0.8, vol + delta);
            audio.volume = vol;
            if (step >= steps) clearInterval(fadeRef.current);
        }, stepTime);
    }

    // setup analyser for beat-driven visuals (optional)
    function setupAnalyser(audioEl) {
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            if (!AudioContext) return false;
            const ctx = new AudioContext();
            audioCtxRef.current = ctx;
            const src = ctx.createMediaElementSource(audioEl);
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 256;
            const dataArray = new Uint8Array(analyser.frequencyBinCount);

            src.connect(analyser);
            analyser.connect(ctx.destination);

            analyserRef.current = analyser;
            dataArrayRef.current = dataArray;

            // poll audio levels
            const poll = () => {
                if (!analyserRef.current) return;
                analyserRef.current.getByteFrequencyData(dataArrayRef.current);
                let sum = 0;
                const arr = dataArrayRef.current;
                for (let i = 0; i < arr.length; i++) {
                    const v = arr[i] / 255;
                    sum += v * v;
                }
                const rms = Math.sqrt(sum / arr.length);
                const beat = Math.min(1, Math.max(0, (rms - 0.02) * 1.6));
                const container = document.querySelector(".entry-fullscreen");
                if (container) container.style.setProperty("--beat", beat.toFixed(3));

                // simple beat -> advance slide
                const now = performance.now();
                if (beat > 0.22 && now - lastBeatRef.current > 380) {
                    lastBeatRef.current = now;
                    setIndex((i) => (i + 1) % photos.length);
                }
                requestAnimationFrame(poll);
            };
            requestAnimationFrame(poll);
            return true;
        } catch (e) {
            console.warn("Analyser setup failed:", e);
            return false;
        }
    }

    // Try silent autoplay; if blocked, show minimal play control
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.volume = 0;
        audio.muted = true; // muted autoplay allowed widely
        audio.loop = true;
        audio.preload = "auto";
        audio.playsInline = true;

        let didResume = false;

        const tryAutoplay = async () => {
            try {
                await audio.play();
                // success -> unmute and fade
                setTimeout(() => {
                    audio.muted = false;
                    fadeInAudio(audio);
                    setMusicPlaying(true);
                }, 200);
                // attempt analyser setup (may require resume)
                try {
                    setupAnalyser(audio);
                } catch (e) {
                    console.warn("Analyser may require gesture:", e);
                }
                setAutoplayFailed(false);
                didResume = true;
            } catch (err) {
                console.warn("Autoplay blocked:", err?.message || err);
                setAutoplayFailed(true);

                // listen for first gesture to resume play and hide control
                const resume = async () => {
                    try {
                        // resume audio element
                        await audio.play();
                        audio.muted = false;
                        fadeInAudio(audio);
                        setMusicPlaying(true);
                        // resume audio context if exists
                        if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
                            await audioCtxRef.current.resume().catch(() => { });
                        }
                        // try to setup analyser after gesture
                        setupAnalyser(audio);
                        setAutoplayFailed(false);
                        window.removeEventListener("click", resume);
                        window.removeEventListener("touchstart", resume);
                    } catch (e) {
                        console.warn("Resume failed:", e);
                    }
                };
                window.addEventListener("click", resume, { once: true });
                window.addEventListener("touchstart", resume, { once: true });
            }
        };

        tryAutoplay();

        return () => {
            // cleanup
            clearInterval(fadeRef.current);
            try {
                if (audioCtxRef.current) audioCtxRef.current.close();
            } catch { }
        };
    }, []);

    function onImgError(e) {
        e.currentTarget.onerror = null;
        e.currentTarget.src = placeholder;
    }

    // User tap the small play control — guaranteed to start audio
    async function handlePlayControl() {
        const audio = audioRef.current;
        if (!audio) return;
        try {
            await audio.play();
            audio.muted = false;
            fadeInAudio(audio);
            setMusicPlaying(true);
            setAutoplayFailed(false);
            // setup analyser on user gesture
            setupAnalyser(audio);
        } catch (e) {
            console.warn("Play control failed:", e);
        }
    }

    return (
        <div className={`entry-fullscreen ${fadeOut ? "fade-out" : ""}`} style={{ "--beat": 0 }}>
            {/* hidden audio element */}
            <audio ref={audioRef} src="/birthday_song.mp3" loop preload="auto" playsInline />

            {/* Small unobtrusive play control shown only if autoplay failed */}
            {autoplayFailed && (
                <div className="tiny-play-control" onClick={handlePlayControl} role="button" aria-label="Play music">
                    ▶
                </div>
            )}

            {/* Background slideshow */}
            <div className="bg-slideshow">
                {photos.map((src, i) => (
                    <img
                        key={i}
                        src={src}
                        alt={`sudha-${i}`}
                        className={`bg-photo ${i === index ? "active" : ""}`}
                        onError={onImgError}
                        draggable="false"
                    />
                ))}
            </div>

            {/* floating hearts */}
            <div className="floating-hearts" aria-hidden="true">
                {Array.from({ length: 12 }).map((_, i) => (
                    <div
                        key={i}
                        className="heart"
                        style={{
                            left: `${Math.random() * 100}%`,
                            animationDelay: `${i * 0.6}s`,
                        }}
                    />
                ))}
            </div>

            {/* overlay text + enter */}
            <div className="overlay-text">
                <h1 className="entry-title">Happy Birthday, Sudha 💖</h1>
                <p className="entry-desc">
                    You’re the smile in every sunrise,
                    the calm in my storm,
                    and the reason this world feels magical.
                    <br />✨ Today belongs to you ✨
                </p>
                <button
                    className="enter-btn"
                    onClick={() => {
                        // ensure audio context resumed on user gesture if needed
                        if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
                            audioCtxRef.current.resume().catch(() => { });
                        }
                        if (onEnter) onEnter();
                    }}
                >
                    🌸 Enter Surprise 🌸
                </button>
            </div>
        </div>
    );
}
