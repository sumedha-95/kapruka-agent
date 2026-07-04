'use client';

import { useChat } from '@ai-sdk/react';
import { DefaultChatTransport } from 'ai';
import { useRef, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { fadeUp, slideFromLeft, slideFromRight } from '@/lib/animations';
import { ProductGrid, ProductGridSkeleton } from '@/components/ProductGrid';
import { ProductCard, type ProductData } from '@/components/ProductCard';
import { DeliveryCard, DeliveryCardSkeleton, type DeliveryData } from '@/components/DeliveryCard';
import { OrderConfirmationCard, type OrderData } from '@/components/OrderConfirmationCard';
import { OrderTracker, OrderTrackerSkeleton, type TrackerData } from '@/components/OrderTracker';
import { GiftMessageInput } from '@/components/GiftMessageInput';
import { CartDrawer, CartButton } from '@/components/CartDrawer';
import { useCart } from '@/context/CartContext';

// ---------------------------------------------------------------------------
// MCP output parser
// ---------------------------------------------------------------------------
function parseMCPOutput(output: unknown): unknown {
  if (output == null) return null;
  const o = output as Record<string, unknown>;
  if (Array.isArray(o.content)) {
    const text = (o.content as Array<{ type: string; text?: string }>).find(
      c => c.type === 'text'
    )?.text;
    if (text) {
      try { return JSON.parse(text); } catch { return { text }; }
    }
  }
  return output;
}

// ---------------------------------------------------------------------------
// Starter chips
// ---------------------------------------------------------------------------
const STARTER_CHIPS = [
  { label: 'Order groceries for this week', text: 'Order groceries for this week — rice, dhal and tea' },
  { label: 'Reorder my usual — Milo 400g', text: 'Reorder my usual — Milo 400g' },
  { label: 'Find me a shirt under Rs 2,000', text: 'Find me a shirt under Rs 2,000' },
  { label: 'අම්මට birthday gift එකක්', text: 'අම්මට birthday gift එකක් ඕනේ — Kandy, budget Rs 5,000' },
  { label: 'Flowers to Colombo by tomorrow', text: 'Flowers to Colombo by tomorrow morning' },
  { label: 'Track my order', text: 'I want to track my order' },
];

// ---------------------------------------------------------------------------
// Tool labels
// ---------------------------------------------------------------------------
// Buddy's crew — each tool call is fronted by a named agent so the
// concierge/shopper/logistics teamwork is visible in the UI
const TOOL_LABELS: Record<string, { agent: string; emoji: string; action: string }> = {
  kapruka_search_products: { agent: 'Shopper agent', emoji: '🛍️', action: 'digging through the catalog...' },
  kapruka_get_product: { agent: 'Shopper agent', emoji: '🛍️', action: 'pulling product details...' },
  kapruka_list_categories: { agent: 'Shopper agent', emoji: '🛍️', action: 'mapping the categories...' },
  kapruka_list_delivery_cities: { agent: 'Logistics agent', emoji: '🚚', action: 'checking delivery coverage...' },
  kapruka_check_delivery: { agent: 'Logistics agent', emoji: '🚚', action: 'confirming delivery dates & rates...' },
  kapruka_create_order: { agent: 'Orders agent', emoji: '🧾', action: 'creating your order...' },
  kapruka_track_order: { agent: 'Logistics agent', emoji: '🚚', action: 'locating your package...' },
};

function AgentWorkingLabel({ toolName }: { toolName: string }) {
  const info = TOOL_LABELS[toolName];
  return (
    <div className="flex items-center gap-2 text-[13px] text-kapruka-muted bg-white rounded-xl px-4 py-3 my-1 border border-kapruka-border">
      <span className="w-4 h-4 border-2 border-kapruka-purple border-t-transparent rounded-full animate-spin flex-shrink-0" />
      {info ? (
        <span>
          <span className="mr-1">{info.emoji}</span>
          <span className="font-semibold text-kapruka-purple">{info.agent}</span>
          <span className="ml-1">{info.action}</span>
        </span>
      ) : (
        'Processing...'
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Data extractors
// ---------------------------------------------------------------------------
function extractProducts(data: unknown): ProductData[] {
  if (!data) return [];
  const d = data as Record<string, unknown>;
  const arr =
    (Array.isArray(d) ? d : null) ??
    (Array.isArray(d.products) ? d.products : null) ??
    (Array.isArray(d.results) ? d.results : null) ??
    (Array.isArray(d.items) ? d.items : null) ??
    [];
  return (arr as Record<string, unknown>[]).map(p => {
    const price = Number((p.price as Record<string, unknown>)?.amount ?? p.price ?? 0);
    const originalPrice =
      p.original_price != null ? Number(p.original_price) :
      p.compare_at_price != null ? Number(p.compare_at_price) :
      p.was_price != null ? Number(p.was_price) :
      p.regular_price != null ? Number(p.regular_price) : undefined;
    const discountPct =
      p.discount_percent != null ? Number(p.discount_percent) :
      p.discount_percentage != null ? Number(p.discount_percentage) :
      (originalPrice && originalPrice > price)
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : undefined;
    return {
      id: String(p.id ?? p.product_id ?? ''),
      name: String(p.name ?? p.title ?? ''),
      price,
      original_price: originalPrice && originalPrice > price ? originalPrice : undefined,
      discount_percent: discountPct && discountPct > 0 ? discountPct : undefined,
      images: Array.isArray(p.images) ? (p.images as string[]) : p.image_url ? [String(p.image_url)] : p.image ? [String(p.image)] : [],
      in_stock: p.in_stock !== false && p.available !== false,
      url: String(p.url ?? p.product_url ?? ''),
      category: String((p.category as Record<string, unknown>)?.name ?? p.category ?? ''),
    };
  });
}

function extractProduct(data: unknown): ProductData | null {
  if (!data) return null;
  const d = data as Record<string, unknown>;
  const p = (d.product as Record<string, unknown>) ?? d;
  if (!p.id && !p.name) return null;
  return {
    id: String(p.id ?? p.product_id ?? ''),
    name: String(p.name ?? p.title ?? ''),
    price: Number((p.price as Record<string, unknown>)?.amount ?? p.price ?? 0),
    images: Array.isArray(p.images) ? (p.images as string[]) : p.image ? [String(p.image)] : [],
    in_stock: p.in_stock !== false && p.available !== false,
    url: String(p.url ?? p.product_url ?? ''),
    description: String(p.description ?? ''),
  };
}

function extractDelivery(data: unknown): DeliveryData | null {
  if (!data) return null;
  const d = data as Record<string, unknown>;
  return {
    city: String(d.city ?? d.destination ?? ''),
    delivery_date: String(d.checked_date ?? d.delivery_date ?? d.estimated_date ?? d.date ?? ''),
    rate: d.rate !== undefined ? Number(d.rate) : d.delivery_fee !== undefined ? Number(d.delivery_fee) : undefined,
    available: d.available !== false && d.is_available !== false,
    perishable: Boolean(d.perishable ?? d.is_perishable),
    message: d.message ? String(d.message) : undefined,
    estimated_days: d.estimated_days !== undefined ? Number(d.estimated_days) : undefined,
  };
}

function extractOrder(data: unknown): OrderData | null {
  if (!data) return null;
  const d = data as Record<string, unknown>;
  return {
    order_id: d.order_ref ? String(d.order_ref) : d.order_id ? String(d.order_id) : undefined,
    payment_url: d.checkout_url ? String(d.checkout_url) : d.payment_url ? String(d.payment_url) : d.pay_url ? String(d.pay_url) : undefined,
    amount: d.summary ? Number((d.summary as Record<string, unknown>).grand_total ?? 0) : d.amount !== undefined ? Number(d.amount) : d.total !== undefined ? Number(d.total) : undefined,
    expires_at: d.expires_at ? String(d.expires_at) : undefined,
    message: d.message ? String(d.message) : undefined,
  };
}

function extractTracker(data: unknown): TrackerData | null {
  if (!data) return null;
  const d = data as Record<string, unknown>;
  return {
    order_id: d.order_id ? String(d.order_id) : undefined,
    status: d.status ? String(d.status) : d.state ? String(d.state) : undefined,
    estimated_delivery: d.estimated_delivery ? String(d.estimated_delivery) : undefined,
    tracking_info: d.tracking_info ? String(d.tracking_info) : d.description ? String(d.description) : undefined,
  };
}

function extractList(data: unknown): string[] {
  if (!data) return [];
  const d = data as Record<string, unknown>;
  const arr =
    (Array.isArray(d) ? d : null) ??
    (Array.isArray(d.categories) ? d.categories : null) ??
    (Array.isArray(d.cities) ? d.cities : null) ??
    (Array.isArray(d.items) ? d.items : null) ??
    [];
  return arr.map(item => {
    if (typeof item === 'string') return item;
    const o = item as Record<string, unknown>;
    return String(o.name ?? o.city ?? o.category ?? o.label ?? JSON.stringify(item));
  });
}

// ---------------------------------------------------------------------------
// Gift prompt detector — only trigger when Buddy is directly asking
// ---------------------------------------------------------------------------
const GIFT_KEYWORDS = [
  'would you like to add a personal gift message',
  'would you like to add a gift message',
  'add a personal gift message?',
  'would you like to include a gift message',
  'shall i add a gift message',
  // Sinhala / Tanglish variants — Buddy mirrors the user's language
  'gift message එකක්',
  'gift note එකක්',
  'තෑගි පණිවිඩයක්',
  'පණිවිඩයක් එකතු කරන්න',
  'card එකට message',
];
function hasGiftPrompt(text: string): boolean {
  const lower = text.toLowerCase();
  return GIFT_KEYWORDS.some(kw => lower.includes(kw));
}

// ---------------------------------------------------------------------------
// Markdown renderer for assistant messages
// ---------------------------------------------------------------------------
function renderInline(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g);
  if (parts.length === 1) return text;
  return parts.map((p, i) => {
    if (/^\*\*[^*]+\*\*$/.test(p)) return <strong key={i} className="font-semibold">{p.slice(2, -2)}</strong>;
    if (/^\*[^*]+\*$/.test(p)) return <em key={i}>{p.slice(1, -1)}</em>;
    const link = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) return <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer" className="text-kapruka-yellow underline underline-offset-2">{link[1]}</a>;
    return p;
  });
}

function parseTableRow(line: string): string[] {
  return line
    .replace(/^\||\|$/g, '')
    .split('|')
    .map(cell => cell.trim());
}

function isTableSeparator(line: string): boolean {
  return /^\|[\s\-:|]+\|/.test(line);
}

function MarkdownText({ text }: { text: string }) {
  const lines = text.split('\n');
  const result: React.ReactNode[] = [];
  let bullets: string[] = [];
  let ordered: { num: string; text: string }[] = [];
  let tableLines: string[] = [];

  const flushBullets = (key: number) => {
    if (!bullets.length) return;
    result.push(
      <ul key={key} className="space-y-0.5 my-0.5 pl-1">
        {bullets.map((b, bi) => (
          <li key={bi} className="flex gap-1.5 items-start">
            <span className="text-kapruka-muted text-[10px] mt-[5px] flex-shrink-0">•</span>
            <span>{renderInline(b)}</span>
          </li>
        ))}
      </ul>
    );
    bullets = [];
  };

  const flushOrdered = (key: number) => {
    if (!ordered.length) return;
    result.push(
      <ol key={key} className="space-y-1 my-1">
        {ordered.map((item, oi) => (
          <li key={oi} className="flex gap-2 items-start">
            <span className="w-5 h-5 rounded-full bg-kapruka-purple text-white text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-[1px]">
              {item.num}
            </span>
            <span className="leading-relaxed">{renderInline(item.text)}</span>
          </li>
        ))}
      </ol>
    );
    ordered = [];
  };

  const flushTable = (key: number) => {
    if (!tableLines.length) return;
    const rows = tableLines.filter(l => !isTableSeparator(l)).map(parseTableRow);
    tableLines = [];
    if (rows.length === 0) return;
    const [header, ...body] = rows;
    result.push(
      <div key={key} className="overflow-x-auto my-2 rounded-xl border border-kapruka-border">
        <table className="w-full text-[13px] border-collapse">
          <thead>
            <tr className="bg-kapruka-purple text-white">
              {header.map((cell, ci) => (
                <th key={ci} className="px-3 py-2 text-left font-semibold whitespace-nowrap">
                  {renderInline(cell)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map((row, ri) => (
              <tr key={ri} className={ri % 2 === 0 ? 'bg-white' : 'bg-kapruka-purple-light'}>
                {row.map((cell, ci) => (
                  <td key={ci} className="px-3 py-2 text-kapruka-text border-t border-kapruka-border align-top">
                    {renderInline(cell)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  lines.forEach((line, i) => {
    const isTableRow = /^\|.+\|/.test(line.trim());
    if (isTableRow) {
      flushBullets(i * 100);
      flushOrdered(i * 100 + 3);
      tableLines.push(line);
      return;
    }

    flushTable(i * 100 + 4);

    const orderedMatch = line.trimStart().match(/^(\d+)[.)]\s+(.+)/);
    if (orderedMatch) {
      flushBullets(i * 100 + 1);
      ordered.push({ num: orderedMatch[1], text: orderedMatch[2] });
    } else if (/^[\-\*✅✓•]\s/.test(line.trimStart())) {
      flushOrdered(i * 100 + 2);
      bullets.push(line.replace(/^[\s\-\*✅✓•]+/, ''));
    } else {
      flushBullets(i * 100);
      flushOrdered(i * 100 + 3);
      if (/^#{1,3}\s/.test(line)) {
        result.push(<p key={i} className="font-semibold mt-1.5 mb-0.5 text-kapruka-text">{renderInline(line.replace(/^#+\s+/, ''))}</p>);
      } else if (line.trim()) {
        result.push(<p key={i} className="leading-relaxed">{renderInline(line)}</p>);
      } else if (result.length > 0) {
        result.push(<div key={i} className="h-1" />);
      }
    }
  });
  flushBullets(99999);
  flushOrdered(99998);
  flushTable(99997);
  return <>{result}</>;
}

// ---------------------------------------------------------------------------
// Tool output renderer
// ---------------------------------------------------------------------------
// Duplicate-call detector: same search query or same delivery check repeated
// inside one assistant message should render only once (the last occurrence).
function dedupeKeyForToolPart(p: unknown): string | null {
  const part = p as { type?: string; toolName?: string; input?: unknown };
  if (part.type !== 'dynamic-tool') return null;
  if (part.toolName === 'kapruka_search_products') {
    const q = (part.input as { params?: { q?: string } })?.params?.q;
    return q ? `search:${q.toLowerCase().trim()}` : null;
  }
  if (part.toolName === 'kapruka_check_delivery') {
    return `delivery:${JSON.stringify(part.input ?? {})}`;
  }
  return null;
}

// Fires onOrderCreated exactly once per order key — used to clear the cart
// after a successful order without side effects inside render.
function OrderCreatedEffect({ orderKey, onOrderCreated }: {
  orderKey: string;
  onOrderCreated?: (key: string) => void;
}) {
  useEffect(() => {
    onOrderCreated?.(orderKey);
  }, [orderKey, onOrderCreated]);
  return null;
}

function ToolOutput({ toolName, state, output, recommendedId, onAddToCart, onView, onOrderCreated, toolCallId }: {
  toolName: string;
  state: string;
  output: unknown;
  recommendedId?: string;
  onAddToCart?: (name: string) => void;
  onView?: (product: ProductData) => void;
  onOrderCreated?: (key: string) => void;
  toolCallId?: string;
}) {
  const isLoading = state === 'input-streaming' || state === 'input-available';

  if (isLoading) {
    // Named agent line on top, skeleton below — the crew is visible while it works
    const skeleton =
      toolName === 'kapruka_search_products' ? <ProductGridSkeleton /> :
      toolName === 'kapruka_check_delivery' ? <DeliveryCardSkeleton /> :
      toolName === 'kapruka_track_order' ? <OrderTrackerSkeleton /> : null;
    return (
      <div>
        <AgentWorkingLabel toolName={toolName} />
        {skeleton}
      </div>
    );
  }

  if (state === 'output-error') {
    return (
      <div className="bg-error-bg border border-error rounded-xl px-4 py-3 my-1 text-[13px] text-error">
        Something went wrong fetching this data.
      </div>
    );
  }

  if (state !== 'output-available') return null;

  const data = parseMCPOutput(output);

  if (toolName === 'kapruka_search_products') {
    return <ProductGrid products={extractProducts(data)} recommendedId={recommendedId} onAddToCart={onAddToCart} onView={onView} />;
  }

  if (toolName === 'kapruka_get_product') {
    const product = extractProduct(data);
    if (!product) return null;
    return (
      <div className="max-w-xs my-1">
        <ProductCard product={product} featured onAddToCart={onAddToCart} onView={onView} />
      </div>
    );
  }

  if (toolName === 'kapruka_check_delivery') {
    const delivery = extractDelivery(data);
    if (!delivery) return null;
    return <DeliveryCard data={delivery} />;
  }

  if (toolName === 'kapruka_create_order') {
    const order = extractOrder(data);
    if (!order) return null;
    // Only treat it as a placed order if the MCP actually returned an order
    // reference or payment link — a validation error shouldn't clear the cart.
    const succeeded = Boolean(order.order_id || order.payment_url);
    return (
      <>
        {succeeded && (
          <OrderCreatedEffect
            orderKey={order.order_id ?? toolCallId ?? 'order'}
            onOrderCreated={onOrderCreated}
          />
        )}
        <OrderConfirmationCard data={order} />
      </>
    );
  }

  if (toolName === 'kapruka_track_order') {
    const tracker = extractTracker(data);
    if (!tracker) return null;
    return <OrderTracker data={tracker} />;
  }

  if (toolName === 'kapruka_list_categories' || toolName === 'kapruka_list_delivery_cities') {
    const items = extractList(data);
    if (!items.length) return null;
    return (
      <div className="flex flex-wrap gap-2 my-1">
        {items.map((item, i) => (
          <span key={i} className="bg-kapruka-purple-light text-kapruka-purple border border-kapruka-border-strong text-[11px] px-3 py-1 rounded-full">
            {item}
          </span>
        ))}
      </div>
    );
  }

  return null;
}


// ---------------------------------------------------------------------------
// Buddy avatar — blinking eyes + warm smile
// ---------------------------------------------------------------------------
function BuddyFace() {
  return (
    <svg viewBox="0 0 28 28" className="w-full h-full" aria-hidden="true">
      {/* Left eye — blinks as a group; pupil drifts left/right */}
      <motion.g
        animate={{ scaleY: [1, 0.08, 1] }}
        transition={{ duration: 0.14, repeat: Infinity, repeatDelay: 4.2, ease: 'easeInOut' }}
        style={{ transformOrigin: '9px 11px' }}
      >
        <ellipse cx="9" cy="11" rx="2.2" ry="2.5" fill="white" />
        <motion.circle cx="9" cy="11.5" r="1.1" fill="#2e1f6e"
          animate={{ x: [0, 1.3, 1.3, 0, -1.3, -1.3, 0] }}
          transition={{
            duration: 2.6, repeat: Infinity, repeatDelay: 3.8,
            ease: 'easeInOut', times: [0, 0.14, 0.36, 0.5, 0.64, 0.86, 1],
          }}
        />
      </motion.g>
      {/* Right eye — blinks (70 ms offset); pupil mirrors left eye */}
      <motion.g
        animate={{ scaleY: [1, 0.08, 1] }}
        transition={{ duration: 0.14, repeat: Infinity, repeatDelay: 4.2, delay: 0.07, ease: 'easeInOut' }}
        style={{ transformOrigin: '19px 11px' }}
      >
        <ellipse cx="19" cy="11" rx="2.2" ry="2.5" fill="white" />
        <motion.circle cx="19" cy="11.5" r="1.1" fill="#2e1f6e"
          animate={{ x: [0, 1.3, 1.3, 0, -1.3, -1.3, 0] }}
          transition={{
            duration: 2.6, repeat: Infinity, repeatDelay: 3.8, delay: 0.1,
            ease: 'easeInOut', times: [0, 0.14, 0.36, 0.5, 0.64, 0.86, 1],
          }}
        />
      </motion.g>
      {/* Smile */}
      <path d="M8 17 Q14 23 20 17" stroke="#f5c518" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// Main page
// ---------------------------------------------------------------------------
export default function BuddyPage() {
  const [activeTab, setActiveTab] = useState<'chat' | 'cart' | 'track'>('chat');
  const [input, setInput] = useState('');
  const [orderInput, setOrderInput] = useState('');
  const [cartToast, setCartToast] = useState<string | null>(null);
  const [suggestChip, setSuggestChip] = useState<string | null>(null);
  const [confirmNewChat, setConfirmNewChat] = useState(false);
  const cartToastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const { itemCount, isOpen, setIsOpen, items, giftMessage, clearCart } = useCart();

  // Clear the cart exactly once per placed order, so items never linger and
  // accidentally re-submit — but new items added afterwards stay untouched.
  const clearedOrdersRef = useRef<Set<string>>(new Set());
  const handleOrderCreated = (key: string) => {
    if (clearedOrdersRef.current.has(key)) return;
    clearedOrdersRef.current.add(key);
    clearCart();
  };

  const { messages, sendMessage, status, setMessages, error } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
  });

  const isLoading = (status === 'submitted' || status === 'streaming') && !error;

  const handleNewChat = () => {
    if (isLoading) return;
    setConfirmNewChat(true);
  };

  const confirmAndNewChat = () => {
    setConfirmNewChat(false);
    setMessages([]);
    setActiveTab('chat');
    setSuggestChip(null);
    clearCart();
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!isLoading) inputRef.current?.focus();
  }, [isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || isLoading) return;
    setSuggestChip(null);
    sendMessage({ text });
    setInput('');
    inputRef.current?.focus();
  };

  const handleStarter = (text: string) => {
    if (isLoading) return;
    sendMessage({ text });
  };

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const num = orderInput.trim();
    if (!num) return;
    setActiveTab('chat');
    sendMessage({ text: `Please track my order: ${num}` });
    setOrderInput('');
  };

  const handleView = (product: ProductData) => {
    if (isLoading) return;
    sendMessage({ text: `Show me full details for "${product.name}" — product ID: ${product.id}` });
  };

  const handleAddToCart = (productName: string) => {
    if (cartToastTimer.current) clearTimeout(cartToastTimer.current);
    setCartToast(productName);
    cartToastTimer.current = setTimeout(() => setCartToast(null), 2000);
    setIsOpen(true);
    setSuggestChip(productName);
  };

  const handleCheckout = () => {
    setIsOpen(false);
    setActiveTab('chat');
    const cartLines = items
      .map((item, i) => `${i + 1}. ${item.name} × ${item.quantity} — Rs ${item.price.toLocaleString()}`)
      .join('\n');
    const giftLine = giftMessage ? `\nGift note: "${giftMessage}"` : '';
    sendMessage({
      text: `I'm ready to place my order. Here are my cart items:\n${cartLines}${giftLine}\n\nPlease collect my delivery details and create the order.`,
    });
  };

  const handleCartTab = () => {
    setActiveTab('cart');
    setIsOpen(true);
  };

  const handleCloseCart = () => {
    setIsOpen(false);
    setActiveTab('chat');
  };

  return (
    <div className="flex flex-col h-dvh bg-kapruka-surface overflow-hidden">

      {/* Header */}
      <motion.header
        initial={fadeUp.initial}
        animate={fadeUp.animate}
        transition={fadeUp.transition}
        className="fixed top-0 left-0 right-0 z-50 h-[60px] bg-kapruka-purple flex items-center px-4 gap-3"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo/logo.png" alt="Kapruka" className="h-8 w-auto rounded-sm" />
        <div className="w-px h-5 bg-white/20 flex-shrink-0" />
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center p-1">
            <BuddyFace />
          </div>
          <span className="text-[13px] font-semibold text-kapruka-yellow">Buddy</span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden sm:flex items-center text-[11px] text-white/60 bg-white/10 px-2 py-0.5 rounded-full">
            CSE Listed
          </span>
          <span className="w-1.5 h-1.5 bg-green-400 rounded-full" />
          <span className="hidden sm:inline text-[11px] text-white/70">Live catalog</span>
          <AnimatePresence>
            {messages.length > 0 && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.15 }}
                onClick={handleNewChat}
                disabled={isLoading}
                title="New chat"
                className="ml-1 w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white disabled:opacity-40 transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </motion.header>

      {/* Tab Bar */}
      <div className="fixed top-[60px] left-0 right-0 z-40 bg-white border-b border-kapruka-border flex">
        {(['chat', 'cart', 'track'] as const).map(tab => {
          const label =
            tab === 'cart' ? `Cart (${itemCount})` :
            tab === 'track' ? 'Track Order' : 'Chat';
          const active = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={tab === 'cart' ? handleCartTab : () => setActiveTab(tab)}
              className={`flex-1 py-3 text-[13px] font-medium transition-colors relative ${
                active ? 'text-kapruka-purple' : 'text-kapruka-muted hover:text-kapruka-text-secondary'
              }`}
            >
              {label}
              {active && (
                <motion.div
                  layoutId="tab-indicator"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-kapruka-purple"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* New-chat confirmation banner */}
      <AnimatePresence>
        {confirmNewChat && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="fixed top-[104px] left-0 right-0 z-30 bg-kapruka-purple-light border-b border-kapruka-border-strong px-4 py-3 flex items-center gap-3"
          >
            <span className="text-[13px] text-kapruka-text flex-1 leading-snug">
              Start a new chat? This conversation will be cleared.
            </span>
            <button
              onClick={confirmAndNewChat}
              className="text-[12px] font-semibold text-red-600 hover:text-red-700 whitespace-nowrap flex-shrink-0"
            >
              Yes, clear
            </button>
            <button
              onClick={() => setConfirmNewChat(false)}
              className="text-[12px] text-kapruka-muted hover:text-kapruka-text whitespace-nowrap flex-shrink-0"
            >
              Cancel
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto pt-[104px] pb-[72px]">

        {/* Chat / empty state */}
        {activeTab !== 'track' && (
          <div className="px-4 py-4 space-y-4">

            {messages.length === 0 && (
              <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0 }}
                  className="w-14 h-14 rounded-2xl bg-kapruka-purple flex items-center justify-center mb-4 shadow-lg relative"
                >
                  {/* Pulse ring */}
                  <motion.div
                    className="absolute inset-0 rounded-2xl bg-kapruka-purple"
                    animate={{ scale: [1, 1.22], opacity: [0.45, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                  />
                  <div className="w-full h-full p-1 relative z-10">
                    <BuddyFace />
                  </div>
                  <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-kapruka-yellow rounded-full" />
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.07 }}
                  className="text-[24px] font-semibold text-kapruka-text mb-1"
                >
                  Meet Buddy
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.14 }}
                  className="text-[14px] text-kapruka-text-secondary mb-3 max-w-xs leading-relaxed"
                >
                  Your Kapruka shopping best friend
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: 0.21 }}
                  className="flex items-center gap-1.5 bg-kapruka-purple-light border border-kapruka-border px-3 py-1.5 rounded-full mb-6"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-kapruka-purple" />
                  <span className="text-[10px] text-kapruka-muted font-medium tracking-wide">
                    Sri Lanka&apos;s largest online shopping and gift delivery site
                  </span>
                </motion.div>

                <div className="grid grid-cols-2 gap-2 w-full max-w-sm">
                  {STARTER_CHIPS.map((chip, i) => (
                    <motion.button
                      key={chip.text}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: 0.28 + i * 0.07 }}
                      onClick={() => handleStarter(chip.text)}
                      className="text-left text-[13px] text-kapruka-purple bg-white border border-kapruka-border-strong hover:bg-kapruka-purple-light px-3 py-2.5 rounded-xl transition-colors leading-snug"
                    >
                      {chip.label}
                    </motion.button>
                  ))}
                </div>
              </div>
            )}

            <AnimatePresence initial={false}>
              {messages.map((message, msgIdx) => {
                const isUser = message.role === 'user';
                const isLastAssistant =
                  !isUser &&
                  msgIdx === messages.findLastIndex(m => m.role === 'assistant');

                const allText = message.parts
                  .filter(p => p.type === 'text')
                  .map(p => (p as { type: 'text'; text: string }).text)
                  .join(' ');

                const pickMatch = allText.match(/<!--PICK:([^-][^>]*)-->/);
                const recommendedId = pickMatch ? pickMatch[1].trim() : undefined;

                // The model occasionally retries the same search or delivery
                // check — stacking identical grids looks broken, so render
                // only the LAST occurrence of each duplicate tool call.
                const lastByKey = new Map<string, number>();
                message.parts.forEach((p, i) => {
                  const k = dedupeKeyForToolPart(p);
                  if (k) lastByKey.set(k, i);
                });
                const skipToolIdx = new Set<number>();
                message.parts.forEach((p, i) => {
                  const k = dedupeKeyForToolPart(p);
                  if (k && lastByKey.get(k) !== i) skipToolIdx.add(i);
                });

                return (
                  <motion.div
                    key={message.id}
                    initial={isUser ? slideFromRight.initial : slideFromLeft.initial}
                    animate={isUser ? slideFromRight.animate : slideFromLeft.animate}
                    transition={isUser ? slideFromRight.transition : slideFromLeft.transition}
                    className={`flex gap-2.5 ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    {!isUser && (
                      <div className="w-7 h-7 rounded-full bg-kapruka-purple flex items-center justify-center flex-shrink-0 mt-1">
                        <BuddyFace />
                      </div>
                    )}

                    <div className={`flex flex-col gap-1 ${isUser ? 'items-end max-w-[80%]' : 'items-start w-full max-w-[90%]'}`}>
                      {message.parts.map((part, partIdx) => {
                        if (part.type === 'step-start') return null;

                        if (part.type === 'text') {
                          const rawText = (part as { type: 'text'; text: string }).text;
                          // Strip complete PICK markers, plus a partial one still streaming in
                          const text = isUser ? rawText : rawText.replace(/<!--PICK:[^>]*-->/g, '').replace(/<!--[^>]*$/, '').trim();
                          if (!text.trim()) return null;
                          return (
                            <div
                              key={partIdx}
                              className={`px-4 py-2.5 rounded-2xl text-[14px] leading-relaxed ${
                                isUser
                                  ? 'bg-kapruka-purple text-white rounded-tr-none whitespace-pre-wrap'
                                  : 'bg-white border border-kapruka-border text-kapruka-text rounded-tl-none'
                              }`}
                            >
                              {isUser ? text : <MarkdownText text={text} />}
                            </div>
                          );
                        }

                        if (part.type === 'dynamic-tool') {
                          if (skipToolIdx.has(partIdx)) return null;
                          const tp = part as {
                            type: 'dynamic-tool';
                            toolName: string;
                            state: string;
                            toolCallId?: string;
                            input?: unknown;
                            output?: unknown;
                          };
                          return (
                            <div key={partIdx} className="w-full">
                              <ToolOutput toolName={tp.toolName} state={tp.state} output={tp.output} recommendedId={recommendedId} onAddToCart={handleAddToCart} onView={handleView} onOrderCreated={handleOrderCreated} toolCallId={tp.toolCallId} />
                            </div>
                          );
                        }

                        return null;
                      })}

                      {isLastAssistant && hasGiftPrompt(allText) && (
                        <div className="w-full mt-1">
                          <GiftMessageInput />
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {status === 'submitted' && !error && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-7 h-7 rounded-full bg-kapruka-purple flex items-center justify-center flex-shrink-0">
                  <BuddyFace />
                </div>
                <div className="bg-white border border-kapruka-border rounded-2xl rounded-tl-none px-4 py-3">
                  <div className="flex gap-1 items-center h-4">
                    {[0, 1, 2].map(i => (
                      <motion.span
                        key={i}
                        className="w-1.5 h-1.5 bg-kapruka-muted rounded-full"
                        animate={{ y: -3 }}
                        transition={{
                          duration: 0.25,
                          repeat: Infinity,
                          repeatType: 'reverse',
                          delay: i * 0.12,
                          type: 'spring',
                          stiffness: 400,
                          damping: 10,
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {error && (
              <div className="flex gap-2.5 justify-start">
                <div className="w-7 h-7 rounded-full bg-kapruka-purple flex items-center justify-center flex-shrink-0">
                  <BuddyFace />
                </div>
                <div className="bg-white border border-error rounded-2xl rounded-tl-none px-4 py-3 text-[13px] text-error max-w-[80%]">
                  {error.message && !/fetch|network|json|status|unexpected/i.test(error.message)
                    ? error.message
                    : 'Something went wrong on my end. Try sending that again.'}
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}

        {/* Track Order tab */}
        {activeTab === 'track' && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
            <motion.div
              initial={fadeUp.initial}
              animate={fadeUp.animate}
              transition={fadeUp.transition}
              className="w-full max-w-xs"
            >
              <div className="w-14 h-14 rounded-2xl bg-kapruka-purple-light border-2 border-kapruka-border-strong flex items-center justify-center mb-4 mx-auto">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3d2a8a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="1" y="3" width="15" height="13" />
                  <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                  <circle cx="5.5" cy="18.5" r="2.5" />
                  <circle cx="18.5" cy="18.5" r="2.5" />
                </svg>
              </div>
              <h2 className="text-[20px] font-semibold text-kapruka-text mb-2">Track your order</h2>
              <p className="text-[13px] text-kapruka-muted mb-6 leading-relaxed">
                Enter your Kapruka order number to get the latest status
              </p>
              <form onSubmit={handleTrack} className="space-y-3">
                <input
                  value={orderInput}
                  onChange={e => setOrderInput(e.target.value)}
                  placeholder="e.g. KAP-20261234"
                  className="w-full text-[14px] bg-white border border-kapruka-border rounded-xl px-4 py-3 focus:outline-none focus:border-kapruka-purple placeholder-kapruka-muted transition-colors"
                />
                <button
                  type="submit"
                  disabled={!orderInput.trim()}
                  className="w-full h-12 bg-kapruka-purple text-white font-semibold rounded-xl hover:bg-kapruka-purple-dark disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-[14px]"
                >
                  Track Order
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </div>

      {/* Input bar */}
      {activeTab !== 'track' && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-kapruka-border px-4 pt-2 pb-3 z-30">
          {/* Cross-sell chip */}
          <AnimatePresence>
            {suggestChip && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-2 mb-2 max-w-3xl mx-auto"
              >
                <button
                  onClick={() => {
                    setSuggestChip(null);
                    sendMessage({ text: `What else should I add to go with ${suggestChip}?` });
                    setActiveTab('chat');
                  }}
                  className="flex items-center gap-1.5 bg-kapruka-yellow/20 border border-kapruka-yellow text-kapruka-text text-[12px] font-medium px-3 py-1.5 rounded-full hover:bg-kapruka-yellow/40 transition-colors truncate max-w-[85%]"
                >
                  <span>✨</span>
                  <span className="truncate">What goes with &ldquo;{suggestChip}&rdquo;?</span>
                </button>
                <button
                  onClick={() => setSuggestChip(null)}
                  className="text-kapruka-muted hover:text-kapruka-text transition-colors flex-shrink-0"
                  aria-label="Dismiss"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
          <form onSubmit={handleSubmit} className="flex gap-2 items-end max-w-3xl mx-auto">
            {/* New Chat button — left of input */}
            <AnimatePresence>
              {messages.length > 0 && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={{ duration: 0.15 }}
                  onClick={handleNewChat}
                  disabled={isLoading}
                  title="New chat"
                  className="flex-shrink-0 w-10 h-10 flex flex-col items-center justify-center gap-0.5 rounded-xl bg-kapruka-purple-light border border-kapruka-border hover:bg-kapruka-border text-kapruka-purple disabled:opacity-40 transition-colors"
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                  </svg>
                  <span className="text-[8px] font-semibold leading-none">NEW</span>
                </motion.button>
              )}
            </AnimatePresence>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => {
                setInput(e.target.value);
                if (e.target.value) setSuggestChip(null);
                if (e.target.value) setConfirmNewChat(false);
                e.target.style.height = 'auto';
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
              }}
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e as unknown as React.FormEvent);
                }
              }}
              placeholder="Ask your shopping buddy anything — Sinhala, Tanglish, or English 🛒"
              disabled={isLoading}
              rows={1}
              className="flex-1 resize-none bg-kapruka-purple-light border border-kapruka-border rounded-2xl px-4 py-2.5 text-[14px] text-kapruka-text placeholder-kapruka-muted focus:outline-none focus:border-kapruka-purple focus:bg-white transition-colors disabled:opacity-60 leading-relaxed"
              style={{ minHeight: '42px', maxHeight: '120px', overflowY: 'auto' }}
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="w-10 h-10 flex-shrink-0 bg-kapruka-purple hover:bg-kapruka-purple-dark text-white rounded-full flex items-center justify-center transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13" />
                  <polygon points="22 2 15 22 11 13 2 9 22 2" />
                </svg>
              )}
            </button>
          </form>
          {!isLoading && messages.length === 0 && (
            <p className="text-center text-[10px] text-kapruka-muted mt-1.5 px-2">
              ✨ Buddy&apos;s here to make someone&apos;s day! Ask me anything — gifts, groceries, or a little surprise 🎁
            </p>
          )}
        </div>
      )}

      {/* Add-to-cart toast */}
      <AnimatePresence>
        {cartToast && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-kapruka-text text-white text-[13px] font-medium px-4 py-2.5 rounded-full shadow-xl whitespace-nowrap"
          >
            <svg width="14" height="14" viewBox="0 0 12 12" fill="none" stroke="#f5c518" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="2 6 5 9 10 3" />
            </svg>
            <span className="max-w-[200px] truncate">{cartToast}</span>
            <span className="text-white/50">added to cart</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cart Drawer */}
      <AnimatePresence>
        {isOpen && (
          <CartDrawer onClose={handleCloseCart} onCheckout={handleCheckout} />
        )}
      </AnimatePresence>

      {/* Floating Cart Button — only on empty state to avoid overlapping messages */}
      {messages.length === 0 && <CartButton />}
    </div>
  );
}
