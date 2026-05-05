import { motion } from 'framer-motion';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-slate-950/90 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-3 px-4 py-5 text-center sm:flex-row sm:text-left">
        <div className="text-sm text-slate-300">
          Contact:{' '}
          <a
            href="tel:+241077674121"
            className="font-semibold text-amber-300 transition-colors hover:text-amber-200"
          >
            077 67 41 21
          </a>
        </div>

        <motion.p
          className="text-xs text-slate-400 sm:text-sm"
          initial={{ opacity: 0, y: 4 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.45 }}
        >
          (c) {currentYear} OGOOUE DIGITAL GOLD. Tous droits reserves.
        </motion.p>
      </div>
    </footer>
  );
}
