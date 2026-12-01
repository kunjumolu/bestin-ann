import React, { useState, useEffect, useRef } from 'react';
import { preloadAllImages, preloadLoadingScreenImage, removeProgressListener } from '../utils/preloadFrames';

export default function LoadingScreen({
  onStartExperience,
  isMuted,
  onToggleMusic,
  isMusicLoaded,
  onLoadingImageReady
}) {
  const [progress, setProgress] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [loadedBundle, setLoadedBundle] = useState(null);
  const [imgLoaded, setImgLoaded] = useState(false);

  const hasUserRequestedOpenRef = useRef(false);
  const onStartExperienceRef = useRef(onStartExperience);
  useEffect(() => {
    onStartExperienceRef.current = onStartExperience;
  }, [onStartExperience]);

  const onLoadingImageReadyRef = useRef(onLoadingImageReady);
  useEffect(() => {
    onLoadingImageReadyRef.current = onLoadingImageReady;
  }, [onLoadingImageReady]);

  useEffect(() => {
    let isCancelled = false;

    // 1. Subscribe to frame preloader progress immediately so percentage updates in real-time
    const handleProgress = (pct) => {
      if (!isCancelled) {
        setProgress(pct);
      }
    };

    preloadAllImages(handleProgress).then((bundle) => {
      if (!isCancelled) {
        setProgress(100);
        setLoadedBundle(bundle);
        setIsComplete(true);

        // If the user already tapped the screen while loading, open immediately upon finish
        if (hasUserRequestedOpenRef.current && onStartExperienceRef.current) {
          onStartExperienceRef.current(bundle);
        }
      }
    });

    // 2. High priority dedicated loader for loading.webp background & audio trigger
    preloadLoadingScreenImage().then((img) => {
      if (!isCancelled && img) {
        setImgLoaded(true);
      }
      if (onLoadingImageReadyRef.current) {
        onLoadingImageReadyRef.current();
      }
    });

    return () => {
      isCancelled = true;
      removeProgressListener(handleProgress);
    };
  }, []);

  const handleScreenClick = (e) => {
    // Avoid triggering experience when clicking the mute/speaker button
    if (e.target.closest('button[data-music-toggle="true"]')) {
      return;
    }

    if (isComplete && loadedBundle) {
      if (onStartExperienceRef.current) {
        onStartExperienceRef.current(loadedBundle);
      }
    } else {
      // Remember that user wanted to open; it will open as soon as loading completes
      hasUserRequestedOpenRef.current = true;
    }
  };

  return (
    <div
      onClick={handleScreenClick}
      role="button"
      tabIndex={0}
      aria-label={isComplete ? "Tap anywhere to open invitation" : "Loading invitation"}
      className="relative w-full h-full mx-auto overflow-hidden bg-gradient-to-b from-[#f9f7f2] via-[#f3ede2] to-[#e8e0d0] select-none cursor-pointer"
    >
      {/* Background Image: loading.webp with high priority, instant load, and smooth fade-in */}
      <img
        src="/loading.webp"
        alt="Bestin & Ann Mariya Wedding"
        fetchpriority="high"
        decoding="async"
        onLoad={() => {
          setImgLoaded(true);
          if (onLoadingImageReadyRef.current) {
            onLoadingImageReadyRef.current();
          }
        }}
        className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-300 pointer-events-none ${
          imgLoaded ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Minimal 2D Text directly on the sky (approx. 14% to 35% from top) */}
      <div className="absolute top-[max(15%,calc(env(safe-area-inset-top)+2rem))] inset-x-4 flex flex-col items-center justify-center text-center z-10 pointer-events-none">
        {/* Subtle 2D Subtitle */}
        <p className="font-cinzel tracking-[0.3em] text-[10px] sm:text-[11px] uppercase text-stone-700 font-semibold mb-1">
          Wedding Invitation
        </p>

        {/* Minimal Couple Names in Great Vibes font (Pinyon Script 'A' for a clear pointed capital A) */}
        <h1 className="font-script text-[28px] min-[360px]:text-[34px] sm:text-[40px] text-stone-900 leading-tight whitespace-nowrap">
          Bestin &amp; <span className="font-pinyon text-[1.08em]">A</span>nn Mariya
        </h1>

        {/* Minimal 2D Loading / Open Action */}
        <div className="mt-3 flex flex-col items-center justify-center min-h-[90px]">
          {!isComplete ? (
            <div className="flex flex-col items-center">
              {/* 2D Real-time Percentage in Great Vibes */}
              <span className="font-script text-4xl text-stone-800 leading-none">
                {progress}%
              </span>

              {/* Minimal Flat Hairline Progress Bar */}
              <div className="w-32 h-[1.5px] bg-stone-400/40 mt-2 overflow-hidden">
                <div
                  className="h-full bg-stone-800 transition-all duration-150 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>

              {/* Simple 2D loading text */}
              <p className="font-script text-xl text-stone-700 mt-1">
                {hasUserRequestedOpenRef.current ? "Opening shortly..." : "Loading our love story..."}
              </p>
            </div>
          ) : (
            /* Open Invitation prompt */
            <div className="flex flex-col items-center animate-pulse">
              <span className="text-stone-900 font-script text-3xl sm:text-4xl">
                Open Invitation
              </span>
              <span className="w-20 h-[1px] bg-stone-800 mt-0.5" />
              <span className="font-cinzel text-[9px] sm:text-[10px] tracking-[0.25em] uppercase text-stone-600 mt-1.5">
                Tap anywhere to open
              </span>
            </div>
          )}

          {/* Speaker button: transparent button with black line drawing speaker, under Open Invitation */}
          {/* Only appears once music has fully loaded */}
          {isMusicLoaded && (
            <button
              type="button"
              data-music-toggle="true"
              onClick={(e) => {
                e.stopPropagation();
                onToggleMusic(e);
              }}
              aria-label={isMuted ? 'Unmute background music' : 'Mute background music'}
              className="mt-3 p-1.5 bg-transparent text-stone-900 hover:opacity-70 active:scale-90 transition-all duration-300 animate-fadeIn cursor-pointer flex items-center justify-center pointer-events-auto"
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? (
                /* Muted speaker line drawing (with strike-through cross) */
                <svg className="w-6 h-6 sm:w-7 sm:h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <line x1="23" y1="9" x2="17" y2="15" />
                  <line x1="17" y1="9" x2="23" y2="15" />
                </svg>
              ) : (
                /* Unmuted speaker line drawing with sound waves */
                <svg className="w-6 h-6 sm:w-7 sm:h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 5L6 9H2v6h4l5 4V5z" />
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                  <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                </svg>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}