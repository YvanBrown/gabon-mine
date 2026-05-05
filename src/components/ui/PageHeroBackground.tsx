import React from "react";

interface PageHeroBackgroundProps {
  image: string;
  children: React.ReactNode;
  className?: string;
  overlayClassName?: string;
  imageClassName?: string;
  contentClassName?: string;
  imageAlt?: string;
}

/**
 * Reusable background hero component for immersive page headers.
 * Handles background image, dark overlay, fade-in, and responsiveness.
 */
export const PageHeroBackground: React.FC<PageHeroBackgroundProps> = ({
  image,
  children,
  className = "",
  overlayClassName = "",
  imageClassName = "",
  contentClassName = "",
  imageAlt = "Fond institutionnel",
}) => {
  return (
    <section
      className={`odg-hero-shell ${className}`}
    >
      <img
        src={image}
        alt={imageAlt}
        loading="lazy"
        className={`odg-hero-image ${imageClassName}`}
      />
      <div
        className={`odg-hero-overlay ${overlayClassName}`}
        aria-hidden="true"
      />
      <div className="odg-hero-pattern" aria-hidden="true" />
      <div className={`odg-hero-content ${contentClassName}`}>
        {children}
      </div>
    </section>
  );
};
