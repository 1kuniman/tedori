import type { Metadata } from "next";
import SiteLayout from "../components/SiteLayout";

export const metadata: Metadata = {
  title: "運営者情報 | 手取り計算機",
  description: "手取り計算機の運営者情報ページです。",
};

export default function AboutPage() {
  return (
    <SiteLayout>
      <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <h1 className="text-xl font-bold text-gray-900 mb-6">運営者情報</h1>

        <dl className="space-y-4 text-sm">
          <div className="flex flex-col sm:flex-row gap-1 sm:gap-4">
            <dt className="font-semibold text-gray-700 sm:w-32 flex-shrink-0">サイト名</dt>
            <dd className="text-gray-600">手取り計算機</dd>
          </div>
          <div className="flex flex-col sm:flex-row gap-1 sm:gap-4">
            <dt className="font-semibold text-gray-700 sm:w-32 flex-shrink-0">運営者名</dt>
            <dd className="text-gray-600">Kunimoto Ikkei</dd>
          </div>
          <div className="flex flex-col sm:flex-row gap-1 sm:gap-4">
            <dt className="font-semibold text-gray-700 sm:w-32 flex-shrink-0">メール</dt>
            <dd className="text-gray-600"><a href="mailto:dora06290@gmail.com" className="text-emerald-600 hover:underline">dora06290@gmail.com</a></dd>
          </div>
          <div className="flex flex-col sm:flex-row gap-1 sm:gap-4">
            <dt className="font-semibold text-gray-700 sm:w-32 flex-shrink-0">サービス内容</dt>
            <dd className="text-gray-600">無料の手取り・給与計算Webツールの提供</dd>
          </div>
        </dl>

        <hr className="my-6 border-gray-200" />

        <div className="text-sm text-gray-600 space-y-2">
          <p>当サイトは、給与・年収から手取り額を簡単に計算できる無料ツールを提供しています。</p>
          <p>所得税・住民税・社会保険料の計算はブラウザ上で処理され、入力データがサーバーに送信されることはありません。</p>
          <p>本ツールの計算は概算です。正確な税額・保険料については、税理士または社会保険労務士にご相談ください。</p>
        </div>
      </div>
    </SiteLayout>
  );
}
