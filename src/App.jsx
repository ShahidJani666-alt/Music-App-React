import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import songsData, { buildAllSongs } from "./data/songsData.js";
import { useOniShellEffects } from "./hooks/useOniShellEffects.js";
import { formatTime } from "./constants/playerConstants.js";
import HomeSection from "./components/HomeSection.jsx";
import SearchSection from "./components/SearchSection.jsx";
import PremiumSection from "./components/PremiumSection.jsx";
import MiniPlayer from "./components/MiniPlayer.jsx";
import BigPlayer from "./components/BigPlayer.jsx";
import SettingsDrawer from "./components/SettingsDrawer.jsx";
import AdPlayer from "./components/AdPlayer.jsx";

function readInitialLightMode() {
  try {
    return (localStorage.getItem("oni_theme") || "dark") === "light";
  } catch {
    return false;
  }
}

export default function App() {
  const audioRef = useRef(null);
  const centerBtnRef = useRef(null);
  const bigPlayerRef = useRef(null);
  const bigPlayerClosingRef = useRef(false);

  const [activePage, setActivePage] = useState("home");

  const [searchText, setSearchText] = useState("");
  const [searchResultsHidden, setSearchResultsHidden] = useState(true);

  const [currentLang, setCurrentLang] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [shuffleMode, setShuffleMode] = useState(false);
  const [repeatMode, setRepeatMode] = useState(false);

  const [miniHidden, setMiniHidden] = useState(true);
  const [bigPlayerOpen, setBigPlayerOpen] = useState(false);
  const [bigPlayerZoomOut, setBigPlayerZoomOut] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [audioMuted, setAudioMuted] = useState(false);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [visualEffects, setVisualEffects] = useState(true);
  const [lightMode, setLightMode] = useState(readInitialLightMode);

  const [purchaseHidden, setPurchaseHidden] = useState(true);
  const [isPremium, setIsPremium] = useState(false);
  const [premiumNavVisible, setPremiumNavVisible] = useState(true);

  // Ad player state
  const [showAd, setShowAd] = useState(false);
  const [shouldOpenBigPlayerAfterAd, setShouldOpenBigPlayerAfterAd] = useState(false);
  
  // Track consecutive songs played in big player for mid-player ad
  const [songsPlayedInBigPlayer, setSongsPlayedInBigPlayer] = useState(0);
  const [isShowingAdInBigPlayer, setIsShowingAdInBigPlayer] = useState(false);
  
  // Track if first ad has been shown
  const [hasShownFirstAd, setHasShownFirstAd] = useState(false);

  const allSongs = useMemo(() => buildAllSongs(), []);

  const suggestionList = useMemo(() => {
    const qq = searchText.trim().toLowerCase();
    if (!qq) return [];
    return allSongs
      .filter(
        (s) =>
          s.title.toLowerCase().includes(qq) ||
          s.artist.toLowerCase().includes(qq)
      )
      .slice(0, 6);
  }, [searchText, allSongs]);

  const fullSearchResults = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return [];
    return allSongs.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.artist.toLowerCase().includes(q)
    );
  }, [searchText, allSongs]);

  const searchSuggestionsHidden = useMemo(() => {
    const qq = searchText.trim().toLowerCase();
    if (!qq) return true;
    const hasMatch = allSongs.some(
      (s) =>
        s.title.toLowerCase().includes(qq) ||
        s.artist.toLowerCase().includes(qq)
    );
    if (!hasMatch) return true;
    if (!searchResultsHidden) return true;
    return false;
  }, [searchText, allSongs, searchResultsHidden]);

  const volIcon = useMemo(() => {
    if (audioMuted) return "🔇";
    if (volume === 0) return "🔇";
    if (volume < 0.5) return "🔉";
    return "🔊";
  }, [volume, audioMuted]);

  const currentSong =
    currentLang != null &&
    currentIndex >= 0 &&
    songsData[currentLang]?.[currentIndex]
      ? songsData[currentLang][currentIndex]
      : null;

  const { waveCanvasRef } = useOniShellEffects(visualEffects, 0);

  // Custom Particle System using Canvas
  useEffect(() => {
    const particleContainer = document.getElementById("particles-js");
    if (!particleContainer) return;

    // Create canvas for particles
    const canvas = document.createElement("canvas");
    canvas.id = "particle-canvas";
    canvas.style.position = "fixed";
    canvas.style.top = "0";
    canvas.style.left = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.zIndex = "-3";
    canvas.style.pointerEvents = "none";
    
    particleContainer.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    const setCanvasSize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    setCanvasSize();

    // Particle class
    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 3 + 2;
        this.speedX = (Math.random() - 0.5) * 2;
        this.speedY = (Math.random() - 0.5) * 2;
        this.opacity = Math.random() * 0.5 + 0.5;
      }

      update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Wrap around screen
        if (this.x > canvas.width) this.x = 0;
        if (this.x < 0) this.x = canvas.width;
        if (this.y > canvas.height) this.y = 0;
        if (this.y < 0) this.y = canvas.height;
      }

      draw() {
        ctx.fillStyle = `rgba(0, 0, 0, ${this.opacity})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Create particles
    const particleCount = 80;
    const particles = [];
    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle());
    }

    // Draw connecting lines
    const drawLines = () => {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 120) {
            ctx.strokeStyle = `rgba(0, 0, 0, ${0.7 * (1 - distance / 120)})`;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
    };

    // Animation loop
    const animate = () => {
      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Update and draw particles
      particles.forEach((particle) => {
        particle.update();
        particle.draw();
      });

      // Draw lines
      drawLines();

      requestAnimationFrame(animate);
    };

    // Start animation
    animate();

    // Handle window resize
    const handleResize = () => {
      setCanvasSize();
    };
    window.addEventListener("resize", handleResize);

    // Mouse interaction
    let mouseX = null;
    let mouseY = null;

    const handleMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      // Repel particles from mouse
      particles.forEach((particle) => {
        const dx = particle.x - mouseX;
        const dy = particle.y - mouseY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 150) {
          const angle = Math.atan2(dy, dx);
          const force = (150 - distance) / 150;
          particle.speedX += Math.cos(angle) * force * 0.5;
          particle.speedY += Math.sin(angle) * force * 0.5;
        }
      });
    };

    window.addEventListener("mousemove", handleMouseMove);

    // Cleanup
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      canvas.remove();
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle("light-mode", lightMode);
  }, [lightMode]);

  useEffect(() => {
    try {
      const accent = localStorage.getItem("oni_accent");
      if (accent)
        document.documentElement.style.setProperty("--accent", accent);
    } catch {
      /* ignore */
    }
  }, []);

  const playSong = useCallback((language, index) => {
    if (!language || typeof index === "undefined") return;
    const list = songsData[language];
    if (!list?.[index]) return;
    const song = list[index];
    setCurrentLang(language);
    setCurrentIndex(index);
    // Only show mini player if big player is not open
    setMiniHidden(bigPlayerOpen);
    try {
      document.title = `🎵 ${song.title} — ${song.artist}`;
    } catch {
      /* ignore */
    }
  }, [bigPlayerOpen]);

  const changeSong = useCallback(
    (step) => {
      const list =
        currentLang != null ? songsData[currentLang] : null;
      if (!list?.length) return;
      let nextIdx = currentIndex;
      if (shuffleMode) {
        let next = Math.floor(Math.random() * list.length);
        if (list.length > 1) {
          while (next === currentIndex)
            next = Math.floor(Math.random() * list.length);
        }
        nextIdx = next;
      } else {
        nextIdx = (currentIndex + step + list.length) % list.length;
      }
      playSong(currentLang, nextIdx);
    },
    [currentLang, currentIndex, shuffleMode, playSong]
  );

  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    const onTime = () => {
      const d = a.duration;
      if (d && !Number.isNaN(d)) {
        setProgressPct((a.currentTime / d) * 100);
        setCurrentTime(a.currentTime);
        setDuration(d);
      }
    };
    const onMeta = () => {
      if (!Number.isNaN(a.duration)) setDuration(a.duration);
    };
    const onEnded = () => {
      // If big player is open, increment song counter for ad tracking
      if (bigPlayerOpen && !isShowingAdInBigPlayer) {
        const newCount = songsPlayedInBigPlayer + 1;
        setSongsPlayedInBigPlayer(newCount);
        
        // Show ad after every 3 songs (if not premium)
        if (newCount >= 3 && !isPremium) {
          setShowAd(true);
          setIsShowingAdInBigPlayer(true);
          audioRef.current?.pause();
          return;
        }
      }
      
      if (repeatMode) {
        a.currentTime = 0;
        a.play().catch(() => {});
        return;
      }
      if (shuffleMode) {
        changeSong(1);
        return;
      }
      const list =
        currentLang != null ? songsData[currentLang] : null;
      if (list && currentIndex < list.length - 1) changeSong(1);
      else {
        a.pause();
        setIsPlaying(false);
      }
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    a.addEventListener("timeupdate", onTime);
    a.addEventListener("loadedmetadata", onMeta);
    a.addEventListener("ended", onEnded);
    a.addEventListener("play", onPlay);
    a.addEventListener("pause", onPause);
    return () => {
      a.removeEventListener("timeupdate", onTime);
      a.removeEventListener("loadedmetadata", onMeta);
      a.removeEventListener("ended", onEnded);
      a.removeEventListener("play", onPlay);
      a.removeEventListener("pause", onPause);
    };
  }, [currentLang, currentIndex, repeatMode, shuffleMode, changeSong, bigPlayerOpen, songsPlayedInBigPlayer, isShowingAdInBigPlayer, isPremium]);

  useEffect(() => {
    const a = audioRef.current;
    if (!a || !currentSong?.src) return;
    a.play().catch(() => {});
  }, [currentLang, currentIndex, currentSong?.src]);

  useEffect(() => {
    const a = audioRef.current;
    if (a) a.volume = volume;
  }, [volume]);

  useEffect(() => {
    const a = audioRef.current;
    if (a) a.muted = audioMuted;
  }, [audioMuted]);

  const togglePlay = () => {
    const a = audioRef.current;
    if (!a?.src) return;
    if (a.paused) {
      a.play().catch(() => {});
    } else a.pause();
  };

  const seek = useCallback((pct) => {
    const a = audioRef.current;
    if (!a?.duration || Number.isNaN(a.duration)) return;
    a.currentTime = Math.max(0, Math.min(1, pct)) * a.duration;
  }, []);

  const openBigPlayer = () => {
    // Show ad only on first play (if not premium)
    if (!isPremium && !hasShownFirstAd) {
      setShowAd(true);
      setHasShownFirstAd(true);
      setShouldOpenBigPlayerAfterAd(true);
    } else {
      // If premium or ad already shown, skip ad and open big player directly
      openBigPlayerDirect();
    }
  };

  const openBigPlayerDirect = () => {
    bigPlayerClosingRef.current = false;
    setMiniHidden(true); // Hide mini player when opening big player
    setBigPlayerOpen(true);
    setBigPlayerZoomOut(true);
    const btn = centerBtnRef.current;
    const el = bigPlayerRef.current;
    if (btn && el) {
      const r = btn.getBoundingClientRect();
      el.style.transformOrigin = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
    }
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setBigPlayerZoomOut(false));
    });
  };

  const handleAdComplete = () => {
    setShowAd(false);
    
    // If ad was shown in big player (for 3 songs), reset counter and continue to next song
    if (isShowingAdInBigPlayer) {
      setIsShowingAdInBigPlayer(false);
      setSongsPlayedInBigPlayer(0); // Reset counter after ad
      // Advance to next song after a short delay
      setTimeout(() => {
        changeSong(1);
      }, 100);
    } else if (shouldOpenBigPlayerAfterAd) {
      // If ad was shown before opening big player, open it now
      setShouldOpenBigPlayerAfterAd(false);
      // Resume audio and open big player
      if (audioRef.current) {
        audioRef.current.play().catch(() => {});
      }
      // Give ad time to fade out before opening big player
      setTimeout(() => openBigPlayerDirect(), 350);
    }
  };

  // Pause audio when ad starts, resume when ad ends
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (showAd) {
      // Pause audio when ad is shown
      audio.pause();
    }
    // Note: We resume in handleAdComplete() instead of here
  }, [showAd]);

  // Initialize song counter when big player opens (first song is already playing)
  useEffect(() => {
    if (bigPlayerOpen && songsPlayedInBigPlayer === 0) {
      setSongsPlayedInBigPlayer(1);
    }
  }, [bigPlayerOpen]);

  const closeBigPlayer = (e) => {
    e?.stopPropagation?.();
    bigPlayerClosingRef.current = true;
    setBigPlayerZoomOut(true);
  };

  const onBigPlayerTransitionEnd = (e) => {
    if (e.propertyName !== "transform") return;
    if (bigPlayerClosingRef.current) {
      bigPlayerClosingRef.current = false;
      setBigPlayerOpen(false);
      setBigPlayerZoomOut(false);
      setMiniHidden(false); // Show mini player again when big player closes
      // Reset song counter when closing big player
      setSongsPlayedInBigPlayer(0);
    }
  };

  const showPage = (page) => {
    setActivePage(page);
    if (page === "premium" && !isPremium) setPurchaseHidden(false);
  };

  const toggleTheme = useCallback(() => {
    setLightMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("oni_theme", next ? "light" : "dark");
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const onSearchInput = (v) => {
    setSearchText(v);
    if (!v.trim()) setSearchResultsHidden(true);
  };

  const clearSearch = () => {
    setSearchText("");
    setSearchResultsHidden(true);
  };

  const runFullSearch = () => {
    const q = searchText.trim();
    if (!q) return;
    setSearchResultsHidden(false);
  };

  const onSuggestionPick = (s) => {
    playSong(s.lang, s.idx);
    setSearchResultsHidden(true);
  };

  const settingsPortal =
    typeof document !== "undefined" ? (
      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        visualEffects={visualEffects}
        onVisualEffectsChange={setVisualEffects}
        lightMode={lightMode}
        onToggleTheme={toggleTheme}
      />
    ) : null;

  return (
    <>
      <div id="bg-gradient" />
      <div id="particles-js" />
      <canvas
        id="waveCanvas"
        ref={waveCanvasRef}
        style={{ display: visualEffects ? "block" : "none" }}
      />

      <header className="app-header">
        <div className="logo">
          <img src="/images/logos.png" alt="OniTune Logo" />
        </div>
        <div className="top-actions">
          <button type="button" id="modeToggle" onClick={toggleTheme}>
            {lightMode ? "☀" : "🌙"}
          </button>
          <button
            type="button"
            id="settingsBtn"
            onClick={() => setSettingsOpen(true)}
          >
            ⚙️
          </button>
        </div>
      </header>

      <main id="main">
        <HomeSection
          isActive={activePage === "home"}
          visualEffects={visualEffects}
          onRevealPremiumNav={() => setPremiumNavVisible(true)}
          playSong={playSong}
        />

        <SearchSection
          visible={activePage === "search"}
          searchText={searchText}
          onSearchInput={onSearchInput}
          clearSearch={clearSearch}
          runFullSearch={runFullSearch}
          searchSuggestionsHidden={searchSuggestionsHidden}
          searchResultsHidden={searchResultsHidden}
          onBackFromResults={() => setSearchResultsHidden(true)}
          suggestionList={suggestionList}
          fullSearchResults={fullSearchResults}
          playSong={playSong}
          onSuggestionPick={onSuggestionPick}
        />

        <PremiumSection visible={activePage === "premium"} />
      </main>

      <MiniPlayer
        currentSong={currentSong}
        isPlaying={isPlaying}
        togglePlay={togglePlay}
        changeSong={changeSong}
        closeMini={() => setMiniHidden(true)}
        openBigPlayer={openBigPlayer}
        progressPct={progressPct}
        miniHidden={miniHidden}
      />

      <BigPlayer
        playerRef={bigPlayerRef}
        bigPlayerOpen={bigPlayerOpen}
        bigPlayerZoomOut={bigPlayerZoomOut}
        onTransitionEnd={onBigPlayerTransitionEnd}
        currentSong={currentSong}
        togglePlay={togglePlay}
        changeSong={changeSong}
        shuffleMode={shuffleMode}
        repeatMode={repeatMode}
        onToggleShuffle={() => setShuffleMode((s) => !s)}
        onToggleRepeat={() => setRepeatMode((r) => !r)}
        currentTime={currentTime}
        duration={duration}
        progressPct={progressPct}
        formatTime={formatTime}
        seek={seek}
        volume={volume}
        setVolume={setVolume}
        setAudioMuted={setAudioMuted}
        volIcon={volIcon}
        closeBigPlayer={closeBigPlayer}
      />

      <nav
        id="bottomNav"
        className={`bottom-nav ${settingsOpen ? "hide-nav" : ""}`}
      >
        <button
          type="button"
          id="homeTab"
          className={`nav-btn ${activePage === "home" ? "active" : ""}`}
          onClick={() => showPage("home")}
        >
          <i id="homeIcon" className="fas fa-home" />
          <span className="label">Home</span>
        </button>
        <button
          type="button"
          id="searchTab"
          className={`nav-btn ${activePage === "search" ? "active" : ""}`}
          onClick={() => {
            showPage("search");
            setTimeout(() => {
              document.getElementById("oniSearchInput")?.focus();
            }, 0);
          }}
        >
          <i id="searchIcon" className="fas fa-search" />
          <span className="label">Search</span>
        </button>
        <button
          type="button"
          id="centerPlayBtn"
          ref={centerBtnRef}
          className={`nav-btn center ${isPlaying ? "playing" : ""}`}
          onClick={openBigPlayer}
        >
          <i id="playIcon" className="fas fa-play-circle" />
          <span className="label">Now Playing</span>
        </button>
        <button
          type="button"
          id="premiumTab"
          className={`nav-btn ${activePage === "premium" ? "active" : ""} ${premiumNavVisible ? "" : "hidden-premium"}`}
          onClick={() => showPage("premium")}
        >
          <i id="premiumIcon" className="fas fa-crown" />
          <span className="label">Premium</span>
        </button>
      </nav>

      <div id="settingsContainer" />

      <audio id="audio" ref={audioRef} src={currentSong?.src || undefined} />

      <AdPlayer
        visible={showAd}
        onAdComplete={handleAdComplete}
      />

      <div
        id="purchasePopup"
        className={`purchase-popup ${purchaseHidden ? "hidden" : ""}`}
      >
        <div className="purchase-inner">
          <h2>Confirm Purchase?</h2>
          <p>
            Subscribe to <b>OniTune Premium</b> for ₹0.00 (Demo)
          </p>
          <div className="purchase-actions">
            <button
              type="button"
              id="confirmPurchase"
              className="yes-btn"
              onClick={() => {
                setIsPremium(true);
                setPurchaseHidden(true);
                window.alert(
                  "🎉 Congratulations! You are now OniTune Premium!"
                );
              }}
            >
              Yes, Upgrade
            </button>
            <button
              type="button"
              id="cancelPurchase"
              className="no-btn"
              onClick={() => setPurchaseHidden(true)}
            >
              No
            </button>
          </div>
        </div>
      </div>

      {settingsPortal && createPortal(settingsPortal, document.body)}
    </>
  );
}
