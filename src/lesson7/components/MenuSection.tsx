import { useState } from 'react';
import { Minus, Plus, Utensils } from 'lucide-react';
import type { MenuCategory, MenuItem } from '../types';

const DISH_IMAGES: Record<string, string> = {
  masala_dosa: '/src/assets/images/sona_masala_dosa_1797867207050.jpg',
  ghee_roast_dosa: '/src/assets/images/sona_masala_dosa_1797867207050.jpg',
  plain_dosa: '/src/assets/images/sona_masala_dosa_1797867207050.jpg',
  idli: '/src/assets/images/sona_idli_vada_1797867207855.jpg',
  vada: '/src/assets/images/sona_idli_vada_1797867207855.jpg',
  filter_coffee: '/src/assets/images/sona_filter_coffee_1797867208503.jpg',
};

const FEATURED_IMAGE_IDS = new Set(['masala_dosa', 'idli', 'filter_coffee']);

const CATEGORIES: Array<'All' | MenuCategory> = [
  'All',
  'Breakfast & Tiffin',
  'Dosa Varieties',
  'Rice & Meals',
  'Beverages',
];

interface MenuSectionProps {
  items: MenuItem[];
  quantities: Record<string, number>;
  onChangeQuantity: (itemId: string, nextQuantity: number) => void;
  disabled?: boolean;
}

export function MenuSection({
  items,
  quantities,
  onChangeQuantity,
  disabled = false,
}: MenuSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | MenuCategory>('All');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visibleItems =
    selectedCategory === 'All'
      ? items
      : items.filter((item) => item.category === selectedCategory);

  const featuredItems =
    selectedCategory === 'All'
      ? items.filter((item) => FEATURED_IMAGE_IDS.has(item.id))
      : [];

  return (
    <section aria-labelledby="sona-menu-heading" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-stone-200 pb-4">
        <div>
          <h2
            id="sona-menu-heading"
            className="font-display text-2xl font-semibold tracking-tight text-stone-900"
          >
            Sona Restaurant Menu
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Sample South Indian prices in Indian rupees · Authoritative pricing calculated on the backend
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Filter menu by category"
          className="flex flex-wrap gap-1 rounded-lg bg-stone-100 p-1"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 ${
                  active
                    ? 'bg-white text-stone-900 shadow-xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {featuredItems.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {featuredItems.map((item) => {
            const imgSrc = DISH_IMAGES[item.id];
            const showFallback = !imgSrc || failedImages[item.id];
            const qty = quantities[item.id] ?? 0;

            return (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
                  {!showFallback ? (
                    <img
                      src={imgSrc}
                      alt={`${item.name} served at Sona Restaurant`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-stone-100 text-stone-400">
                      <Utensils className="h-6 w-6" aria-hidden="true" />
                      <span className="text-xs font-medium text-stone-500">{item.name}</span>
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-sm font-semibold text-stone-900">{item.name}</h3>
                      <span className="font-mono text-sm font-semibold tabular-nums text-stone-900">
                        ₹{item.priceInr}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      {item.servingLabel} · {item.spiceLevel}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-end">
                    {qty === 0 ? (
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => onChangeQuantity(item.id, 1)}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-900 transition-colors hover:border-emerald-800 hover:bg-emerald-50 hover:text-emerald-900 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 whitespace-nowrap shrink-0"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        Add
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-900 px-1.5 py-1 text-white">
                        <button
                          type="button"
                          disabled={disabled}
                          aria-label={`Remove one ${item.name}`}
                          onClick={() => onChangeQuantity(item.id, qty - 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-emerald-800 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                        <span className="min-w-[1.25rem] text-center font-mono text-xs font-semibold tabular-nums">
                          {qty}
                        </span>
                        <button
                          type="button"
                          disabled={disabled || qty >= 20}
                          aria-label={`Add one more ${item.name}`}
                          onClick={() => onChangeQuantity(item.id, qty + 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-emerald-800 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-stone-200 bg-white divide-y divide-stone-200">
        {visibleItems.map((item) => {
          const qty = quantities[item.id] ?? 0;
          return (
            <div
              key={item.id}
              className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between hover:bg-stone-50/70 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                  <h3 className="text-sm font-semibold text-stone-900">{item.name}</h3>
                  <span className="text-xs text-stone-500">
                    {item.category} · {item.servingLabel} · Vegetarian · {item.spiceLevel}
                  </span>
                </div>
                <p className="mt-0.5 text-xs leading-relaxed text-stone-600">
                  {item.description}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end shrink-0">
                <span className="font-mono text-sm font-semibold tabular-nums text-stone-900">
                  ₹{item.priceInr.toFixed(2)}
                </span>

                {qty === 0 ? (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onChangeQuantity(item.id, 1)}
                    className="inline-flex min-h-[38px] min-w-[78px] items-center justify-center gap-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-900 transition-colors hover:border-emerald-800 hover:bg-emerald-50 hover:text-emerald-900 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-800 whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    Add
                  </button>
                ) : (
                  <div className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-emerald-900 px-1.5 py-1 text-white">
                    <button
                      type="button"
                      disabled={disabled}
                      aria-label={`Decrease quantity of ${item.name}`}
                      onClick={() => onChangeQuantity(item.id, qty - 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-emerald-800 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <span className="min-w-[1.25rem] text-center font-mono text-xs font-semibold tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      disabled={disabled || qty >= 20}
                      aria-label={`Increase quantity of ${item.name}`}
                      onClick={() => onChangeQuantity(item.id, qty + 1)}
                      className="flex h-7 w-7 items-center justify-center rounded-md hover:bg-emerald-800 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                      <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
