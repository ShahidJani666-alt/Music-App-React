import {
  trendingSongs,
  topArtists,
  searchCategories,
} from "../data/songsData.js";
import { DEFAULT_COVER } from "../constants/playerConstants.js";

export default function SearchSection({
  visible,
  searchText,
  onSearchInput,
  clearSearch,
  runFullSearch,
  searchSuggestionsHidden,
  searchResultsHidden,
  onBackFromResults,
  suggestionList,
  fullSearchResults,
  playSong,
  onSuggestionPick,
}) {
  const hiddenClass = visible ? "" : "hidden";

  return (
    <section
      id="searchSection"
      className={`page search-page ${hiddenClass}`}
    >
      <div className="oni-search-wrapper">
        <div className="oni-search-bar">
          <i className="bx bx-search" />
          <input
            type="text"
            id="oniSearchInput"
            placeholder="Search songs, artists, albums…"
            autoComplete="off"
            value={searchText}
            onChange={(e) => onSearchInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") runFullSearch();
            }}
          />
          <button
            type="button"
            id="oniClearSearch"
            className={`oni-clear-btn ${searchText.trim() ? "visible" : ""}`}
            onClick={clearSearch}
          >
            <i className="bx bx-x" />
          </button>
          <button type="button" id="oniMicBtn" className="oni-mic-btn">
            <i className="bx bx-microphone" />
          </button>
        </div>
        <div
          id="oniSearchSuggestions"
          className={`oni-search-suggestions ${searchSuggestionsHidden ? "hidden" : ""}`}
        >
          {suggestionList.map((s) => (
            <div
              key={`${s.lang}-${s.idx}`}
              role="button"
              tabIndex={0}
              onClick={() => onSuggestionPick(s)}
              onKeyDown={(e) => e.key === "Enter" && onSuggestionPick(s)}
            >
              {s.title} —{" "}
              <span style={{ opacity: 0.7 }}>{s.artist}</span>
            </div>
          ))}
        </div>
      </div>

      <div
        id="searchHomeScreen"
        className={`search-home active ${searchResultsHidden ? "" : "hidden"}`}
        style={{ marginTop: 0 }}
      >
        <div className="trending-section">
          <h3 className="section-title glow-cyan">
            <i className="bx bx-trending-up" /> Trending Songs
          </h3>
          <div
            id="searchTrendingSongsGrid"
            className="trending-card-container"
          >
            {trendingSongs.map((song) => (
              <div
                key={song.title}
                className="trending-card"
                aria-label={`${song.title} by ${song.artist}`}
              >
                <div className="trending-card-thumb">
                  <img
                    src={song.cover}
                    alt=""
                    className="trending-card-image"
                  />
                  <div
                    className="trending-card-thumb-overlay"
                    aria-hidden="true"
                  >
                    <span className="trending-card-overlay-title">
                      {song.title}
                    </span>
                    <span className="trending-card-overlay-artist">
                      {song.artist}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="artists-section">
          <h3 className="section-title glow-cyan">
            <i className="bx bx-user-voice" /> Top Artists
          </h3>
          <div
            id="searchArtistsContainer"
            className="artists-card-container"
          >
            {topArtists.map((a) => (
              <div key={a.name} className="artist-card">
                <img src={a.img} alt={a.name} />
                <div className="artist-name">{a.name}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="categories-section">
          <h3 className="section-title glow-cyan">
            <i className="bx bx-category-alt" /> Categories
          </h3>
          <div className="categories-grid">
            {searchCategories.map((c) => (
              <div
                key={c.className}
                className={`category-card ${c.className}`}
              >
                <div className="category-icon">{c.icon}</div>
                <div className="category-overlay">
                  <div className="category-content">
                    <span className="category-title">{c.title}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div
        id="searchResultsScreen"
        className={`search-results-screen ${searchResultsHidden ? "hidden" : ""}`}
      >
        <button
          type="button"
          id="searchBackBtn"
          className="back-btn"
          onClick={onBackFromResults}
        >
          ⬅ Back
        </button>
        <h2 className="section-title">🔍 Results</h2>
        <div id="searchResultsList" className="results-list">
          {fullSearchResults.length === 0 ? (
            <p style={{ opacity: 0.7 }}>No results found.</p>
          ) : (
            fullSearchResults.map((r) => (
              <div
                key={`${r.lang}-${r.idx}`}
                className="song-result-card"
                onClick={() => playSong(r.lang, r.idx)}
              >
                <img
                  src={r.cover || DEFAULT_COVER}
                  alt=""
                  width={55}
                  height={55}
                  style={{ borderRadius: "10px" }}
                />
                <div>
                  <div style={{ fontWeight: 600 }}>{r.title}</div>
                  <div style={{ opacity: 0.7 }}>{r.artist}</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
