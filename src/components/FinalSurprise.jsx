import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/FinalSurprise.css";

export default function FinalSurprise() {
    const navigate = useNavigate();
    const audioRef = useRef(null);
    const [audioReady, setAudioReady] = useState(false);
    const [heroSrc, setHeroSrc] = useState("/sudha2.jpg");
    const thumbnails = ["/sudha1.jpg", "/sudha2.jpg", "/sudha3.jpg"];

    // --- Auto play logic with mobile fallback ---
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        audio.volume = 0;
        audio.loop = true;
        audio.preload = "auto";
        audio.muted = true; // allows silent autoplay

        // try autoplay muted first
        audio.play()
            .then(() => {
                // unmute and fade in shortly
                setTimeout(() => {
                    audio.muted = false;
                    let v = 0;
                    const fade = setInterval(() => {
                        v += 0.03;
                        audio.volume = Math.min(v, 0.9);
                        if (v >= 0.9) clearInterval(fade);
                    }, 120);
                }, 800);
                setAudioReady(true);
            })
            .catch(() => {
                // if autoplay blocked, listen for first gesture
                const unlock = () => {
                    audio.muted = false;
                    audio.play()
                        .then(() => {
                            let v = 0;
                            const fade = setInterval(() => {
                                v += 0.03;
                                audio.volume = Math.min(v, 0.9);
                                if (v >= 0.9) clearInterval(fade);
                            }, 120);
                            setAudioReady(true);
                        })
                        .catch(() => { });
                    window.removeEventListener("touchstart", unlock);
                    window.removeEventListener("click", unlock);
                };
                window.addEventListener("touchstart", unlock, { once: true });
                window.addEventListener("click", unlock, { once: true });
            });
    }, []);

    // fallback image if missing
    const handleImgError = (e) => {
        e.currentTarget.onerror = null;
        e.currentTarget.src =
            "data:image/svg+xml;utf8," +
            encodeURIComponent(
                `<svg xmlns='http://www.w3.org/2000/svg' width='600' height='400' viewBox='0 0 24 24' fill='none'><rect width='100%' height='100%' fill='#fff6fb'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='#b82b57' font-size='12'>Image not available</text></svg>`
            );
    };

    return (
        <div className="final-page">
            {/* background romantic song */}
            <audio ref={audioRef} src="/sudha_theme.mp3" loop preload="auto" />

            {/* confetti celebration */}
            <div className="confetti-bg" aria-hidden="true">
                {Array.from({ length: 50 }).map((_, i) => (
                    <div
                        key={i}
                        className="confetti"
                        style={{
                            left: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 2}s`,
                            backgroundColor: `hsl(${Math.random() * 360}, 80%, 70%)`,
                        }}
                    />
                ))}
            </div>

            {/* main photo and message */}
            <div className="final-hero">
                <div className="hero-photo-frame">
                    <img
                        src={heroSrc}
                        alt="Sudha hero"
                        className="hero-photo"
                        onError={handleImgError}
                    />
                    <div className="hero-glow" />
                </div>

                <div className="final-content">
                    <h1>🎉 Happy Birthday, Sudha! 🎂</h1>
                    <p className="msg">
                        You light up every moment with your smile.
                        May your days be filled with laughter, love, and dreams come true.
                        <br />
                        — With endless love, Kiran ❤️
                    </p>

                    <div className="final-actions">
                        <button
                            className="btn"
                            onClick={() => {
                                const a = document.createElement("a");
                                a.href = heroSrc;
                                a.download = heroSrc.split("/").pop() || "sudha.jpg";
                                document.body.appendChild(a);
                                a.click();
                                a.remove();
                            }}
                        >
                            ⬇️ Download Photo
                        </button>

                        <button
                            className="btn"
                            onClick={() => {
                                const audio = audioRef.current;
                                if (audio) {
                                    const fade = setInterval(() => {
                                        audio.volume = Math.max(0, audio.volume - 0.05);
                                        if (audio.volume <= 0.02) {
                                            audio.pause();
                                            clearInterval(fade);
                                            navigate("/");
                                        }
                                    }, 100);
                                } else {
                                    navigate("/");
                                }
                            }}
                        >
                            💫 Back to Portal
                        </button>
                    </div>

                    {/* photo thumbnails */}
                    <div className="thumbs-row">
                        {thumbnails.map((src, i) => (
                            <button
                                key={i}
                                className={`thumb-btn ${heroSrc === src ? "active" : ""}`}
                                onClick={() => setHeroSrc(src)}
                            >
                                <img src={src} alt={`thumb-${i}`} onError={handleImgError} />
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <footer className="final-footer">
                Made with ❤️ by Kiran — For Sudha ✨
            </footer>
        </div>
    );
}
