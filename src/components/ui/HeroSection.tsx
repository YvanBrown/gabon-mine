import React from "react";

interface HeroSectionProps {
  title: string;
  subtitle?: string;
  gradientColors?: string; // Tailwind classes for bg-gradient
  children?: React.ReactNode;
  className?: string;
}

/**
 * Reusable Hero Section with customizable gradient and content.
 */
export const HeroSection: React.FC<HeroSectionProps> = ({
  title,
  subtitle,
  gradientColors = "bg-gradient-to-r from-black via-gray-900 to-orange-600",
  children,
  className = "",
}) => {
  return (
    <section
      className={`relative overflow-hidden w-full py-16 md:py-24 ${gradientColors} ${className}`}
      style={{ minHeight: "min(60vh, 480px)", maxHeight: "700px" }}
    >
      {/* Radial glow effect */}
      <div className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center">
        <div className="w-[600px] h-[400px] md:w-[900px] md:h-[600px] rounded-full bg-orange-400/20 blur-3xl opacity-60 absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />
      </div>
      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white mb-6 drop-shadow-xl animate-fade-in">
          {title}
        </h1>
        {subtitle && (
          <p className="text-lg sm:text-xl text-orange-100 mb-8 max-w-2xl mx-auto animate-fade-in delay-100">
            {subtitle}
          </p>
        )}
        {children}
      </div>
      {/* Animations */}
      <style>{`
        @keyframes fadeIn {
          0% { opacity: 0; transform: translateY(32px); }
          100% { opacity: 1; transform: none; }
        }
        .animate-fade-in {
          animation: fadeIn 1.2s cubic-bezier(.39,.575,.565,1) both;
        }
      `}</style>
    </section>
  );
};
