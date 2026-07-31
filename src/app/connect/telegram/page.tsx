import Link from "next/link";
import Logo from "@/components/brand/logo";

export default function TelegramChatPage() {
  return (
    <div className="min-h-screen bg-[#0E1621] flex flex-col items-center justify-center p-3 sm:p-6 font-sans">
      <div className="w-full max-w-md bg-[#17212B] rounded-3xl overflow-hidden shadow-2xl border border-slate-700 flex flex-col h-[740px] text-white">
        {/* Telegram Header */}
        <header className="bg-[#242F3D] p-3.5 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-white text-lg font-bold">
              ←
            </Link>
            <div className="w-10 h-10 rounded-full bg-white p-1 flex items-center justify-center">
              <Logo variant="icon" width={32} height={32} className="rounded-full" />
            </div>
            <div>
              <h1 className="font-bold text-sm leading-tight flex items-center gap-1.5 text-white">
                <span>Unite Mart Bot</span>
                <span className="text-[10px] bg-[#0088cc] text-white px-1 rounded-full font-bold">✓</span>
              </h1>
              <p className="text-[11px] text-slate-300">@UniteMartBot • Standard Unite</p>
            </div>
          </div>

          <span className="px-2 py-0.5 rounded text-[10px] bg-white/10 text-slate-200 font-mono font-semibold">
            TELEGRAM API MOCK
          </span>
        </header>

        {/* Telegram Chat Body */}
        <main className="flex-1 bg-[#0E1621] p-4 overflow-y-auto space-y-3">
          <div className="text-center my-1">
            <span className="bg-[#242F3D] text-slate-300 text-[10px] px-2.5 py-1 rounded-full font-medium">
              🤖 Telegram Bot API Webhook Active
            </span>
          </div>

          <div className="flex justify-end">
            <div className="bg-[#2B5278] text-white text-xs p-3 rounded-xl rounded-tr-none max-w-[80%] space-y-1">
              <p>/reserve Puma Smashic Retro Sneakers</p>
              <div className="text-[9px] text-slate-300 text-right">10:35 AM</div>
            </div>
          </div>

          <div className="flex justify-start">
            <div className="bg-[#182533] text-white text-xs p-3.5 rounded-xl rounded-tl-none max-w-[88%] space-y-2.5 border border-slate-700">
              <div className="flex items-center gap-2 border-b border-slate-700 pb-2">
                <Logo variant="icon" width={20} height={20} className="rounded" />
                <span className="font-bold text-[#54A9EB] text-xs">Standard Unite</span>
              </div>

              <p>
                ✅ Reserved! Your item is ready at <strong>Zudio, Phoenix Citadel Indore</strong>.
              </p>

              <div className="bg-[#242F3D] p-2.5 rounded-lg space-y-1 text-[11px]">
                <p><strong>Pickup PIN:</strong> <span className="font-mono font-bold text-yellow-300">UM-IND-8492</span></p>
                <p><strong>Fitting Room:</strong> Room 3 (Held for 48h)</p>
              </div>

              {/* Inline Web App Buttons */}
              <div className="space-y-1.5 pt-1">
                <Link
                  href="/?handoff=tg&token=jwt_mock_tg_8492"
                  className="w-full block text-center py-2 px-3 bg-[#54A9EB] hover:bg-[#4398DA] text-white font-bold text-xs rounded-lg transition"
                >
                  🚀 Open in Unite Mart Web App
                </Link>
                <Link
                  href="/compare"
                  className="w-full block text-center py-1.5 px-3 bg-[#242F3D] hover:bg-[#2C3848] text-slate-200 font-semibold text-xs rounded-lg transition"
                >
                  ⚖️ Compare Similar Sneakers
                </Link>
              </div>
            </div>
          </div>
        </main>

        <footer className="bg-[#17212B] p-2.5 border-t border-slate-700 flex items-center gap-2">
          <input
            type="text"
            placeholder="Write a message..."
            disabled
            className="flex-1 bg-[#242F3D] border border-slate-600 rounded-full px-4 py-2 text-xs text-slate-300"
          />
        </footer>
      </div>
    </div>
  );
}
