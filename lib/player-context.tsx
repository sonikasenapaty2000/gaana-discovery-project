"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";

export type Track = {
  id: string;
  title: string;
  artist: string;
  language: string;
  tags: string[];
  mood: string[];
  popularity: number;
  why?: string;
};

export type RepeatMode = "off" | "all" | "one";

type State = {
  queue: Track[];
  index: number;
  videoId: string | null;
  resolving: boolean;
  playing: boolean;
  buffering: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  muted: boolean;
  playbackRate: number;
  shuffle: boolean;
  repeat: RepeatMode;
  liked: Record<string, true>;
  playlists: Record<string, Track[]>;
  sleepEndsAt: number | null;
  drawerOpen: boolean;
  expandedMobile: boolean;
  ready: boolean;
};

const initial: State = {
  queue: [],
  index: 0,
  videoId: null,
  resolving: false,
  playing: false,
  buffering: false,
  currentTime: 0,
  duration: 0,
  volume: 80,
  muted: false,
  playbackRate: 1,
  shuffle: false,
  repeat: "off",
  liked: {},
  playlists: {},
  sleepEndsAt: null,
  drawerOpen: false,
  expandedMobile: false,
  ready: false,
};

type Action =
  | { type: "hydrate"; s: Partial<State> }
  | { type: "setQueue"; queue: Track[]; index?: number }
  | { type: "setIndex"; index: number }
  | { type: "setVideoId"; videoId: string | null }
  | { type: "setResolving"; v: boolean }
  | { type: "setPlaying"; v: boolean }
  | { type: "setBuffering"; v: boolean }
  | { type: "setTime"; t: number }
  | { type: "setDuration"; d: number }
  | { type: "setVolume"; v: number }
  | { type: "setMuted"; v: boolean }
  | { type: "setRate"; r: number }
  | { type: "toggleShuffle" }
  | { type: "cycleRepeat" }
  | { type: "toggleLike"; id: string }
  | { type: "createPlaylist"; name: string }
  | { type: "addToPlaylist"; name: string; track: Track }
  | { type: "removeFromPlaylist"; name: string; id: string }
  | { type: "setSleep"; endsAt: number | null }
  | { type: "setDrawer"; open: boolean }
  | { type: "setExpandedMobile"; v: boolean }
  | { type: "reorder"; from: number; to: number }
  | { type: "removeAt"; index: number }
  | { type: "clear" }
  | { type: "setReady"; v: boolean };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "hydrate":
      return { ...s, ...a.s };
    case "setQueue":
      return { ...s, queue: a.queue, index: a.index ?? 0 };
    case "setIndex":
      return { ...s, index: a.index };
    case "setVideoId":
      return { ...s, videoId: a.videoId };
    case "setResolving":
      return { ...s, resolving: a.v };
    case "setPlaying":
      return { ...s, playing: a.v };
    case "setBuffering":
      return { ...s, buffering: a.v };
    case "setTime":
      return { ...s, currentTime: a.t };
    case "setDuration":
      return { ...s, duration: a.d };
    case "setVolume":
      return { ...s, volume: a.v, muted: a.v === 0 ? s.muted : false };
    case "setMuted":
      return { ...s, muted: a.v };
    case "setRate":
      return { ...s, playbackRate: a.r };
    case "toggleShuffle":
      return { ...s, shuffle: !s.shuffle };
    case "cycleRepeat":
      return {
        ...s,
        repeat: s.repeat === "off" ? "all" : s.repeat === "all" ? "one" : "off",
      };
    case "toggleLike": {
      const l = { ...s.liked };
      if (l[a.id]) delete l[a.id];
      else l[a.id] = true;
      return { ...s, liked: l };
    }
    case "createPlaylist":
      if (s.playlists[a.name]) return s;
      return { ...s, playlists: { ...s.playlists, [a.name]: [] } };
    case "addToPlaylist": {
      const cur = s.playlists[a.name] || [];
      if (cur.find((t) => t.id === a.track.id)) return s;
      return {
        ...s,
        playlists: { ...s.playlists, [a.name]: [...cur, a.track] },
      };
    }
    case "removeFromPlaylist":
      return {
        ...s,
        playlists: {
          ...s.playlists,
          [a.name]: (s.playlists[a.name] || []).filter((t) => t.id !== a.id),
        },
      };
    case "setSleep":
      return { ...s, sleepEndsAt: a.endsAt };
    case "setDrawer":
      return { ...s, drawerOpen: a.open };
    case "setExpandedMobile":
      return { ...s, expandedMobile: a.v };
    case "reorder": {
      const q = [...s.queue];
      const [it] = q.splice(a.from, 1);
      q.splice(a.to, 0, it);
      let idx = s.index;
      if (s.index === a.from) idx = a.to;
      else if (a.from < s.index && a.to >= s.index) idx = s.index - 1;
      else if (a.from > s.index && a.to <= s.index) idx = s.index + 1;
      return { ...s, queue: q, index: idx };
    }
    case "removeAt": {
      const q = [...s.queue];
      q.splice(a.index, 1);
      let idx = s.index;
      if (a.index < s.index) idx = s.index - 1;
      else if (a.index === s.index) idx = Math.min(s.index, q.length - 1);
      return { ...s, queue: q, index: Math.max(0, idx) };
    }
    case "clear":
      return { ...s, queue: [], index: 0, videoId: null };
    case "setReady":
      return { ...s, ready: a.v };
  }
}

type Ctx = {
  state: State;
  currentTrack: Track | null;
  playAll: (tracks: Track[], startIndex?: number) => void;
  playOne: (t: Track) => void;
  addNext: (t: Track) => void;
  addToEnd: (t: Track) => void;
  toggle: () => void;
  play: () => void;
  pause: () => void;
  next: () => void;
  prev: () => void;
  seek: (t: number) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  setRate: (r: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  toggleLike: (id: string) => void;
  setSleep: (mins: number | null) => void;
  setDrawer: (open: boolean) => void;
  setExpandedMobile: (v: boolean) => void;
  reorder: (from: number, to: number) => void;
  removeAt: (index: number) => void;
  clearQueue: () => void;
  jumpTo: (i: number) => void;
  createPlaylist: (name: string) => void;
  addToPlaylist: (name: string, t: Track) => void;
  removeFromPlaylist: (name: string, id: string) => void;
};

const PlayerContext = createContext<Ctx | null>(null);

const STORAGE_KEY = "rasa-player-v1";

export function PlayerProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);
  const playerRef = useRef<any>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // Hydrate from localStorage once
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        dispatch({ type: "hydrate", s });
      }
    } catch {}
  }, []);

  // Persist relevant slice
  useEffect(() => {
    try {
      const persist = {
        queue: state.queue,
        index: state.index,
        volume: state.volume,
        muted: state.muted,
        playbackRate: state.playbackRate,
        shuffle: state.shuffle,
        repeat: state.repeat,
        liked: state.liked,
        playlists: state.playlists,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(persist));
    } catch {}
  }, [
    state.queue,
    state.index,
    state.volume,
    state.muted,
    state.playbackRate,
    state.shuffle,
    state.repeat,
    state.liked,
    state.playlists,
  ]);

  // Load YT IFrame API once and mount player
  useEffect(() => {
    if (typeof window === "undefined") return;
    const w = window as any;

    const init = () => {
      if (!hostRef.current || playerRef.current) return;
      playerRef.current = new w.YT.Player(hostRef.current, {
        height: "180",
        width: "320",
        playerVars: {
          autoplay: 0,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (e: any) => {
            try {
              e.target.setVolume(stateRef.current.muted ? 0 : stateRef.current.volume);
              e.target.setPlaybackRate(stateRef.current.playbackRate);
            } catch {}
            dispatch({ type: "setReady", v: true });
          },
          onStateChange: (e: any) => {
            const st = e.data; // -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 cued
            if (st === 1) {
              dispatch({ type: "setPlaying", v: true });
              dispatch({ type: "setBuffering", v: false });
              try {
                const d = playerRef.current.getDuration();
                if (d) dispatch({ type: "setDuration", d });
              } catch {}
            } else if (st === 2) {
              dispatch({ type: "setPlaying", v: false });
            } else if (st === 3) {
              dispatch({ type: "setBuffering", v: true });
            } else if (st === 0) {
              handleEnded();
            }
          },
        },
      });
    };

    if (w.YT && w.YT.Player) {
      init();
    } else {
      const prev = w.onYouTubeIframeAPIReady;
      w.onYouTubeIframeAPIReady = () => {
        if (typeof prev === "function") prev();
        init();
      };
      if (!document.getElementById("yt-iframe-script")) {
        const s = document.createElement("script");
        s.id = "yt-iframe-script";
        s.src = "https://www.youtube.com/iframe_api";
        document.head.appendChild(s);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Resolve videoId whenever current track changes
  useEffect(() => {
    const cur = state.queue[state.index];
    if (!cur) {
      dispatch({ type: "setVideoId", videoId: null });
      return;
    }
    let cancelled = false;
    dispatch({ type: "setResolving", v: true });
    const q = `${cur.title} ${cur.artist} ${cur.language}`;
    fetch(`/api/play?q=${encodeURIComponent(q)}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled) return;
        if (data.videoId) dispatch({ type: "setVideoId", videoId: data.videoId });
        else dispatch({ type: "setVideoId", videoId: null });
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) dispatch({ type: "setResolving", v: false });
      });
    return () => {
      cancelled = true;
    };
  }, [state.queue, state.index]);

  // Load into player when videoId ready
  useEffect(() => {
    if (!state.ready || !playerRef.current) return;
    if (state.videoId) {
      try {
        playerRef.current.loadVideoById(state.videoId);
        playerRef.current.setPlaybackRate(state.playbackRate);
        playerRef.current.setVolume(state.muted ? 0 : state.volume);
      } catch {}
    } else {
      try {
        playerRef.current.stopVideo();
      } catch {}
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.videoId, state.ready]);

  // Poll current time via rAF while playing
  useEffect(() => {
    if (!state.playing) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }
    let last = 0;
    const tick = (ts: number) => {
      if (ts - last > 250) {
        last = ts;
        try {
          const p = playerRef.current;
          if (p?.getCurrentTime) {
            dispatch({ type: "setTime", t: p.getCurrentTime() });
            const d = p.getDuration();
            if (d && d !== stateRef.current.duration) dispatch({ type: "setDuration", d });
          }
        } catch {}
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [state.playing]);

  // Sleep timer
  useEffect(() => {
    if (!state.sleepEndsAt) return;
    const id = setInterval(() => {
      if (Date.now() >= (stateRef.current.sleepEndsAt || 0)) {
        try {
          playerRef.current?.pauseVideo();
        } catch {}
        dispatch({ type: "setPlaying", v: false });
        dispatch({ type: "setSleep", endsAt: null });
      }
    }, 1000);
    return () => clearInterval(id);
  }, [state.sleepEndsAt]);

  // Handle track ended (auto-advance)
  const handleEnded = useCallback(() => {
    const s = stateRef.current;
    if (s.repeat === "one") {
      try {
        playerRef.current?.seekTo(0, true);
        playerRef.current?.playVideo();
      } catch {}
      return;
    }
    if (s.shuffle && s.queue.length > 1) {
      let i = Math.floor(Math.random() * s.queue.length);
      if (i === s.index) i = (i + 1) % s.queue.length;
      dispatch({ type: "setIndex", index: i });
      return;
    }
    if (s.index + 1 < s.queue.length) {
      dispatch({ type: "setIndex", index: s.index + 1 });
    } else if (s.repeat === "all") {
      dispatch({ type: "setIndex", index: 0 });
    } else {
      dispatch({ type: "setPlaying", v: false });
    }
  }, []);

  // Actions
  const play = useCallback(() => {
    try {
      playerRef.current?.playVideo();
    } catch {}
  }, []);
  const pause = useCallback(() => {
    try {
      playerRef.current?.pauseVideo();
    } catch {}
  }, []);
  const toggle = useCallback(() => {
    if (stateRef.current.playing) pause();
    else play();
  }, [play, pause]);

  const next = useCallback(() => {
    const s = stateRef.current;
    if (s.shuffle && s.queue.length > 1) {
      let i = Math.floor(Math.random() * s.queue.length);
      if (i === s.index) i = (i + 1) % s.queue.length;
      dispatch({ type: "setIndex", index: i });
    } else if (s.index + 1 < s.queue.length) {
      dispatch({ type: "setIndex", index: s.index + 1 });
    } else if (s.repeat === "all") {
      dispatch({ type: "setIndex", index: 0 });
    }
  }, []);

  const prev = useCallback(() => {
    const s = stateRef.current;
    if (s.currentTime > 3) {
      try {
        playerRef.current?.seekTo(0, true);
      } catch {}
      dispatch({ type: "setTime", t: 0 });
      return;
    }
    if (s.index > 0) dispatch({ type: "setIndex", index: s.index - 1 });
    else if (s.repeat === "all") dispatch({ type: "setIndex", index: s.queue.length - 1 });
  }, []);

  const seek = useCallback((t: number) => {
    try {
      playerRef.current?.seekTo(t, true);
    } catch {}
    dispatch({ type: "setTime", t });
  }, []);

  const setVolume = useCallback((v: number) => {
    dispatch({ type: "setVolume", v });
    try {
      playerRef.current?.setVolume(v);
    } catch {}
  }, []);

  const toggleMute = useCallback(() => {
    const m = !stateRef.current.muted;
    dispatch({ type: "setMuted", v: m });
    try {
      if (m) playerRef.current?.mute();
      else playerRef.current?.unMute();
    } catch {}
  }, []);

  const setRate = useCallback((r: number) => {
    dispatch({ type: "setRate", r });
    try {
      playerRef.current?.setPlaybackRate(r);
    } catch {}
  }, []);

  const playAll = useCallback((tracks: Track[], startIndex = 0) => {
    if (!tracks.length) return;
    dispatch({ type: "setQueue", queue: tracks, index: startIndex });
  }, []);

  const playOne = useCallback((t: Track) => {
    const s = stateRef.current;
    const existing = s.queue.findIndex((x) => x.id === t.id);
    if (existing >= 0) dispatch({ type: "setIndex", index: existing });
    else dispatch({ type: "setQueue", queue: [t], index: 0 });
  }, []);

  const addNext = useCallback((t: Track) => {
    const s = stateRef.current;
    if (!s.queue.length) {
      dispatch({ type: "setQueue", queue: [t], index: 0 });
      return;
    }
    const q = [...s.queue];
    q.splice(s.index + 1, 0, t);
    dispatch({ type: "setQueue", queue: q, index: s.index });
  }, []);

  const addToEnd = useCallback((t: Track) => {
    const s = stateRef.current;
    if (!s.queue.length) {
      dispatch({ type: "setQueue", queue: [t], index: 0 });
      return;
    }
    dispatch({ type: "setQueue", queue: [...s.queue, t], index: s.index });
  }, []);

  const jumpTo = useCallback((i: number) => {
    dispatch({ type: "setIndex", index: i });
  }, []);

  const toggleShuffle = useCallback(() => dispatch({ type: "toggleShuffle" }), []);
  const cycleRepeat = useCallback(() => dispatch({ type: "cycleRepeat" }), []);
  const toggleLike = useCallback((id: string) => dispatch({ type: "toggleLike", id }), []);
  const setSleep = useCallback((mins: number | null) => {
    dispatch({ type: "setSleep", endsAt: mins === null ? null : Date.now() + mins * 60_000 });
  }, []);
  const setDrawer = useCallback((open: boolean) => dispatch({ type: "setDrawer", open }), []);
  const setExpandedMobile = useCallback(
    (v: boolean) => dispatch({ type: "setExpandedMobile", v }),
    []
  );
  const reorder = useCallback(
    (from: number, to: number) => dispatch({ type: "reorder", from, to }),
    []
  );
  const removeAt = useCallback((i: number) => dispatch({ type: "removeAt", index: i }), []);
  const clearQueue = useCallback(() => dispatch({ type: "clear" }), []);
  const createPlaylist = useCallback(
    (name: string) => dispatch({ type: "createPlaylist", name }),
    []
  );
  const addToPlaylist = useCallback(
    (name: string, t: Track) => dispatch({ type: "addToPlaylist", name, track: t }),
    []
  );
  const removeFromPlaylist = useCallback(
    (name: string, id: string) => dispatch({ type: "removeFromPlaylist", name, id }),
    []
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if ((e.target as HTMLElement)?.isContentEditable) return;
      if (!stateRef.current.queue.length) return;

      if (e.code === "Space") {
        e.preventDefault();
        toggle();
      } else if (e.code === "ArrowRight" && e.shiftKey) next();
      else if (e.code === "ArrowLeft" && e.shiftKey) prev();
      else if (e.code === "ArrowRight") seek(Math.min(stateRef.current.duration, stateRef.current.currentTime + 10));
      else if (e.code === "ArrowLeft") seek(Math.max(0, stateRef.current.currentTime - 10));
      else if (e.code === "ArrowUp") { e.preventDefault(); setVolume(Math.min(100, stateRef.current.volume + 5)); }
      else if (e.code === "ArrowDown") { e.preventDefault(); setVolume(Math.max(0, stateRef.current.volume - 5)); }
      else if (e.key === "l" || e.key === "L") {
        const cur = stateRef.current.queue[stateRef.current.index];
        if (cur) toggleLike(cur.id);
      } else if (e.key === "q" || e.key === "Q") {
        setDrawer(!stateRef.current.drawerOpen);
      } else if (e.key === "s" || e.key === "S") toggleShuffle();
      else if (e.key === "r" || e.key === "R") cycleRepeat();
      else if (e.key === "m" || e.key === "M") toggleMute();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggle, next, prev, seek, setVolume, toggleLike, toggleShuffle, cycleRepeat, toggleMute, setDrawer]);

  const currentTrack = state.queue[state.index] || null;

  const value = useMemo<Ctx>(
    () => ({
      state,
      currentTrack,
      playAll,
      playOne,
      addNext,
      addToEnd,
      toggle,
      play,
      pause,
      next,
      prev,
      seek,
      setVolume,
      toggleMute,
      setRate,
      toggleShuffle,
      cycleRepeat,
      toggleLike,
      setSleep,
      setDrawer,
      setExpandedMobile,
      reorder,
      removeAt,
      clearQueue,
      jumpTo,
      createPlaylist,
      addToPlaylist,
      removeFromPlaylist,
    }),
    [state, currentTrack, playAll, playOne, addNext, addToEnd, toggle, play, pause, next, prev, seek, setVolume, toggleMute, setRate, toggleShuffle, cycleRepeat, toggleLike, setSleep, setDrawer, setExpandedMobile, reorder, removeAt, clearQueue, jumpTo, createPlaylist, addToPlaylist, removeFromPlaylist]
  );

  return (
    <PlayerContext.Provider value={value}>
      {children}
      {/* Hidden YT host — positioned offscreen so audio plays but no video is visible */}
      <div
        aria-hidden
        style={{
          position: "fixed",
          bottom: 0,
          right: 0,
          width: 320,
          height: 180,
          opacity: 0,
          pointerEvents: "none",
          zIndex: -1,
        }}
      >
        <div ref={hostRef} />
      </div>
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const c = useContext(PlayerContext);
  if (!c) throw new Error("usePlayer must be used inside PlayerProvider");
  return c;
}

export function fmtTime(sec: number): string {
  if (!isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function thumbUrl(vid: string | null): string | null {
  return vid ? `https://img.youtube.com/vi/${vid}/mqdefault.jpg` : null;
}
