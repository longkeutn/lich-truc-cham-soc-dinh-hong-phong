/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Film,
  Heart,
  HeartHandshake,
  Maximize2,
  Pause,
  Play,
  Printer,
  Share2,
  ShieldAlert,
  Sparkles,
  Stethoscope,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  GRATITUDE_LIST,
  HERO_STORY_STATS,
  RECOVERY_STORY_MILESTONES,
  STORY_CHAPTERS,
  STORY_CINEMA_SCENES,
  type HeroStoryStat,
  type StoryChapterId,
  type StoryMilestone,
  type StoryPillarTag,
} from '@/lib/recoveryStoryData';
import { IS_KY_NIEM_ONLY_MODE } from '@/lib/config';

function getHeroStatTone(tone: HeroStoryStat['tone']): { box: string; value: string } {
  switch (tone) {
    case 'rose':
      return { box: 'bg-rose-500/15 border-rose-300/30', value: 'text-rose-200' };
    case 'sky':
      return { box: 'bg-sky-500/15 border-sky-300/30', value: 'text-sky-200' };
    case 'emerald':
      return { box: 'bg-emerald-500/15 border-emerald-300/30', value: 'text-emerald-200' };
    case 'amber':
      return { box: 'bg-amber-500/15 border-amber-300/30', value: 'text-amber-200' };
  }
}

function getPillarConfig(pillar: StoryPillarTag): {
  badgeClass: string;
  dotClass: string;
  Icon: React.ComponentType<{ className?: string }>;
} {
  switch (pillar) {
    case 'emergency':
      return {
        badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
        dotClass: 'bg-rose-500 ring-rose-100',
        Icon: ShieldAlert,
      };
    case 'family':
      return {
        badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        dotClass: 'bg-emerald-500 ring-emerald-100',
        Icon: HeartHandshake,
      };
    case 'resilience':
      return {
        badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200',
        dotClass: 'bg-indigo-600 ring-indigo-100',
        Icon: Sparkles,
      };
    case 'milestone':
      return {
        badgeClass: 'bg-amber-50 text-amber-900 border-amber-200',
        dotClass: 'bg-amber-500 ring-amber-100',
        Icon: Award,
      };
  }
}

function getGratitudeCardClasses(tone: 'indigo' | 'emerald' | 'sky' | 'amber'): string {
  switch (tone) {
    case 'indigo':
      return 'bg-indigo-50/70 border-indigo-200/80 text-indigo-950';
    case 'emerald':
      return 'bg-emerald-50/70 border-emerald-200/80 text-emerald-950';
    case 'sky':
      return 'bg-sky-50/70 border-sky-200/80 text-sky-950';
    case 'amber':
      return 'bg-amber-50/70 border-amber-200/80 text-amber-950';
  }
}

export function KyNiemInteractiveClient() {
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [copiedToast, setCopiedToast] = useState<string>('');

  // Cinema Player state
  const [sceneIdx, setSceneIdx] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const cinemaAudioRef = useRef<HTMLAudioElement | null>(null);
  const cinemaSectionRef = useRef<HTMLElement | null>(null);

  // Before / After Slider state (0..100, default 50%)
  const [sliderPos, setSliderPos] = useState<number>(50);

  // Timeline filter, per-card medical toggle, audio preview & lightbox
  const [activeChapter, setActiveChapter] = useState<StoryChapterId>('all');
  const [expandedMedical, setExpandedMedical] = useState<Record<string, boolean>>({});
  const [playingMilestoneId, setPlayingMilestoneId] = useState<string | null>(null);
  const milestoneAudioRef = useRef<HTMLAudioElement | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{ url: string; caption: string } | null>(null);

  const currentScene = STORY_CINEMA_SCENES[sceneIdx];

  // Track scroll progress bar
  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const maxScroll = doc.scrollHeight - doc.clientHeight;
      if (maxScroll <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Control Cinema audio playback when sceneIdx / isPlaying / isMuted changes
  useEffect(() => {
    const audio = cinemaAudioRef.current;
    if (!audio) return;
    audio.muted = isMuted;
  }, [isMuted]);

  useEffect(() => {
    const audio = cinemaAudioRef.current;
    if (!audio) return;

    if (isPlaying) {
      // Stop milestone single audio if playing
      if (milestoneAudioRef.current) {
        milestoneAudioRef.current.pause();
        setPlayingMilestoneId(null);
      }
      audio.src = currentScene.audioUrl;
      audio.muted = isMuted;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setIsPlaying(false);
        });
      }
    } else {
      audio.pause();
    }
  }, [sceneIdx, isPlaying, currentScene.audioUrl, isMuted]);

  const handleCinemaAudioEnded = () => {
    if (sceneIdx < STORY_CINEMA_SCENES.length - 1) {
      setSceneIdx((prev) => prev + 1);
    } else {
      setIsPlaying(false);
    }
  };

  const handleStartCinemaFromHero = () => {
    cinemaSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setSceneIdx(0);
    setIsPlaying(true);
  };

  const handleToggleCinemaPlay = () => {
    setIsPlaying((prev) => !prev);
  };

  useEffect(() => {
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        setIsFullscreen(false);
      }
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleToggleFullscreen = async () => {
    const el = cinemaSectionRef.current;
    if (!el) return;
    if (!isFullscreen) {
      setIsFullscreen(true);
      if (typeof el.requestFullscreen === 'function') {
        try {
          await el.requestFullscreen();
        } catch {
          // Fallback to fixed inset-0 CSS fullscreen on iOS Safari
        }
      }
    } else {
      setIsFullscreen(false);
      if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
        try {
          await document.exitFullscreen();
        } catch {
          // Ignore
        }
      }
    }
  };

  const handleSelectScene = (idx: number) => {
    setSceneIdx(idx);
    setIsPlaying(true);
  };

  const handleToggleMilestoneAudio = (milestone: StoryMilestone) => {
    if (!milestone.audioUrl) return;
    if (isPlaying) setIsPlaying(false);

    const audio = milestoneAudioRef.current;
    if (!audio) return;

    if (playingMilestoneId === milestone.id) {
      audio.pause();
      setPlayingMilestoneId(null);
      return;
    }
    audio.src = milestone.audioUrl;
    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => setPlayingMilestoneId(null));
    }
    setPlayingMilestoneId(milestone.id);
  };

  const handleShare = async () => {
    const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
    const shareTitle = '77 Ngày Vượt Bão - Kỷ Niệm Hành Trình Phục Hồi Của Bố Đinh Hồng Phong';
    const shareText =
      'Sau 77 ngày điều trị (17/09 - 03/12/2026), Bố Đinh Hồng Phong đã ghép sọ thành công và bình an về nhà. Gia đình xin gửi tới mọi người cuốn nhật ký kỷ niệm nhỏ này thay lời cảm ơn vì đã luôn hỏi thăm, cầu chúc và ở bên Bố:';

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: shareTitle, text: shareText, url: shareUrl });
        return;
      } catch {
        // Fallback to clipboard if user cancels or share fails
      }
    }

    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
        setCopiedToast('Đã sao chép lời dẫn + link trang kỷ niệm để anh dán gửi Zalo ngay!');
        setTimeout(() => setCopiedToast(''), 3500);
        return;
      } catch {
        // Ignore clipboard errors
      }
    }
    setCopiedToast('Hãy sao chép đường dẫn trên thanh địa chỉ trình duyệt để chia sẻ.');
    setTimeout(() => setCopiedToast(''), 3500);
  };

  const filteredMilestones = useMemo(() => {
    if (activeChapter === 'all') return RECOVERY_STORY_MILESTONES;
    return RECOVERY_STORY_MILESTONES.filter((m) => m.chapterId === activeChapter);
  }, [activeChapter]);

  const activeChapterMeta =
    STORY_CHAPTERS.find((c) => c.id === activeChapter) || STORY_CHAPTERS[0];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-amber-50/30 to-slate-50 text-slate-900">
      {/* Hidden audio elements */}
      <audio ref={cinemaAudioRef} onEnded={handleCinemaAudioEnded} preload="none" />
      <audio
        ref={milestoneAudioRef}
        onEnded={() => setPlayingMilestoneId(null)}
        preload="none"
      />

      {/* Sticky Top Bar + Emotional Progress Line */}
      <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-md border-b border-slate-200/80 print:hidden">
        <div
          className="h-1 bg-gradient-to-r from-rose-500 via-sky-500 via-emerald-500 to-amber-400 transition-all duration-150"
          style={{ width: `${scrollProgress}%` }}
        />
        <div className="max-w-5xl mx-auto px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {!IS_KY_NIEM_ONLY_MODE && (
              <>
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition shrink-0"
                  title="Quay lại Sổ Sức Khỏe Gia Đình"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span className="hidden sm:inline">Sổ sức khỏe</span>
                </Link>
                <div className="h-4 w-px bg-slate-200 hidden sm:block" />
              </>
            )}
            <div className="truncate">
              <p className="text-xs sm:text-sm font-black text-slate-900 truncate">
                77 Ngày Vượt Bão - Bố Đinh Hồng Phong
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold shadow-xs transition cursor-pointer"
            >
              {copiedToast ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>Chia sẻ</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
              title="In hoặc lưu thành file PDF kỷ niệm"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">In PDF</span>
            </button>
          </div>
        </div>
      </header>

      {/* Share toast notification */}
      {copiedToast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-2xl bg-slate-900 text-white text-xs sm:text-sm font-bold shadow-xl border border-amber-400/40 max-w-[92vw] text-center print:hidden">
          {copiedToast}
        </div>
      )}

      <main className="max-w-5xl mx-auto px-4 py-6 sm:py-10 space-y-8 sm:space-y-12">
        {/* 1. CINEMATIC HERO BANNER */}
        <section className="relative overflow-hidden rounded-3xl bg-slate-950 text-white shadow-xl border border-amber-200/20">
          <img
            src="/ky-niem/scene-10.jpg"
            alt="Đại gia đình đón Bố Đinh Hồng Phong trở về nhà"
            className="absolute inset-0 w-full h-full object-cover opacity-30 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-slate-950/90 via-indigo-950/80 to-amber-950/75" />

          <div className="relative z-10 p-6 sm:p-10 space-y-6">
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-200">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 border border-amber-300/35">
                <BookOpen className="w-3.5 h-3.5" />
                <span>Nhật Ký 77 Ngày Cùng Bố</span>
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-slate-100">
                Hà Nội | 17/09/2026 - 03/12/2026
              </span>
            </div>

            <div className="space-y-3 max-w-3xl">
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight text-amber-50">
                77 Ngày Vượt Bão Của Bố Đinh Hồng Phong
              </h1>
              <p className="text-sm sm:text-lg text-slate-200 leading-relaxed">
                Từ buổi sáng mưa lớn 17/09 đầy hốt hoảng, những giờ đứng lặng ngoài phòng mổ Đại học Y Hà Nội, từng bước tập đi bên Mẹ ở Viện 108, cho tới ngày mảnh xương sọ trở về trọn vẹn và Bố bước qua cánh cửa nhà mình.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1 print:hidden">
              <button
                type="button"
                onClick={handleStartCinemaFromHero}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 text-sm font-black shadow-lg transition cursor-pointer"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>Xem phim kể chuyện ({STORY_CINEMA_SCENES.length} cảnh)</span>
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-sm font-bold transition cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Gửi link cho người thân</span>
              </button>
            </div>

            {/* 4 Key Milestone Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
              {HERO_STORY_STATS.map((stat) => {
                const tone = getHeroStatTone(stat.tone);
                return (
                  <div
                    key={stat.label}
                    className={`rounded-2xl border p-3.5 backdrop-blur-sm ${tone.box}`}
                  >
                    <p className={`text-lg sm:text-2xl font-black ${tone.value}`}>{stat.value}</p>
                    <p className="text-xs sm:text-sm font-extrabold text-white mt-0.5">
                      {stat.label}
                    </p>
                    <p className="text-[11px] sm:text-xs text-slate-200/90 mt-0.5 leading-snug">
                      {stat.sublabel}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 2. INTERACTIVE STORYBOOK CINEMA PLAYER */}
        <section
          ref={cinemaSectionRef}
          className={
            isFullscreen
              ? 'fixed inset-0 z-50 bg-black text-white flex flex-col justify-between overflow-hidden print:hidden'
              : 'rounded-3xl bg-slate-950 text-white border border-slate-800 shadow-xl overflow-hidden print:hidden'
          }
        >
          <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Film className="w-5 h-5 text-amber-400" />
              <div>
                <h2 className="text-sm sm:text-base font-black text-white">
                  Phim Kể Chuyện Minh Họa ({STORY_CINEMA_SCENES.length} Phân Cảnh - Có Giọng Đọc)
                </h2>
                <p className="text-xs text-slate-400">
                  Bấm phát để tự động chuyển cảnh kèm giọng kể về chặng đường 77 ngày của Bố
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-400/30 text-amber-200 font-mono text-xs font-bold">
              Cảnh {sceneIdx + 1} / {STORY_CINEMA_SCENES.length}
            </span>
          </div>

          {/* 16:9 Cinema Stage */}
          <div
            className={
              isFullscreen
                ? 'relative flex-1 bg-black overflow-hidden flex items-center justify-center'
                : 'relative aspect-video bg-black overflow-hidden'
            }
          >
            <img
              key={currentScene.id}
              src={currentScene.imageUrl}
              alt={currentScene.title}
              className={`w-full h-full object-cover transition-transform duration-[9000ms] ease-out ${
                isPlaying ? 'scale-110' : 'scale-100'
              }`}
            />

            {/* Top subtle vignette & Day Badge */}
            <div className="absolute inset-x-0 top-0 p-3 sm:p-5 bg-gradient-to-b from-black/75 via-black/30 to-transparent">
              <div className="inline-block rounded-2xl bg-slate-950/75 border border-amber-400/40 backdrop-blur-sm px-3.5 py-2 max-w-[90%]">
                <p className="text-[10px] sm:text-xs font-black tracking-wider text-amber-300">
                  {currentScene.dayBadge}
                </p>
                <p className="text-xs sm:text-base font-black text-white leading-snug mt-0.5">
                  {currentScene.title}
                </p>
              </div>
            </div>

            {/* Center Play Button Overlay when paused */}
            {!isPlaying && (
              <button
                type="button"
                onClick={handleToggleCinemaPlay}
                className="absolute inset-0 flex items-center justify-center bg-black/25 hover:bg-black/35 transition cursor-pointer group"
                aria-label="Phát phim kể chuyện"
              >
                <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-amber-400/95 group-hover:scale-105 text-slate-950 flex items-center justify-center shadow-2xl transition">
                  <Play className="w-7 h-7 sm:w-9 sm:h-9 fill-slate-950 ml-1" />
                </span>
              </button>
            )}

            {/* Bottom Subtitle Gradient */}
            <div className="absolute inset-x-0 bottom-0 px-4 sm:px-8 pt-12 pb-4 sm:pb-6 bg-gradient-to-t from-black/90 via-black/60 to-transparent">
              <p className="text-center text-xs sm:text-base font-medium text-white drop-shadow leading-relaxed max-w-3xl mx-auto">
                {currentScene.subtitle}
              </p>
            </div>
          </div>

          {/* Cinema Controls & Thumbnail Strip */}
          <div className="p-4 bg-slate-900 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSceneIdx((p) => Math.max(0, p - 1))}
                  disabled={sceneIdx === 0}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white transition cursor-pointer"
                  title="Cảnh trước"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleToggleCinemaPlay}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-black transition cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-slate-950" />}
                  <span>{isPlaying ? 'Tạm dừng' : 'Phát tiếp'}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSceneIdx((p) => Math.min(STORY_CINEMA_SCENES.length - 1, p + 1))
                  }
                  disabled={sceneIdx === STORY_CINEMA_SCENES.length - 1}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white transition cursor-pointer"
                  title="Cảnh tiếp theo"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsMuted((m) => !m)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition cursor-pointer"
                >
                  {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
                  <span>{isMuted ? 'Đang tắt tiếng' : 'Có giọng đọc'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-200 text-xs font-bold transition cursor-pointer"
                  title={isFullscreen ? 'Thu nhỏ lại' : 'Phóng to toàn màn hình'}
                >
                  <Maximize2 className="w-4 h-4" />
                  <span>{isFullscreen ? 'Thu nhỏ' : 'Toàn màn hình'}</span>
                </button>
              </div>
            </div>

            {/* 10 Scene Thumbnails */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {STORY_CINEMA_SCENES.map((sc, idx) => {
                const active = idx === sceneIdx;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => handleSelectScene(idx)}
                    className={`relative shrink-0 w-24 sm:w-28 aspect-video rounded-xl overflow-hidden border-2 transition cursor-pointer ${
                      active
                        ? 'border-amber-400 ring-2 ring-amber-400/40 scale-[1.02]'
                        : 'border-slate-700 opacity-65 hover:opacity-100'
                    }`}
                    title={sc.title}
                  >
                    <img
                      src={sc.imageUrl}
                      alt={sc.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-black text-amber-200">
                      {idx + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. INTERACTIVE BEFORE / AFTER COMPARISON (DAY 1 vs DAY 77) */}
        <section className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5 sm:p-7 space-y-5">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-extrabold">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Nhìn lại chặng đường 77 ngày</span>
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-2">
                Từ sáng 17/09 đến ngày 03/12 Bố về nhà
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Kéo thanh trượt ngang bên dưới để so sánh ngày đầu tiên và ngày Bố trở về bên đại gia đình.
              </p>
            </div>
          </div>

          {/* Interactive Comparison Frame */}
          <div className="relative aspect-video rounded-2xl overflow-hidden border border-slate-200 select-none bg-slate-900">
            {/* Right / After Image (Day 77) */}
            <img
              src="/ky-niem/scene-10.jpg"
              alt="Ngày 77 - Đại gia đình đón Bố trở về nhà"
              className="absolute inset-0 w-full h-full object-cover"
            />

            {/* Left / Before Image (Day 1) clipped by sliderPos */}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
            >
              <img
                src="/ky-niem/scene-01.jpg"
                alt="Ngày 1 - 03:30 sáng 17/09 tại Hà Nội"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Labels */}
            <div className="absolute top-3 left-3 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-rose-400/50 text-rose-200 text-[11px] sm:text-xs font-black pointer-events-none">
              NGÀY 1 - 17/09/2026
            </div>
            <div className="absolute top-3 right-3 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-amber-400/60 text-amber-200 text-[11px] sm:text-xs font-black pointer-events-none">
              NGÀY 77 - 03/12/2026
            </div>

            {/* Divider vertical line & handle */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.8)] pointer-events-none"
              style={{ left: `${sliderPos}%` }}
            >
              <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-white text-slate-900 shadow-lg border-2 border-amber-400 flex items-center justify-center font-black text-xs">
                ↔
              </div>
            </div>

            {/* Accessible full-area range slider */}
            <input
              type="range"
              min={0}
              max={100}
              value={sliderPos}
              onChange={(e) => setSliderPos(Number(e.target.value))}
              aria-label="Kéo để so sánh Ngày 1 và Ngày 77"
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
            />
          </div>

          {/* 3 Concrete Medical Contrast Badges */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
              <p className="text-[11px] font-bold uppercase text-slate-500">Huyết áp & Não bộ</p>
              <p className="text-sm font-black text-slate-900 mt-1">
                194 mmHg, máu tụ 46x68 mm -&gt; Kiểm soát ổn định tại nhà
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
              <p className="text-[11px] font-bold uppercase text-slate-500">Hô hấp & Vận động</p>
              <p className="text-sm font-black text-slate-900 mt-1">
                Thở máy ICU -&gt; Tự thở SpO2 99-100%, tự đi lại bình thường
              </p>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5">
              <p className="text-[11px] font-bold uppercase text-slate-500">Mảnh xương sọ tự thân</p>
              <p className="text-sm font-black text-slate-900 mt-1">
                Gửi Ngân hàng mô Việt Đức -&gt; Ghép sọ tự thân trọn vẹn (28/11)
              </p>
            </div>
          </div>
        </section>

        {/* 4. ILLUSTRATED MAGAZINE TIMELINE */}
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
                Nhật Ký Từng Chặng Hành Trình
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Chọn từng chương để đọc chi tiết, xem tranh minh họa phóng to hoặc nghe giọng kể từng chặng.
              </p>
            </div>
            <span className="px-3 py-1 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-extrabold self-start sm:self-auto">
              {filteredMilestones.length} cột mốc tiêu biểu
            </span>
          </div>

          {/* Chapter Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 print:hidden">
            {STORY_CHAPTERS.map((chap) => {
              const active = chap.id === activeChapter;
              return (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => setActiveChapter(chap.id)}
                  className={`shrink-0 px-3.5 py-2 rounded-2xl text-xs sm:text-sm font-extrabold border transition cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-amber-300 hover:bg-amber-50/50'
                  }`}
                >
                  {chap.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Active Chapter Sub-header */}
          <div className="rounded-2xl bg-white border border-slate-200 px-4 py-3.5 flex items-center justify-between gap-2 flex-wrap">
            <div>
              <p className="text-sm sm:text-base font-black text-slate-900">
                {activeChapterMeta.title}
              </p>
              <p className="text-xs sm:text-sm text-slate-600">{activeChapterMeta.subtitle}</p>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-mono text-xs font-bold">
              {activeChapterMeta.dateRange}
            </span>
          </div>

          {/* Timeline Cards */}
          <div className="space-y-6">
            {filteredMilestones.map((milestone) => {
              const { badgeClass, dotClass, Icon } = getPillarConfig(milestone.pillar);
              const isMedOpen = Boolean(expandedMedical[milestone.id]);
              const isAudioPlaying = playingMilestoneId === milestone.id;
              const hasMedical = Boolean(milestone.medicalDetails && milestone.medicalDetails.length > 0);

              return (
                <div key={milestone.id} className="relative pl-6 sm:pl-9">
                  <span
                    aria-hidden="true"
                    className="absolute left-[7px] sm:left-[11px] top-4 bottom-[-24px] w-0.5 bg-gradient-to-b from-amber-300 via-slate-200 to-slate-200"
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 sm:left-[4px] top-3 w-4 h-4 rounded-full ring-4 ${dotClass}`}
                  />

                  <article className="bg-white border border-slate-200 hover:border-amber-300 rounded-3xl overflow-hidden shadow-xs transition">
                    {milestone.imageUrl && (
                      <div className="relative bg-slate-900 group">
                        <img
                          src={milestone.imageUrl}
                          alt={milestone.title}
                          className="w-full max-h-[420px] object-cover cursor-pointer"
                          onClick={() =>
                            setLightboxImage({
                              url: milestone.imageUrl!,
                              caption: milestone.imageCaption || milestone.title,
                            })
                          }
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxImage({
                              url: milestone.imageUrl!,
                              caption: milestone.imageCaption || milestone.title,
                            })
                          }
                          className="absolute top-3 right-3 p-2 rounded-xl bg-black/60 hover:bg-black/80 text-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition cursor-pointer print:hidden"
                          title="Phóng to tranh minh họa"
                        >
                          <Maximize2 className="w-4 h-4" />
                        </button>
                        {milestone.imageCaption && (
                          <p className="px-4 py-2 bg-slate-950/85 text-amber-100/95 text-xs font-medium italic">
                            {milestone.imageCaption}
                          </p>
                        )}
                      </div>
                    )}
                    {milestone.secondaryImageUrl && (
                      <div className="relative bg-slate-900 border-t border-slate-800 group">
                        <img
                          src={milestone.secondaryImageUrl}
                          alt={milestone.secondaryImageCaption || milestone.title}
                          className="w-full max-h-[420px] object-cover cursor-pointer"
                          onClick={() =>
                            setLightboxImage({
                              url: milestone.secondaryImageUrl!,
                              caption: milestone.secondaryImageCaption || milestone.title,
                            })
                          }
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxImage({
                              url: milestone.secondaryImageUrl!,
                              caption: milestone.secondaryImageCaption || milestone.title,
                            })
                          }
                          className="absolute top-3 right-3 p-2 rounded-xl bg-black/60 hover:bg-black/80 text-white opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition cursor-pointer print:hidden"
                          title="Phóng to tranh minh họa"
                        >
                          <Maximize2 className="w-4 h-4" />
                        </button>
                        {milestone.secondaryImageCaption && (
                          <p className="px-4 py-2 bg-slate-950/90 text-rose-100/95 text-xs font-medium italic">
                            {milestone.secondaryImageCaption}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="p-5 sm:p-6 space-y-3.5">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2.5 py-1 rounded-xl bg-slate-900 text-white font-mono text-xs font-black">
                            {milestone.dateLabel}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border text-xs font-bold ${badgeClass}`}
                          >
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span>{milestone.pillarLabel}</span>
                          </span>
                        </div>

                        {milestone.highlightMetric && (
                          <span className="px-2.5 py-1 rounded-xl bg-amber-50 text-amber-900 border border-amber-200 text-xs font-extrabold">
                            {milestone.highlightMetric}
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug">
                        {milestone.title}
                      </h3>

                      <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                        {milestone.story}
                      </p>

                      {milestone.familyEffort && (
                        <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200/80 p-3.5 flex items-start gap-2.5">
                          <Heart className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                          <div className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
                            <span className="font-black text-emerald-800">Sự đồng hành của gia đình: </span>
                            {milestone.familyEffort}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center gap-2 flex-wrap pt-1 print:hidden">
                        {milestone.audioUrl && (
                          <button
                            type="button"
                            onClick={() => handleToggleMilestoneAudio(milestone)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                              isAudioPlaying
                                ? 'bg-amber-500 text-white border-amber-500'
                                : 'bg-amber-50 hover:bg-amber-100 text-amber-900 border-amber-200'
                            }`}
                          >
                            {isAudioPlaying ? (
                              <Pause className="w-3.5 h-3.5" />
                            ) : (
                              <Volume2 className="w-3.5 h-3.5" />
                            )}
                            <span>{isAudioPlaying ? 'Đang phát giọng kể...' : 'Nghe kể chặng này'}</span>
                          </button>
                        )}

                        {hasMedical && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedMedical((prev) => ({
                                ...prev,
                                [milestone.id]: !prev[milestone.id],
                              }))
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
                          >
                            <Stethoscope className="w-3.5 h-3.5 text-indigo-600" />
                            <span>
                              {isMedOpen ? 'Ẩn chi tiết y khoa' : 'Xem chi tiết y khoa & chỉ số'}
                            </span>
                            {isMedOpen ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>

                      {hasMedical && isMedOpen && (
                        <ul className="rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-1.5 text-xs sm:text-sm text-slate-700">
                          {milestone.medicalDetails!.map((detail, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-indigo-500 font-black mt-0.5">•</span>
                              <span>{detail}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. HALL OF GRATITUDE */}
        <section className="rounded-3xl bg-white border border-amber-200/80 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-extrabold uppercase tracking-wider">
              <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
              <span>Góc Tri Ân</span>
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Lời Cảm Ơn Từ Gia Đình
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              77 ngày đi qua giữa lo âu và hy vọng, gia đình luôn ghi nhớ từng bàn tay đã kịp thời cứu giúp, chữa trị và nắm chặt lấy tay Bố trong những lúc khó khăn nhất.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {GRATITUDE_LIST.map((item) => (
              <div
                key={item.id}
                className={`rounded-2xl border p-4 sm:p-5 space-y-1.5 ${getGratitudeCardClasses(item.tone)}`}
              >
                <p className="text-xs font-extrabold uppercase tracking-wide opacity-75">
                  {item.place}
                </p>
                <h3 className="text-base font-black">{item.title}</h3>
                <p className="text-xs sm:text-sm leading-relaxed opacity-90">{item.message}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-gradient-to-r from-amber-50 via-rose-50 to-indigo-50 border border-amber-200/80 p-5 text-center space-y-3">
            <p className="text-base sm:text-xl font-black text-slate-900">
              Chào mừng Bố Đinh Hồng Phong trở về ngôi nhà thân yêu!
            </p>
            <p className="text-xs sm:text-sm text-slate-700 max-w-xl mx-auto">
              Chúc Bố luôn mạnh khỏe, bình an, giữ vững tinh thần lạc quan và sống thật vui bên Mẹ, các con và đàn cháu nhỏ.
            </p>
            <div className="pt-1 flex items-center justify-center gap-2.5 flex-wrap print:hidden">
              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-extrabold transition cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>Chia sẻ trang kỷ niệm này</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 text-xs sm:text-sm font-bold transition cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>In / Lưu tập kỷ niệm PDF</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Lightbox Modal for full-size illustration viewing */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 print:hidden"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-5xl w-full space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="absolute -top-11 right-0 p-2 rounded-full bg-white/15 hover:bg-white/25 text-white transition cursor-pointer"
              aria-label="Đóng ảnh phóng to"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.caption}
              className="w-full max-h-[80vh] object-contain rounded-2xl shadow-2xl border border-white/15"
            />
            <p className="text-center text-xs sm:text-sm text-amber-100 font-medium px-2">
              {lightboxImage.caption}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
