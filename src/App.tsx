import React, { useState } from 'react';
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  RotateCcw,
  TrendingUp,
  XCircle,
} from 'lucide-react';

type Verdict = '목표달성' | '목표 근접' | '목표미달';

interface CalculationResult {
  monthlyTarget: number;
  currentSales: number;
  additionalSales: number;
  projectedTotal: number;
  shortfall: number;
  achievementRate: number;
  verdict: Verdict;
}

function cleanFloat(value: number): number {
  return Number(value.toFixed(6));
}

function formatAmount(value: number): string {
  return cleanFloat(value).toLocaleString('ko-KR', {
    maximumFractionDigits: 4,
  });
}

export default function App() {
  const [monthlyTargetInput, setMonthlyTargetInput] = useState<string>('');
  const [currentSalesInput, setCurrentSalesInput] = useState<string>('');
  const [additionalSalesInput, setAdditionalSalesInput] = useState<string>('');

  const [errorMessage, setErrorMessage] = useState<string>('');
  const [result, setResult] = useState<CalculationResult | null>(null);

  const handleCalculate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const rawValues = [
      monthlyTargetInput.trim(),
      currentSalesInput.trim(),
      additionalSalesInput.trim(),
    ];

    if (rawValues.some((val) => val === '')) {
      setErrorMessage('값을 입력해주세요');
      setResult(null);
      return;
    }

    const monthlyTarget = Number(rawValues[0]);
    const currentSales = Number(rawValues[1]);
    const additionalSales = Number(rawValues[2]);

    if (
      !Number.isFinite(monthlyTarget) ||
      !Number.isFinite(currentSales) ||
      !Number.isFinite(additionalSales) ||
      monthlyTarget < 0 ||
      currentSales < 0 ||
      additionalSales < 0
    ) {
      setErrorMessage('값을 입력해주세요');
      setResult(null);
      return;
    }

    const projectedTotal = cleanFloat(currentSales + additionalSales);
    const shortfall = cleanFloat(Math.max(0, monthlyTarget - projectedTotal));

    let verdict: Verdict;
    if (projectedTotal >= monthlyTarget) {
      verdict = '목표달성';
    } else if (projectedTotal * 10 >= monthlyTarget * 9) {
      verdict = '목표 근접';
    } else {
      verdict = '목표미달';
    }

    const achievementRate =
      monthlyTarget === 0
        ? projectedTotal > 0
          ? 100
          : 100
        : (projectedTotal / monthlyTarget) * 100;

    setErrorMessage('');
    setResult({
      monthlyTarget,
      currentSales,
      additionalSales,
      projectedTotal,
      shortfall,
      achievementRate,
      verdict,
    });
  };

  const handleReset = () => {
    setMonthlyTargetInput('');
    setCurrentSalesInput('');
    setAdditionalSalesInput('');
    setErrorMessage('');
    setResult(null);
  };

  const getVerdictStyle = (verdict: Verdict) => {
    switch (verdict) {
      case '목표달성':
        return {
          container: 'bg-emerald-50 border-emerald-200 text-emerald-900',
          iconWrap: 'text-emerald-600',
          subtext: 'text-emerald-700',
          Icon: CheckCircle2,
          description: '월 목표 매출을 달성했습니다.',
        };
      case '목표 근접':
        return {
          container: 'bg-amber-50 border-amber-200 text-amber-900',
          iconWrap: 'text-amber-600',
          subtext: 'text-amber-800',
          Icon: TrendingUp,
          description: '월 목표 매출의 90% 이상에 도달했습니다.',
        };
      case '목표미달':
        return {
          container: 'bg-red-50 border-red-200 text-red-900',
          iconWrap: 'text-red-600',
          subtext: 'text-red-700',
          Icon: XCircle,
          description: '월 목표 매출의 90% 미만입니다.',
        };
    }
  };

  const currentBarWidth =
    result && result.monthlyTarget > 0
      ? Math.min(100, (result.currentSales / result.monthlyTarget) * 100)
      : result && result.projectedTotal >= result.monthlyTarget
        ? 100
        : 0;

  const additionalBarWidth =
    result && result.monthlyTarget > 0
      ? Math.min(
          100 - currentBarWidth,
          (result.additionalSales / result.monthlyTarget) * 100
        )
      : 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* 필수 상단 제목 줄: 좌측 제목+유형, 우측 끝 제작자 표기 */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <h1 className="text-base sm:text-xl font-bold tracking-tight text-slate-900 whitespace-nowrap truncate">
            월 목표 매출 달성 판정기(C형)
          </h1>
          <span className="text-sm sm:text-base font-medium text-slate-600 whitespace-nowrap shrink-0">
            제작자 : 서지운
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* 입력 패널 */}
          <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="pb-4 border-b border-slate-100">
                <h2 className="text-lg font-semibold text-slate-900">
                  매출 정보 입력
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  단위는 만원 기준으로 입력해 주세요.
                </p>
              </div>

              <form
                onSubmit={handleCalculate}
                noValidate
                className="mt-6 space-y-5"
              >
                <div>
                  <label
                    htmlFor="monthly-target"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    월 목표 매출
                  </label>
                  <div className="flex items-center border border-slate-300 rounded-lg bg-white focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-slate-900/10 transition-shadow">
                    <input
                      id="monthly-target"
                      type="number"
                      step="any"
                      placeholder="예: 5000"
                      value={monthlyTargetInput}
                      onChange={(e) => {
                        setMonthlyTargetInput(e.target.value);
                        if (errorMessage) setErrorMessage('');
                      }}
                      className="w-full px-3.5 py-2.5 text-base font-mono-num text-slate-900 bg-transparent focus:outline-none placeholder:text-slate-400 placeholder:font-sans"
                    />
                    <span className="pr-3.5 text-sm font-medium text-slate-500 whitespace-nowrap shrink-0">
                      만원
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="current-sales"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    현재 달성 매출
                  </label>
                  <div className="flex items-center border border-slate-300 rounded-lg bg-white focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-slate-900/10 transition-shadow">
                    <input
                      id="current-sales"
                      type="number"
                      step="any"
                      placeholder="예: 3200"
                      value={currentSalesInput}
                      onChange={(e) => {
                        setCurrentSalesInput(e.target.value);
                        if (errorMessage) setErrorMessage('');
                      }}
                      className="w-full px-3.5 py-2.5 text-base font-mono-num text-slate-900 bg-transparent focus:outline-none placeholder:text-slate-400 placeholder:font-sans"
                    />
                    <span className="pr-3.5 text-sm font-medium text-slate-500 whitespace-nowrap shrink-0">
                      만원
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="additional-sales"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    추가 계약 매출
                  </label>
                  <div className="flex items-center border border-slate-300 rounded-lg bg-white focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-slate-900/10 transition-shadow">
                    <input
                      id="additional-sales"
                      type="number"
                      step="any"
                      placeholder="예: 1400"
                      value={additionalSalesInput}
                      onChange={(e) => {
                        setAdditionalSalesInput(e.target.value);
                        if (errorMessage) setErrorMessage('');
                      }}
                      className="w-full px-3.5 py-2.5 text-base font-mono-num text-slate-900 bg-transparent focus:outline-none placeholder:text-slate-400 placeholder:font-sans"
                    />
                    <span className="pr-3.5 text-sm font-medium text-slate-500 whitespace-nowrap shrink-0">
                      만원
                    </span>
                  </div>
                </div>

                {errorMessage && (
                  <div
                    role="alert"
                    className="flex items-center gap-2.5 px-3.5 py-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm font-medium"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Calculator className="w-4 h-4 shrink-0" />
                    <span>계산하기</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="입력 초기화"
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" />
                    <span>초기화</span>
                  </button>
                </div>
              </form>
            </div>
          </section>

          {/* 결과 패널 */}
          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
            <div>
              <div className="pb-4 border-b border-slate-100 flex items-center justify-between gap-4">
                <h2 className="text-lg font-semibold text-slate-900">
                  판정 결과
                </h2>
                {result && (
                  <span className="text-sm font-mono-num font-medium text-slate-500 whitespace-nowrap">
                    달성률 {result.achievementRate.toFixed(1)}%
                  </span>
                )}
              </div>

              {!result ? (
                <div className="py-16 flex flex-col items-center justify-center text-center">
                  <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 mb-4">
                    <Calculator className="w-6 h-6" />
                  </div>
                  <p className="text-base font-medium text-slate-700">
                    {errorMessage
                      ? '입력값을 확인한 후 다시 계산해 주세요.'
                      : '매출 금액을 입력하고 계산하기 버튼을 눌러주세요.'}
                  </p>
                  <p className="mt-1.5 text-sm text-slate-500 max-w-sm">
                    예상 총매출과 목표 달성 판정 및 부족분을 즉시 확인할 수
                    있습니다.
                  </p>
                </div>
              ) : (
                <div className="mt-6 space-y-6">
                  {/* 판정 배너 */}
                  {(() => {
                    const style = getVerdictStyle(result.verdict);
                    const StatusIcon = style.Icon;
                    return (
                      <div
                        className={`p-5 rounded-xl border ${style.container} flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
                      >
                        <div className="flex items-start sm:items-center gap-3.5">
                          <StatusIcon
                            className={`w-7 h-7 shrink-0 mt-0.5 sm:mt-0 ${style.iconWrap}`}
                          />
                          <div>
                            <div className="text-xs font-medium opacity-80">
                              목표 달성 판정
                            </div>
                            <div className="text-2xl font-bold tracking-tight mt-0.5">
                              {result.verdict}
                            </div>
                          </div>
                        </div>

                        {result.verdict !== '목표달성' && (
                          <div
                            className={`text-sm sm:text-base font-semibold font-mono-num ${style.subtext}`}
                          >
                            목표까지 {formatAmount(result.shortfall)}만원 부족
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {/* 예상 총매출 강조 */}
                  <div className="pt-2 pb-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <span className="text-sm font-medium text-slate-600">
                      예상 총매출
                    </span>
                    <div className="text-3xl font-bold font-mono-num text-slate-900 tracking-tight">
                      {formatAmount(result.projectedTotal)}만원
                    </div>
                  </div>

                  {/* 달성률 진행 바 */}
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                      <span>목표 대비 달성 현황</span>
                      <span className="font-mono-num">
                        근접 기준 90% ({formatAmount(result.monthlyTarget * 0.9)}만원)
                      </span>
                    </div>
                    <div className="relative h-3 w-full bg-slate-100 rounded-md overflow-hidden border border-slate-200">
                      <div
                        className="absolute inset-y-0 left-0 bg-slate-800 transition-all duration-200"
                        style={{ width: `${currentBarWidth}%` }}
                      />
                      <div
                        className="absolute inset-y-0 bg-blue-600 transition-all duration-200"
                        style={{
                          left: `${currentBarWidth}%`,
                          width: `${additionalBarWidth}%`,
                        }}
                      />
                      <div
                        className="absolute inset-y-0 w-px bg-amber-600/80"
                        style={{ left: '90%' }}
                        aria-hidden="true"
                      />
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-xs bg-slate-800 inline-block" />
                        현재 달성 매출
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 inline-block" />
                        추가 계약 매출
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="w-2.5 h-0.5 bg-amber-600 inline-block" />
                        90% 근접 기준선
                      </span>
                    </div>
                  </div>

                  {/* 세부 내역 표 */}
                  <div className="pt-2 border-t border-slate-100 divide-y divide-slate-100 text-sm">
                    <div className="py-2.5 flex items-center justify-between">
                      <span className="text-slate-600">월 목표 매출</span>
                      <span className="font-mono-num font-semibold text-slate-900">
                        {formatAmount(result.monthlyTarget)}만원
                      </span>
                    </div>
                    <div className="py-2.5 flex items-center justify-between">
                      <span className="text-slate-600">현재 달성 매출</span>
                      <span className="font-mono-num font-medium text-slate-800">
                        {formatAmount(result.currentSales)}만원
                      </span>
                    </div>
                    <div className="py-2.5 flex items-center justify-between">
                      <span className="text-slate-600">추가 계약 매출</span>
                      <span className="font-mono-num font-medium text-blue-700">
                        +{formatAmount(result.additionalSales)}만원
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 판정 기준 안내 */}
            <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
              <span className="font-medium text-slate-700">판정 기준</span>
              <span aria-hidden="true">·</span>
              <span>목표 이상: 목표달성</span>
              <span aria-hidden="true">·</span>
              <span>목표 90% 이상: 목표 근접</span>
              <span aria-hidden="true">·</span>
              <span>90% 미만: 목표미달</span>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
