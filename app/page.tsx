import Link from "next/link";

const calculators = [
  {
    href: "/freelancer",
    badge: "세무 · 정산",
    badgeClass: "bg-blue-100 text-blue-700",
    title: "프리랜서·N잡러 청구액 역산기",
    desc: "원하는 실수령액만 입력하면 3.3% 사업소득, 8.8% 기타소득, 10% 부가세를 역산해 거래처 청구 금액과 안내 문구를 즉시 생성합니다.",
  },
  {
    href: "/severance",
    badge: "노무 · 퇴직",
    badgeClass: "bg-emerald-100 text-emerald-700",
    title: "퇴직금 & 미사용 연차수당 계산기",
    desc: "2026·2027 법정 기준을 반영하여 입사일·퇴사일 기준 예상 퇴직금과 통상임금 기반 미사용 연차수당을 한 번에 산출합니다.",
  },
  {
    href: "/salary",
    badge: "급여 · 알바",
    badgeClass: "bg-indigo-100 text-indigo-700",
    title: "2027 최저시급·주휴수당 & 월급 계산기",
    desc: "2027년 최저시급(10,320원) 기준 주휴수당 자동 계산 및 직장인 4대보험·소득세 공제 후 실제 통장 입금액을 확인하세요.",
  },
  {
    href: "/loan",
    badge: "부동산 · 대출",
    badgeClass: "bg-slate-100 text-slate-700",
    title: "전월세 전환율 & 대출이자 계산기",
    desc: "전세 보증금과 월세 간 적정 전환 금액을 계산하고, 원리금균등·원금균등·만기일시상환 방식별 월 납입금과 총 이자를 비교합니다.",
  },
];

const guides = [
  { href: "/guide-freelancer.html", label: "프리랜서 3.3% 원천징수 및 청구 금액 역산 실무 가이드" },
  { href: "/guide-salary2027.html", label: "2027년 최저시급 10,320원 주휴수당 및 실수령액 완벽 정리" },
  { href: "/guide-severance.html", label: "퇴직금 지급 조건 및 미사용 연차수당 계산 기준 완벽 가이드" },
  { href: "/guide-loan-rent.html", label: "부동산 전월세 전환율 및 대출이자 상환 방식 비교 가이드" },
];

export default function Home() {
  return (
    <>
      <header className="bg-gradient-to-br from-slate-900 to-blue-900 px-5 py-14 text-center text-white">
        <h1 className="mb-3 text-3xl font-extrabold tracking-tight">
          2027 스마트 금융·노무·부동산 계산기
        </h1>
        <p className="mx-auto max-w-xl text-base text-slate-300">
          복잡한 세금, 급여, 퇴직금, 전월세 전환율까지 설치 없이 브라우저에서
          1초 만에 정확하게 계산하세요.
        </p>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-10">
        <div className="mb-12 grid gap-6 sm:grid-cols-2">
          {calculators.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition-all hover:-translate-y-1 hover:border-blue-500 hover:shadow-lg"
            >
              <div>
                <span
                  className={`mb-3.5 inline-block w-fit rounded-full px-2.5 py-1 text-xs font-bold ${c.badgeClass}`}
                >
                  {c.badge}
                </span>
                <h2 className="mb-2.5 text-xl font-bold text-slate-900">
                  {c.title}
                </h2>
                <p className="mb-5 text-sm text-slate-600">{c.desc}</p>
              </div>
              <span className="inline-block rounded-lg bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white transition-colors hover:bg-blue-700">
                계산기 바로가기 →
              </span>
            </Link>
          ))}
        </div>

        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-8">
          <h3 className="mb-4 border-b-2 border-slate-100 pb-3 text-lg font-bold text-slate-900">
            2027 필수 세무·노무 실무 가이드
          </h3>
          <ul className="space-y-2">
            {guides.map((g) => (
              <li key={g.href}>
                <a
                  href={g.href}
                  className="font-semibold text-blue-600 no-underline hover:underline"
                >
                  • {g.label} →
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-8">
          <h3 className="mb-4 border-b-2 border-slate-100 pb-3 text-lg font-bold text-slate-900">
            온라인 금융·노무·부동산 계산기 이용 안내
          </h3>
          <p className="mb-3.5 text-sm text-slate-600">
            <strong>1. 개인정보 보호 및 보안:</strong>{" "}
            본 포털에서 제공하는 모든 계산기는 사용자의 브라우저 내부
            (Client-side)에서만 연산을 수행합니다. 입력하신 급여, 보증금,
            대출 원금 등 어떠한 금융 정보도 외부 서버로 전송되거나 저장되지
            않습니다.
          </p>
          <p className="mb-3.5 text-sm text-slate-600">
            <strong>2. 최신 법정 기준 반영:</strong> 2027년 적용 법정 최저임금
            (시급 10,320원), 근로자퇴직급여 보장법상 평균임금 산정 기준,
            원천징수 세율(3.3% 및 8.8%), 주택임대차보호법상 전월세 전환율
            공식을 충실히 반영하여 설계되었습니다.
          </p>
          <p className="text-sm text-slate-600">
            <strong>3. 면책 고지:</strong> 모든 계산 결과는 의사결정을 돕기
            위한 모의 산출치이며, 실제 세무 신고·노무 정산·금융 계약 시에는
            관할 기관 및 전문가의 최종 확인을 거치시기 바랍니다.
          </p>
        </section>

        <section className="mx-auto mt-6 max-w-5xl rounded-2xl border border-slate-200 bg-white p-6">
          <h3 className="mb-3 text-base font-bold text-slate-900">
            개인정보처리방침 및 운영 정책
          </h3>
          <p className="mb-3 text-sm text-slate-600">
            <strong>쿠키 및 광고 안내:</strong> 본 사이트는 방문자 통계 분석
            (Google Analytics) 및 맞춤형 광고 게재(Google AdSense)를 위해
            브라우저 쿠키를 사용할 수 있습니다. 모든 계산 데이터는 서버에
            저장되지 않고 즉시 파기됩니다.
          </p>
          <p className="text-sm text-slate-600">
            <strong>운영 및 문의:</strong> 서비스 오류 제보 및 제휴 문의는
            관리자 이메일(thirdwave252@gmail.com)로 접수해 주시기 바랍니다.
          </p>
        </section>
      </main>
    </>
  );
}
