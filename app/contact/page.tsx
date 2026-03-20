import type { Metadata } from "next";
import SiteLayout from "../components/SiteLayout";
import ContactForm from "../components/ContactForm";

export const metadata: Metadata = {
  title: "お問い合わせ | 手取り計算機",
  description: "手取り計算機へのお問い合わせページです。",
};

export default function ContactPage() {
  return (
    <SiteLayout>
      <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 shadow-sm">
        <h1 className="text-xl font-bold text-gray-900 mb-2">お問い合わせ</h1>
        <p className="text-sm text-gray-500 mb-6">ご質問・ご意見・不具合報告などはこちらからお送りください。</p>
        <ContactForm />
      </div>
    </SiteLayout>
  );
}
