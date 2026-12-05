import React, { useState } from 'react';
import { CupSoda, UtensilsCrossed } from 'lucide-react';
import { Product } from '../../types';

interface ProductVisualProps {
  product: Product;
  className?: string;
}

/**
 * Menampilkan foto produk beresolusi tinggi, atau ilustrasi vektor/tipografi khusus
 * untuk varian minuman & paket kombo dengan fallback aman agar tidak pernah muncul gambar rusak.
 */
export const ProductVisual: React.FC<ProductVisualProps> = ({ product, className = '' }) => {
  const [imgError, setImgError] = useState(false);

  if (product.imageUrl && !imgError) {
    return (
      <img
        src={product.imageUrl}
        alt={product.name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  if (product.visualType === 'drink') {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#FEF3C7] via-[#FDE68A] to-[#F59E0B]/40 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden ${className}`}
      >
        <div className="w-16 h-16 rounded-2xl bg-white/90 border border-[#D97706]/25 flex items-center justify-center shadow-sm mb-3">
          <CupSoda className="w-8 h-8 text-[#B45309]" />
        </div>
        <p className="font-display font-bold text-[#451A03] text-base leading-snug max-w-[200px]">
          {product.name}
        </p>
        <p className="text-xs text-[#78350F] mt-1">{product.unitLabel}</p>
      </div>
    );
  }

  return (
    <div
      className={`w-full h-full bg-gradient-to-br from-[#FFEDD5] via-[#FED7AA] to-[#EA580C]/25 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden ${className}`}
    >
      <div className="w-16 h-16 rounded-2xl bg-[#451A03] text-[#FACC15] flex items-center justify-center shadow-sm mb-3">
        <UtensilsCrossed className="w-7 h-7" />
      </div>
      <p className="font-display font-bold text-[#451A03] text-base leading-snug max-w-[220px]">
        {product.name}
      </p>
      <p className="text-xs text-[#78350F] mt-1">{product.unitLabel}</p>
    </div>
  );
};
