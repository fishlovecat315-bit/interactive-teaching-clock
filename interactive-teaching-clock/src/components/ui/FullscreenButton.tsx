'use client';
import { useEffect, useState } from 'react';
import { useUIStore } from '../../stores/uiStore';

export default function FullscreenButton() {
  const { isFullscreen, toggleFullscreen } = useUIStore();
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    setSupported(!!document.documentElement.requestFullscreen);
  }, []);

  if (!supported) {
    return (
      <div className="relative group">
        <button
          disabled
          className="min-w-[44px] min-h-[44px] px-3 py-2 rounded-lg bg-white/5 text-white/30 cursor-not-allowed text-sm"
          aria-label="Fullscreen not supported"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M8 3H5a2 2 0 0 0-2 2v3" />
            <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
            <path d="M3 16v3a2 2 0 0 0 2 2h3" />
            <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
          </svg>
        </button>
        <div className="absolute right-0 top-full mt-1 z-50 hidden group-hover:block">
          <div className="bg-gray-800 text-white text-xs rounded px-2 py-1 whitespace-nowrap shadow-lg">
            浏览器不支持全屏，请使用浏览器缩放功能
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={toggleFullscreen}
      className="min-w-[44px] min-h-[44px] px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors flex items-center justify-center"
      title={isFullscreen ? '退出全屏 (ESC)' : '全屏显示'}
      aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
    >
      {isFullscreen ? (
        // Exit fullscreen icon
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 3v3a2 2 0 0 1-2 2H3" />
          <path d="M21 8h-3a2 2 0 0 1-2-2V3" />
          <path d="M3 16h3a2 2 0 0 1 2 2v3" />
          <path d="M16 21v-3a2 2 0 0 1 2-2h3" />
        </svg>
      ) : (
        // Enter fullscreen icon
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 3H5a2 2 0 0 0-2 2v3" />
          <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
          <path d="M3 16v3a2 2 0 0 0 2 2h3" />
          <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
        </svg>
      )}
    </button>
  );
}
