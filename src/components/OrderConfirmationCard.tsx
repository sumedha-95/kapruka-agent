'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { scaleIn } from '@/lib/animations';
import { useCart } from '@/context/CartContext';

export type OrderData = {
  order_id?: string;
  payment_url?: string;
  amount?: number;
  total?: number;
  items?: Array<{ name: string; quantity: number; price: number }>;
  expires_at?: string;
  message?: string;
};

export function OrderConfirmationCard({ data }: { data: OrderData }) {
  const [timeLeft, setTimeLeft] = useState(60 * 60);
  const { items: cartItems, total: cartTotal } = useCart();

  useEffect(() => {
    if (data.expires_at) {
      const expiry = new Date(data.expires_at).getTime();
      const update = () => setTimeLeft(Math.max(0, Math.floor((expiry - Date.now()) / 1000)));
      update();
      const timer = setInterval(update, 1000);
      return () => clearInterval(timer);
    } else {
      const start = Date.now();
      const timer = setInterval(() => {
        setTimeLeft(Math.max(0, 3600 - Math.floor((Date.now() - start) / 1000)));
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [data.expires_at]);

  const formatTime = (s: number) =>
    `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  const total = data.amount ?? data.total ?? cartTotal;
  const payUrl = data.payment_url;

  // Prefer cart items for display (they have images); fall back to MCP data items
  const displayItems = cartItems.length > 0
    ? cartItems.map(i => ({ name: i.name, quantity: i.quantity, price: i.price, image: i.image }))
    : (data.items ?? []).map(i => ({ name: i.name, quantity: i.quantity, price: i.price, image: '' }));

  const subtotal = displayItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const deliveryFee = total !== undefined && subtotal > 0 && total > subtotal
    ? Math.round(total - subtotal)
    : undefined;

  return (
    <motion.div
      {...scaleIn}
      className="bg-white border border-kapruka-border rounded-2xl overflow-hidden shadow-sm my-1"
    >
      {/* Header */}
      <div className="bg-kapruka-purple px-5 py-4 flex items-center gap-3">
        <div className="w-9 h-9 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
          <svg width="16" height="16" viewBox="0 0 12 12" fill="none" stroke="#f5c518" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="2 6 5 9 10 3" />
          </svg>
        </div>
        <div className="flex-1">
          <p className="font-semibold text-white text-[15px]">Order Confirmed</p>
          {data.order_id && (
            <p className="text-[11px] text-white/60 mt-0.5">Order #{data.order_id}</p>
          )}
        </div>
        {timeLeft > 0 && (
          <div className="text-right flex-shrink-0">
            <p className="text-[10px] text-white/50 uppercase tracking-wide">Expires in</p>
            <p className="text-[16px] font-mono font-bold text-kapruka-yellow leading-tight">
              {formatTime(timeLeft)}
            </p>
          </div>
        )}
      </div>

      {/* Items */}
      {displayItems.length > 0 && (
        <div className="px-5 pt-4 pb-3 space-y-3 border-b border-kapruka-border">
          <p className="text-[11px] font-semibold text-kapruka-muted uppercase tracking-wide">
            Order Items
          </p>
          {displayItems.map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0 bg-kapruka-purple-light">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9d94cc" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 12 20 22 4 22 4 12" />
                      <rect x="2" y="7" width="20" height="5" />
                    </svg>
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-[13px] font-medium text-kapruka-text leading-snug line-clamp-2">
                  {item.name}
                </p>
                <p className="text-[11px] text-kapruka-muted mt-0.5">Qty: {item.quantity}</p>
              </div>
              <p className="text-[14px] font-semibold text-kapruka-text flex-shrink-0">
                Rs {(item.price * item.quantity).toLocaleString()}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Pricing breakdown */}
      <div className="px-5 py-4 space-y-2">
        {subtotal > 0 && displayItems.length > 0 && (
          <div className="flex justify-between text-[13px]">
            <span className="text-kapruka-muted">Subtotal</span>
            <span className="text-kapruka-text">Rs {subtotal.toLocaleString()}</span>
          </div>
        )}
        {deliveryFee !== undefined && (
          <div className="flex justify-between text-[13px]">
            <span className="text-kapruka-muted">Delivery fee</span>
            <span className="text-kapruka-text">Rs {deliveryFee.toLocaleString()}</span>
          </div>
        )}
        {total !== undefined && (
          <div className="flex justify-between items-center pt-2 border-t border-kapruka-border">
            <span className="text-[15px] font-semibold text-kapruka-text">Total</span>
            <span className="text-[22px] font-bold text-kapruka-purple">
              Rs {total.toLocaleString()}
            </span>
          </div>
        )}
      </div>

      {/* Expiry warning */}
      {timeLeft > 0 && (
        <div className="mx-5 mb-4 flex items-center gap-2 bg-warning-bg border border-kapruka-yellow/40 rounded-xl px-3 py-2.5">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7c5e00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <p className="text-[11px] text-warning font-medium">
            Price locked for {formatTime(timeLeft)} — complete payment to secure your order
          </p>
        </div>
      )}

      {data.message && (
        <p className="px-5 pb-3 text-[12px] text-kapruka-muted">{data.message}</p>
      )}

      {/* Pay button */}
      <div className="px-5 pb-5">
        {payUrl ? (
          <a
            href={payUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full bg-kapruka-purple hover:bg-kapruka-purple-dark text-white font-semibold py-3.5 rounded-xl transition-colors text-[15px]"
          >
            Pay Now
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12" />
              <polyline points="12 5 19 12 12 19" />
            </svg>
          </a>
        ) : (
          <div className="text-center py-2 text-[12px] text-kapruka-muted">
            Payment link unavailable
          </div>
        )}
      </div>
    </motion.div>
  );
}
