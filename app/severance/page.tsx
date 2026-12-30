"use client";

import { useMemo, useState } from "react";
import { won, num } from "@/lib/format";

const DAY = 86400000;

function daysBetween(a: string, b: string): number {
  const da = new Date(a + "T00:00:00").getTime();
  const db = new Date(b + "T00:00:00").getTime();
  if (isNaN(da) || isNaN(db) || db < da) return 0;
  return Math.floor((db - da) / DAY) + 1;
}

function minus3Months(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  if (isNaN(d.getTime())) return "";
  const m = new Date(d.getFullYear(), d.getMonth() - 3, d.getDate());
  return m.toISOString().slice(0, 10);
}

export default function SeverancePage() {
  const [hire, setHire] = useState("2023-01-01");
  const [leave, setLeave] = useState("2026-12-31");
  const [last3mWage, setLast3mWage] = useState("9000000");
  const [unusedLeave, setUnusedLeave] = useState("5");
  const [monthlyOrdinary, setMonthlyOrdinary] = useState("3000000");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    const wage = Number(last3mWage.replace(/[^0-9]/g, "")) || 0;
    const leaveDays = Number(unusedLeave) || 0;
    const ordinary = Number(monthlyOrdinary.replace(/[^0-9]/g, "")) || 0;
    if (!hire || !leave || wage <= 0) return null;

    const workDays = daysBetween(hire, leave);
    if (workDays < 365) return null;

    // 퇴직 전 3개월(또는 전체 재직기간 중 짧은 쪽) 산정
    const periodStart = [minus3Months(leave), hire].sort().pop()!;
    const periodDays = daysBetween(periodStart, leave);
    const avgDaily = wage / periodDays;
    const severance = avgDaily * 30 * (workDays / 365);

    const ordinaryHourly = ordinary / 209;
    const ordinaryDaily = ordinaryHourly * 8;
    const leavePay = ordinaryDaily * leaveDays;

    return {
      workDays,
      periodStart,
      periodDays,
      avgDaily,
      severance,
      ordinaryHourly,
      ordinaryDaily,
      leavePay,
      total: severance + leavePay,
    };
  }, [hire, leave, last3mWage, unusedLeave, monthlyOrdinary]);

  const summary = useMemo(() => {
    if (!result) return "";
    return [
      "[퇴직 정산 예상 금액]",
      `- 재직 기간: ${num(result.workDays)}일 (${hire} ~ ${leave})`,
      `- 1일 평균임금: ${won(result.avgDaily)}`,
      `- 예상 퇴직금: ${won(result.severance)}`,
      `- 미사용 연차수당 (${num(Number(unusedLeave) || 0)}일): ${won(result.leavePay)}`,
      `- 합계 예상 수령액: ${won(result.total)}`,
      "",
      "※ 실제 금액은 평균임금 산정 기간 중 지급된 총임금과 상·하한 규정에 따라 달라질 수 있습니다.",
    ].join("\n");
  }, [result, hire, leave, unusedLeave]);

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
        퇴직금 & 미사용 연차수당 계산기
      </h1>
      <p className="mb-8 text-sm text-slate-500">
        근로자퇴직급여 보장법 기준으로 예상 퇴직금과 통상임금 기반 미사용
        연차수당을 산출합니다.
      </p>

      <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-bold text-slate-700">
              입사일
            </label>
            <input
              type="date"
              value={hire}
              onChange={(e) => setHire(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-slate-700">
              퇴사일 (또는 오늘)
            </label>
            <input
              type="date"
              value={leave}
              onChange={(e) => setLeave(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-slate-700">
              퇴직 전 3개월 임금 총액 (원)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={last3mWage}
              onChange={(e) => setLast3mWage(e.target.value.replace(/[^0-9]/g, ""))}
              className={inputCls}
              placeholder="예: 9000000"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-slate-700">
              월 통상임금 (기본급+고정수당, 원)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={monthlyOrdinary}
              onChange={(e) =>
                setMonthlyOrdinary(e.target.value.replace(/[^0-9]/g, ""))
              }
              className={inputCls}
              placeholder="예: 3000000"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-slate-700">
              미사용 연차 일수
            </label>
            <input
              type="number"
              min={0}
              value={unusedLeave}
              onChange={(e) => setUnusedLeave(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        {hire && leave && daysBetween(hire, leave) < 365 && (
          <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
            법정 퇴직금은 계속근로기간 1년(365일) 이상, 주 15시간 이상 근로자에게
            발생합니다. 현재 입력된 재직 기간은 {num(daysBetween(hire, leave))}
            일입니다.
          </p>
        )}

        {result && (
          <div className="mt-6 rounded-xl bg-slate-50 p-5">
            <table className="w-full text-sm">
              <tbody>
                <tr className="border-t border-slate-200">
                  <td className="py-2 text-slate-600">
                    재직 기간 ({result.periodStart} ~ {leave}, 산정 {num(result.periodDays)}일)
                  </td>
                  <td className="py-2 text-right font-semibold text-slate-800">
                    {num(result.workDays)}일
                  </td>
                </tr>
                <tr className="border-t border-slate-200">
                  <td className="py-2 text-slate-600">1일 평균임금</td>
                  <td className="py-2 text-right font-semibold text-slate-800">
                    {won(result.avgDaily)}
                  </td>
                </tr>
                <tr className="border-t border-slate-200">
                  <td className="py-2 text-slate-600">1일 통상임금 (연차 기준)</td>
                  <td className="py-2 text-right font-semibold text-slate-800">
                    {won(result.ordinaryDaily)}
                  </td>
                </tr>
                <tr className="border-t border-slate-200">
                  <td className="py-2 font-bold text-slate-900">예상 퇴직금</td>
                  <td className="py-2 text-right font-bold text-emerald-700">
                    {won(result.severance)}
                  </td>
                </tr>
                <tr className="border-t border-slate-200">
                  <td className="py-2 text-slate-600">
                    미사용 연차수당 ({num(Number(unusedLeave) || 0)}일)
                  </td>
                  <td className="py-2 text-right font-semibold text-slate-800">
                    {won(result.leavePay)}
                  </td>
                </tr>
                <tr className="border-t-2 border-slate-300">
                  <td className="py-2.5 font-bold text-slate-900">합계 예상 수령액</td>
                  <td className="py-2.5 text-right text-xl font-extrabold text-blue-700">
                    {won(result.total)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>

      {result && (
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">정산 결과 복사</h2>
            <button
              type="button"
              onClick={copy}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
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
          퇴직금·연차수당 계산 기준 안내
        </h3>
        <p className="mb-3 text-sm text-slate-600">
          법정 퇴직금은 4주 평균 주 15시간 이상, 동일 사업장에서 1년 이상 계속
          근로한 근로자에게 '1일 평균임금 × 30일 × 재직일수 ÷ 365'로 지급됩니다.
          1일 평균임금은 퇴직 전 3개월간 지급받은 임금 총액을 그 기간 총일수로
          나눈 값이며, 정기 상여금·미사용 연차수당은 각각 3/12를 가산합니다. 평균임금에는
          상한(퇴직 전 3개월 임금총액의 3배 이내)과 하한(통상임금의 70% 이상) 규정이
          적용됩니다. 미사용 연차수당은 '1일 통상임금 × 미사용 일수'로, 통상임금은
          월 소정근로시간 209시간(주 40시간) 기준으로 산정한 통상시급의 8시간분입니다.
          본 결과는 참고용 추정치이므로 실제 정산 시 회사의 임금대장과 노무사
          확인을 권장합니다.
        </p>
        <p className="text-sm text-slate-600">
          관련 가이드:{" "}
          <a href="/guide-severance.html" className="font-semibold text-blue-600">
            퇴직금 지급 조건 및 미사용 연차수당 계산 기준 완벽 가이드 →
          </a>
        </p>
      </section>
    </main>
  );
}
