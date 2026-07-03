export function Footer() {
  return (
    <footer className="w-full bg-cream border-t-4 border-ink py-6 px-4 relative z-10 transition-colors duration-300">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 font-pixel text-[0.55rem] sm:text-[0.6rem] text-ink/80">
        <div className="flex items-center gap-2">
          <img src="/favicon.svg" width={18} height={18} alt="" className="opacity-80" />
          <span>© {new Date().getFullYear()} clav. A cozy pixel place.</span>
        </div>
        <div className="text-center sm:text-right">
          <span>Developed with 💚 by </span>
          <span className="text-meadow-deep font-bold">Priyanka Lingesan</span>
          <span> & </span>
          <span className="text-meadow-deep font-bold">Mohanapriya Kumar</span>
        </div>
      </div>
    </footer>
  );
}
