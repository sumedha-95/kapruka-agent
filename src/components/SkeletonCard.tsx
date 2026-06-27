'use client';

import { motion } from 'framer-motion';

export function SkeletonCard() {
  return (
    <motion.div
      className="bg-white rounded-xl border border-kapruka-border overflow-hidden"
      animate={{ opacity: [0.4, 1, 0.4] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
    >
      <div className="h-48 bg-kapruka-purple-light" />
      <div className="p-3 space-y-2">
        <div className="h-3 bg-kapruka-purple-light rounded w-full" />
        <div className="h-3 bg-kapruka-purple-light rounded w-3/4" />
        <div className="h-4 bg-kapruka-purple-light rounded w-1/3 mt-1" />
        <div className="flex gap-1.5 mt-2">
          <div className="flex-1 h-8 bg-kapruka-purple-light rounded-lg" />
          <div className="flex-1 h-8 bg-kapruka-purple-light rounded-lg" />
        </div>
      </div>
    </motion.div>
  );
}
