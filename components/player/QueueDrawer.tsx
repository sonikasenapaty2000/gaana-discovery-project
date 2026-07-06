"use client";

import React, { useState } from "react";
import { usePlayer, thumbUrl } from "@/lib/player-context";
import { IconClose, IconDrag, IconTrash, IconPlay, IconPause } from "./Icons";

export function QueueDrawer() {
  const p = usePlayer();
  const s = p.state;
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  if (!s.drawerOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-end"
      onClick={() => p.setDrawer(false)}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative bg-black/95 border-t border-white/10 rounded-t-2xl overflow-hidden"
        style={{ height: "60vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
          <div>
            <div className="text-lg font-semibold">Up next</div>
            <div className="text-xs text-white/50">
              {s.queue.length} track{s.queue.length === 1 ? "" : "s"} · drag to reorder
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={p.clearQueue}
              className="text-xs text-white/60 hover:text-gaana-red"
            >
              Clear all
            </button>
            <button
              onClick={() => p.setDrawer(false)}
              className="text-white/60 hover:text-white"
            >
              <IconClose size={20} />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto" style={{ maxHeight: "calc(60vh - 72px)" }}>
          {s.queue.map((t, i) => {
            const isCurrent = i === s.index;
            const isDragTarget = dragOver === i && dragFrom !== null && dragFrom !== i;
            return (
              <div
                key={`${t.id}-${i}`}
                draggable
                onDragStart={() => setDragFrom(i)}
                onDragOver={(e) => { e.preventDefault(); setDragOver(i); }}
                onDragLeave={() => setDragOver((v) => (v === i ? null : v))}
                onDrop={() => {
                  if (dragFrom !== null && dragFrom !== i) p.reorder(dragFrom, i);
                  setDragFrom(null);
                  setDragOver(null);
                }}
                onDragEnd={() => { setDragFrom(null); setDragOver(null); }}
                className={`px-5 py-3 flex items-center gap-3 border-b border-white/5 hover:bg-white/5 ${
                  isCurrent ? "bg-gaana-red/10 border-l-2 border-l-gaana-red" : ""
                } ${isDragTarget ? "border-t-2 border-t-gaana-red" : ""}`}
              >
                <div className="text-white/40 cursor-grab active:cursor-grabbing">
                  <IconDrag />
                </div>
                <div className="w-10 h-10 rounded-md overflow-hidden flex-shrink-0 relative bg-gradient-to-br from-gaana-red to-gaana-coral flex items-center justify-center">
                  <span className="text-white font-bold text-sm absolute">{t.artist[0]?.toUpperCase()}</span>
                  {isCurrent && s.videoId && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={thumbUrl(s.videoId)!} alt="" className="w-full h-full object-cover relative" />
                  )}
                </div>
                <button
                  onClick={() => {
                    if (isCurrent) p.toggle();
                    else p.jumpTo(i);
                  }}
                  className="flex-1 text-left min-w-0"
                >
                  <div className={`text-sm truncate ${isCurrent ? "text-gaana-red font-semibold" : "text-white/90"}`}>
                    {t.title}
                  </div>
                  <div className="text-xs text-white/50 truncate">
                    {t.artist} · {t.language} · pop {t.popularity}
                  </div>
                </button>
                {isCurrent && (
                  <div className="text-gaana-red">
                    {s.playing ? <IconPause size={16} /> : <IconPlay size={16} />}
                  </div>
                )}
                <button
                  onClick={() => p.removeAt(i)}
                  className="text-white/40 hover:text-gaana-red p-1"
                  title="Remove from queue"
                >
                  <IconTrash />
                </button>
              </div>
            );
          })}
          {s.queue.length === 0 && (
            <div className="px-5 py-12 text-center text-white/40 text-sm">
              Queue is empty. Play a track from the results to start.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
