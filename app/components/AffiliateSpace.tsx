"use client";

export default function AffiliateSpace({ className = "" }: { className?: string }) {
  return (
    <div className={`w-full ${className}`}>
      <div className="text-xs text-gray-400 text-center mb-2">PR・おすすめサービス</div>
      {/* アフィリエイトバナーをここに挿入 */}
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="bg-white border border-dashed border-gray-300 rounded-xl flex items-center justify-center text-gray-400 text-sm py-8 min-h-[100px]">
          アフィリエイトバナー (1)
        </div>
        <div className="bg-white border border-dashed border-gray-300 rounded-xl flex items-center justify-center text-gray-400 text-sm py-8 min-h-[100px]">
          アフィリエイトバナー (2)
        </div>
      </div>
    </div>
  );
}
