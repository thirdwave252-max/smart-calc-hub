"use client";

import { useMemo, useState } from "react";
import { won } from "@/lib/format";

type TaxType = "biz33" | "etc88" | "vat10";

const taxTypes: { value: TaxType; label: string; desc: string }[] = [
  { value: "biz33", label: "사업소득 원천징수 3.3%", desc: "소득세 3% + 지방소득세 0.3%" },
  { value: "etc88", label: "기타소득 원천징수 8.8%", desc: "기타소득세 8% + 지방소득세 0.8%" },
  { value: "vat10", label: "부가가치세 10% (세금계산서)", desc: "공급가액의 10% 별도 청구" },
];

export default function FreelancerPage() {
  const [net, setNet] = useState("1000000");
  const [type, setType] = useState<TaxType>("biz33");
  const [copied, setCopied] = useState(false);

  const n = Number(net.replace(/[^0-9.-]/g, "")) || 0;

  const result = useMemo(() => {
    if (n <= 0) return null;
    if (type === "biz33") {
      const gross = n / 0.967;
      return {
        gross,
        tax: gross - n,
        lines: [
          ["사업소득세 (3%)", gross * 0.03],
          ["지방소득세 (0.3%)", gross * 0.003],
        ] as [string, number][],
      };
    }
    if (type === "etc88") {
      const gross = n / 0.912;
      return {
        gross,
        tax: gross - n,
        lines: [
          ["기타소득세 (8%)", gross * 0.08],
          ["지방소득세 (0.8%)", gross * 0.008],
        ] as [string, number][],
      };
    }
    return {
      gross: n * 1.1,
      tax: n * 0.1,
      lines: [["부가가치세 (10%)", n * 0.1]] as [string, number][],
    };
  }, [n, type]);

  const notice = useMemo(() => {
    if (!result) return "";
    const t = taxTypes.find((x) => x.value === type)!;
    return [
      "안녕하세요. 아래 금액으로 정산 진행 부탁드립니다.",
      "",
      `- 과세 구분: ${t.label}`,
      `- 청구 금액(세전/총액): ${won(result.gross)}`,
      `- 공제 예정액: ${won(result.tax)}`,
      `- 실수령 예정액: ${won(n)}`,
      "",
      "부가세 별도/포함 여부 및 세금계산서 발행 여부 확인 부탁드립니다.",
    ].join("\n");
  }, [result, type, n]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(notice);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = notice;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="mb-2 text-2xl font-extrabold text-slate-900">
        프리랜서·N잡러 청구액 역산기
      </h1>
      <p className="mb-8 text-sm text-slate-500">
        원하는 실수령액을 입력하면 원천징수·부가세를 역산하여 거래처에 청구할
        정확한 금액을 알려드립니다.
      </p>

      <section className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <label className="mb-2 block text-sm font-bold text-slate-700">
          원하는 실수령액 (원)
        </label>
        <input
          type="text"
          inputMode="numeric"
          value={net}
          onChange={(e) => setNet(e.target.value.replace(/[^0-9]/g, ""))}
          className="mb-6 w-full rounded-lg border border-slate-300 px-4 py-3 text-lg font-semibold outline-none focus:border-blue-500"
          placeholder="예: 1000000"
        />

        <p className="mb-3 text-sm font-bold text-slate-700">과세 구분 선택</p>
        <div className="mb-6 grid gap-3 sm:grid-cols-3">
          {taxTypes.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setType(t.value)}
              className={`rounded-xl border p-4 text-left transition-colors ${
                type === t.value
                  ? "border-blue-500 bg-blue-50 ring-2 ring-blue-200"
                  : "border-slate-200 bg-white hover:border-slate-300"
              }`}
            >
              <div className="text-sm font-bold text-slate-900">{t.label}</div>
              <div className="mt-1 text-xs text-slate-500">{t.desc}</div>
            </button>
          ))}
        </div>

        {result && (
          <div className="rounded-xl bg-slate-50 p-5">
            <div className="mb-3 flex items-baseline justify-between">
              <span className="text-sm font-semibold text-slate-600">
                청구해야 할 금액 (세전)
              </span>
              <span className="text-2xl font-extrabold text-blue-700">
                {won(result.gross)}
              </span>
            </div>
            <table className="w-full text-sm">
              <tbody>
                {result.lines.map(([label, amt]) => (
                  <tr key={label} className="border-t border-slate-200">
                    <td className="py-2 text-slate-600">{label}</td>
                    <td className="py-2 text-right font-semibold text-slate-800">
                      {won(amt)}
                    </td>
                  </tr>
                ))}
                <tr className="border-t border-slate-200">
                  <td className="py-2 font-bold text-slate-900">공제 합계</td>
                  <td className="py-2 text-right font-bold text-slate-900">
                    {won(result.tax)}
                  </td>
                </tr>
                <tr className="border-t border-slate-200">
                  <td className="py-2 font-bold text-emerald-700">실수령 예정액</td>
                  <td className="py-2 text-right font-bold text-emerald-700">
                    {won(n)}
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
            <h2 className="text-base font-bold text-slate-900">
              거래처 정산 안내 문구
            </h2>
            <button
              type="button"
              onClick={copy}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              {copied ? "복사됨!" : "문구 복사"}
            </button>
          </div>
          <pre className="whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
            {notice}
          </pre>
        </section>
      )}

      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-7">
        <h3 className="mb-3 text-base font-bold text-slate-900">
          프리랜서 세금 역산 이용 안내
        </h3>
        <p className="mb-3 text-sm text-slate-600">
          사업자등록증 없이 인적용역을 제공하는 프리랜서·외주 개발자·디자이너·강사는
          소득 구분에 따라 원천징수율이 달라집니다. 정기적·계속적 용역은 사업소득
          3.3%(소득세 3% + 지방소득세 0.3%), 일회성·우발적 소득은 기타소득
          8.8%(소득세 8% + 지방소득세 0.8%)이 적용됩니다. 개인사업자로 세금계산서를
          발행하는 경우에는 원천징수 대신 공급가액의 10% 부가가치세가 별도
          청구됩니다. 본 계산기는 원하는 실수령액을 온전히 받기 위한 역산 기준을
          제공하며, 실제 원천징수 여부와 소득 구분은 계약 내용과 세무사 상담을 통해
          확인하시기 바랍니다.
        </p>
        <p className="text-sm text-slate-600">
          관련 가이드:{" "}
          <a href="/guide-freelancer.html" className="font-semibold text-blue-600">
            프리랜서 3.3% 원천징수 및 청구 금액 역산 실무 가이드 →
          </a>
        </p>
      </section>
    </main>
  );
}
