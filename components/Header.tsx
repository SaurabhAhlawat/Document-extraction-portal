export default function Header() {
  return (
    <header className="retro-header border-b-4 border-retro-green-800 bg-retro-green-100 px-6 py-4 shadow-[inset_0_-4px_0_rgba(13,53,24,0.15)]">
      <h1 className="font-mono text-xl font-bold uppercase tracking-[0.35em] text-retro-green-900 drop-shadow-[1px_1px_0_rgba(195,230,203,0.9)] md:text-2xl">
        Atlas Document Processor
      </h1>
      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.5em] text-retro-green-600">
        Upload · Process · Analyze
      </p>
    </header>
  );
}
