/* eslint-disable @next/next/no-img-element */
'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { KY_NIEM_PUBLIC_URL } from '@/lib/config';
import {
  Activity,
  Award,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Film,
  Heart,
  HeartHandshake,
  Share2,
  ShieldAlert,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import {
  HERO_STORY_STATS,
  RECOVERY_STORY_MILESTONES,
  STORY_CHAPTERS,
  type HeroStoryStat,
  type StoryChapterId,
  type StoryMilestone,
  type StoryPillarTag,
} from '@/lib/recoveryStoryData';

function getHeroStatToneClasses(tone: HeroStoryStat['tone']): {
  box: string;
  value: string;
} {
  switch (tone) {
    case 'rose':
      return {
        box: 'bg-rose-500/15 border-rose-300/25',
        value: 'text-rose-200',
      };
    case 'sky':
      return {
        box: 'bg-sky-500/15 border-sky-300/25',
        value: 'text-sky-200',
      };
    case 'emerald':
      return {
        box: 'bg-emerald-500/15 border-emerald-300/25',
        value: 'text-emerald-200',
      };
    case 'amber':
      return {
        box: 'bg-amber-500/15 border-amber-300/25',
        value: 'text-amber-200',
      };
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

function StoryMilestoneCard({ milestone }: { milestone: StoryMilestone }) {
  const [showMedical, setShowMedical] = useState<boolean>(false);
  const { badgeClass, dotClass, Icon } = getPillarConfig(milestone.pillar);
  const hasMedical = Boolean(milestone.medicalDetails && milestone.medicalDetails.length > 0);

  return (
    <div className="relative pl-6 sm:pl-8 pb-6 last:pb-0">
      {/* Trục dọc timeline */}
      <span
        aria-hidden="true"
        className="absolute left-[7px] sm:left-[9px] top-3 bottom-0 w-0.5 bg-slate-200 last:hidden"
      />
      <span
        aria-hidden="true"
        className={`absolute left-0 sm:left-[2px] top-2.5 w-4 h-4 rounded-full ring-4 ${dotClass}`}
      />

      <article className="bg-white border border-slate-200 hover:border-indigo-200 rounded-3xl overflow-hidden shadow-2xs transition">
        {milestone.imageUrl && (
          <img
            src={milestone.imageUrl}
            alt={milestone.title}
            className="w-full max-h-64 object-cover"
          />
        )}
        <div className="p-4 sm:p-5 space-y-3">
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
            <span className="px-2.5 py-1 rounded-xl bg-indigo-50 text-indigo-800 border border-indigo-100 text-xs font-extrabold">
              {milestone.highlightMetric}
            </span>
          )}
        </div>

        <h3 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
          {milestone.title}
        </h3>

        <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
          {milestone.story}
        </p>

        {milestone.familyEffort && (
          <div className="rounded-2xl bg-emerald-50/80 border border-emerald-200/80 p-3 sm:p-3.5 flex items-start gap-2.5">
            <Heart className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
              <span className="font-black text-emerald-800">Nỗ lực của gia đình: </span>
              {milestone.familyEffort}
            </div>
          </div>
        )}

        {hasMedical && (
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setShowMedical((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
            >
              <Stethoscope className="w-3.5 h-3.5 text-indigo-600" />
              <span>{showMedical ? 'Ẩn chi tiết y khoa' : 'Xem chi tiết y khoa & chỉ số'}</span>
              {showMedical ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>

            {showMedical && (
              <ul className="mt-2.5 rounded-2xl bg-slate-50 border border-slate-200 p-3 space-y-1.5 text-xs sm:text-sm text-slate-700">
                {milestone.medicalDetails?.map((detail, idx) => (
                  <li key={idx} className="flex items-start gap-2 leading-relaxed">
                    <Activity className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-1" />
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        </div>
      </article>
    </div>
  );
}

export default function RecoveryStoryTimeline() {
  const [selectedChapter, setSelectedChapter] = useState<StoryChapterId>('all');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const handleCopyShareLink = async () => {
    if (typeof window === 'undefined') return;
    const shareUrl = KY_NIEM_PUBLIC_URL || `${window.location.origin}/ky-niem`;
    const shareText =
      'Sau 77 ngày điều trị (17/09 - 03/12/2026), Bố Đinh Hồng Phong đã ghép sọ thành công và bình an về nhà. Gia đình xin gửi tới mọi người cuốn nhật ký kỷ niệm nhỏ này thay lời cảm ơn vì đã luôn hỏi thăm, cầu chúc và ở bên Bố:';
    try {
      await navigator.clipboard.writeText(`${shareText}\n${shareUrl}`);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const activeChapterMeta = useMemo(
    () => STORY_CHAPTERS.find((c) => c.id === selectedChapter) || STORY_CHAPTERS[0],
    [selectedChapter]
  );

  const visibleMilestones = useMemo(() => {
    if (selectedChapter === 'all') return RECOVERY_STORY_MILESTONES;
    return RECOVERY_STORY_MILESTONES.filter((m) => m.chapterId === selectedChapter);
  }, [selectedChapter]);

  return (
    <div className="space-y-5">
      {/* Banner mở đầu câu chuyện */}
      <div className="rounded-3xl p-5 sm:p-6 bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 text-white shadow-md relative overflow-hidden">
        <div className="relative z-10 space-y-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-indigo-200 text-xs font-bold">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Kỷ Niệm Hành Trình Phục Hồi Của Bố Đinh Hồng Phong</span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black tracking-tight">
              77 Ngày Vượt Bão - Từ Giờ Sinh Tử Đến Ngày Trở Về Nhà
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100/90 leading-relaxed max-w-2xl">
              Lưu giữ trọn vẹn câu chuyện vượt qua cơn bão đột quỵ: từ sự cấp cứu kịp thời trong giờ vàng, tình thương bền bỉ của gia đình qua từng đêm thức canh đến ca ghép sọ tự thân thành công và ngày Bố trở về bên đại gia đình.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Link
                href="/ky-niem"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-black shadow-xs transition"
              >
                <Film className="w-4 h-4" />
                <span>Mở trang Kỷ niệm &amp; Phim kể chuyện</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={handleCopyShareLink}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs sm:text-sm font-bold transition cursor-pointer"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-300" /> : <Share2 className="w-4 h-4" />}
                <span>{copiedLink ? 'Đã copy link /ky-niem!' : 'Copy link chia sẻ công khai'}</span>
              </button>
            </div>
          </div>

          {/* 4 Con Số Kỳ Tích */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {HERO_STORY_STATS.map((stat) => {
              const tone = getHeroStatToneClasses(stat.tone);
              return (
                <div
                  key={stat.label}
                  className={`rounded-2xl p-3 border backdrop-blur-sm ${tone.box}`}
                >
                  <div className={`text-base sm:text-lg font-black ${tone.value}`}>
                    {stat.value}
                  </div>
                  <div className="text-xs font-extrabold text-white mt-0.5">
                    {stat.label}
                  </div>
                  <div className="text-[11px] text-indigo-100/80 mt-0.5 leading-snug">
                    {stat.sublabel}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Thanh chọn Chương câu chuyện */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-2xs space-y-2.5">
        <div className="flex flex-wrap gap-1.5">
          {STORY_CHAPTERS.map((chapter) => {
            const isSelected = selectedChapter === chapter.id;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => setSelectedChapter(chapter.id)}
                className={`min-h-[42px] px-3 py-2 rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                }`}
              >
                {chapter.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2 flex-wrap pt-1 border-t border-slate-100">
          <div>
            <div className="text-sm font-black text-slate-900">
              {activeChapterMeta.title}
            </div>
            <div className="text-xs text-slate-600">
              {activeChapterMeta.subtitle}
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-bold">
            {activeChapterMeta.dateRange}
          </span>
        </div>
      </div>

      {/* Dòng thời gian các cột mốc */}
      <div className="pt-1">
        {visibleMilestones.map((milestone) => (
          <StoryMilestoneCard key={milestone.id} milestone={milestone} />
        ))}
      </div>

      {/* Thông điệp kỷ niệm cuối trang */}
      <div className="rounded-3xl bg-gradient-to-r from-emerald-50 via-teal-50 to-indigo-50 border border-emerald-200 p-4 sm:p-5 flex items-start gap-3">
        <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
          <HeartHandshake className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm sm:text-base font-black text-slate-900">
            Bí Quyết Tạo Nên Sự Hồi Phục Thần Kỳ
          </h4>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            Cấp cứu đúng giờ vàng tại Bệnh viện Đại học Y Hà Nội + Bàn tay chăm sóc không mệt mỏi của Mẹ và các con qua từng đêm thức canh, từng bước đi ở Viện 108 + Nghị lực kiên cường của Bố đã biến điều tưởng chừng không thể thành hiện thực.
          </p>
        </div>
      </div>
    </div>
  );
}
