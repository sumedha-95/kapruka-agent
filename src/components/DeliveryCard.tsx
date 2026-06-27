'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { scaleIn } from '@/lib/animations';

export type DeliveryData = {
  city?: string;
  delivery_date?: string;
  rate?: number;
  available?: boolean;
  perishable?: boolean;
  message?: string;
  estimated_days?: number;
};

export function DeliveryCard({ data }: { data: DeliveryData }) {
  const available = data.available !== false;
  const borderColor = available ? '#3d2a8a' : '#dc2626';

  return (
    <motion.div
      {...scaleIn}
      style={{ borderLeft: `3px solid ${borderColor}` }}
      className="bg-white rounded-r-xl my-1 overflow-hidden shadow-sm"
    >
      <div className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9d94cc" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="3" width="15" height="13" />
            <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
            <circle cx="5.5" cy="18.5" r="2.5" />
            <circle cx="18.5" cy="18.5" r="2.5" />
          </svg>
          <span className="text-[13px] font-medium text-kapruka-text">
            Delivery to{' '}
            <span className="font-semibold">{data.city ?? '—'}</span>
          </span>
          {data.delivery_date && (
            <span className="ml-auto text-[12px] text-kapruka-muted">{data.delivery_date}</span>
          )}
        </div>

        <div className="flex items-center gap-2 mb-3">
          {available ? (
            <span className="flex items-center gap-1.5 text-[12px] font-medium text-success">
              <span className="w-5 h-5 bg-kapruka-purple rounded-full flex items-center justify-center flex-shrink-0">
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="#f5c518" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="2 6 5 9 10 3" />
                </svg>
              </span>
              Available
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-[12px] font-medium text-error">
              <span className="w-5 h-5 bg-error-bg rounded-full flex items-center justify-center flex-shrink-0">
                <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="9" y1="3" x2="3" y2="9" />
                  <line x1="3" y1="3" x2="9" y2="9" />
                </svg>
              </span>
              Not available
            </span>
          )}
        </div>

        {data.rate !== undefined && (
          <p className="text-[14px] font-semibold text-kapruka-purple">
            Rs {data.rate.toLocaleString()} delivery fee
          </p>
        )}

        {data.message && (
          <p className="text-[12px] text-kapruka-text-secondary mt-2 bg-kapruka-purple-light rounded-lg px-3 py-2">
            {data.message}
          </p>
        )}
      </div>

      <AnimatePresence>
        {data.perishable && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="bg-warning-bg border-t border-kapruka-yellow px-4 py-2.5 flex items-start gap-2"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#7c5e00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0 mt-0.5">
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <p className="text-[11px] text-warning font-medium leading-snug">
              This item requires careful handling — confirm your delivery date
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export function DeliveryCardSkeleton() {
  return (
    <motion.div
      className="bg-white rounded-r-xl my-1 overflow-hidden"
      style={{ borderLeft: '3px solid #e5e0f5' }}
      animate={{ opacity: [0.4, 1, 0.4] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
    >
      <div className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <div className="h-3 bg-kapruka-purple-light rounded w-36" />
          <div className="ml-auto h-3 bg-kapruka-purple-light rounded w-20" />
        </div>
        <div className="h-3 bg-kapruka-purple-light rounded w-24" />
        <div className="h-4 bg-kapruka-purple-light rounded w-32" />
      </div>
    </motion.div>
  );
}
