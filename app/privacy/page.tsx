import type { Metadata } from "next";
import SiteLayout from "../components/SiteLayout";

export const metadata: Metadata = {
  title: "プライバシーポリシー | 手取り計算機",
  description: "手取り計算機のプライバシーポリシーページです。",
};

export default function PrivacyPage() {
  return (
    <SiteLayout>
      <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <h1 className="text-xl font-bold text-gray-900 mb-6">プライバシーポリシー</h1>
        <p className="text-sm text-gray-500 mb-6">最終更新日：2025年1月1日</p>

        <div className="space-y-6 text-sm text-gray-600">
          <section>
            <h2 className="text-base font-bold text-gray-800 mb-2">1. 個人情報の収集について</h2>
            <p>当サイト（手取り計算機）では、お問い合わせフォームを通じてお名前・メールアドレス・お問い合わせ内容を収集する場合があります。収集した個人情報は、お問い合わせへの返答のみに使用し、第三者への提供は行いません。</p>
          </section>
          <section>
            <h2 className="text-base font-bold text-gray-800 mb-2">2. 計算データについて</h2>
            <p>本ツールに入力された年収・年齢などのデータはすべてブラウザ上で処理されます。サーバーに送信・保存されることはありません。</p>
          </section>
          <section>
            <h2 className="text-base font-bold text-gray-800 mb-2">3. Cookieおよびアクセス解析について</h2>
            <p>当サイトでは、Google Analyticsを使用してアクセス情報を収集しています。収集される情報は個人を特定するものではありません。詳細は<a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-emerald-600 hover:underline">Googleのプライバシーポリシー</a>をご参照ください。</p>
          </section>
          <section>
            <h2 className="text-base font-bold text-gray-800 mb-2">4. 広告・アフィリエイトについて</h2>
            <p>当サイトでは、Google AdSenseおよびアフィリエイトプログラムを利用しています。これらのサービスはCookieを使用して広告を表示します。詳細は各サービスのプライバシーポリシーをご確認ください。</p>
          </section>
          <section>
            <h2 className="text-base font-bold text-gray-800 mb-2">5. 免責事項</h2>
            <p>本ツールの計算結果は概算であり、実際の税額・保険料とは異なる場合があります。正確な金額については税理士・社会保険労務士にご相談ください。当サイトの利用によって生じたいかなる損害についても、運営者は責任を負いません。</p>
          </section>
          <section>
            <h2 className="text-base font-bold text-gray-800 mb-2">6. プライバシーポリシーの変更</h2>
            <p>本プライバシーポリシーは、必要に応じて予告なく変更される場合があります。変更後のポリシーは本ページに掲載した時点で効力を生じます。</p>
          </section>
          <section>
            <h2 className="text-base font-bold text-gray-800 mb-2">7. お問い合わせ</h2>
            <p>プライバシーポリシーに関するお問い合わせは、<a href="/contact" className="text-emerald-600 hover:underline">お問い合わせページ</a>よりご連絡ください。</p>
          </section>
        </div>
      </div>
    </SiteLayout>
  );
}
