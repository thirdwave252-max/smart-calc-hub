"use client";

import { useMemo, useState } from "react";
import { won, num } from "@/lib/format";

type RentMode = "deposit2rent" | "rent2deposit";

export default function LoanPage() {
  // 전월세 전환
  const [rentMode, setRentMode] = useState<RentMode>("deposit2rent");
  const [depositDiff, setDepositDiff] = useState("10000000");
  const [monthlyRent, setMonthlyRent] = useState("300000");
  const [rate, setRate] = useState("4.5");

  // 대출
  const [principal, setPrincipal] = useState("100000000");
  const [interestRate, setInterestRate] = useState("4.0");
  const [months, setMonths] = useState("120");
  const [copied, setCopied] = useState(false);

  const convRate = Number(rate) || 0;

  const rentResult = useMemo(() => {
    if (convRate <= 0) return null;
    if (rentMode === "deposit2rent") {
      const d = Number(depositDiff.replace(/[^0-9]/g, "")) || 0;
      if (d <= 0) return null;
      const rent = (d * (convRate / 100)) / 12;
      return { rent, deposit: null as number | null };
    }
    const r = Number(monthlyRent.replace(/[^0-9]/g, "")) || 0;
    if (r <= 0) return null;
    const deposit = (r * 12 * 100) / convRate;
    return { rent: null as number | null, deposit };
  }, [rentMode, depositDiff, monthlyRent, convRate]);

  const loanResult = useMemo(() => {
    const P = Number(principal.replace(/[^0-9]/g, "")) || 0;
    const annual = Number(interestRate) || 0;
    const n = Math.max(1, Math.round(Number(months) || 0));
    if (P <= 0 || n <= 0) return null;
    const r = annual / 100 / 12;

    // 원리금균등
    const pmt =
      r === 0 ? P / n : (P * r) / (1 - Math.pow(1 + r, -n));
    const eqTotal = pmt * n;
    const eqInterest = eqTotal - P;

    // 원금균등
    const monthlyPrincipal = P / n;
    let bal = P;
    let principalInterest = 0;
    for (let i = 0; i < n; i++) {
      principalInterest += bal * r;
      bal -= monthlyPrincipal;
    }
    const prTotal = P + principalInterest;
    const prFirst = monthlyPrincipal + P * r;
    const prLast = monthlyPrincipal + monthlyPrincipal * r;

    // 만기일시
    const bulletMonthly = P * r;
    const bulletInterest = bulletMonthly * n;
    const bulletTotal = P + bulletInterest;

    return {
      equal: { monthly: pmt, total: eqTotal, interest: eqInterest },
      principal: {
        first: prFirst,
        last: prLast,
        total: prTotal,
        interest: principalInterest,
      },
      bullet: { monthly: bulletMonthly, total: bulletTotal, interest: bulletInterest },
      n,
    };
  }, [principal, interestRate, months]);

  const summary = useMemo(() => {
    const parts: string[] = [];
    if (rentResult) {
      parts.push("[전월세 전환 계산]");
      if (rentResult.rent !== null) {
        parts.push(
          `- 보증금 차액 ${won(Number(depositDiff.replace(/[^0-9]/g, "")) || 0)} → 월세 ${won(rentResult.rent)} (전환율 ${rate}%)`
        );
      } else if (rentResult.deposit !== null) {
        parts.push(
          `- 월세 ${won(Number(monthlyRent.replace(/[^0-9]/g, "")) || 0)} → 보증금 ${won(rentResult.deposit)} (전환율 ${rate}%)`
        );
      }
    }
    if (loanResult) {
      const P = Number(principal.replace(/[^0-9]/g, "")) || 0;
      parts.push("", "[대출 상환 방식 비교]", `- 대출 원금: ${won(P)}, 연 ${interestRate}%, ${loanResult.n}개월`);
      parts.push(
        `- 원리금균등: 월 ${won(loanResult.equal.monthly)}, 총이자 ${won(loanResult.equal.interest)}, 총상환 ${won(loanResult.equal.total)}`
      );
      parts.push(
        `- 원금균등: 첫 달 ${won(loanResult.principal.first)} ~ 마지막 달 ${won(loanResult.principal.last)}, 총이자 ${won(loanResult.principal.interest)}, 총상환 ${won(loanResult.principal.total)}`
      );
      parts.push(
        `- 만기일시: 월 이자 ${won(loanResult.bullet.monthly)}, 총이자 ${won(loanResult.bullet.interest)}, 총상환 ${won(loanResult.bullet.total)}`
      );
    }
    return parts.join("\n");
  }, [rentResult, loanResult, depositDiff, monthlyRent, rate, principal, interestRate]);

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
        전월세 전환율 & 대출이자 계산기
      </h1>
      <p className="mb-8 text-sm text-slate-500">
        보증금과 월세 간 전환 금액을 계산하고, 대출 상환 방식별 이자를 비교합니다.
      </p>

      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          1. 전월세 전환율 계산
        </h2>
        <div className="mb-4 grid grid-cols-2 gap-3">
          {(
            [
              ["deposit2rent", "보증금 → 월세"],
              ["rent2deposit", "월세 → 보증금"],
            ] as const
          ).map(([v, label]) => (
            <button
              key={v}
              type="button"
              onClick={() => setRentMode(v)}
              className={`rounded-xl border px-4 py-2.5 text-sm font-bold transition-colors ${
                rentMode === v
                  ? "border-slate-700 bg-slate-700 text-white ring-2 ring-slate-300"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {rentMode === "deposit2rent" ? (
            <div className="sm:col-span-1">
              <label className="mb-1.5 block text-sm font-bold text-slate-700">
                줄어드는 보증금 차액 (원)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={depositDiff}
                onChange={(e) =>
                  setDepositDiff(e.target.value.replace(/[^0-9]/g, ""))
                }
                className={inputCls}
                placeholder="예: 10000000"
              />
            </div>
          ) : (
            <div className="sm:col-span-1">
              <label className="mb-1.5 block text-sm font-bold text-slate-700">
                현재 월세 (원)
              </label>
              <input
                type="text"
                inputMode="numeric"
                value={monthlyRent}
                onChange={(e) =>
                  setMonthlyRent(e.target.value.replace(/[^0-9]/g, ""))
                }
                className={inputCls}
                placeholder="예: 300000"
              />
            </div>
          )}
          <div>
            <label className="mb-1.5 block text-sm font-bold text-slate-700">
              전환율 (%/년)
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={rate}
              onChange={(e) =>
                setRate(e.target.value.replace(/[^0-9.]/g, ""))
              }
              className={inputCls}
            />
            <button
              type="button"
              onClick={() => setRate("4.5")}
              className="mt-1.5 text-xs font-semibold text-slate-600 hover:underline"
            >
              법정 상한 기본값 4.5% 적용
            </button>
          </div>
        </div>

        {rentResult && (
          <div className="mt-5 rounded-xl bg-slate-50 p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-semibold text-slate-600">
                {rentResult.rent !== null
                  ? "전환 후 월세"
                  : "전환 후 필요 보증금"}
              </span>
              <span className="text-2xl font-extrabold text-slate-800">
                {rentResult.rent !== null
                  ? won(rentResult.rent)
                  : won(rentResult.deposit ?? 0)}
              </span>
            </div>
            <p className="mt-2 text-xs text-slate-500">
              산식: {rentResult.rent !== null
                ? "보증금 차액 × 전환율 ÷ 12개월"
                : "월세 × 12개월 ÷ 전환율"}
            </p>
          </div>
        )}
      </section>

      <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          2. 대출이자 상환 방식 비교
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-sm font-bold text-slate-700">
              대출 원금 (원)
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={principal}
              onChange={(e) =>
                setPrincipal(e.target.value.replace(/[^0-9]/g, ""))
              }
              className={inputCls}
              placeholder="예: 100000000"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-slate-700">
              연 이자율 (%)
            </label>
            <input
              type="text"
              inputMode="decimal"
              value={interestRate}
              onChange={(e) =>
                setInterestRate(e.target.value.replace(/[^0-9.]/g, ""))
              }
              className={inputCls}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-bold text-slate-700">
              상환 기간 (개월)
            </label>
            <input
              type="number"
              min={1}
              value={months}
              onChange={(e) => setMonths(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        {loanResult && (
          <div className="mt-5 overflow-x-auto rounded-xl bg-slate-50 p-4">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="py-2 pr-3 font-semibold">상환 방식</th>
                  <th className="py-2 pr-3 text-right font-semibold">월 납입금</th>
                  <th className="py-2 pr-3 text-right font-semibold">총 이자</th>
                  <th className="py-2 text-right font-semibold">총 상환액</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-slate-200">
                  <td className="py-2.5 pr-3 font-bold text-slate-900">
                    원리금균등
                  </td>
                  <td className="py-2.5 pr-3 text-right font-semibold text-slate-800">
                    {won(loanResult.equal.monthly)}
                  </td>
                  <td className="py-2.5 pr-3 text-right font-semibold text-slate-800">
                    {won(loanResult.equal.interest)}
                  </td>
                  <td className="py-2.5 text-right font-bold text-slate-900">
                    {won(loanResult.equal.total)}
                  </td>
                </tr>
                <tr className="border-t border-slate-200">
                  <td className="py-2.5 pr-3 font-bold text-slate-900">
                    원금균등
                    <span className="block text-xs font-normal text-slate-500">
                      첫 달 {won(loanResult.principal.first)} ~ 말 달{" "}
                      {won(loanResult.principal.last)}
                    </span>
                  </td>
                  <td className="py-2.5 pr-3 text-right font-semibold text-slate-800">
                    {won(loanResult.principal.first)} ~{" "}
                    {won(loanResult.principal.last)}
                  </td>
                  <td className="py-2.5 pr-3 text-right font-semibold text-emerald-700">
                    {won(loanResult.principal.interest)}
                  </td>
                  <td className="py-2.5 text-right font-bold text-slate-900">
                    {won(loanResult.principal.total)}
                  </td>
                </tr>
                <tr className="border-t border-slate-200">
                  <td className="py-2.5 pr-3 font-bold text-slate-900">
                    만기일시
                  </td>
                  <td className="py-2.5 pr-3 text-right font-semibold text-slate-800">
                    이자 {won(loanResult.bullet.monthly)}/월
                  </td>
                  <td className="py-2.5 pr-3 text-right font-semibold text-amber-700">
                    {won(loanResult.bullet.interest)}
                  </td>
                  <td className="py-2.5 text-right font-bold text-slate-900">
                    {won(loanResult.bullet.total)}
                  </td>
                </tr>
              </tbody>
            </table>
            <p className="mt-3 text-xs text-slate-500">
              ※ 원금균등은 매월 원금이 균등 상환되어 초기 부담이 크지만 총 이자가
              가장 적고, 만기일시상환은 월 부담이 가장 적지만 총 이자가 가장 큽니다.
            </p>
          </div>
        )}
      </section>

      {summary && (
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">결과 복사</h2>
            <button
              type="button"
              onClick={copy}
              className="rounded-lg bg-slate-700 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              {copied ? "복사됨!" : "결과 복사"}
            </button>
          </div>
          <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
            {summary}
          </pre>
        </section>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white p-7">
        <h3 className="mb-3 text-base font-bold text-slate-900">
          전월세 전환율·대출이자 계산 안내
        </h3>
        <p className="mb-3 text-sm text-slate-600">
          주택임대차보호법상 보증금을 월세로 전환할 때의 적정 전환율은 한국은행
          기준금리에 대통령령상 이율(2.0%)을 더한 비율과 연 10% 중 낮은 비율을
          상한으로 하며, 통상 4.5% 안팎이 적용됩니다. 월세 = 줄어든 보증금 차액 ×
          전환율 ÷ 12개월, 반대로 보증금 환산 시에는 월세 × 12개월 ÷ 전환율로
          계산합니다. 대출 상환 방식은 원리금균등(매월 동일 납입), 원금균등(매월
          원금 균등 + 잔액 이자), 만기일시상환(이자만 납부 후 만기 원금 상환) 세
          가지로 총 이자와 월 부담 구조가 다릅니다. 본 결과는 참고용 추정치이므로
          실제 계약·대출 실행 시 금융기관과 공인중개사의 최종 확인을
          권장합니다.
        </p>
        <p className="text-sm text-slate-600">
          관련 가이드:{" "}
          <a href="/guide-loan-rent.html" className="font-semibold text-blue-600">
            부동산 전월세 전환율 및 대출이자 상환 방식 비교 가이드 →
          </a>
        </p>
      </section>
    </main>
  );
}
