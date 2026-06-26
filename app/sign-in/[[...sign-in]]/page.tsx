import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center bg-[#020617] relative overflow-hidden px-4">
      {/* Stars background overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-purple-950/20 to-slate-950 pointer-events-none" />

      {/* Orbit effect */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full border border-blue-500/10 pointer-events-none animate-[spin_120s_linear_infinite]" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full border border-purple-500/5 pointer-events-none animate-[spin_180s_linear_infinite]" />

      <div className="relative z-10 w-full max-w-md flex flex-col items-center gap-6">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center h-10 w-10">
            <svg viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-blue-400">
              <circle cx="14" cy="14" r="12" stroke="rgba(59, 130, 246, 0.4)" strokeWidth="1.5" strokeDasharray="4 2"/>
              <circle cx="14" cy="14" r="8" stroke="rgba(139, 92, 246, 0.6)" strokeWidth="1.5"/>
              <circle cx="14" cy="14" r="4" fill="#3B82F6" className="animate-pulse"/>
              <circle cx="14" cy="2" r="1.5" fill="#8B5CF6"/>
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-[0.15em] text-white leading-none font-display">
              ZENITH
            </span>
            <span className="text-[8px] tracking-[0.3em] text-white/50 uppercase leading-none mt-0.5">
              THE CELESTIAL EYE
            </span>
          </div>
        </div>

        {/* Clerk Sign In Card Container */}
        <div className="w-full bg-slate-900/40 backdrop-blur-xl border border-white/10 rounded-2xl p-1 shadow-2xl flex items-center justify-center">
          <SignIn 
            appearance={{
              elements: {
                rootBox: "w-full",
                card: "bg-transparent shadow-none border-none",
                headerTitle: "text-white font-bold",
                headerSubtitle: "text-slate-400",
                socialButtonsBlockButton: "bg-slate-800 border-white/10 hover:bg-slate-700 text-white",
                dividerLine: "bg-white/10",
                dividerText: "text-slate-500",
                formFieldLabel: "text-slate-300",
                formFieldInput: "bg-slate-950/50 border-white/10 text-white focus:border-blue-500",
                formButtonPrimary: "bg-blue-600 hover:bg-blue-500 text-white font-semibold shadow-lg shadow-blue-500/20",
                footerActionLink: "text-blue-400 hover:text-blue-300",
                identityPreviewText: "text-white",
                identityPreviewEditButtonIcon: "text-blue-400",
              },
            }}
          />
        </div>
      </div>
    </div>
  );
}
