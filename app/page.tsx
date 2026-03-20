import SiteLayout from "./components/SiteLayout";
import TedoriCalculator from "./components/TedoriCalculator";
import AdSpace from "./components/AdSpace";
import AffiliateSpace from "./components/AffiliateSpace";

export default function Home() {
  return (
    <SiteLayout>
      <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">手取り計算機</h1>
          <p className="text-gray-500 text-sm sm:text-base">額面年収・月収から所得税・住民税・社会保険料を自動計算</p>
        </div>

        <AdSpace className="mb-2" />

        <TedoriCalculator />

        {/* アフィリエイトバナー */}
        <AffiliateSpace className="mt-4" />

        <AdSpace className="mt-2" />

        {/* 解説 */}
        <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
          <h2 className="text-base font-bold text-gray-800 mb-3">手取りとは？</h2>
          <div className="text-sm text-gray-600 space-y-2">
            <p>手取りとは、額面の給与から各種税金・社会保険料を差し引いた実際に受け取れる金額です。</p>
            <p>主な控除項目：<strong>健康保険料</strong>・<strong>厚生年金保険料</strong>・<strong>雇用保険料</strong>・<strong>所得税</strong>・<strong>住民税</strong>（40歳以上は介護保険も）</p>
            <p>一般的に手取りは額面の<strong>75〜80%</strong>程度になります。年収が上がるほど税率が高くなるため手取り率は下がります。</p>
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}
