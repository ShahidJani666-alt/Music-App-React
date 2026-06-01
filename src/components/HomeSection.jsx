import { Fragment, useEffect, useMemo, useState } from "react";
import songs, {
  buildHomeBrowseRows,
  homeAdSlides,
} from "../data/songsData.js";
import { DEFAULT_COVER } from "../constants/playerConstants.js";
import VideoSection from "./VideoSection.jsx";

export default function HomeSection({
  isActive,
  visualEffects,
  onRevealPremiumNav,
  playSong,
}) {
  const [premiumPopupHidden, setPremiumPopupHidden] = useState(true);
  const [adSlideIndex, setAdSlideIndex] = useState(0);
  const homeBrowseRows = useMemo(() => buildHomeBrowseRows(songs), []);

  useEffect(() => {
    const id = setInterval(() => {
      setAdSlideIndex((i) => (i + 1) % homeAdSlides.length);
    }, 6000);
    return () => clearInterval(id);
  }, []);

  const scrollRow = (rowId) => {
    const row = document.getElementById(rowId);
    if (row) row.scrollBy({ left: 420, behavior: "smooth" });
  };

  return (
    <section
      id="homeSection"
      className={`page home-browse-page ${isActive ? "active" : "hidden"}`}
    >
      <div
        id="premiumPage"
        className={`premium-popup ${premiumPopupHidden ? "hidden" : ""}`}
        style={
          premiumPopupHidden
            ? undefined
            : { opacity: 1, transform: "scale(1)" }
        }
      >
        <div className="premium-box">
          <button
            type="button"
            id="closePremium"
            onClick={() => setPremiumPopupHidden(true)}
          >
            ✖
          </button>
          <h2>Upgrade to Premium</h2>
          <p>No ads. High-quality audio. Unlimited skips.</p>
          <div className="premium-benefits">
            <h3 style={{ marginBottom: "10px" }}>Your Premium Perks</h3>
            <div className="benefit-grid">
              <div className="benefit-card">🎵 High Quality Audio</div>
              <div className="benefit-card">🚫 No Ads</div>
              <div className="benefit-card">⏭ Unlimited Skips</div>
              <div className="benefit-card">📥 Offline Mode</div>
              <div className="benefit-card">🌙 Night Mode Themes</div>
              <div className="benefit-card">🎧 Exclusive Playlists</div>
            </div>
          </div>
        </div>
      </div>

      <section className="hero home-hero-ref">
        <div
          id="headphone-scene"
          style={{ display: visualEffects ? "block" : "none" }}
        />
        <div className="hero-content">
          <h1>Feel the music — anywhere</h1>
          <p className="lead">
            Ad-free, high quality sound. Browse by mood and play your library.
          </p>
          <div style={{ marginTop: "12px" }}>
            <button
              type="button"
              id="upgradeNow"
              className="more-btn home-cta-premium"
              onClick={() => {
                setPremiumPopupHidden(false);
                onRevealPremiumNav();
              }}
            >
              Go Premium
            </button>
            <button
              type="button"
              id="discoverBtn"
              className="more-btn ghost home-cta-discover"
              onClick={() => {
                const id = homeBrowseRows[0]?.rowId;
                if (id)
                  document
                    .getElementById(id)
                    ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
              }}
            >
              Discover
            </button>
          </div>
        </div>
      </section>

      {homeBrowseRows.map((row, rowIdx) => (
        <Fragment key={row.rowId}>
          <div className="album-section home-browse-row">
            <div className="home-category-head">
              <h2 className="home-category-title">
                <span className="home-category-emoji" aria-hidden>
                  {row.emoji || "🎵"}
                </span>
                {row.label}
              </h2>
              <button
                type="button"
                className="more-btn home-row-more"
                data-row={row.rowId}
                onClick={() => scrollRow(row.rowId)}
              >
                ➕ More
              </button>
            </div>
            <div id={row.rowId} className="album-row home-browse-row-scroll">
              {row.tracks.length === 0 ? (
                <p className="home-browse-row-empty">No songs in this row yet.</p>
              ) : (
                row.tracks.map(({ lang, index: i, song }) => {
                  if (!song) return null;
                  return (
                    <div
                      key={`${row.rowId}-${lang}-${i}`}
                      className="home-browse-card"
                      data-language={lang}
                      data-index={String(i)}
                      onClick={() => playSong(lang, i)}
                    >
                      <img
                        src={song.cover || DEFAULT_COVER}
                        alt={song.title}
                      />
                      <div className="song-info">
                        <h4>{song.title}</h4>
                        <p>{song.artist}</p>
                      </div>
                      <div className="song-overlay">
                        <button
                          type="button"
                          className="play-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            playSong(lang, i);
                          }}
                        >
                          ▶
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {rowIdx === 0 && (
            <div
              className="home-ad-banner"
              aria-label="Sponsored advertisement"
            >
              <div
                key={homeAdSlides[adSlideIndex].id}
                className="home-ad-bg"
                style={{
                  backgroundImage: `url(${homeAdSlides[adSlideIndex].image})`,
                }}
              />
              <div className="home-ad-scrim" />
              <div className="home-ad-inner">
                <span className="home-ad-kicker">
                  {homeAdSlides[adSlideIndex].kicker}
                </span>
                <h3 className="home-ad-heading">
                  {homeAdSlides[adSlideIndex].title}{" "}
                  <span className="home-ad-emoji" aria-hidden>
                    {homeAdSlides[adSlideIndex].titleEmoji}
                  </span>
                </h3>
                <ul className="home-ad-bullets">
                  {homeAdSlides[adSlideIndex].bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="home-ad-cta"
                  onClick={() => {
                    setPremiumPopupHidden(false);
                    onRevealPremiumNav();
                  }}
                >
                  {homeAdSlides[adSlideIndex].cta}
                </button>
              </div>
              <div
                className="home-ad-dots"
                role="tablist"
                aria-label="Ad slides"
              >
                {homeAdSlides.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={i === adSlideIndex}
                    className={`home-ad-dot ${i === adSlideIndex ? "active" : ""}`}
                    onClick={() => setAdSlideIndex(i)}
                  />
                ))}
              </div>
            </div>
          )}
        </Fragment>
      ))}

      <VideoSection />
    </section>
  );
}
