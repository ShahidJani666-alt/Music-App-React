import { useRef } from "react";
import { DEFAULT_COVER } from "../constants/playerConstants.js";

export default function BigPlayer({
  playerRef,
  bigPlayerOpen,
  bigPlayerZoomOut,
  onTransitionEnd,
  currentSong,
  togglePlay,
  changeSong,
  shuffleMode,
  repeatMode,
  onToggleShuffle,
  onToggleRepeat,
  currentTime,
  duration,
  progressPct,
  formatTime,
  seek,
  volume,
  setVolume,
  setAudioMuted,
  volIcon,
  closeBigPlayer,
}) {
  const progressBarRef = useRef(null);

  const coverSrc = currentSong?.cover || DEFAULT_COVER;
  const titleText = currentSong?.title || "Song Title";
  const artistText = currentSong?.artist || "Artist";

  const onProgressClick = (e) => {
    const bar = progressBarRef.current;
    const w = bar?.getBoundingClientRect().width;
    if (!bar || !w || !duration) return;
    const pct = (e.clientX - bar.getBoundingClientRect().left) / w;
    seek(Math.min(1, Math.max(0, pct)));
  };

  return (
    <div
      id="bigPlayer"
      ref={playerRef}
      className={`big-player ${bigPlayerOpen ? "" : "hidden"} ${bigPlayerZoomOut ? "zoom-out" : ""}`}
      aria-hidden={!bigPlayerOpen}
      onTransitionEnd={onTransitionEnd}
      onClick={(e) => e.stopPropagation()}
    >
      <div className="big-player-container">
        {/* Back Button */}
        <button
          type="button"
          className="player-back-btn"
          onClick={closeBigPlayer}
          aria-label="Close player"
        >
          ← Back
        </button>

        <div className="player-content">
          {/* Left: Album Art with Glow */}
          <div className="album-art-container">
            <div className="album-glow"></div>
            <img
              id="bigCover"
              src={coverSrc}
              alt="Album cover"
              className="album-image"
            />
          </div>

          {/* Right: Song Info & Controls */}
          <div className="player-right">
            {/* Song Title & Artist */}
            <div className="song-header">
              <h1 id="bigTitle" className="player-song-title">
                {titleText}
              </h1>
              <p id="bigArtist" className="player-song-artist">
                {artistText}
              </p>
            </div>

            {/* Progress Info and Bar */}
            <div className="player-progress-section">
              <div className="time-progress">
                <span className="time-current" id="currentTime">
                  {formatTime(currentTime)}
                </span>
                <div
                  ref={progressBarRef}
                  className="progress-bar-track"
                  onClick={onProgressClick}
                >
                  <div
                    className="progress-bar-fill"
                    style={{ width: `${progressPct}%` }}
                  ></div>
                </div>
                <span className="time-total" id="totalTime">
                  {formatTime(duration)}
                </span>
              </div>
            </div>

            {/* Controls Row */}
            <div className="player-controls">
              {/* Shuffle */}
              <button
                className={`control-icon ${shuffleMode ? "active" : ""}`}
                onClick={onToggleShuffle}
                title="Shuffle"
              >
                &#x1F500;&#xFE0E;
              </button>

              {/* Previous */}
              <button
                className="control-icon"
                onClick={() => changeSong(-1)}
                title="Previous"
              >
                ⏮
              </button>

              {/* Play/Pause - Cyan Button */}
              <button
                className="play-pause-btn"
                onClick={togglePlay}
                title="Play/Pause"
              >
                ⏸
              </button>

              {/* Next */}
              <button
                className="control-icon"
                onClick={() => changeSong(1)}
                title="Next"
              >
                ⏭
              </button>

              {/* Repeat */}
              <button
                className={`control-icon ${repeatMode ? "active" : ""}`}
                onClick={onToggleRepeat}
                title="Repeat"
              >
                &#x1F501;&#xFE0E;
              </button>

              {/* Volume Slider */}
              <div className="volume-section">
                <input
                  type="range"
                  className="volume-input"
                  min="0"
                  max="1"
                  step="0.01"
                  value={volume}
                  style={{ "--value": volume }}
                  onChange={(e) => {
                    setVolume(parseFloat(e.target.value));
                    setAudioMuted(false);
                  }}
                />
                <span className="volume-icon-btn" onClick={() => setAudioMuted((m) => !m)}>
                  {volIcon}
                </span>
              </div>
            </div>

            {/* Now Playing Label */}
            <div className="now-playing-text">— Now playing —</div>
          </div>
        </div>
      </div>
    </div>
  );
}
