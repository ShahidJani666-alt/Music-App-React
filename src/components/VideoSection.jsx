import { useState, useEffect } from "react";
import { videoGroups } from "../data/songsData";

/** In-app placeholder (no network) after YouTube URLs fail — avoids extra 404s. */
const VIDEO_THUMB_DATA_URI =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="180" viewBox="0 0 320 180">' +
      '<rect fill="#1a1528" width="320" height="180"/>' +
      '<text x="160" y="92" fill="#889" font-size="13" text-anchor="middle" font-family="system-ui,sans-serif">No preview</text>' +
      "</svg>"
  );

/** One live URL first (fewer failed requests than cycling many sizes). */
function youtubeThumbnailPrimary(videoId) {
  return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
}

function VideoThumbnailImg({ videoId, alt, className }) {
  const [failed, setFailed] = useState(false);
  const src = failed ? VIDEO_THUMB_DATA_URI : youtubeThumbnailPrimary(videoId);
  return (
    <img
      className={className}
      src={src}
      alt={alt}
      onError={() => setFailed(true)}
    />
  );
}

/*
  🎬 FULL VIDEO SECTION (ALL IN ONE FILE)
  - Shows video cards
  - Each card has multiple thumbnails
  - Click main video → opens player
*/

export default function VideoSection() {

  /* ===============================
     🎥 GLOBAL CURRENT VIDEO (PLAYER)
  =============================== */
  const [currentVideo, setCurrentVideo] = useState(null);

  /* ===============================
     ▶ PLAY VIDEO (OPEN PLAYER)
  =============================== */
  const playVideo = (video) => {
    setCurrentVideo(video);
  };

  /* ===============================
     ❌ CLOSE PLAYER
  =============================== */
  const closePlayer = () => {
    setCurrentVideo(null);
  };

  return (
    <div className="music-videos-section">
      
      <h2 className="music-videos-title">
        <span className="videos-title-icon">🎬</span>
        Music Videos
      </h2>

      {/* ===============================
         📦 VIDEO CARDS GRID
      =============================== */}
      <div className="videos-grid">
        
        {videoGroups.map((video, index) => {
          return (
            <VideoCard
              key={index}
              video={video}
              onPlay={playVideo}
            />
          );
        })}

      </div>

      {/* ===============================
         🎬 VIDEO PLAYER (MODAL)
      =============================== */}
      {currentVideo && (
        <div className="video-modal video-modal-backdrop">

          {/* 🔙 BACK BUTTON */}
          <button className="video-modal-back-btn" onClick={closePlayer}>
            ← Back
          </button>

          {/* 🎬 IFRAME PLAYER */}
          <div className="video-player-container">
            <iframe
              src={`https://www.youtube.com/embed/${currentVideo.videoId}?autoplay=1&controls=1`}
              title={currentVideo.title}
              frameBorder="0"
              allow="autoplay; encrypted-media"
              allowFullScreen
            />
          </div>

          {/* 📝 TITLE & ARTIST */}
          <div className="video-modal-info">
            <h2>{currentVideo.title}</h2>
            <p>{currentVideo.artist}</p>
          </div>

        </div>
      )}

    </div>
  );
}

/* =====================================================
   🎴 VIDEO CARD (WITH MULTIPLE THUMBNAILS)
===================================================== */
function VideoCard({ video, onPlay }) {

  // ✅ Initialize with first valid video (has youtubeId)
  const validVideo = video.videos?.find(v => v.youtubeId);
  const [currentVideo, setCurrentVideo] = useState(validVideo);
  const [isAutoPlay, setIsAutoPlay] = useState(true);

  // ✅ Check if group has valid videos
  const hasValidVideos = video.videos?.some(v => v.youtubeId);
  const validVideos = video.videos?.filter(v => v.youtubeId) || [];

  // ✅ Auto-rotate carousel
  useEffect(() => {
    if (!isAutoPlay || validVideos.length === 0) return;

    const interval = setInterval(() => {
      setCurrentVideo(prevVideo => {
        const currentIndex = validVideos.findIndex(v => v.id === prevVideo?.id);
        const nextIndex = (currentIndex + 1) % validVideos.length;
        return validVideos[nextIndex];
      });
    }, 4000); // Change every 4 seconds

    return () => clearInterval(interval);
  }, [isAutoPlay, validVideos]);

  /* ❌ If no videos, don't render */
  if (!video.videos || video.videos.length === 0) return null;

  // 📌 Show empty state if no valid YouTube IDs
  if (!hasValidVideos) {
    return (
      <div className="video-card-item">
        <div className="video-card-empty">
          <p>Coming Soon</p>
        </div>
      </div>
    );
  }

  return (
    <div 
      className="video-card-item"
      onMouseEnter={() => setIsAutoPlay(false)}
      onMouseLeave={() => setIsAutoPlay(true)}
    >
      
      <div className="video-card-display">
        <div className="video-card-wrapper">

          {/* 🎬 THUMBNAIL IMAGE */}
          <VideoThumbnailImg
            className="video-card-thumbnail"
            videoId={currentVideo.youtubeId}
            alt={currentVideo.title}
          />

          {/* 🎬 OVERLAY + PLAY BUTTON */}
          <div className="video-card-overlay">
            <button 
              className="play-btn-card"
              onClick={() =>
                onPlay({
                  videoId: currentVideo.youtubeId,
                  title: currentVideo.title,
                  artist: currentVideo.artist || currentVideo.channel || "Unknown Artist"
                })
              }
              aria-label={`Play ${currentVideo.title}`}
            >
              ▶
            </button>
          </div>

          {/* 📝 CARD LABEL (TITLE AT BOTTOM) */}
          <div className="video-card-label">
            <span>{currentVideo.title}</span>
          </div>

        </div>
      </div>

      {/* 🖼️ THUMBNAIL INDICATORS ROW */}
      <div className="carousel-dots">
        {validVideos.map((vid, index) => (
          <button
            key={index}
            className={`carousel-dot ${
              currentVideo?.id === vid.id ? "active" : ""
            }`}
            onClick={() => {
              setCurrentVideo(vid);
              setIsAutoPlay(false);
            }}
            onMouseLeave={() => setIsAutoPlay(true)}
            aria-label={`Thumbnail ${index + 1}`}
          />
        ))}
      </div>

    </div>
  );
}