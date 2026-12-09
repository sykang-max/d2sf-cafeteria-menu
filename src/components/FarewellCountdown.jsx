import React, { useEffect, useState } from "react";
import { BRAND } from "../theme.js";

// ─────────────────────────────────────────────────────────────
// 서비스 종료 카운트다운 (헤더 하단 띠)
//   마지막 서비스: 2026-12-15(화). D-Day 기준 시각은 그날 00:00 KST.
//   epoch 비교라 방문자 타임존과 무관. 남은 시간을 DD-HH-MM 으로 표시.
//   당일(12/15)은 "D-DAY", 12/16부터는 작별 인사만 남습니다.
// ─────────────────────────────────────────────────────────────
const LAST_DAY = Date.parse("2026-12-15T00:00:00+09:00");
const AFTER_LAST = Date.parse("2026-12-16T00:00:00+09:00");

const pad = (n) => String(n).padStart(2, "0");

function remaining(now) {
  const mins = Math.max(0, Math.floor((LAST_DAY - now) / 60000));
  return { dd: Math.floor(mins / 1440), hh: Math.floor((mins % 1440) / 60), mm: mins % 60 };
}

function Unit({ value, label }) {
  return (
    <span className="flex flex-col items-center">
      <span
        className="min-w-[2.6rem] rounded-lg bg-white px-1.5 py-1 text-center text-[18px] font-extrabold leading-none tabular-nums sm:min-w-[2.9rem] sm:text-[20px]"
        style={{ color: BRAND.greenDark, boxShadow: "0 2px 0 rgba(0,60,8,0.25), 0 6px 14px -6px rgba(0,40,6,0.45)" }}
      >
        {value}
      </span>
      <span className="mt-1 text-[10px] font-bold text-white/70">{label}</span>
    </span>
  );
}

export default function FarewellCountdown() {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    // 분 단위 표시이므로 다음 분 경계에 맞춰 갱신
    let id;
    const tick = () => {
      setNow(Date.now());
      id = setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
    };
    id = setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
    return () => clearTimeout(id);
  }, []);

  const phase = now < LAST_DAY ? "count" : now < AFTER_LAST ? "dday" : "after";
  const { dd, hh, mm } = remaining(now);
  const colon = (
    <span aria-hidden="true" className="flex h-[26px] items-center text-[16px] font-extrabold text-white/60 sm:h-[28px]">
      -
    </span>
  );

  return (
    <div style={{ backgroundColor: BRAND.greenDark, boxShadow: "inset 0 1px 0 rgba(255,255,255,0.10)" }}>
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-5 py-3 text-center sm:flex-row sm:justify-between sm:text-left">
        <div className="leading-snug">
          <p className="text-[17px] font-extrabold sm:text-[19px]" style={{ color: BRAND.yellow, letterSpacing: "-0.02em" }}>
            Good Bye D2SF 👋
          </p>
          <p className="mt-0.5 text-[12.5px] font-medium text-white/85">
            {phase === "after"
              ? "지하식당 메뉴 서비스가 종료되었어요. 그동안 함께해 주셔서 정말 고마웠습니다."
              : "12월 15일(화)이 마지막 서비스예요. 그동안 함께해 주셔서 정말 고마웠습니다."}
          </p>
        </div>

        {phase === "count" && (
          <div
            className="flex items-start gap-1.5"
            role="timer"
            aria-label={`마지막 서비스까지 ${dd}일 ${hh}시간 ${mm}분 남음`}
          >
            <span className="mr-1 self-center rounded-full px-2.5 py-1 text-[12px] font-extrabold" style={{ backgroundColor: BRAND.yellow, color: BRAND.charcoal }}>
              D-{dd}
            </span>
            <Unit value={pad(dd)} label="DAYS" />
            {colon}
            <Unit value={pad(hh)} label="HOURS" />
            {colon}
            <Unit value={pad(mm)} label="MINS" />
          </div>
        )}
        {phase === "dday" && (
          <span className="rounded-full px-4 py-1.5 text-[14px] font-extrabold" style={{ backgroundColor: BRAND.yellow, color: BRAND.charcoal }}>
            D-DAY · 오늘이 마지막 서비스예요
          </span>
        )}
      </div>
    </div>
  );
}
