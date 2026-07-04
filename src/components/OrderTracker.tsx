'use client';

import { motion, AnimatePresence } from 'framer-motion';

export type TrackerData = {
  order_id?: string;
  status?: string;
  estimated_delivery?: string;
  tracking_info?: string;
  updated_at?: string;
};

const STEPS = [
  { key: 'placed',    label: 'Placed' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'packed',    label: 'Packed' },
  { key: 'shipped',   label: 'On the way' },
  { key: 'delivered', label: 'Delivered' },
] as const;

function isCancelledStatus(status: string): boolean {
  return /cancel|refund|reject|fail|void/i.test(status);
}

function getStepIndex(status: string): number {
  const s = status.toLowerCase();
  if (s.includes('deliver'))                                        return 4;
  if (s.includes('ship') || s.includes('transit') || s.includes('dispatch')) return 3;
  if (s.includes('pack'))                                           return 2;
  if (s.includes('confirm') || s.includes('process') || s.includes('accept')) return 1;
  return 0;
}

// ─── Illustrations ──────────────────────────────────────────────────────────

/** Order placed — receipt with pulsing check badge */
function PlacedIllustration() {
  return (
    <svg viewBox="0 0 200 120" className="w-full h-full" aria-hidden="true">
      {/* Receipt */}
      <motion.rect x="65" y="12" width="70" height="85" rx="5"
        fill="#f5f3ff" stroke="#c5bff5" strokeWidth="1.5"
        initial={{ scaleY: 0, opacity: 0 }} animate={{ scaleY: 1, opacity: 1 }}
        transition={{ duration: 0.35 }}
        style={{ transformOrigin: '100px 54px' }}
      />
      {[28, 42, 56, 70].map((y, i) => (
        <motion.rect key={y} x="77" y={y} width={i === 0 ? 46 : i === 3 ? 26 : 36} height="5" rx="2.5" fill="#c5bff5"
          initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
          transition={{ duration: 0.25, delay: 0.28 + i * 0.07 }}
          style={{ transformOrigin: '77px ' + (y + 2.5) + 'px' }}
        />
      ))}
      <motion.rect x="77" y="82" width="22" height="8" rx="3" fill="#3d2a8a"
        initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
        transition={{ duration: 0.2, delay: 0.58 }}
        style={{ transformOrigin: '77px 86px' }}
      />

      {/* Check badge */}
      <motion.circle cx="143" cy="30" r="0" fill="#3d2a8a"
        animate={{ r: 18 }}
        transition={{ type: 'spring', stiffness: 280, damping: 18, delay: 0.5 }}
        style={{ transformOrigin: '143px 30px' }}
      />
      <motion.path d="M135 30 l6 6 l10 -10"
        stroke="#f5c518" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 0.35, delay: 0.75 }}
      />
      {/* Pulse ring */}
      <motion.circle cx="143" cy="30" r="18" fill="none" stroke="#3d2a8a" strokeWidth="2"
        animate={{ r: [18, 32], opacity: [0.45, 0] }}
        transition={{ duration: 1.4, repeat: Infinity, delay: 1.1, ease: 'easeOut' }}
      />
    </svg>
  );
}

/** Order confirmed — document with animated checkmark path */
function ConfirmedIllustration() {
  return (
    <svg viewBox="0 0 200 120" className="w-full h-full" aria-hidden="true">
      <rect x="58" y="8" width="84" height="104" rx="6" fill="#f5f3ff" stroke="#c5bff5" strokeWidth="1.5" />
      <rect x="58" y="8" width="84" height="30" rx="6" fill="#3d2a8a" />
      <rect x="58" y="26" width="84" height="12" fill="#3d2a8a" />
      <rect x="72" y="16" width="56" height="5" rx="2.5" fill="rgba(255,255,255,0.5)" />

      {[46, 58, 70, 82].map((y, i) => (
        <motion.rect key={y} x="70" y={y} width={i % 2 === 0 ? 60 : 42} height="5" rx="2.5" fill="#c5bff5"
          initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
          transition={{ duration: 0.22, delay: 0.1 + i * 0.06 }}
          style={{ transformOrigin: '70px ' + (y + 2.5) + 'px' }}
        />
      ))}

      {/* Big check circle */}
      <motion.circle cx="100" cy="105" r="0" fill="#3d2a8a"
        animate={{ r: 16 }}
        transition={{ type: 'spring', stiffness: 280, damping: 18, delay: 0.4 }}
        style={{ transformOrigin: '100px 105px' }}
      />
      <motion.path d="M92 105 l6 6 l12 -12"
        stroke="#f5c518" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 0.4, delay: 0.7 }}
      />
    </svg>
  );
}

/** Order packed — box that bounces with sparkles */
function PackedIllustration() {
  const sparkles = [
    { x: 36, y: 42 }, { x: 164, y: 38 },
    { x: 160, y: 70 }, { x: 40, y: 72 },
  ];
  return (
    <svg viewBox="0 0 200 120" className="w-full h-full" aria-hidden="true">
      {/* Sparkles (outside bounce group) */}
      {sparkles.map((p, i) => (
        <motion.g key={i} style={{ transformOrigin: `${p.x}px ${p.y}px` }}
          initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 0.9 }}
          transition={{ duration: 0.3, delay: 0.7 + i * 0.1 }}
        >
          <line x1={p.x - 6} y1={p.y} x2={p.x + 6} y2={p.y} stroke="#f5c518" strokeWidth="2" strokeLinecap="round" />
          <line x1={p.x} y1={p.y - 6} x2={p.x} y2={p.y + 6} stroke="#f5c518" strokeWidth="2" strokeLinecap="round" />
          <line x1={p.x - 4} y1={p.y - 4} x2={p.x + 4} y2={p.y + 4} stroke="#f5c518" strokeWidth="1.5" strokeLinecap="round" />
          <line x1={p.x + 4} y1={p.y - 4} x2={p.x - 4} y2={p.y + 4} stroke="#f5c518" strokeWidth="1.5" strokeLinecap="round" />
        </motion.g>
      ))}

      {/* Bouncing box group */}
      <motion.g
        animate={{ y: [0, -8, 0, -4, 0] }}
        transition={{ duration: 1.7, delay: 1.0, repeat: Infinity, repeatDelay: 1.6, ease: 'easeInOut' }}
      >
        {/* Lid — drops down from above */}
        <motion.g
          initial={{ y: -28, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 250, damping: 22, delay: 0.2 }}
        >
          <polygon points="50,55 100,38 150,55" fill="#2e1f6e" />
          {/* Tape on lid */}
          <motion.rect x="86" y="44" width="28" height="9" rx="2.5" fill="#f5c518"
            initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
            transition={{ duration: 0.25, delay: 0.55 }}
            style={{ transformOrigin: '100px 48px' }}
          />
        </motion.g>

        {/* Box body */}
        <motion.rect x="50" y="55" width="100" height="58" rx="4" fill="#3d2a8a"
          initial={{ scaleY: 0, opacity: 0 }} animate={{ scaleY: 1, opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          style={{ transformOrigin: '100px 113px' }}
        />
        {/* Centre seam */}
        <line x1="100" y1="55" x2="100" y2="113" stroke="rgba(255,255,255,0.12)" strokeWidth="1.5" />
        {/* Horizontal tape band */}
        <rect x="86" y="77" width="28" height="9" rx="2.5" fill="rgba(245,197,24,0.22)" />
      </motion.g>
    </svg>
  );
}

/** Order shipped — delivery truck with spinning wheels + motion lines */
function ShippedIllustration() {
  // Wheel spoke helper — renders 4 lines through a center point
  function Spokes({ cx, cy }: { cx: number; cy: number }) {
    const r = 9;
    return (
      <motion.g style={{ transformOrigin: `${cx}px ${cy}px` }}
        animate={{ rotate: 360 }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
      >
        <line x1={cx}     y1={cy - r} x2={cx}     y2={cy + r} stroke="#c5bff5" strokeWidth="2.5" strokeLinecap="round" />
        <line x1={cx - r} y1={cy}     x2={cx + r} y2={cy}     stroke="#c5bff5" strokeWidth="2.5" strokeLinecap="round" />
        <line x1={cx - r * 0.7} y1={cy - r * 0.7} x2={cx + r * 0.7} y2={cy + r * 0.7} stroke="#c5bff5" strokeWidth="1.5" strokeLinecap="round" />
        <line x1={cx + r * 0.7} y1={cy - r * 0.7} x2={cx - r * 0.7} y2={cy + r * 0.7} stroke="#c5bff5" strokeWidth="1.5" strokeLinecap="round" />
      </motion.g>
    );
  }

  return (
    <svg viewBox="0 0 240 120" className="w-full h-full" aria-hidden="true">
      {/* Road */}
      <rect x="0" y="110" width="240" height="6" rx="3" fill="#e5e0f5" />
      {[0, 55, 110, 165, 210].map(x => (
        <rect key={x} x={x} y="112" width="32" height="2" rx="1" fill="white" opacity="0.55" />
      ))}

      {/* Motion lines — stream leftward */}
      {[44, 57, 68].map((y, i) => (
        <motion.line key={i}
          x1="6" y1={y} x2="40" y2={y}
          stroke="#c5bff5" strokeWidth={2.2 - i * 0.35} strokeLinecap="round"
          animate={{ x: [0, -20, 0], opacity: [0.8, 0, 0.8] }}
          transition={{ duration: 0.72, repeat: Infinity, delay: i * 0.16, ease: 'easeInOut' }}
        />
      ))}

      {/* Truck (bobs vertically) */}
      <motion.g
        animate={{ y: [0, -2.5, 0, -1.5, 0] }}
        transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
      >
        {/* Cargo body */}
        <rect x="38" y="28" width="112" height="68" rx="4" fill="#3d2a8a" />
        {/* Top highlight edge */}
        <rect x="38" y="28" width="112" height="5" rx="2" fill="#2e1f6e" />
        {/* Label panel */}
        <rect x="52" y="44" width="84" height="30" rx="3" fill="rgba(255,255,255,0.09)" />
        {/* K monogram */}
        <text x="94" y="65" fill="#f5c518" fontSize="16" fontWeight="bold"
          fontFamily="Arial, sans-serif" textAnchor="middle">K</text>

        {/* Cab */}
        <rect x="150" y="40" width="56" height="56" rx="6" fill="#2e1f6e" />
        {/* Windshield */}
        <rect x="158" y="48" width="36" height="30" rx="3" fill="rgba(173,216,255,0.65)" />
        {/* Windshield glare */}
        <line x1="162" y1="52" x2="157" y2="66" stroke="white" strokeWidth="1.5" strokeOpacity="0.45" strokeLinecap="round" />
        {/* Headlight */}
        <rect x="200" y="70" width="5" height="10" rx="2.5" fill="#f5c518" opacity="0.8" />
        {/* Exhaust pipe */}
        <rect x="194" y="28" width="6" height="16" rx="3" fill="#1a1225" />

        {/* Rear wheel */}
        <circle cx="72" cy="96" r="14" fill="#1a1225" />
        <circle cx="72" cy="96" r="9"  fill="#2e1f6e" />
        <circle cx="72" cy="96" r="3"  fill="#f5c518" />
        <Spokes cx={72} cy={96} />

        {/* Front wheel */}
        <circle cx="168" cy="96" r="14" fill="#1a1225" />
        <circle cx="168" cy="96" r="9"  fill="#2e1f6e" />
        <circle cx="168" cy="96" r="3"  fill="#f5c518" />
        <Spokes cx={168} cy={96} />
      </motion.g>

      {/* Exhaust puffs */}
      {[0, 1, 2].map(i => (
        <motion.circle key={i} cx="197" cy="30" r="3" fill="#d8d0f5"
          animate={{ cy: [30, 20, 8], r: [3, 5, 1], opacity: [0.75, 0.38, 0] }}
          transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.32, ease: 'easeOut' }}
        />
      ))}
    </svg>
  );
}

/** Order delivered — house + gift package + confetti */
function DeliveredIllustration() {
  const confetti = [
    { x: 16, y: 32, c: '#f5c518' }, { x: 30, y: 58, c: '#3d2a8a' },
    { x: 178, y: 26, c: '#f5c518' }, { x: 185, y: 58, c: '#3d2a8a' },
    { x: 156, y: 14, c: '#f5c518' }, { x: 20, y: 80, c: '#3d2a8a' },
    { x: 170, y: 78, c: '#f5c518' }, { x: 46, y: 18, c: '#3d2a8a' },
  ];
  return (
    <svg viewBox="0 0 200 120" className="w-full h-full" aria-hidden="true">
      {/* Confetti dots */}
      {confetti.map((d, i) => (
        <motion.circle key={i} cx={d.x} cy={d.y} r={4} fill={d.c}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 1.4, 1], opacity: [0, 1, 0.8], y: [0, -10, -5] }}
          transition={{ duration: 0.45, delay: 0.85 + i * 0.08, repeat: Infinity, repeatDelay: 2.5 }}
          style={{ transformOrigin: `${d.x}px ${d.y}px` }}
        />
      ))}

      {/* Roof */}
      <motion.polygon points="100,8 166,58 34,58" fill="#3d2a8a"
        initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      />
      {/* Chimney */}
      <rect x="128" y="18" width="11" height="22" fill="#2e1f6e" />

      {/* House body */}
      <motion.rect x="44" y="58" width="112" height="58" fill="#2e1f6e"
        initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        style={{ transformOrigin: '100px 116px' }}
      />

      {/* Window */}
      <rect x="52" y="67" width="26" height="20" rx="2" fill="rgba(173,216,255,0.45)" />
      <line x1="65" y1="67" x2="65" y2="87" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" />
      <line x1="52" y1="77" x2="78" y2="77" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2" />

      {/* Door */}
      <rect x="84" y="80" width="32" height="36" rx="3" fill="#3d2a8a" />
      <rect x="84" y="80" width="32" height="7" rx="3" fill="#4a34a0" />
      <circle cx="113" cy="98" r="3" fill="#f5c518" />

      {/* Gift package */}
      <motion.g style={{ transformOrigin: '158px 104px' }}
        initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 310, damping: 22, delay: 0.6 }}
      >
        <rect x="143" y="90" width="30" height="26" rx="3" fill="#f5c518" />
        <line x1="158" y1="90" x2="158" y2="116" stroke="rgba(61,42,138,0.35)" strokeWidth="1.5" />
        <line x1="143" y1="103" x2="173" y2="103" stroke="rgba(61,42,138,0.35)" strokeWidth="1.5" />
        {/* Bow loops */}
        <ellipse cx="154" cy="88" rx="5" ry="3.5" fill="#3d2a8a" />
        <ellipse cx="162" cy="88" rx="5" ry="3.5" fill="#3d2a8a" />
        <circle cx="158" cy="88" r="3" fill="#f5c518" />
      </motion.g>
    </svg>
  );
}

/** Order cancelled — greyed receipt with a red cross badge */
function CancelledIllustration() {
  return (
    <svg viewBox="0 0 200 120" className="w-full h-full" aria-hidden="true">
      {/* Receipt, muted */}
      <motion.rect x="65" y="12" width="70" height="85" rx="5"
        fill="#f7f7fa" stroke="#dcdae6" strokeWidth="1.5"
        initial={{ scaleY: 0, opacity: 0 }} animate={{ scaleY: 1, opacity: 1 }}
        transition={{ duration: 0.35 }}
        style={{ transformOrigin: '100px 54px' }}
      />
      {[28, 42, 56, 70].map((y, i) => (
        <motion.rect key={y} x="77" y={y} width={i === 0 ? 46 : i === 3 ? 26 : 36} height="5" rx="2.5" fill="#dcdae6"
          initial={{ scaleX: 0 }} animate={{ scaleX: 1 }}
          transition={{ duration: 0.25, delay: 0.28 + i * 0.07 }}
          style={{ transformOrigin: '77px ' + (y + 2.5) + 'px' }}
        />
      ))}
      {/* Strikethrough over the receipt */}
      <motion.line x1="72" y1="54" x2="128" y2="54" stroke="#b9b6c9" strokeWidth="2.5" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 0.3, delay: 0.55 }}
      />

      {/* Cross badge */}
      <motion.circle cx="143" cy="30" r="0" fill="#dc2626"
        animate={{ r: 18 }}
        transition={{ type: 'spring', stiffness: 280, damping: 18, delay: 0.5 }}
        style={{ transformOrigin: '143px 30px' }}
      />
      <motion.path d="M137 24 l12 12 M149 24 l-12 12"
        stroke="white" strokeWidth="2.5" fill="none" strokeLinecap="round"
        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
        transition={{ duration: 0.35, delay: 0.75 }}
      />
    </svg>
  );
}

// ─── Hero section ────────────────────────────────────────────────────────────

const HERO_META = [
  { title: 'Order Placed!',       sub: "We've got it — reviewing your order now" },
  { title: 'Order Confirmed!',    sub: 'Confirmed and queued for packing' },
  { title: 'Getting Packed!',     sub: 'Your items are being carefully packed' },
  { title: 'Out for Delivery!',   sub: 'Your order is on its way to you' },
  { title: 'Delivered!',          sub: 'Your order has arrived — enjoy!' },
];

function StatusHero({ step }: { step: number }) {
  const illustrations = [
    <PlacedIllustration    key="placed" />,
    <ConfirmedIllustration key="confirmed" />,
    <PackedIllustration    key="packed" />,
    <ShippedIllustration   key="shipped" />,
    <DeliveredIllustration key="delivered" />,
  ];
  const meta = HERO_META[Math.min(step, 4)];

  return (
    <AnimatePresence mode="wait">
      <motion.div key={step}
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.94 }}
        transition={{ duration: 0.28 }}
        className="flex flex-col items-center pb-4 border-b border-kapruka-border"
      >
        <div className="w-full h-[140px]">
          {illustrations[step]}
        </div>
        <p className="text-[17px] font-semibold text-kapruka-text mt-1">{meta.title}</p>
        <p className="text-[12px] text-kapruka-muted mt-0.5 text-center leading-snug max-w-[240px]">{meta.sub}</p>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────

export function OrderTracker({ data }: { data: TrackerData }) {
  const cancelled = data.status ? isCancelledStatus(data.status) : false;
  const currentStep = data.status ? getStepIndex(data.status) : 0;

  if (cancelled) {
    return (
      <div className="bg-white border border-kapruka-border rounded-2xl overflow-hidden shadow-sm my-1">
        <div className="px-4 pt-4 pb-4">
          <div className="flex items-center justify-between mb-3">
            <p className="font-semibold text-kapruka-text text-[14px]">Order Status</p>
            {data.order_id && (
              <p className="text-[11px] text-kapruka-muted bg-kapruka-purple-light px-2.5 py-0.5 rounded-full border border-kapruka-border">
                #{data.order_id}
              </p>
            )}
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.28 }}
            className="flex flex-col items-center"
          >
            <div className="w-full h-[140px]">
              <CancelledIllustration />
            </div>
            <p className="text-[17px] font-semibold text-kapruka-text mt-1">Order Cancelled</p>
            <p className="text-[12px] text-kapruka-muted mt-0.5 text-center leading-snug max-w-[260px]">
              This order was cancelled and won&apos;t be delivered. Ask me anytime and I&apos;ll help you reorder in seconds.
            </p>
          </motion.div>
          {data.tracking_info && (
            <p className="text-[11px] text-kapruka-muted text-center mt-3 pt-3 border-t border-kapruka-border">{data.tracking_info}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-kapruka-border rounded-2xl overflow-hidden shadow-sm my-1">
      <div className="px-4 pt-4">
        <div className="flex items-center justify-between mb-3">
          <p className="font-semibold text-kapruka-text text-[14px]">Order Status</p>
          {data.order_id && (
            <p className="text-[11px] text-kapruka-muted bg-kapruka-purple-light px-2.5 py-0.5 rounded-full border border-kapruka-border">
              #{data.order_id}
            </p>
          )}
        </div>
        <StatusHero step={currentStep} />
      </div>

      {/* Step progress bar */}
      <div className="px-4 py-4">
        <div className="relative">
          <div className="absolute top-5 left-5 right-5 h-0.5 bg-kapruka-border z-0" />
          <motion.div
            className="absolute top-5 left-5 h-0.5 bg-kapruka-purple z-0"
            initial={{ width: '0%' }}
            animate={{
              width:
                currentStep === 0
                  ? '0%'
                  : `calc(${(currentStep / (STEPS.length - 1)) * 100}% - 2.5rem + 1.25rem)`,
            }}
            transition={{ duration: 0.65, delay: 0.25 }}
          />

          <div className="flex justify-between relative z-10">
            {STEPS.map((step, i) => {
              const done   = i < currentStep;
              const active = i === currentStep;
              return (
                <motion.div key={step.key}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28, delay: i * 0.08 }}
                  className="flex flex-col items-center gap-1.5"
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                    active ? 'bg-kapruka-purple border-kapruka-purple shadow-md'
                    : done  ? 'bg-kapruka-purple border-kapruka-purple'
                    :         'bg-kapruka-purple-light border-kapruka-border-strong'
                  }`}>
                    {active ? (
                      <motion.div className="w-2.5 h-2.5 bg-white rounded-full"
                        animate={{ scale: [1, 1.35, 1] }}
                        transition={{ duration: 1.1, repeat: Infinity, ease: 'easeInOut' }}
                      />
                    ) : done ? (
                      <svg width="13" height="13" viewBox="0 0 12 12" fill="none"
                        stroke="#f5c518" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="2 6 5 9 10 3" />
                      </svg>
                    ) : (
                      <div className="w-2 h-2 rounded-full bg-kapruka-muted" />
                    )}
                  </div>
                  <p className={`text-[10px] text-center leading-tight w-14 ${
                    active ? 'text-kapruka-purple font-semibold'
                    : done  ? 'text-kapruka-text font-medium'
                    :         'text-kapruka-muted'
                  }`}>
                    {step.label}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Estimated delivery / notes */}
      {(data.estimated_delivery || data.tracking_info) && (
        <div className="px-4 pb-4 pt-0 space-y-1 border-t border-kapruka-border">
          {data.estimated_delivery && (
            <p className="text-[12px] text-kapruka-text-secondary text-center pt-3">
              Estimated delivery:{' '}
              <span className="font-medium text-kapruka-text">{data.estimated_delivery}</span>
            </p>
          )}
          {data.tracking_info && (
            <p className="text-[11px] text-kapruka-muted text-center">{data.tracking_info}</p>
          )}
        </div>
      )}
    </div>
  );
}

export function OrderTrackerSkeleton() {
  return (
    <motion.div
      className="bg-white border border-kapruka-border rounded-2xl p-4 my-1"
      animate={{ opacity: [0.4, 1, 0.4] }}
      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
    >
      <div className="flex justify-between items-center mb-3">
        <div className="h-4 bg-kapruka-purple-light rounded w-24" />
        <div className="h-4 bg-kapruka-purple-light rounded w-20" />
      </div>
      <div className="h-[140px] bg-kapruka-purple-light rounded-xl mb-4" />
      <div className="flex justify-between">
        {[0, 1, 2, 3, 4].map(i => (
          <div key={i} className="flex flex-col items-center gap-1.5">
            <div className="w-10 h-10 rounded-full bg-kapruka-purple-light" />
            <div className="h-3 bg-kapruka-purple-light rounded w-12" />
          </div>
        ))}
      </div>
    </motion.div>
  );
}
