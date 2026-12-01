"use client";

import { collection, getDocs } from "firebase/firestore";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";
import { db } from "@/lib/firebase";
import { FALLBACK_PRODUCT_IMAGE_URL, getProductImageUrl } from "@/lib/image-urls";
import type { CartItem, ShopItem } from "@/lib/shop-types";
import { Group } from "./ui";

type SortOption = "name-asc" | "name-desc" | "price-asc" | "price-desc";

const CART_STORAGE_KEY = "portfolio-shop-cart";
// Encomendas da loja seguem por WhatsApp (comportamento da v1, mantido).
const WHATSAPP_NUMBER = "244943670112";

const isCartItem = (item: unknown): item is CartItem =>
  typeof item === "object" &&
  item !== null &&
  typeof (item as CartItem).id === "string" &&
  typeof (item as CartItem).name === "string" &&
  typeof (item as CartItem).price === "number" &&
  typeof (item as CartItem).quantity === "number" &&
  (item as CartItem).quantity > 0;

function ProductImage({ src, alt, className }: { src: string; alt: string; className: string }) {
  const [current, setCurrent] = useState(getProductImageUrl(src));
  useEffect(() => setCurrent(getProductImageUrl(src)), [src]);
  return (
    // Imagens de vários domínios externos (Firestore); sem next/image de propósito.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={current}
      alt={alt}
      loading="lazy"
      onError={() => {
        if (current !== FALLBACK_PRODUCT_IMAGE_URL) setCurrent(FALLBACK_PRODUCT_IMAGE_URL);
      }}
      className={className}
    />
  );
}

const stepButton =
  "flex h-11 w-11 items-center justify-center rounded-full text-base transition-opacity hover:opacity-70";

export function ShopScreen() {
  const locale = useLocale();
  const t = useTranslations("Shop");
  const [items, setItems] = useState<ShopItem[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartReady, setCartReady] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [sort, setSort] = useState<SortOption>("name-asc");
  const [search, setSearch] = useState("");

  const formatPrice = (price: number) =>
    new Intl.NumberFormat(locale === "pt" ? "pt-AO" : "en-US", {
      style: "currency",
      currency: "AOA",
      maximumFractionDigits: 0,
    }).format(price);

  useEffect(() => {
    getDocs(collection(db, "items"))
      .then((snapshot) => {
        setItems(
          snapshot.docs.map((itemDoc) => {
            const data = itemDoc.data();
            return {
              id: itemDoc.id,
              name: String(data.name ?? ""),
              price: Number(data.price ?? 0),
              imageUrl: String(data.imageUrl ?? ""),
            };
          }),
        );
        setStatus("ready");
      })
      .catch(() => setStatus("error"));
  }, []);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? "[]") as unknown;
      if (Array.isArray(saved)) setCart(saved.filter(isCartItem));
    } catch {
      localStorage.removeItem(CART_STORAGE_KEY);
    } finally {
      setCartReady(true);
    }
  }, []);

  useEffect(() => {
    if (cartReady) localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart, cartReady]);

  // Atualiza nome/preço do carrinho com o catálogo e remove o que já não existe.
  useEffect(() => {
    if (!cartReady || status !== "ready") return;
    setCart((current) =>
      current.flatMap((cartItem) => {
        const item = items.find((candidate) => candidate.id === cartItem.id);
        return item ? [{ ...item, quantity: cartItem.quantity }] : [];
      }),
    );
  }, [cartReady, items, status]);

  const visible = useMemo(() => {
    const term = search.trim().toLocaleLowerCase(locale);
    return items
      .filter((item) => item.name.toLocaleLowerCase(locale).includes(term))
      .sort((a, b) => {
        if (sort === "price-asc") return a.price - b.price;
        if (sort === "price-desc") return b.price - a.price;
        const byName = a.name.localeCompare(b.name, locale);
        return sort === "name-asc" ? byName : -byName;
      });
  }, [items, locale, search, sort]);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const quantityOf = (id: string) => cart.find((item) => item.id === id)?.quantity ?? 0;

  const add = (item: ShopItem) =>
    setCart((current) =>
      current.some((cartItem) => cartItem.id === item.id)
        ? current.map((cartItem) =>
            cartItem.id === item.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem,
          )
        : [...current, { ...item, quantity: 1 }],
    );

  const changeQuantity = (id: string, amount: number) =>
    setCart((current) =>
      current
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity + amount } : item))
        .filter((item) => item.quantity > 0),
    );

  const checkout = () => {
    const message = [
      t("orderIntro"),
      "",
      ...cart.map(
        (item) => `- ${item.quantity}x ${item.name} (${formatPrice(item.price * item.quantity)})`,
      ),
      "",
      `${t("orderTotal")}: ${formatPrice(cartTotal)}`,
      t("orderClosing"),
    ].join("\n");
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  useEffect(() => {
    if (cartCount === 0) setCartOpen(false);
  }, [cartCount]);

  const fieldClass =
    "h-11 w-full rounded-xl border border-ui-line bg-ui-surface px-3 text-base text-ui-fg outline-none placeholder:text-ui-muted focus-visible:border-ui-fg sm:text-sm";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2 pt-2">
        <h1 className="app-title m-0 text-4xl leading-10">{t("eyebrow")}</h1>
        <p className="m-0 font-medium">{t("title")}</p>
        <p className="m-0 text-ui-muted">{t("subtitle")}</p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="sr-only" htmlFor="shop-search">
          {t("searchPlaceholder")}
        </label>
        <input
          id="shop-search"
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t("searchPlaceholder")}
          className={fieldClass}
        />
        <select
          value={sort}
          onChange={(event) => setSort(event.target.value as SortOption)}
          aria-label={t("sortLabel")}
          className={fieldClass}
        >
          <option value="name-asc">{t("sortNameAsc")}</option>
          <option value="name-desc">{t("sortNameDesc")}</option>
          <option value="price-asc">{t("sortPriceAsc")}</option>
          <option value="price-desc">{t("sortPriceDesc")}</option>
        </select>
      </div>

      {status === "loading" ? (
        <div className="grid grid-cols-2 gap-3" aria-busy="true" aria-label={t("loading")}>
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="flex flex-col gap-2">
              <div className="aspect-[4/5] rounded-2xl bg-ui-surface motion-safe:animate-pulse" />
              <div className="h-4 w-3/4 rounded bg-ui-surface" />
              <div className="h-4 w-1/2 rounded bg-ui-surface" />
            </div>
          ))}
        </div>
      ) : null}

      {status === "error" ? <p className="m-0 text-ui-muted">{t("error")}</p> : null}

      {status === "ready" ? (
        <section className="flex flex-col gap-3" aria-label={t("eyebrow")}>
          <p className="app-caption m-0" aria-live="polite">
            {search ? t("searchingFor", { term: search }) : t("results", { count: visible.length })}
          </p>
          {visible.length > 0 ? (
            <ul className="m-0 grid list-none grid-cols-2 gap-x-3 gap-y-5 p-0">
              {visible.map((item) => {
                const quantity = quantityOf(item.id);
                return (
                  <li key={item.id} className="flex flex-col gap-2">
                    <ProductImage
                      src={item.imageUrl}
                      alt={item.name}
                      className="aspect-[4/5] w-full rounded-2xl bg-ui-surface object-cover"
                    />
                    <div className="flex flex-col">
                      <span className="line-clamp-2 font-medium leading-5">{item.name}</span>
                      <span className="text-xs text-ui-muted">{formatPrice(item.price)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => add(item)}
                      className={`min-h-11 rounded-full px-3 text-xs font-medium transition-opacity hover:opacity-80 ${
                        quantity > 0
                          ? "border border-ui-line bg-ui-surface text-ui-fg"
                          : "bg-ui-fg text-ui-bg"
                      }`}
                    >
                      {quantity > 0 ? t("inCart", { quantity }) : t("addToCart")}
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="flex flex-col items-start gap-2">
              <p className="m-0 font-medium">{t("noitems")}</p>
              <p className="m-0 text-ui-muted">{t("noitemsHint")}</p>
              <button
                type="button"
                onClick={() => setSearch("")}
                className="min-h-11 underline underline-offset-4"
              >
                {t("clearSearch")}
              </button>
            </div>
          )}
        </section>
      ) : null}

      <Group inset>
        {[
          [t("directOrder"), t("directOrderText")],
          [t("confirmation"), t("confirmationText")],
          [t("delivery"), t("deliveryText")],
        ].map(([title, text], index) => (
          <div
            key={title}
            className={`flex flex-col gap-0.5 py-3.5 ${index < 2 ? "border-b border-ui-line" : ""}`}
          >
            <span className="font-medium">{title}</span>
            <span className="text-xs leading-[18px] text-ui-muted">{text}</span>
          </div>
        ))}
      </Group>

      {cartCount > 0 ? (
        <div className="sticky bottom-0 -mx-1 flex flex-col gap-2 pb-1">
          {cartOpen ? (
            <div
              id="shop-cart"
              role="region"
              aria-label={t("cart")}
              className="flex max-h-[360px] flex-col overflow-hidden rounded-[20px] border border-ui-line bg-ui-surface"
            >
              <div className="flex items-center justify-between border-b border-ui-line px-4 py-2">
                <span className="app-caption">{t("cartItems", { count: cartCount })}</span>
                <button
                  type="button"
                  onClick={() => setCart([])}
                  className="min-h-11 text-xs text-ui-muted hover:text-ui-fg"
                >
                  {t("clearCart")}
                </button>
              </div>
              <ul className="app-scroll m-0 list-none overflow-y-auto px-4 py-0">
                {cart.map((item, index) => (
                  <li
                    key={item.id}
                    className={`flex items-center gap-3 py-3 ${
                      index < cart.length - 1 ? "border-b border-ui-line" : ""
                    }`}
                  >
                    <ProductImage
                      src={item.imageUrl}
                      alt=""
                      className="h-14 w-11 flex-none rounded-lg bg-ui-bg object-cover"
                    />
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate font-medium">{item.name}</span>
                      <span className="text-xs text-ui-muted">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <button
                        type="button"
                        onClick={() => changeQuantity(item.id, -1)}
                        aria-label={`${t("decreaseQuantity")} — ${item.name}`}
                        className={stepButton}
                      >
                        −
                      </button>
                      <span className="w-5 text-center text-xs" aria-live="polite">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => changeQuantity(item.id, 1)}
                        aria-label={`${t("increaseQuantity")} — ${item.name}`}
                        className={stepButton}
                      >
                        +
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="flex flex-col gap-2 border-t border-ui-line p-4">
                <button type="button" onClick={checkout} className="app-pill w-full">
                  {t("checkout")} ↗
                </button>
                <p className="m-0 text-center text-xs leading-[18px] text-ui-muted">
                  {t("checkoutHint")}
                </p>
              </div>
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => setCartOpen((open) => !open)}
            aria-expanded={cartOpen}
            aria-controls="shop-cart"
            className="flex min-h-[50px] items-center justify-between rounded-full bg-ui-fg px-5 text-ui-bg transition-opacity hover:opacity-85"
          >
            <span className="font-medium">
              {cartOpen ? t("closeCart") : `${t("cart")} · ${cartCount}`}
            </span>
            <span className="text-xs">{formatPrice(cartTotal)}</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
