import Link from "next/link";

const navLinks = [
  { href: "/", label: "ホーム" },
  { href: "/about", label: "運営者情報" },
  { href: "/privacy", label: "プライバシーポリシー" },
  { href: "/contact", label: "お問い合わせ" },
];

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="bg-emerald-600 text-white w-9 h-9 rounded-lg flex items-center justify-center text-lg flex-shrink-0">💴</div>
              <div>
                <div className="text-lg font-bold text-gray-900 leading-tight group-hover:text-emerald-600 transition-colors">手取り計算機</div>
                <div className="text-xs text-gray-500">年収・月収から手取りを無料計算</div>
              </div>
            </Link>
            <nav className="flex gap-4 text-sm text-gray-600 flex-wrap">
              {navLinks.map((l) => (
                <Link key={l.href} href={l.href} className="hover:text-emerald-600 transition-colors">{l.label}</Link>
              ))}
            </nav>
          </div>
        </div>
      </header>
      <main className="flex-1 max-w-3xl mx-auto w-full px-4 py-8 sm:py-10">{children}</main>
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-4xl mx-auto px-4 py-5">
          <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-500 mb-3">
            {navLinks.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-emerald-600 transition-colors">{l.label}</Link>
            ))}
          </div>
          <p className="text-center text-xs text-gray-400 mb-1">※ 本ツールの計算結果は概算です。正確な金額は税理士・社会保険労務士にご相談ください。</p>
          <p className="text-center text-sm text-gray-500">&copy; {new Date().getFullYear()} 手取り計算機</p>
        </div>
      </footer>
    </div>
  );
}
