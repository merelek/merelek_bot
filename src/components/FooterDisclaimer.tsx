import React from 'react';

export const FooterDisclaimer: React.FC = () => {
  return (
    <footer className="mt-10 border-t border-slate-800/80 py-6">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="leading-relaxed">
          Informacja prawna: Aplikacja ma charakter wyłącznie edukacyjno-analityczny i nie stanowi
          rekomendacji inwestycyjnej ani porady finansowej w rozumieniu przepisów prawa.
        </p>
        <p className="font-mono text-slate-500 whitespace-nowrap shrink-0">
          Inwestowanie wiąże się z ryzykiem utraty kapitału.
        </p>
      </div>
    </footer>
  );
};
