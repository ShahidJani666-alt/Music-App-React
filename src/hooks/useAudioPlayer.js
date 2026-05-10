import { useState, useRef, useEffect, useCallback } from "react";
import songsData from "../data/songsData.js";

function formatTime(seconds) {
  if (!seconds || Number.isNaN(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? `0${s}` : s}`;
}

export default function useAudioPlayer() {
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentLang, setCurrentLang] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [currentList, setCurrentList] = useState([]);
  const [shuffleMode, setShuffleMode] = useState(false);
  const [repeatMode, setRepeatMode] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.5);
  const [muted, setMuted] = useState(false);
  const [miniDismissed, setMiniDismissed] = useState(false);
  const [bigPlayerOpen, setBigPlayerOpen] = useState(false);

  const playbackRef = useRef({});
  useEffect(() => {
    playbackRef.current = {
      currentLang,
      currentIndex,
      currentList,
      repeatMode,
      shuffleMode,
    };
  }, [currentLang, currentIndex, currentList, repeatMode, shuffleMode]);

  const currentSong =
    currentLang != null && currentIndex >= 0 && songsData[currentLang]?.[currentIndex]
      ? songsData[currentLang][currentIndex]
      : null;

  const playSong = useCallback((lang, index) => {
    const list = songsData[lang];
    if (!list || !list[index]) return;
    setCurrentLang(lang);
    setCurrentIndex(index);
    setCurrentList(list);
    setMiniDismissed(false);
    const audio = audioRef.current;
    if (!audio) return;
    const song = list[index];
    audio.src = song.src;
    audio.play().catch(() => {});
    try {
      document.title = `🎵 ${song.title} — ${song.artist}`;
    } catch {
      /* ignore */
    }
  }, []);

  const changeSong = useCallback(
    (step) => {
      if (!currentList.length || currentLang == null || currentIndex < 0) return;
      let next = currentIndex;
      if (shuffleMode) {
        if (currentList.length <= 1) return;
        do {
          next = Math.floor(Math.random() * currentList.length);
        } while (next === currentIndex);
      } else {
        next = (currentIndex + step + currentList.length) % currentList.length;
      }
      playSong(currentLang, next);
    },
    [currentLang, currentIndex, currentList, shuffleMode, playSong],
  );

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) audio.play();
    else audio.pause();
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffleMode((s) => !s);
  }, []);

  const toggleRepeat = useCallback(() => {
    setRepeatMode((r) => !r);
  }, []);

  const seek = useCallback((fraction) => {
    const audio = audioRef.current;
    if (!audio?.duration) return;
    audio.currentTime = fraction * audio.duration;
  }, []);

  const setVolume = useCallback((v) => {
    const audio = audioRef.current;
    if (audio) {
      audio.volume = v;
      audio.muted = false;
    }
    setMuted(false);
    setVolumeState(v);
  }, []);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const next = !audio.muted;
    audio.muted = next;
    setMuted(next);
  }, []);

  const closeMini = useCallback(() => {
    setMiniDismissed(true);
  }, []);

  const openBigPlayer = useCallback(() => setBigPlayerOpen(true), []);
  const closeBigPlayer = useCallback(() => setBigPlayerOpen(false), []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
  }, [volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime = () => {
      setCurrentTime(audio.currentTime);
      setDuration(audio.duration || 0);
      setIsPlaying(!audio.paused);
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      const { currentLang: lang, currentIndex: idx, currentList: list, repeatMode: rep, shuffleMode: shuf } =
        playbackRef.current;
      if (rep) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
        return;
      }
      if (shuf) {
        changeSong(1);
        return;
      }
      if (lang != null && list.length && idx < list.length - 1) changeSong(1);
      else setIsPlaying(false);
    };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("loadedmetadata", onTime);

    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("loadedmetadata", onTime);
    };
  }, [changeSong]);

  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return {
    audioRef,
    songsData,
    isPlaying,
    currentSong,
    currentLang,
    currentIndex,
    shuffleMode,
    repeatMode,
    currentTime,
    duration,
    progressPct,
    formatTime,
    volume,
    muted,
    miniDismissed,
    showMini: !!currentSong && !miniDismissed,
    bigPlayerOpen,
    playSong,
    changeSong,
    togglePlay,
    toggleShuffle,
    toggleRepeat,
    seek,
    setVolume,
    toggleMute,
    closeMini,
    openBigPlayer,
    closeBigPlayer,
    setMiniDismissed,
  };
}
