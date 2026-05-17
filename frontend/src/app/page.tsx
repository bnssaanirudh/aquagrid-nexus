import Link from 'next/link';

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[#0B0F19] text-[#00F0FF] font-mono relative overflow-hidden flex flex-col items-center justify-center crt-scanline">
      {/* Dynamic Grid Background */}
      <div className="absolute inset-0 z-0 pointer-events-none"
           style={{
             backgroundImage: 'linear-gradient(rgba(0,240,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,240,255,0.05) 1px, transparent 1px)',
             backgroundSize: '40px 40px',
             backgroundPosition: 'center center'
           }}
      />
      
      {/* Glitch Overlay Effect */}
      <div className="absolute inset-0 z-0 pointer-events-none bg-gradient-to-b from-transparent via-[#00F0FF]/5 to-transparent animate-pulse" />

      <div className="relative z-10 text-center flex flex-col items-center max-w-4xl px-4">
        {/* Top small text */}
        <div className="text-[#00FF87] text-xs uppercase tracking-[0.4em] mb-4 drop-shadow-[0_0_8px_rgba(0,255,135,0.8)]">
          Autonomous Infrastructure Intelligence
        </div>
        
        {/* Main Title */}
        <h1 className="text-6xl md:text-8xl font-bold uppercase tracking-widest mb-6" style={{ fontFamily: 'var(--font-jetbrains-mono)' }}>
          AquaGrid <span className="text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.8)]">Nexus</span>
        </h1>
        
        {/* Description */}
        <p className="text-[#00F0FF]/70 text-sm md:text-base leading-relaxed mb-12 max-w-2xl border-l-2 border-[#00F0FF] pl-4 text-left">
          A proactive, agentic climate-adaptive digital twin platform. 
          Real-time telemetry ingestion, localized climate stress modeling, and 
          autonomous anomaly mitigation engineered for the critical infrastructure of tomorrow.
        </p>
        
        {/* Access Button */}
        <Link href="/dashboard">
          <button className="group relative px-8 py-4 bg-transparent text-[#00F0FF] uppercase tracking-widest font-bold text-lg overflow-hidden transition-all hover:text-[#0B0F19] cursor-pointer">
            <span className="absolute inset-0 bg-[#00F0FF] transform -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out z-0"></span>
            <span className="absolute inset-0 border-2 border-[#00F0FF] z-10"></span>
            <span className="relative z-20 flex items-center gap-3">
              INITIALIZE COMMAND LINK 
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7"></path></svg>
            </span>
          </button>
        </Link>

        {/* Footer Stats */}
        <div className="mt-20 grid grid-cols-3 gap-12 text-center text-xs uppercase tracking-widest border-t border-[#00F0FF]/20 pt-8 w-full">
          <div>
            <div className="text-[#00F0FF]/50 mb-1">Status</div>
            <div className="text-[#00FF87]">ONLINE</div>
          </div>
          <div>
            <div className="text-[#00F0FF]/50 mb-1">Nodes Managed</div>
            <div>4,812 Active</div>
          </div>
          <div>
            <div className="text-[#00F0FF]/50 mb-1">Agentic AI</div>
            <div className="text-[#FFB300] animate-pulse">ARMED</div>
          </div>
        </div>
      </div>
    </main>
  );
}
