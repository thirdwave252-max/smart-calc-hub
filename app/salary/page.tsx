"use client";

import { useMemo, useState } from "react";
import { won, num } from "@/lib/format";

const MIN_WAGE_2027 = 10320;
const MONTHLY_HOURS = 209; // 주 40시간 + 주휴 환산 월 소정근로시간

// 2025년 근로소득 간이세액 근사치 (월급여 - 소득공제 150만원을 연 환산해 누진공제 적용)
function incomeTax(monthlyBase: number): number {
  const monthlyTaxable = Math.max(0, monthlyBase - 1_500_000);
  const annual = monthlyTaxable * 12;
  const brackets: [number, number, number][] = [
    [14_000_000, 0.06, 0],
    [50_000_000, 0.15, 1_260_000],
    [88_000_000, 0.24, 5_760_000],
    [150_000_000, 0.35, 15_440_000],
    [300_000_000, 0.38, 19_440_000],
    [500_000_000, 0.4, 25_440_000],
    [Infinity, 0.42, 31_440_000],
  ];
  for (const [limit, rate, deduct] of brackets) {
    if (annual <= limit) {
      return Math.max(0, (annual * rate - deduct) / 12);
    }
  }
  return 0;
}

export default function SalaryPage() {
  const [mode, setMode] = useState<"part" | "salary">("part");

  // 알바(시급제) 입력
  const [hourly, setHourly] = useState(String(MIN_WAGE_2027));
  const [dailyHours, setDailyHours] = useState("8");
  const [weeklyHours, setWeeklyHours] = useState("20");
  const [weeklyHoliday, setWeeklyHoliday] = useState(true);

  // 월급 입력
  const [gross, setGross] = useState("3000000");
  const [copied, setCopied] = useState(false);

  const wage = Number(hourly.replace(/[^0-9]/g, "")) || 0;
  const dh = Number(dailyHours) || 0;
  const wh = Number(weeklyHours) || 0;

  const partResult = useMemo(() => {
    if (wage <= 0 || wh <= 0) return null;
    const dailyPay = wage * dh;
    // 주휴수당: 주 15시간 이상 + 개근 시 발생. 40시간 미만은 (주시간/40)×8×시급
    const eligible = wh >= 15 && weeklyHoliday;
    const holidayPay = eligible
      ? wh >= 40
        ? wage * 8
        : (wh / 40) * 8 * wage
      : 0;
    const weeklyPay = wage * wh + holidayPay;
    const monthlyEquivalent = wh > 0 ? (weeklyPay / wh) * MONTHLY_HOURS : 0;
    return { dailyPay, holidayPay, eligible, weeklyPay, monthlyEquivalent };
  }, [wage, dh, wh, weeklyHoliday]);

  const salaryResult = useMemo(() => {
    const g = Number(gross.replace(/[^0-9]/g, "")) || 0;
    if (g <= 0) return null;
    const pension = g * 0.0475; // 국민연금 4.75%
    const health = g * 0.03545; // 건강보험 3.545%
    const care = health * 0.1281; // 장기요양보험 (건보의 12.81%)
    const employment = g * 0.009; // 고용보험 0.9%
    const insurance = pension + health + care + employment;
    const tax = incomeTax(g - insurance);
    const localTax = tax * 0.1;
    const net = g - insurance - tax - localTax;
    return { pension, health, care, employment, insurance, tax, localTax, net };
  }, [gross]);

  const summary = useMemo(() => {
    if (mode === "part" && partResult) {
      return [
        "[2027 최저시급 알바 급여 계산]",
        `- 시급: ${won(wage)}`,
        `- 1일 소정근로 ${num(dh)}시간 일급: ${won(partResult.dailyPay)}`,
        `- 주 소정근로 ${num(wh)}시간 / 주휴수당: ${won(partResult.holidayPay)}${partResult.eligible ? "" : " (미발생)"}`,
        `- 주급 합계: ${won(partResult.weeklyPay)}`,
        `- 월 환산액(209시간 기준): ${won(partResult.monthlyEquivalent)}`,
      ].join("\n");
    }
    if (mode === "salary" && salaryResult) {
      const g = Number(gross.replace(/[^0-9]/g, "")) || 0;
      return [
        "[월급 실수령액 계산]",
        `- 월급여(세전): ${won(g)}`,
        `- 국민연금: ${won(salaryResult.pension)}`,
        `- 건강보험: ${won(salaryResult.health)}`,
        `- 장기요양보험: ${won(salaryResult.care)}`,
        `- 고용보험: ${won(salaryResult.employment)}`,
        `- 4대보험 합계: ${won(salaryResult.insurance)}`,
        `- 소득세(간이세액 추정): ${won(salaryResult.tax)}`,
        `- 지방소득세: ${won(salaryResult.localTax)}`,
        `- 실수령액: ${won(salaryResult.net)}`,
        "",
        "※ 소득세는 간이세액 근사치로 실제 급여명세서와 다를 수 있습니다.",
      ].join("\n");
    }
    return "";
  }, [mode, partResult, salaryResult, wage, dh, wh, gross]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = summary;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const inputCls =
    "w-full rounded-lg border border-slate-300 px-4 py-2.5 text-base font-semibold outline-none focus:border-blue-500";

  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="mb-2 text-2xl font-extrabold text-slate-900">
        2027 최저시급·주휴수당 & 월급 계산기
      </h1>
      <p className="mb-8 text-sm text-slate-500">
        2027년 법정 최저시급 시간당 {num(MIN_WAGE_2027)}원을 기준으로 알바
        주휴수당과 직장인 실수령액을 계산합니다.
      </p>

      <div className="mb-6 grid grid-cols-2 gap-3">
        {(
          [
            ["part", "알바 · 주휴수당"],
            ["salary", "월급 실수령액"],
          ] as const
        ).map(([v, label]) => (
          <button
            key={v}
            type="button"
            onClick={() => setMode(v)}
            className={`rounded-xl border px-4 py-3 text-sm font-bold transition-colors ${
              mode === v
                ? "border-indigo-500 bg-indigo-50 text-indigo-700 ring-2 ring-indigo-200"
                : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode === "part" ? (
        <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1.5 block text-sm font-bold text-slate-700">
                시급 (원)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={hourly}
                onChange={(e) => setHourly(e.target.value.replace(/[^0-9]/g, ""))}
                className={inputCls}
              />
              <button
                type="button"
                onClick={() => setHourly(String(MIN_WAGE_2027))}
                className="mt-1.5 text-xs font-semibold text-indigo-600 hover:underline"
              >
                2027 최저시급 적용
              </button>
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-bold text-slate-700">
                1일 소정근로시간 (시간)
              </label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={dailyHours}
                onChange={(e) => setDailyHours(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-bold text-slate-700">
                주 소정근로시간 (시간)
              </label>
              <input
                type="number"
                min={0}
                step={0.5}
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
          <label className="mt-4 flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={weeklyHoliday}
              onChange={(e) => setWeeklyHoliday(e.target.checked)}
              className="h-4 w-4 accent-indigo-600"
            />
            주휴일 개근(주휴수당 발생) — 1주 15시간 이상 근로 시 적용
          </label>

          {partResult && (
            <div className="mt-6 rounded-xl bg-slate-50 p-5">
              <table className="w-full text-sm">
                <tbody>
                  <tr className="border-t border-slate-200">
                    <td className="py-2 text-slate-600">1일 일급</td>
                    <td className="py-2 text-right font-semibold text-slate-800">
                      {won(partResult.dailyPay)}
                    </td>
                  </tr>
                  <tr className="border-t border-slate-200">
                    <td className="py-2 text-slate-600">주휴수당 (1주분)</td>
                    <td className="py-2 text-right font-semibold text-slate-800">
                      {won(partResult.holidayPay)}
                    </td>
                  </tr>
                  <tr className="border-t border-slate-200">
                    <td className="py-2 font-bold text-slate-900">주급 합계</td>
                    <td className="py-2 text-right font-bold text-slate-900">
                      {won(partResult.weeklyPay)}
                    </td>
                  </tr>
                  <tr className="border-t-2 border-slate-300">
                    <td className="py-2.5 font-bold text-slate-900">
                      월 환산액 ({MONTHLY_HOURS}시간 기준)
                    </td>
                    <td className="py-2.5 text-right text-xl font-extrabold text-indigo-700">
                      {won(partResult.monthlyEquivalent)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <label className="mb-1.5 block text-sm font-bold text-slate-700">
            월급여 (세전, 원)
          </label>
          <input
            type="text"
            inputMode="numeric"
            value={gross}
            onChange={(e) => setGross(e.target.value.replace(/[^0-9]/g, ""))}
            className={`${inputCls} mb-6`}
            placeholder="예: 3000000"
          />

          {salaryResult && (
            <div className="rounded-xl bg-slate-50 p-5">
              <table className="w-full text-sm">
                <tbody>
                  {(
                    [
                      ["국민연금 (4.75%)", salaryResult.pension],
                      ["건강보험 (3.545%)", salaryResult.health],
                      ["장기요양보험 (건보의 12.81%)", salaryResult.care],
                      ["고용보험 (0.9%)", salaryResult.employment],
                    ] as [string, number][]
                  ).map(([label, amt]) => (
                    <tr key={label} className="border-t border-slate-200">
                      <td className="py-2 text-slate-600">{label}</td>
                      <td className="py-2 text-right font-semibold text-slate-800">
                        {won(amt)}
                      </td>
                    </tr>
                  ))}
                  <tr className="border-t border-slate-200">
                    <td className="py-2 font-bold text-slate-900">4대보험 합계</td>
                    <td className="py-2 text-right font-bold text-slate-900">
                      {won(salaryResult.insurance)}
                    </td>
                  </tr>
                  <tr className="border-t border-slate-200">
                    <td className="py-2 text-slate-600">
                      소득세 (간이세액 추정)
                    </td>
                    <td className="py-2 text-right font-semibold text-slate-800">
                      {won(salaryResult.tax)}
                    </td>
                  </tr>
                  <tr className="border-t border-slate-200">
                    <td className="py-2 text-slate-600">지방소득세 (소득세의 10%)</td>
                    <td className="py-2 text-right font-semibold text-slate-800">
                      {won(salaryResult.localTax)}
                    </td>
                  </tr>
                  <tr className="border-t-2 border-slate-300">
                    <td className="py-2.5 font-bold text-slate-900">실수령액</td>
                    <td className="py-2.5 text-right text-xl font-extrabold text-emerald-700">
                      {won(salaryResult.net)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {summary && (
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">결과 복사</h2>
            <button
              type="button"
              onClick={copy}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              {copied ? "복사됨!" : "결과 복사"}
            </button>
          </div>
          <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
            {summary}
          </pre>
        </section>
      )}

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-7">
        <h3 className="mb-3 text-base font-bold text-slate-900">
          2027 최저시급·주휴수당·실수령액 계산 안내
        </h3>
        <p className="mb-3 text-sm text-slate-600">
          2027년 1월 1일부터 적용되는 법정 최저임금은 시간당{" "}
          {num(MIN_WAGE_2027)}원이며, 일급(8시간)은{" "}
          {won(MIN_WAGE_2027 * 8)}, 월 환산액(주 40시간·주휴포함 209시간)은{" "}
          {won(MIN_WAGE_2027 * MONTHLY_HOURS)}입니다. 주휴수당은 1주간 소정근로일
          개근과 주 15시간 이상 근로가 조건이며, 주 40시간 미만 단시간 근로자는
          &apos;(주 소정근로시간 ÷ 40) × 8시간 × 시급&apos;으로 비례 지급됩니다.
          월급 실수령액은 국민연금 4.75%, 건강보험 3.545%, 장기요양보험(건보의
          12.81%), 고용보험 0.9%와 근로소득 간이세액을 차감한 추정치입니다. 실제
          공제액은 부양가족 수, 비과세 항목, 지방소득세율 등에 따라 달라지므로
          급여명세서와 원천징수영수증으로 확인하시기 바랍니다.
        </p>
        <p className="text-sm text-slate-600">
          관련 가이드:{" "}
          <a href="/guide-salary2027.html" className="font-semibold text-blue-600">
            2027년 최저시급 10,320원 주휴수당 및 실수령액 완벽 정리 →
          </a>
        </p>
      </section>
    </main>
  );
}
