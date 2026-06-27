'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { scaleIn } from '@/lib/animations';
import { useCart } from '@/context/CartContext';
import { SkeletonCard } from './SkeletonCard';

export type ProductData = {
  id: string;
  name: string;
  price: number;
  images?: string[];
  in_stock?: boolean;
  url?: string;
  category?: string;
  description?: string;
};

function GiftIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#9d94cc" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 12 20 22 4 22 4 12" />
      <rect x="2" y="7" width="20" height="5" />
      <line x1="12" y1="22" x2="12" y2="7" />
      <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
      <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
    </svg>
  );
}

export function ProductCard({ product, featured, onAddToCart }: { product: ProductData; featured?: boolean; onAddToCart?: (name: string) => void }) {
  const { addItem } = useCart();
  const imageUrl = product.images?.[0] ?? '';
  const inStock = product.in_stock !== false;
  const [imgError, setImgError] = useState(false);
  const imgHeight = featured ? 'h-44 sm:h-64' : 'h-36 sm:h-48';

  return (
    <motion.div
      {...scaleIn}
      whileHover={{ scale: 1.02 }}
      className="bg-white border border-kapruka-border rounded-xl overflow-hidden cursor-pointer flex flex-col"
    >
      <div className={`relative w-full ${imgHeight} flex-shrink-0`}>
        {imageUrl && !imgError ? (
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
            loading="lazy"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full bg-kapruka-purple-light flex items-center justify-center">
            <GiftIcon />
          </div>
        )}
        <span
          className={`absolute top-2 right-2 text-[9px] font-semibold px-2 py-0.5 rounded-full ${
            inStock
              ? 'bg-success-bg text-success'
              : 'bg-error-bg text-error'
          }`}
        >
          {inStock ? 'In stock' : 'Sold Out'}
        </span>
      </div>

      <div className="p-3 flex flex-col flex-1">
        <p className="text-[13px] font-medium text-kapruka-text line-clamp-2 flex-1 leading-snug">
          {product.name}
        </p>
        <p className="text-[17px] font-semibold text-kapruka-purple mt-1.5">
          Rs {product.price.toLocaleString()}
        </p>
        {featured && product.description && (
          <p className="text-[12px] text-kapruka-text-secondary mt-1 line-clamp-2">
            {product.description}
          </p>
        )}
        <div className="flex gap-1.5 mt-2.5">
          <button
            onClick={() => {
              addItem({
                productId: product.id,
                name: product.name,
                image: imageUrl,
                price: product.price,
              });
              onAddToCart?.(product.name);
            }}
            disabled={!inStock}
            className="flex-1 h-8 text-[10px] font-medium bg-kapruka-purple text-white hover:bg-kapruka-purple-dark disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors"
          >
            Add to Cart
          </button>
          {product.url && (
            <button
              onClick={() => window.open(product.url, '_blank', 'noopener,noreferrer')}
              className="flex-1 h-8 text-[10px] font-medium border border-kapruka-border-strong text-kapruka-purple hover:bg-kapruka-purple-light rounded-lg transition-colors"
            >
              View
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function ProductCardSkeleton() {
  return <SkeletonCard />;
}
