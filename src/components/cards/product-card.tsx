"use client";

import Link from "next/link";
import { useState } from "react";
import Logo from "@/components/brand/logo";

export interface CardItem {
  productId: number;
  name: string;
  slug: string;
  brand: string;
  department: string;
  price: number;
  compareAtPrice: number;
  discount: number;
  rating: number;
  reviewCount: number;
  imageUrl: string | null;
  reason?: string;
  inStock: boolean;
  nearestStore?: { store: string; mall: string; city: string; distanceKm: number } | null;
}

export type CardAction =
  | "cart"
  | "compare"
  | "nearby"
  | "reserve"
  | "fitting-room"
  | "save"
  | "similar";

interface Props {
  item: CardItem;
  /** Show the Standard Unite avatar above the card (chat bubbles + live stage). */
  showAvatar?: boolean;
  onAction?: (action: CardAction, item: CardItem) => void;
}

function Toast({ text }: { text: string }) {
  return <span className="chip-reason ml-2 px-2 py-0.5 text-[11px]">{text}</span>;
}

export default function ProductCard({ item, showAvatar = false, onAction }: Props) {
  const [toast, setToast] = useState("");

  function act(action: CardAction, label: string) {
    onAction?.(action, item);
    setToast(label);
    setTimeout(() => setToast(""), 2000);
  }

  return (
    <div className="toke-card w-64 max-w-[16rem] overflow-hidden">
      {showAvatar && (
        <div className="flex items-center gap-2 border-b border-border bg-primary-light/40 px-3 py-1.5">
          <Logo variant="icon" width={18} height={18} className="rounded-full" />
          <span className="text-[11px] text-text-secondary">Standard Unite</span>
        </div>
      )}
      <div className="aspect-square w-full overflow-hidden bg-primary-light">
        {item.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center text-4xl">🛍️</div>
        )}
      </div>
      <div className="p-3">
        <p className="line-clamp-1 text-xs text-text-secondary">{item.brand}</p>
        <Link href={`/product/${item.slug}`} className="mt-0.5 line-clamp-2 text-sm font-medium text-text hover:text-primary-dark">
          {item.name}
        </Link>

        <div className="mt-1 flex items-center gap-2">
          <span className="font-semibold text-text">₹{item.price}</span>
          {item.compareAtPrice > item.price && (
            <span className="text-xs text-text-secondary line-through">₹{item.compareAtPrice}</span>
          )}
          {item.discount > 0 && <span className="text-xs font-medium text-success">{item.discount}% off</span>}
        </div>

        <div className="mt-1 text-xs text-text-secondary">
          ★ {item.rating.toFixed(1)} · {item.reviewCount} reviews
        </div>

        {item.reason && (
          <div className="chip-reason mt-2 inline-block max-w-full truncate px-2 py-0.5 text-[11px]">{item.reason}</div>
        )}

        {item.nearestStore && (
          <div className="mt-2 flex items-start gap-1 text-[11px] text-text-secondary">
            <span aria-hidden="true">📍</span>
            <span className="line-clamp-1">
              Available at {item.nearestStore.store}, {item.nearestStore.city} — {item.nearestStore.distanceKm.toFixed(1)} km
            </span>
          </div>
        )}

        {/* One-tap actions */}
        <div className="mt-3 flex gap-1.5">
          <button
            type="button"
            onClick={() => act("cart", "Added to cart")}
            className="flex-1 rounded-pill bg-primary px-2 py-1.5 text-xs font-semibold text-white hover:bg-primary-dark"
          >
            🛒 Add
          </button>
          <button
            type="button"
            onClick={() => act("compare", "Added to compare")}
            className="flex-1 rounded-pill border border-border px-2 py-1.5 text-xs text-text-secondary hover:bg-primary-light/40"
          >
            ⚖️ Compare
          </button>
          <button
            type="button"
            onClick={() => act("nearby", "Checking stock…")}
            className="flex-1 rounded-pill border border-border px-2 py-1.5 text-xs text-text-secondary hover:bg-primary-light/40"
          >
            📍 Nearby
          </button>
        </div>
        {toast && <Toast text={toast} />}
      </div>
    </div>
  );
}
