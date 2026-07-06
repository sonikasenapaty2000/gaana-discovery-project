"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePlayer, fmtTime, thumbUrl, Track } from "@/lib/player-context";
import {
  IconPlay,
  IconPause,
  IconPrev,
  IconNext,
  IconShuffle,
  IconRepeat,
  IconRepeatOne,
  IconHeart,
  IconVolume,
  IconMute,
  IconPlus,
  IconGear,
  IconMoon,
  IconQueue,
  IconClose,
  IconChevronUp,
  IconChevronDown,
} from "./Icons";

export function StickyBar() {
  const p = usePlayer();
  const s = p.state;
  if (!p.currentTrack) return null;

  const t = p.currentTrack;
  const vid = s.videoId;
  const isLiked = !!s.liked[t.id];

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-40 bg-black/95 backdrop-blur border-t border-white/10"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <SeekBar />

      {/* Mobile compact 64px — expand toggle */}
      <div className="sm:hidden">
        {!s.expandedMobile ? <MobileCompact /> : <MobileExpanded />}
      </div>

      {/* Desktop full 88px */}
      <div className="hidden sm:grid px-4 py-3 gap-3 items-center" style={{ gridTemplateColumns: "minmax(240px,1fr) auto minmax(240px,1fr)" }}>
        <div className="flex items-center gap-3 min-w-0">
          <AlbumArt track={t} videoId={vid} />
          <div className="min-w-0">
            <div className="font-semibold truncate leading-tight">{t.title}</div>
            <div className="text-xs text-white/60 truncate">{t.artist} · {t.language}</div>
            <div className="mt-1 flex items-center gap-2">
              <button
                onClick={() => p.toggleLike(t.id)}
                className={`transition ${isLiked ? "text-gaana-red" : "text-white/60 hover:text-white"}`}
                title="Like (L)"
              >
                <IconHeart size={16} filled={isLiked} />
              </button>
              <PlaylistPopover track={t} />
              {s.resolving && <span className="text-[10px] text-white/40">resolving…</span>}
              {s.buffering && <span className="text-[10px] text-white/40">buffering…</span>}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={p.toggleShuffle}
            title="Shuffle (S)"
            className={s.shuffle ? "text-gaana-red" : "text-white/60 hover:text-white"}
          >
            <IconShuffle />
          </button>
          <button onClick={p.prev} title="Previous (Shift+←)" className="text-white/80 hover:text-white">
            <IconPrev />
          </button>
          <button
            onClick={p.toggle}
            className="w-10 h-10 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition"
            title="Play / Pause (Space)"
          >
            {s.playing ? <IconPause size={20} /> : <IconPlay size={20} />}
          </button>
          <button onClick={p.next} title="Next (Shift+→)" className="text-white/80 hover:text-white">
            <IconNext />
          </button>
          <button
            onClick={p.cycleRepeat}
            title={`Repeat: ${s.repeat} (R)`}
            className={s.repeat !== "off" ? "text-gaana-red" : "text-white/60 hover:text-white"}
          >
            {s.repeat === "one" ? <IconRepeatOne /> : <IconRepeat />}
          </button>
        </div>

        <div className="flex items-center gap-3 justify-end">
          <span className="text-[11px] text-white/50 tabular-nums">
            {fmtTime(s.currentTime)} / {fmtTime(s.duration)}
          </span>
          <SpeedControl />
          <SleepTimer />
          <VolumeControl />
          <button
            onClick={() => p.setDrawer(!s.drawerOpen)}
            className={`text-white/60 hover:text-white ${s.drawerOpen ? "text-gaana-red" : ""}`}
            title="Queue (Q)"
          >
            <IconQueue />
          </button>
          <button onClick={p.clearQueue} className="text-white/60 hover:text-white" title="Close player">
            <IconClose />
          </button>
        </div>
      </div>
    </div>
  );
}

function MobileCompact() {
  const p = usePlayer();
  const s = p.state;
  const t = p.currentTrack!;
  return (
    <button
      onClick={() => p.setExpandedMobile(true)}
      className="w-full h-16 px-3 flex items-center gap-3 text-left"
    >
      <div className="w-11 h-11 rounded-lg overflow-hidden flex-shrink-0">
        <AlbumArt track={t} videoId={s.videoId} size={44} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold truncate">{t.title}</div>
        <div className="text-xs text-white/60 truncate">{t.artist}</div>
      </div>
      <button
        onClick={(e) => { e.stopPropagation(); p.toggle(); }}
        className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center"
      >
        {s.playing ? <IconPause size={16} /> : <IconPlay size={16} />}
      </button>
      <IconChevronUp className="text-white/40" />
    </button>
  );
}

function MobileExpanded() {
  const p = usePlayer();
  const s = p.state;
  const t = p.currentTrack!;
  return (
    <div className="p-3 space-y-3">
      <div className="flex items-center gap-3">
        <AlbumArt track={t} videoId={s.videoId} />
        <div className="flex-1 min-w-0">
          <div className="font-semibold truncate">{t.title}</div>
          <div className="text-xs text-white/60 truncate">{t.artist} · {t.language}</div>
        </div>
        <button onClick={() => p.setExpandedMobile(false)} className="text-white/60">
          <IconChevronDown size={20} />
        </button>
      </div>
      <div className="flex items-center justify-between px-2 text-xs text-white/50 tabular-nums">
        <span>{fmtTime(s.currentTime)}</span>
        <span>{fmtTime(s.duration)}</span>
      </div>
      <div className="flex items-center justify-around">
        <button onClick={p.toggleShuffle} className={s.shuffle ? "text-gaana-red" : "text-white/70"}><IconShuffle /></button>
        <button onClick={p.prev} className="text-white"><IconPrev size={24} /></button>
        <button onClick={p.toggle} className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center">
          {s.playing ? <IconPause size={22} /> : <IconPlay size={22} />}
        </button>
        <button onClick={p.next} className="text-white"><IconNext size={24} /></button>
        <button onClick={p.cycleRepeat} className={s.repeat !== "off" ? "text-gaana-red" : "text-white/70"}>
          {s.repeat === "one" ? <IconRepeatOne /> : <IconRepeat />}
        </button>
      </div>
      <div className="flex items-center justify-between pt-1">
        <button
          onClick={() => p.toggleLike(t.id)}
          className={s.liked[t.id] ? "text-gaana-red" : "text-white/70"}
        >
          <IconHeart size={20} filled={!!s.liked[t.id]} />
        </button>
        <PlaylistPopover track={t} />
        <SleepTimer />
        <SpeedControl />
        <button
          onClick={() => p.setDrawer(!s.drawerOpen)}
          className={`text-white/70 ${s.drawerOpen ? "text-gaana-red" : ""}`}
        >
          <IconQueue size={20} />
        </button>
      </div>
    </div>
  );
}

function AlbumArt({ track, videoId, size = 64 }: { track: Track; videoId: string | null; size?: number }) {
  const src = thumbUrl(videoId);
  const initial = track.artist[0]?.toUpperCase() || "♪";
  const [loaded, setLoaded] = useState(false);
  useEffect(() => setLoaded(false), [src]);
  return (
    <div
      className="rounded-lg overflow-hidden flex-shrink-0 relative"
      style={{ width: size, height: size, background: "linear-gradient(135deg,#E72C30,#FF5A5F)" }}
    >
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center text-white font-bold" style={{ fontSize: size * 0.35 }}>
          {initial}
        </div>
      )}
      {src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt=""
          onLoad={() => setLoaded(true)}
          onError={() => setLoaded(false)}
          className={`w-full h-full object-cover transition-opacity ${loaded ? "opacity-100" : "opacity-0"}`}
        />
      )}
    </div>
  );
}

function SeekBar() {
  const p = usePlayer();
  const s = p.state;
  const barRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const [hoverPct, setHoverPct] = useState<number | null>(null);
  const pct = s.duration ? (s.currentTime / s.duration) * 100 : 0;

  const seekFromEvent = (clientX: number) => {
    if (!barRef.current || !s.duration) return;
    const rect = barRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(rect.width, clientX - rect.left));
    p.seek((x / rect.width) * s.duration);
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent) => seekFromEvent(e.clientX);
    const onUp = () => setDragging(false);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dragging]);

  return (
    <div
      ref={barRef}
      onMouseDown={(e) => { setDragging(true); seekFromEvent(e.clientX); }}
      onMouseMove={(e) => {
        if (!barRef.current) return;
        const rect = barRef.current.getBoundingClientRect();
        setHoverPct(((e.clientX - rect.left) / rect.width) * 100);
      }}
      onMouseLeave={() => setHoverPct(null)}
      className="relative h-1 bg-white/10 cursor-pointer group"
    >
      <div className="absolute inset-y-0 left-0 bg-gaana-red group-hover:bg-white transition-colors" style={{ width: `${pct}%` }} />
      {hoverPct !== null && (
        <div className="absolute inset-y-0 bg-white/20" style={{ width: `${hoverPct}%` }} />
      )}
      <div
        className="absolute top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow opacity-0 group-hover:opacity-100 transition"
        style={{ left: `calc(${pct}% - 6px)` }}
      />
    </div>
  );
}

function VolumeControl() {
  const p = usePlayer();
  const s = p.state;
  const [open, setOpen] = useState(false);
  const eff = s.muted ? 0 : s.volume;
  return (
    <div className="relative flex items-center gap-2" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button onClick={p.toggleMute} className="text-white/70 hover:text-white" title="Mute (M)">
        {eff === 0 ? <IconMute /> : <IconVolume />}
      </button>
      <input
        type="range"
        min={0}
        max={100}
        value={eff}
        onChange={(e) => p.setVolume(parseInt(e.target.value, 10))}
        className={`accent-red-500 transition-all ${open ? "w-24" : "w-16"}`}
      />
    </div>
  );
}

const RATES = [0.75, 1, 1.25, 1.5, 2];

function SpeedControl() {
  const p = usePlayer();
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`text-white/60 hover:text-white ${p.state.playbackRate !== 1 ? "text-gaana-red" : ""}`}
        title="Playback speed"
      >
        <IconGear />
      </button>
      {open && (
        <div className="absolute bottom-full right-0 mb-2 card p-2 min-w-[100px]">
          {RATES.map((r) => (
            <button
              key={r}
              onClick={() => { p.setRate(r); setOpen(false); }}
              className={`block w-full text-left text-sm px-2 py-1 rounded hover:bg-white/10 ${p.state.playbackRate === r ? "text-gaana-red" : "text-white/80"}`}
            >
              {r}×
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const SLEEP_MINS = [5, 15, 30, 60];

function SleepTimer() {
  const p = usePlayer();
  const s = p.state;
  const [open, setOpen] = useState(false);
  const [remaining, setRemaining] = useState(0);
  useEffect(() => {
    if (!s.sleepEndsAt) { setRemaining(0); return; }
    const tick = () => setRemaining(Math.max(0, Math.round((s.sleepEndsAt! - Date.now()) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [s.sleepEndsAt]);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`text-white/60 hover:text-white ${s.sleepEndsAt ? "text-gaana-red" : ""}`}
        title="Sleep timer"
      >
        <IconMoon />
      </button>
      {s.sleepEndsAt && remaining > 0 && (
        <span className="absolute -top-1 -right-2 text-[9px] bg-gaana-red text-white rounded-full px-1 leading-none py-[2px]">
          {Math.ceil(remaining / 60)}m
        </span>
      )}
      {open && (
        <div className="absolute bottom-full right-0 mb-2 card p-2 min-w-[140px]">
          {SLEEP_MINS.map((m) => (
            <button
              key={m}
              onClick={() => { p.setSleep(m); setOpen(false); }}
              className="block w-full text-left text-sm px-2 py-1 rounded hover:bg-white/10 text-white/80"
            >
              Sleep in {m}m
            </button>
          ))}
          {s.sleepEndsAt && (
            <button
              onClick={() => { p.setSleep(null); setOpen(false); }}
              className="block w-full text-left text-sm px-2 py-1 rounded hover:bg-white/10 text-gaana-red mt-1 border-t border-white/10 pt-2"
            >
              Cancel timer
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function PlaylistPopover({ track }: { track: Track }) {
  const p = usePlayer();
  const s = p.state;
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const names = Object.keys(s.playlists);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="text-white/60 hover:text-white"
        title="Add to playlist"
      >
        <IconPlus />
      </button>
      {open && (
        <div className="absolute bottom-full left-0 mb-2 card p-3 min-w-[220px] z-50">
          <div className="text-xs text-white/50 mb-2">Add &ldquo;{track.title}&rdquo; to:</div>
          <div className="space-y-1 max-h-40 overflow-auto">
            {names.length === 0 && <div className="text-xs text-white/40">No playlists yet.</div>}
            {names.map((n) => {
              const has = (s.playlists[n] || []).some((t) => t.id === track.id);
              return (
                <button
                  key={n}
                  onClick={() => {
                    if (has) p.removeFromPlaylist(n, track.id);
                    else p.addToPlaylist(n, track);
                  }}
                  className="w-full text-left text-sm px-2 py-1 rounded hover:bg-white/10 flex justify-between items-center"
                >
                  <span className={has ? "text-gaana-red" : "text-white/85"}>{n}</span>
                  <span className="text-[10px] text-white/40">{has ? "✓" : `${(s.playlists[n] || []).length}`}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-3 flex gap-2 border-t border-white/10 pt-2">
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="New playlist"
              className="input text-sm py-1 px-2"
            />
            <button
              onClick={() => {
                if (!name.trim()) return;
                p.createPlaylist(name.trim());
                p.addToPlaylist(name.trim(), track);
                setName("");
              }}
              className="btn-primary text-xs py-1 px-2"
            >
              Add
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
