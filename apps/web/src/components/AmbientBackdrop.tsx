export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-carbon"
    >
      {/* Top-right Volt Lime ambient glow */}
      <div className="orb-animate-a absolute -right-24 -top-24 h-[460px] w-[460px] rounded-full bg-volt/[0.11] blur-[130px]" />
      {/* Mid-left cool cyan/sky glass refraction glow */}
      <div className="orb-animate-b absolute -left-32 top-[34%] h-[420px] w-[420px] rounded-full bg-sky-400/[0.08] blur-[140px]" />
      {/* Bottom-right warm signal subtle accent */}
      <div className="orb-animate-a absolute -bottom-32 right-[18%] h-[380px] w-[380px] rounded-full bg-signal/[0.07] blur-[140px]" />
      {/* Subtle hairline grid */}
      <div
        className="absolute inset-0 opacity-[0.18]"
        style={{
          backgroundImage:
            'radial-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      />
    </div>
  );
}
