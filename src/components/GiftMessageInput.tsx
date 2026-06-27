'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { slideFromLeft } from '@/lib/animations';
import { useCart } from '@/context/CartContext';

export function GiftMessageInput({ onConfirm }: { onConfirm?: () => void }) {
  const { giftMessage, setGiftMessage } = useCart();
  const [value, setValue] = useState(giftMessage);

  const handleAdd = () => {
    setGiftMessage(value.trim());
    onConfirm?.();
  };

  const handleSkip = () => {
    onConfirm?.();
  };

  return (
    <motion.div
      {...slideFromLeft}
      className="bg-white border-l-4 border-kapruka-yellow rounded-r-xl p-4 my-1 shadow-sm"
    >
      <div className="flex items-center gap-2 mb-3">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f5c518" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="20 12 20 22 4 22 4 12" />
          <rect x="2" y="7" width="20" height="5" />
          <line x1="12" y1="22" x2="12" y2="7" />
          <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
          <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
        </svg>
        <p className="text-[14px] font-semibold text-kapruka-text">Add a personal gift note?</p>
      </div>

      <textarea
        value={value}
        onChange={e => setValue(e.target.value.slice(0, 150))}
        placeholder="Write a warm message for the recipient..."
        rows={3}
        className="w-full text-[13px] border border-kapruka-border rounded-lg px-3 py-2 resize-none focus:outline-none focus:border-kapruka-purple bg-kapruka-surface placeholder-kapruka-muted transition-colors"
      />
      <div className="flex items-center justify-between mt-2">
        <span className="text-[11px] text-kapruka-muted">{value.length}/150</span>
        <div className="flex gap-2">
          <button
            onClick={handleSkip}
            className="text-[12px] text-kapruka-muted hover:text-kapruka-text px-3 py-1.5 rounded-lg transition-colors"
          >
            Skip
          </button>
          <button
            onClick={handleAdd}
            disabled={!value.trim()}
            className="text-[12px] font-medium bg-kapruka-purple text-white px-4 py-1.5 rounded-lg hover:bg-kapruka-purple-dark disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Add note
          </button>
        </div>
      </div>
    </motion.div>
  );
}
