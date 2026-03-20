"use client";

import { useState, useMemo } from "react";

// ─────────────────────────────────────────────────────────
// 税・保険料計算ロジック
// ─────────────────────────────────────────────────────────

/** 給与所得控除（2020年度〜） */
function calcKyuyoKojo(income: number): number {
  if (income <= 1_625_000) return 550_000;
  if (income <= 1_800_000) return Math.floor(income * 0.4) - 100_000;
  if (income <= 3_600_000) return Math.floor(income * 0.3) + 80_000;
  if (income <= 6_600_000) return Math.floor(income * 0.2) + 440_000;
  if (income <= 8_500_000) return Math.floor(income * 0.1) + 1_100_000;
  return 1_950_000;
}

/** 社会保険料（協会けんぽ・東京、2024年度概算） */
function calcShakaiHoken(income: number, age: number): {
  kenko: number; nenkin: number; koyo: number; kaigo: number; total: number;
} {
  // 標準報酬月額ベースで概算（年収÷12）
  const monthly = income / 12;
  const kenko = Math.round(monthly * 0.0499) * 12;        // 健康保険 4.99%
  const nenkin = Math.round(monthly * 0.0915) * 12;       // 厚生年金 9.15%
  const koyo = Math.round(monthly * 0.006) * 12;          // 雇用保険 0.6%
  const kaigo = age >= 40 ? Math.round(monthly * 0.0091) * 12 : 0; // 介護保険 0.91%（40歳以上）
  return { kenko, nenkin, koyo, kaigo, total: kenko + nenkin + koyo + kaigo };
}

/** 所得税（超過累進課税） */
function calcShotokuZei(taxableIncome: number): number {
  if (taxableIncome <= 0) return 0;
  const brackets = [
    { limit: 1_950_000,  rate: 0.05, deduct: 0 },
    { limit: 3_300_000,  rate: 0.10, deduct: 97_500 },
    { limit: 6_950_000,  rate: 0.20, deduct: 427_500 },
    { limit: 9_000_000,  rate: 0.23, deduct: 636_000 },
    { limit: 18_000_000, rate: 0.33, deduct: 1_536_000 },
    { limit: 40_000_000, rate: 0.40, deduct: 2_796_000 },
    { limit: Infinity,   rate: 0.45, deduct: 4_796_000 },
  ];
  for (const b of brackets) {
    if (taxableIncome <= b.limit) {
      return Math.floor(taxableIncome * b.rate - b.deduct);
    }
  }
  return 0;
}

interface TaxResult {
  grossAnnual: number;
  shakaihoken: ReturnType<typeof calcShakaiHoken>;
  kyuyoKojo: number;
  kisoKojo: number;
  fuyoKojo: number;
  taxableIncome: number;      // 所得税課税所得
  shotokuZei: number;         // 所得税
  fukkoZei: number;           // 復興特別所得税
  juminzei: number;           // 住民税
  totalTax: number;           // 税金合計
  tedoriAnnual: number;       // 手取り年収
  tedoriMonthly: number;      // 手取り月収
  effectiveRate: number;      // 実質負担率
}

function calcAll(grossAnnual: number, age: number, fuyo: number): TaxResult {
  const shakaihoken = calcShakaiHoken(grossAnnual, age);
  const kyuyoKojo = calcKyuyoKojo(grossAnnual);
  const kisoKojo = 480_000;                         // 基礎控除
  const fuyoKojo = fuyo * 380_000;                  // 扶養控除（一般）

  // 給与所得 = 収入 - 給与所得控除
  const kyuyoShotoku = Math.max(0, grossAnnual - kyuyoKojo);

  // 課税所得（所得税用）= 給与所得 - 各種控除
  const taxableIncome = Math.max(
    0,
    kyuyoShotoku - kisoKojo - shakaihoken.total - fuyoKojo
  );

  const shotokuZei = Math.max(0, calcShotokuZei(taxableIncome));
  const fukkoZei = Math.round(shotokuZei * 0.021);  // 復興特別所得税 2.1%

  // 住民税課税所得（住民税基礎控除43万）
  const juminTaxable = Math.max(
    0,
    kyuyoShotoku - 430_000 - shakaihoken.total - fuyoKojo
  );
  const juminzei = Math.round(juminTaxable * 0.10) + 5_000; // 所得割10% + 均等割5,000円

  const totalTax = shotokuZei + fukkoZei + juminzei;
  const tedoriAnnual = grossAnnual - shakaihoken.total - totalTax;
  const tedoriMonthly = Math.round(tedoriAnnual / 12);
  const effectiveRate = grossAnnual > 0
    ? Math.round(((shakaihoken.total + totalTax) / grossAnnual) * 1000) / 10
    : 0;

  return {
    grossAnnual, shakaihoken, kyuyoKojo, kisoKojo, fuyoKojo,
    taxableIncome, shotokuZei, fukkoZei, juminzei, totalTax,
    tedoriAnnual, tedoriMonthly, effectiveRate,
  };
}

// ─────────────────────────────────────────────────────────
// フォーマット
// ─────────────────────────────────────────────────────────
function yen(n: number): string {
  return `¥${Math.max(0, n).toLocaleString()}`;
}
function man(n: number): string {
  return `${Math.round(n / 10_000).toLocaleString()}万円`;
}

// ─────────────────────────────────────────────────────────
// 早見表データ
// ─────────────────────────────────────────────────────────
const TABLE_INCOMES = [200, 300, 400, 500, 600, 700, 800, 1000, 1200, 1500];

// ─────────────────────────────────────────────────────────
// タブ
// ─────────────────────────────────────────────────────────
type Tab = "calc" | "table" | "sim";

// ─────────────────────────────────────────────────────────
// 結果行コンポーネント
// ─────────────────────────────────────────────────────────
function Row({ label, value, sub, accent }: { label: string; value: string; sub?: string; accent?: boolean }) {
  return (
    <div className={`flex items-center justify-between py-2.5 border-b border-gray-100 last:border-0 ${accent ? "font-bold" : ""}`}>
      <span className={`text-sm ${accent ? "text-gray-900" : "text-gray-600"}`}>{label}</span>
      <div className="text-right">
        <span className={`text-sm tabular-nums ${accent ? "text-emerald-700 text-base" : "text-gray-700"}`}>{value}</span>
        {sub && <span className="text-xs text-gray-400 ml-1.5">{sub}</span>}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// メイン計算タブ
// ─────────────────────────────────────────────────────────
function CalcTab() {
  const [inputMode, setInputMode] = useState<"annual" | "monthly">("annual");
  const [inputVal, setInputVal] = useState("500");
  const [age, setAge] = useState("35");
  const [fuyo, setFuyo] = useState("0");

  const gross = useMemo(() => {
    const v = parseFloat(inputVal) * 10_000;
    return inputMode === "monthly" ? v * 12 : v;
  }, [inputVal, inputMode, ]);

  const result = useMemo(() =>
    calcAll(gross, parseInt(age) || 35, parseInt(fuyo) || 0),
    [gross, age, fuyo]
  );

  const isValid = !isNaN(gross) && gross > 0;

  return (
    <div className="space-y-5">
      {/* 入力 */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-gray-700">収入を入力</h2>

        {/* 年収/月収切り替え */}
        <div>
          <div className="flex rounded-lg overflow-hidden border border-gray-300 w-fit mb-3">
            {(["annual", "monthly"] as const).map((m) => (
              <button key={m} onClick={() => setInputMode(m)}
                className={`px-4 py-2 text-sm font-semibold transition-colors ${inputMode === m ? "bg-emerald-600 text-white" : "bg-white text-gray-600 hover:bg-gray-50"}`}>
                {m === "annual" ? "年収" : "月収"}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <input
              type="number" min={0} step={10} value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2.5 text-lg font-bold w-36 focus:outline-none focus:ring-2 focus:ring-emerald-400 tabular-nums"
            />
            <span className="text-gray-600 font-medium">万円 / {inputMode === "annual" ? "年" : "月"}</span>
          </div>
          {inputMode === "monthly" && isValid && (
            <p className="text-xs text-gray-400 mt-1">年収換算: {man(gross)}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">年齢</label>
            <div className="flex items-center gap-2">
              <input type="number" min={18} max={70} value={age} onChange={(e) => setAge(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2.5 text-base w-20 focus:outline-none focus:ring-2 focus:ring-emerald-400" />
              <span className="text-gray-600 text-sm">歳</span>
            </div>
            <p className="text-xs text-gray-400 mt-1">40歳以上は介護保険あり</p>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">扶養家族数</label>
            <div className="flex items-center gap-2">
              <input type="number" min={0} max={10} value={fuyo} onChange={(e) => setFuyo(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2.5 text-base w-20 focus:outline-none focus:ring-2 focus:ring-emerald-400" />
              <span className="text-gray-600 text-sm">人</span>
            </div>
          </div>
        </div>
      </div>

      {/* 結果 */}
      {isValid && (
        <>
          {/* 手取りサマリー */}
          <div className="bg-emerald-600 rounded-2xl p-5 text-white shadow-sm">
            <p className="text-sm opacity-80 mb-1">推定手取り額</p>
            <p className="text-4xl font-bold tabular-nums">{man(result.tedoriAnnual)}<span className="text-lg font-normal ml-1">/ 年</span></p>
            <p className="text-xl font-semibold tabular-nums mt-1 opacity-90">{yen(result.tedoriMonthly)}<span className="text-sm font-normal ml-1">/ 月（概算）</span></p>
            <div className="mt-3 pt-3 border-t border-emerald-500 flex gap-4 text-sm opacity-80">
              <span>実質負担率 <strong className="text-white">{result.effectiveRate}%</strong></span>
              <span>手取り率 <strong className="text-white">{(100 - result.effectiveRate).toFixed(1)}%</strong></span>
            </div>
          </div>

          {/* 内訳 */}
          <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
            <h3 className="text-sm font-bold text-gray-700 mb-3">計算内訳</h3>
            <Row label="額面年収" value={yen(result.grossAnnual)} accent />
            <div className="mt-2 mb-1 text-xs font-semibold text-gray-400 uppercase tracking-wide">社会保険料</div>
            <Row label="　健康保険料" value={yen(result.shakaihoken.kenko)} />
            <Row label="　厚生年金保険料" value={yen(result.shakaihoken.nenkin)} />
            <Row label="　雇用保険料" value={yen(result.shakaihoken.koyo)} />
            {result.shakaihoken.kaigo > 0 && (
              <Row label="　介護保険料" value={yen(result.shakaihoken.kaigo)} />
            )}
            <Row label="　社会保険料 計" value={yen(result.shakaihoken.total)} accent />
            <div className="mt-2 mb-1 text-xs font-semibold text-gray-400 uppercase tracking-wide">税金</div>
            <Row label="　所得税" value={yen(result.shotokuZei)} sub={`課税所得 ${man(result.taxableIncome)}`} />
            <Row label="　復興特別所得税" value={yen(result.fukkoZei)} />
            <Row label="　住民税（概算）" value={yen(result.juminzei)} />
            <Row label="　税金 計" value={yen(result.totalTax)} accent />
            <div className="mt-3 pt-3 border-t-2 border-emerald-200">
              <Row label="手取り年収" value={yen(result.tedoriAnnual)} accent />
              <Row label="手取り月収（÷12）" value={yen(result.tedoriMonthly)} accent />
            </div>
          </div>

          {/* 控除の説明 */}
          <div className="bg-gray-50 rounded-xl p-4 text-xs text-gray-500 space-y-1">
            <p>• 給与所得控除: {yen(result.kyuyoKojo)}　基礎控除: {yen(result.kisoKojo)}{result.fuyoKojo > 0 ? `　扶養控除: ${yen(result.fuyoKojo)}` : ""}</p>
            <p>• 協会けんぽ（東京）2024年度の保険料率を使用しています</p>
            <p>• 本計算は概算です。実際の金額は勤務先・加入保険等により異なります</p>
          </div>
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// 年収別早見表
// ─────────────────────────────────────────────────────────
function TableTab() {
  const [age, setAge] = useState("35");
  const ageNum = parseInt(age) || 35;

  const rows = TABLE_INCOMES.map((m) => {
    const gross = m * 10_000;
    const r = calcAll(gross, ageNum, 0);
    return { gross: m, r };
  });

  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <label className="text-sm font-medium text-gray-700">年齢</label>
          <div className="flex items-center gap-2">
            <input type="number" min={18} max={70} value={age} onChange={(e) => setAge(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-20 focus:outline-none focus:ring-2 focus:ring-emerald-400" />
            <span className="text-gray-600 text-sm">歳（扶養なし）</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-left px-3 py-2.5 font-semibold text-gray-700">年収</th>
                <th className="text-right px-3 py-2.5 font-semibold text-gray-700">手取り/年</th>
                <th className="text-right px-3 py-2.5 font-semibold text-gray-700">手取り/月</th>
                <th className="text-right px-3 py-2.5 font-semibold text-gray-700 hidden sm:table-cell">社保</th>
                <th className="text-right px-3 py-2.5 font-semibold text-gray-700 hidden sm:table-cell">税金</th>
                <th className="text-right px-3 py-2.5 font-semibold text-gray-700">負担率</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ gross, r }) => (
                <tr key={gross} className="border-b border-gray-100 hover:bg-emerald-50 transition-colors">
                  <td className="px-3 py-2.5 font-medium text-gray-800">{gross}万</td>
                  <td className="px-3 py-2.5 text-right font-bold text-emerald-700 tabular-nums">{man(r.tedoriAnnual)}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-gray-700">{Math.round(r.tedoriMonthly / 10_000)}万</td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-gray-500 hidden sm:table-cell">{man(r.shakaihoken.total)}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-gray-500 hidden sm:table-cell">{man(r.totalTax)}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-gray-600">{r.effectiveRate}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-gray-400 mt-3">※ 扶養なし・協会けんぽ（東京）・2024年度概算</p>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// 転職シミュレーション
// ─────────────────────────────────────────────────────────
function SimTab() {
  const [currentVal, setCurrentVal] = useState("400");
  const [nextVal, setNextVal] = useState("500");
  const [age, setAge] = useState("35");
  const [fuyo, setFuyo] = useState("0");

  const ageNum = parseInt(age) || 35;
  const fuyoNum = parseInt(fuyo) || 0;
  const current = calcAll(parseFloat(currentVal) * 10_000, ageNum, fuyoNum);
  const next = calcAll(parseFloat(nextVal) * 10_000, ageNum, fuyoNum);

  const diffAnnual = next.tedoriAnnual - current.tedoriAnnual;
  const diffMonthly = next.tedoriMonthly - current.tedoriMonthly;
  const isUp = diffAnnual >= 0;

  return (
    <div className="space-y-4">
      <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm space-y-4">
        <h2 className="text-sm font-bold text-gray-700">転職前後の年収を入力</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">現在の年収</label>
            <div className="flex items-center gap-1.5">
              <input type="number" min={0} step={10} value={currentVal} onChange={(e) => setCurrentVal(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2.5 text-base w-24 focus:outline-none focus:ring-2 focus:ring-emerald-400 tabular-nums font-bold" />
              <span className="text-gray-600 text-sm">万円</span>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">転職後の年収</label>
            <div className="flex items-center gap-1.5">
              <input type="number" min={0} step={10} value={nextVal} onChange={(e) => setNextVal(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2.5 text-base w-24 focus:outline-none focus:ring-2 focus:ring-emerald-400 tabular-nums font-bold" />
              <span className="text-gray-600 text-sm">万円</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">年齢</label>
            <div className="flex items-center gap-2">
              <input type="number" min={18} max={70} value={age} onChange={(e) => setAge(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2.5 text-base w-20 focus:outline-none focus:ring-2 focus:ring-emerald-400" />
              <span className="text-gray-600 text-sm">歳</span>
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">扶養家族数</label>
            <div className="flex items-center gap-2">
              <input type="number" min={0} max={10} value={fuyo} onChange={(e) => setFuyo(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2.5 text-base w-20 focus:outline-none focus:ring-2 focus:ring-emerald-400" />
              <span className="text-gray-600 text-sm">人</span>
            </div>
          </div>
        </div>
      </div>

      {/* 差額ハイライト */}
      <div className={`rounded-2xl p-5 text-white shadow-sm ${isUp ? "bg-emerald-600" : "bg-orange-500"}`}>
        <p className="text-sm opacity-80 mb-1">手取りの変化</p>
        <p className="text-3xl font-bold tabular-nums">
          {isUp ? "+" : ""}{man(diffAnnual)}<span className="text-lg font-normal ml-1">/ 年</span>
        </p>
        <p className="text-lg font-semibold tabular-nums mt-0.5 opacity-90">
          {isUp ? "+" : ""}{yen(diffMonthly)}<span className="text-sm font-normal ml-1">/ 月</span>
        </p>
      </div>

      {/* 比較表 */}
      <div className="bg-white border border-gray-200 rounded-2xl p-5 shadow-sm">
        <div className="grid grid-cols-3 gap-2 text-sm mb-3">
          <div />
          <div className="text-center font-semibold text-gray-600">現在</div>
          <div className="text-center font-semibold text-emerald-700">転職後</div>
        </div>
        {[
          { label: "額面年収",   cur: man(current.grossAnnual),          nxt: man(next.grossAnnual) },
          { label: "社会保険料", cur: man(current.shakaihoken.total),    nxt: man(next.shakaihoken.total) },
          { label: "税金合計",   cur: man(current.totalTax),             nxt: man(next.totalTax) },
          { label: "手取り/年",  cur: man(current.tedoriAnnual),         nxt: man(next.tedoriAnnual) },
          { label: "手取り/月",  cur: yen(current.tedoriMonthly),        nxt: yen(next.tedoriMonthly) },
          { label: "実質負担率", cur: `${current.effectiveRate}%`,       nxt: `${next.effectiveRate}%` },
        ].map(({ label, cur, nxt }) => (
          <div key={label} className="grid grid-cols-3 gap-2 py-2.5 border-b border-gray-100 last:border-0 text-sm">
            <span className="text-gray-600">{label}</span>
            <span className="text-right tabular-nums text-gray-700">{cur}</span>
            <span className="text-right tabular-nums font-semibold text-emerald-700">{nxt}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────
// メインコンポーネント
// ─────────────────────────────────────────────────────────
const TABS: { key: Tab; label: string }[] = [
  { key: "calc",  label: "手取り計算" },
  { key: "table", label: "年収別早見表" },
  { key: "sim",   label: "転職シミュレーション" },
];

export default function TedoriCalculator() {
  const [tab, setTab] = useState<Tab>("calc");

  return (
    <div className="w-full max-w-xl mx-auto space-y-4">
      {/* タブ */}
      <div className="bg-white border border-gray-200 rounded-2xl p-1.5 shadow-sm">
        <div className="grid grid-cols-3 gap-1">
          {TABS.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`py-2 px-1 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                tab === t.key
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
              }`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "calc"  && <CalcTab />}
      {tab === "table" && <TableTab />}
      {tab === "sim"   && <SimTab />}
    </div>
  );
}
