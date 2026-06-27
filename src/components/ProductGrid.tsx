'use client';

import { motion } from 'framer-motion';
import { ProductCard, type ProductData } from './ProductCard';
import { SkeletonCard } from './SkeletonCard';

export function ProductGrid({ products, title, recommendedId, onAddToCart, onView }: { products: ProductData[]; title?: string; recommendedId?: string; onAddToCart?: (name: string) => void; onView?: (product: ProductData) => void }) {
  if (!products.length) {
    return (
      <div className="flex items-center gap-2 text-kapruka-muted text-[13px] py-3 px-4 bg-kapruka-purple-light rounded-xl border border-kapruka-border my-1">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
          <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
        </svg>
        No products found — trying a different search term...
      </div>
    );
  }

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={{ animate: { transition: { staggerChildren: 0.07 } } }}
      className="my-1"
    >
      <p className="text-[12px] text-kapruka-muted mb-3">
        {title ?? `${products.length} result${products.length !== 1 ? 's' : ''} found`}
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {products.map((product, i) => (
          <motion.div
            key={`${product.id}-${i}`}
            variants={{
              initial: { opacity: 0, scale: 0.95 },
              animate: { opacity: 1, scale: 1, transition: { duration: 0.25, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] } },
            }}
          >
            <ProductCard
              product={product}
              isRecommended={!!recommendedId && product.id === recommendedId}
              onAddToCart={onAddToCart}
              onView={onView}
            />
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

export function ProductGridSkeleton() {
  return (
    <div className="my-1">
      <div className="h-3 bg-kapruka-purple-light rounded w-24 mb-3 animate-pulse" />
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {[0, 1, 2].map(i => (
          <SkeletonCard key={i} />
        ))}
      </div>
    </div>
  );
}
