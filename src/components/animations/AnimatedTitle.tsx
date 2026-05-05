import { motion } from 'framer-motion';
import { memo } from 'react';

interface AnimatedTitleProps {
  text: string;
  className?: string;
  delay?: number;
}

export const AnimatedTitle = memo(function AnimatedTitle({ text, className = '', delay = 0 }: AnimatedTitleProps) {
  return (
    <motion.h1
      className={`font-bold bg-gradient-mining bg-clip-text text-transparent ${className}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: delay / 1000 }}
    >
      {text}
      <motion.span
        className="inline-block w-0.5 h-8 bg-primary ml-1 hidden sm:inline-block"
        animate={{ opacity: [1, 0] }}
        transition={{ repeat: Infinity, duration: 1 }}
      />
    </motion.h1>
  );
});

interface FadeInSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}

export const FadeInSection = memo(function FadeInSection({ children, className = '', delay = 0 }: FadeInSectionProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay }}
    >
      {children}
    </motion.div>
  );
});

interface SlideInProps {
  children: React.ReactNode;
  direction?: 'left' | 'right' | 'up' | 'down';
  className?: string;
  delay?: number;
}

export const SlideIn = memo(function SlideIn({ children, direction = 'up', className = '', delay = 0 }: SlideInProps) {
  const directions = {
    left: { x: -50, y: 0 },
    right: { x: 50, y: 0 },
    up: { x: 0, y: 50 },
    down: { x: 0, y: -50 }
  };

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...directions[direction] }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.5, delay }}
    >
      {children}
    </motion.div>
  );
});

interface HoverCardProps {
  children: React.ReactNode;
  className?: string;
}

export const HoverCard = memo(function HoverCard({ children, className = '' }: HoverCardProps) {
  return (
    <motion.div
      className={className}
      whileHover={{ scale: 1.02, y: -5 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
});