"use client";

export default function AdSpace({ label = "スポンサー", className = "" }: { label?: string; className?: string }) {
  return (
    <div className={`w-full ${className}`}>
      <div className="text-xs text-gray-400 text-center mb-1">{label}</div>
      <div className="w-full bg-gray-100 border border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-400 text-sm py-6 min-h-[90px]">
        広告スペース (レスポンシブ)
      </div>
    </div>
  );
}
