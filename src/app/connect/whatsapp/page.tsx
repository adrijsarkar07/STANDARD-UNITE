import Link from "next/link";
import Logo from "@/components/brand/logo";

export default function WhatsAppChatPage() {
  return (
    <div className="min-h-screen bg-[#ECE5DD] flex flex-col items-center justify-center p-3 sm:p-6 font-sans">
      {/* Smartphone Mockup Frame */}
      <div className="w-full max-w-md bg-white rounded-3xl overflow-hidden shadow-2xl border-4 border-slate-800 flex flex-col h-[740px]">
        {/* WhatsApp Green Header */}
        <header className="bg-[#075E54] text-white p-3.5 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <Link href="/" className="text-white text-lg font-bold">
              ←
            </Link>
            <div className="w-10 h-10 rounded-full bg-white p-1 flex items-center justify-center">
              <Logo variant="icon" width={32} height={32} className="rounded-full" />
            </div>
            <div>
              <h1 className="font-bold text-sm leading-tight flex items-center gap-1.5">
                <span>Unite Mart</span>
                <span className="text-[10px] bg-[#25D366] text-white px-1 rounded-full font-bold">✓</span>
              </h1>
              <p className="text-[11px] text-emerald-100">Standard Unite Assistant • Official Business</p>
            </div>
          </div>

          <span className="px-2 py-0.5 rounded text-[10px] bg-white/20 text-white font-mono font-semibold">
            MOCK MODE
          </span>
        </header>

        {/* WhatsApp Chat Body */}
        <main className="flex-1 bg-[#E5DDD5] p-4 overflow-y-auto space-y-3 bg-opacity-80">
          <div className="text-center my-1">
            <span className="bg-[#D1EBE7] text-[#075E54] text-[10px] px-2.5 py-1 rounded-full shadow-2xs font-medium">
              🔒 End-to-end encrypted • Meta Cloud API
            </span>
          </div>

          {/* User message */}
          <div className="flex justify-end">
            <div className="bg-[#DCF8C6] text-[#303030] text-xs p-3 rounded-xl rounded-tr-none max-w-[80%] shadow-2xs space-y-1">
              <p>Hi Standard Unite, please reserve the Puma Smashic Retro sneakers (UK 8) for store pickup in Indore.</p>
              <div className="text-[9px] text-gray-500 text-right">10:32 AM ✓✓</div>
            </div>
          </div>

          {/* Bot reply with Reservation confirmation and CTA */}
          <div className="flex justify-start">
            <div className="bg-white text-[#303030] text-xs p-3.5 rounded-xl rounded-tl-none max-w-[88%] shadow-sm space-y-2.5 border border-black/5">
              <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
                <Logo variant="icon" width={20} height={20} className="rounded" />
                <span className="font-bold text-[#075E54] text-xs">Standard Unite Confirmation</span>
              </div>

              <p className="leading-relaxed">
                🎉 <strong>Reservation Confirmed!</strong> Your 48-hour in-store hold is active.
              </p>

              <div className="bg-[#F0F2F5] p-2.5 rounded-lg space-y-1 text-[11px]">
                <p><strong>Item:</strong> Puma Smashic Retro Sneakers (UK 8)</p>
                <p><strong>Price:</strong> ₹1,999 (Pay at Store)</p>
                <p><strong>Store:</strong> Zudio, Phoenix Citadel Indore</p>
                <p><strong>Pickup PIN:</strong> <span className="font-mono font-bold text-[#075E54] text-xs bg-emerald-100 px-1.5 py-0.5 rounded">UM-IND-8492</span></p>
                <p><strong>Expires:</strong> In 48 hours</p>
              </div>

              {/* WhatsApp Interactive Button: Continue in App */}
              <div className="pt-1">
                <Link
                  href="/?handoff=wa&token=jwt_mock_token_8492"
                  className="w-full block text-center py-2.5 px-4 bg-[#25D366] hover:bg-[#1EBE5D] text-white font-bold text-xs rounded-lg shadow-sm transition"
                >
                  📲 Continue in App (View Pass &amp; QR)
                </Link>
                <p className="text-[10px] text-gray-500 text-center mt-1.5">
                  Tap to open Unite Mart with your reserved item attached
                </p>
              </div>

              <div className="text-[9px] text-gray-400 text-right">10:33 AM</div>
            </div>
          </div>
        </main>

        {/* WhatsApp Footer */}
        <footer className="bg-[#F0F0F0] p-2.5 border-t border-gray-300 flex items-center gap-2">
          <input
            type="text"
            placeholder="Type a message..."
            disabled
            className="flex-1 bg-white border border-gray-300 rounded-full px-4 py-2 text-xs text-gray-500"
          />
          <div className="w-8 h-8 rounded-full bg-[#075E54] text-white flex items-center justify-center text-xs">
            🎤
          </div>
        </footer>
      </div>
    </div>
  );
}
