'use client';

import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { drawerSlide } from '@/lib/animations';
import { useCart } from '@/context/CartContext';
import { GiftMessageInput } from './GiftMessageInput';

export function CartButton() {
  const { itemCount, setIsOpen } = useCart();
  const prevCountRef = useRef(itemCount);
  const [bounce, setBounce] = useState(false);

  useEffect(() => {
    if (itemCount > prevCountRef.current) {
      setBounce(true);
      const t = setTimeout(() => setBounce(false), 600);
      return () => clearTimeout(t);
    }
    prevCountRef.current = itemCount;
  }, [itemCount]);

  return (
    <motion.div
      className="fixed bottom-20 right-4 z-40"
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      animate={bounce ? { scale: [1, 1.2, 1] } : { scale: 1 }}
      transition={bounce ? { type: 'tween', duration: 0.4, ease: 'easeInOut' } : { duration: 0 }}
    >
      <button
        onClick={() => setIsOpen(true)}
        aria-label="Open cart"
        className="relative w-12 h-12 bg-kapruka-purple rounded-full flex items-center justify-center shadow-xl"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="9" cy="21" r="1" />
          <circle cx="20" cy="21" r="1" />
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
        </svg>
        {itemCount > 0 && (
          <span className="absolute -top-1 -right-1 w-[18px] h-[18px] bg-kapruka-yellow text-kapruka-text text-[10px] font-semibold rounded-full flex items-center justify-center leading-none">
            {itemCount > 9 ? '9+' : itemCount}
          </span>
        )}
      </button>
    </motion.div>
  );
}

export function CartDrawer({
  onClose,
  onCheckout,
}: {
  onClose: () => void;
  onCheckout: () => void;
}) {
  const { items, total, itemCount, updateQty, removeItem, giftMessage } = useCart();
  const [showGift, setShowGift] = useState(false);

  return (
    <>
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.4 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 bg-black z-40"
        onClick={onClose}
      />

      {/* Drawer */}
      <motion.div
        {...drawerSlide}
        className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-[380px] bg-white shadow-2xl flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-kapruka-border">
          <div className="flex items-center gap-2">
            <h2 className="font-semibold text-kapruka-text text-[16px]">Your cart</h2>
            <span className="text-[11px] font-medium text-kapruka-purple bg-kapruka-purple-light border border-kapruka-border-strong px-2 py-0.5 rounded-full">
              {itemCount} {itemCount === 1 ? 'item' : 'items'}
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-kapruka-muted hover:text-kapruka-text transition-colors p-1 -mr-1"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center pb-10">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#c5bff5" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mb-4">
                <circle cx="9" cy="21" r="1" />
                <circle cx="20" cy="21" r="1" />
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              </svg>
              <p className="text-kapruka-text font-medium text-[14px]">Your cart is empty</p>
              <p className="text-kapruka-muted text-[12px] mt-1">Start shopping with Buddy</p>
            </div>
          ) : (
            <AnimatePresence initial={false}>
              {items.map(item => (
                <motion.div
                  key={item.productId}
                  layout
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex gap-3 bg-kapruka-surface rounded-xl p-3 border border-kapruka-border mb-3"
                >
                  <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0 bg-kapruka-purple-light">
                    {item.image ? (
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" loading="lazy" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9d94cc" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 12 20 22 4 22 4 12" />
                          <rect x="2" y="7" width="20" height="5" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-kapruka-text line-clamp-2 leading-snug">
                      {item.name}
                    </p>
                    <p className="text-[12px] text-kapruka-text-secondary mt-0.5">
                      Rs {item.price.toLocaleString()}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5">
                      <button
                        onClick={() => updateQty(item.productId, item.quantity - 1)}
                        className="w-6 h-6 rounded border border-kapruka-border text-kapruka-text-secondary text-sm flex items-center justify-center hover:bg-kapruka-purple-light transition-colors"
                      >
                        −
                      </button>
                      <span className="text-[13px] font-semibold text-kapruka-text w-4 text-center">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQty(item.productId, item.quantity + 1)}
                        className="w-6 h-6 rounded border border-kapruka-border text-kapruka-text-secondary text-sm flex items-center justify-center hover:bg-kapruka-purple-light transition-colors"
                      >
                        +
                      </button>
                      <button
                        onClick={() => removeItem(item.productId)}
                        className="ml-auto text-kapruka-muted hover:text-error transition-colors"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-kapruka-border px-5 py-4 space-y-3 bg-white">
            <button
              onClick={() => setShowGift(v => !v)}
              className="flex items-center gap-2 w-full text-[13px] text-kapruka-text-secondary hover:text-kapruka-text transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f5c518" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 12 20 22 4 22 4 12" />
                <rect x="2" y="7" width="20" height="5" />
                <line x1="12" y1="22" x2="12" y2="7" />
                <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
                <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
              </svg>
              <span className="flex-1 text-left truncate">
                {giftMessage ? `Gift note: "${giftMessage.slice(0, 30)}..."` : 'Add a gift message?'}
              </span>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform ${showGift ? 'rotate-180' : ''}`}>
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            <AnimatePresence>
              {showGift && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <GiftMessageInput onConfirm={() => setShowGift(false)} />
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center justify-between py-1">
              <span className="text-[13px] text-kapruka-muted">Subtotal</span>
              <span className="text-[18px] font-semibold text-kapruka-purple">
                Rs {total.toLocaleString()}
              </span>
            </div>

            <motion.button
              onClick={onCheckout}
              animate={items.length > 0 ? { scale: [1, 1.02, 1] } : {}}
              transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
              className="w-full h-12 bg-kapruka-purple hover:bg-kapruka-purple-dark text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 text-[14px]"
            >
              Continue to Payment
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </motion.button>
          </div>
        )}
      </motion.div>
    </>
  );
}
