import { DEFAULT_COVER } from "../constants/playerConstants.js";

export default function MiniPlayer({
  currentSong,
  isPlaying,
  togglePlay,
  changeSong,
  closeMini,
  openBigPlayer,
  progressPct,
  miniHidden,
}) {
  const visible = !miniHidden && currentSong;

  if (!visible) {
    return (
      <div
        id="miniPlayer"
        className="oni-mini hidden"
        aria-hidden="true"
      />
    );
  }

  const onBarClick = (e) => {
    if (e.target.closest(".mini-btn") || e.target.closest("button")) return;
    openBigPlayer();
  };

  return (
    <div
      id="miniPlayer"
      className="oni-mini"
      role="region"
      aria-label="Mini player"
      onClick={onBarClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") openBigPlayer();
      }}
    >
      <img
        id="miniCover"
        className="oni-mini-cover"
        src={currentSong.cover || DEFAULT_COVER}
        alt=""
        onClick={(e) => {
          e.stopPropagation();
          openBigPlayer();
        }}
      />

      <div className="oni-mini-info">
        <div id="miniTitle" className="oni-mini-title">
          {currentSong.title}
        </div>
        <div id="miniArtist" className="oni-mini-artist">
          {currentSong.artist}
        </div>
      </div>

      <div className="oni-mini-eq">
        <span />
        <span />
        <span />
      </div>

      <button
        type="button"
        id="miniPrev"
        className="mini-btn"
        onClick={(e) => {
          e.stopPropagation();
          changeSong(-1);
        }}
      >
        ⏮
      </button>
      <button
        type="button"
        id="miniPlayPause"
        className="mini-btn"
        onClick={(e) => {
          e.stopPropagation();
          togglePlay();
        }}
      >
        {isPlaying ? "⏸" : "▶"}
      </button>
      <button
        type="button"
        id="miniNext"
        className="mini-btn"
        onClick={(e) => {
          e.stopPropagation();
          changeSong(1);
        }}
      >
        ⏭
      </button>
      <button
        type="button"
        id="miniClose"
        className="mini-btn"
        onClick={(e) => {
          e.stopPropagation();
          closeMini();
        }}
      >
        ✖
      </button>

      <div className="oni-mini-progress">
        <div
          id="miniProgressFill"
          className="oni-mini-progress-fill"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  );
}
