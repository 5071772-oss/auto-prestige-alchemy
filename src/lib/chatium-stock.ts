import { useEffect, useMemo, useState } from "react";

/**
 * Склад Москва: модели в наличии с вариантами (мотор, год, цвет, цена, количество).
 *
 * Живёт в Chatium, отдельно от витрины автомобилей: там — конкретные машины
 * с фотографиями и подробными описаниями, здесь — карточка модели, внутри
 * которой список всех машин этой модели на складе. Сайт только показывает.
 */

const STOCK_URL = "https://avnhome2012.chatium.ru/premium-auto/catalog/api/public/stock";

/** Копия склада в браузере: следующая страница открывается уже с данными. */
const CACHE_KEY = "nixxon-stock-v3";
const CACHE_TTL_MS = 30 * 60 * 1000;
const TIMEOUT_MS = 10_000;

export interface StockVariant {
  trim: string;
  year: number;
  colorBody: string;
  colorInterior: string;
  colorText: string;
  mileage: number | null;
  mileageText: string;
  priceCash: number | null;
  priceCashText: string;
  vatIncluded: boolean;
  quantity: number;
}

export interface StockModel {
  id: string;
  slug: string;
  brand: string;
  model: string;
  title: string;
  carClass?: "premium" | "luxury" | "exclusive";
  classLabel: string;
  totalCars: number;
  priceFrom: number | null;
  priceFromText: string;
  variants: StockVariant[];
}

interface ApiResponse {
  version: number;
  count: number;
  totalCars: number;
  updatedAt: string;
  models: StockModel[];
}

async function fetchStock(): Promise<StockModel[] | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(STOCK_URL, {
      headers: { accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as ApiResponse;
    if (!Array.isArray(payload?.models)) return null;
    return payload.models;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function readCache(): StockModel[] | null {
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at?: number; models?: StockModel[] };
    if (!parsed?.models?.length) return null;
    if (typeof parsed.at === "number" && Date.now() - parsed.at > CACHE_TTL_MS) return null;
    return parsed.models;
  } catch {
    return null;
  }
}

function writeCache(models: StockModel[]): void {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), models }));
  } catch {
    // приватный режим или переполненное хранилище — обойдёмся без копии
  }
}

export interface StockState {
  models: StockModel[];
  fromChatium: boolean;
  loading: boolean;
}

/** Склад для страницы: сначала копия из браузера, потом свежие данные из Chatium. */
export function useStock(): StockState {
  const cached = useMemo(readCache, []);
  const [state, setState] = useState<StockState>({
    models: cached ?? [],
    fromChatium: Boolean(cached),
    loading: !cached,
  });

  useEffect(() => {
    let alive = true;
    void (async () => {
      const models = await fetchStock();
      if (!alive) return;
      if (models) {
        writeCache(models);
        setState({ models, fromChatium: true, loading: false });
        return;
      }
      setState((previous) => ({ ...previous, loading: false }));
    })();
    return () => {
      alive = false;
    };
  }, []);

  return state;
}

/** Склонение: 1 машина, 2 машины, 5 машин. */
export function pluralCars(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return "машина";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "машины";
  return "машин";
}

/** Склонение для вариантов: 1 вариант, 2 варианта, 5 вариантов. */
export function pluralVariants(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return "вариант";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "варианта";
  return "вариантов";
}
