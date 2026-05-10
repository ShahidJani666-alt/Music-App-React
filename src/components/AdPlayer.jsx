import { useEffect, useRef, useState } from "react";

export default function AdPlayer({ visible, onAdComplete }) {
  const audioRef = useRef(null);
  const [skipAvailable, setSkipAvailable] = useState(false);
  const [timeLeft, setTimeLeft] = useState(5);
  const [adProgress, setAdProgress] = useState(0);
  const [adDuration, setAdDuration] = useState(0);

  const adSong = {
    title: "Experience OniTune",
    artist: "Premium Music Experience",
    cover: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Cdefs%3E%3ClinearGradient id='grad' x1='0%' y1='0%' x2='100%' y2='100%'%3E%3Cstop offset='0%' style='stop-color:%2300eaff;stop-opacity:1' /%3E%3Cstop offset='100%' style='stop-color:%237b5cff;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect fill='url(%23grad)' width='400' height='400'/%3E%3Ctext x='50%' y='40%' dominant-baseline='middle' text-anchor='middle' font-family='Arial,sans-serif' font-size='48' font-weight='bold' fill='white'%3EOniTune%3C/text%3E%3Ctext x='50%' y='60%' dominant-baseline='middle' text-anchor='middle' font-family='Arial,sans-serif' font-size='28' fill='white' opacity='0.9'%3E🎵 Music Start Here%3C/text%3E%3C/svg%3E"
  };

  const features = [
    { icon: "🎵", label: "Unlimited Music" },
    { icon: "🎤", label: "High Quality Audio" },
    { icon: "📺", label: "Music Videos" },
    { icon: "✨", label: "Premium Features" }
  ];

  useEffect(() => {
    if (!visible) {
      setSkipAvailable(false);
      setTimeLeft(5);
      return;
    }

    let currentTime = 5;
    
    // Countdown timer
    const countdownInterval = setInterval(() => {
      currentTime -= 1;
      setTimeLeft(currentTime);
      
      if (currentTime <= 0) {
        setSkipAvailable(true);
        clearInterval(countdownInterval);
      }
    }, 1000);

    // Auto-complete ad after 10 seconds
    const completeTimer = setTimeout(() => {
      onAdComplete();
    }, 10000);

    return () => {
      clearInterval(countdownInterval);
      clearTimeout(completeTimer);
    };
  }, [visible, onAdComplete]);

  useEffect(() => {
    if (!visible || !audioRef.current) return;

    const audio = audioRef.current;
    const updateProgress = () => {
      setAdProgress((audio.currentTime / audio.duration) * 100 || 0);
    };

    const handleMetadata = () => {
      setAdDuration(audio.duration);
    };

    audio.addEventListener("timeupdate", updateProgress);
    audio.addEventListener("loadedmetadata", handleMetadata);

    return () => {
      audio.removeEventListener("timeupdate", updateProgress);
      audio.removeEventListener("loadedmetadata", handleMetadata);
    };
  }, [visible]);

  const handleSkipClick = () => {
    if (skipAvailable) {
      onAdComplete();
    }
  };

  if (!visible) {
    return null;
  }

  return (
    <div className="ad-overlay" id="adOverlay">
      <div className="ad-showcase-container">
        {/* Header */}
        <div className="ad-showcase-header">
          <span className="ad-label">✨ Sponsored Content</span>
          <button
            className={`ad-skip-btn ${skipAvailable ? "ad-skip-enabled" : "ad-skip-disabled"}`}
            onClick={handleSkipClick}
            title={skipAvailable ? "Skip ad" : `Skip in ${timeLeft}s`}
          >
            ✕
          </button>
        </div>

        {/* Main Showcase */}
        <div className="ad-showcase-content">
          {/* Album Art */}
          <div className="ad-album-section">
            <div className="ad-album-art">
              <img src={adSong.cover} alt="OniTune" />
              <div className="ad-album-glow"></div>
            </div>
          </div>

          {/* Song Info & Visualizer */}
          <div className="ad-info-section">
            <h2 className="ad-song-title">{adSong.title}</h2>
            <p className="ad-song-artist">{adSong.artist}</p>

            {/* Animated Bars Visualizer */}
            <div className="ad-visualizer">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="ad-bar" style={{ animationDelay: `${i * 0.1}s` }}></div>
              ))}
            </div>

            {/* Features Grid */}
            <div className="ad-features">
              {features.map((feature, idx) => (
                <div key={idx} className="ad-feature-item">
                  <span className="ad-feature-icon">{feature.icon}</span>
                  <span className="ad-feature-label">{feature.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="ad-progress-container">
          <div className="ad-progress-bar">
            <div 
              className="ad-progress-fill"
              style={{ width: `${adProgress}%` }}
            ></div>
          </div>
          <p className="ad-progress-text">
            {skipAvailable ? "Skip now" : `Skip in ${timeLeft}s`}
          </p>
        </div>

        {/* Hidden Audio for demo purposes */}
        <audio
          ref={audioRef}
          src=""
          crossOrigin="anonymous"
          style={{ display: "none" }}
        />
      </div>
    </div>
  );
}

