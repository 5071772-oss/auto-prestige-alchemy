import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import type { StockModel, StockVariant } from "@/lib/chatium-stock";
import { pluralCars, pluralVariants } from "@/lib/chatium-stock";

/** Короткая строка варианта: «G 63 AMG · 2026 · Классический сер — 4 шт.» */
export function variantLabel(variant: StockVariant): string {
  return [variant.trim, String(variant.year), variant.colorText].filter(Boolean).join(" · ");
}

/**
 * Карточка модели склада: одна карточка на модель, внутри — все машины этой
 * модели в наличии (цвета, комплектации, цены). Без фото: у склада их нет,
 * а выдумывать нельзя — машина конкретная, цвет конкретный.
 */
export function StockModelCard({ model }: { model: StockModel }) {
  const preview = model.variants.slice(0, 3);
  const rest = model.variants.length - preview.length;

  return (
    <Reveal className="h-full">
      <Link
        to={`/catalog/model/${model.slug}`}
        className="group flex h-full flex-col rounded-sm border border-border bg-graphite-deep p-6 transition-smooth hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-[10px] uppercase tracking-[0.3em] text-primary">{model.classLabel}</div>
            <h3 className="mt-2 font-display text-2xl leading-tight text-gradient-soft">
              {model.brand} {model.model}
            </h3>
          </div>
          <div className="shrink-0 text-right">
            <div className="font-display text-3xl leading-none text-primary">{model.totalCars}</div>
            <div className="mt-1 text-[10px] uppercase tracking-widest text-muted-foreground">
              {pluralCars(model.totalCars)} в наличии
            </div>
          </div>
        </div>

        <div className="mt-4 text-sm text-foreground">{model.priceFromText}</div>

        <ul className="mt-5 flex-1 space-y-2.5 border-t border-border pt-4 text-xs text-muted-foreground">
          {preview.map((variant, index) => (
            <li key={index} className="flex items-start justify-between gap-3">
              <span className="min-w-0 leading-snug">
                {variant.trim && <span className="text-foreground">{variant.trim}</span>}
                {variant.trim && " · "}
                {variant.year} · {variant.colorText}
                {variant.quantity > 1 && <span className="text-primary"> — {variant.quantity} шт.</span>}
              </span>
              <span className="whitespace-nowrap text-primary">{variant.priceCashText}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-primary">
          <span>
            {rest > 0
              ? `Ещё ${rest} ${pluralVariants(rest)}`
              : "Все варианты и цены"}
          </span>
          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </div>
      </Link>
    </Reveal>
  );
}

/** Секция склада на странице каталога и страницах классов. */
export function StockModelsSection({ models }: { models: StockModel[] }) {
  if (models.length === 0) return null;

  return (
    <section className="container mt-24" id="stock">
      <div className="flex flex-wrap items-end justify-between gap-6 border-t border-border pt-16">
        <div>
          <div className="inline-flex items-center gap-3 text-xs uppercase tracking-[0.35em] text-primary">
            <span aria-hidden="true" className="h-px w-8 bg-primary/60" />
            Склад Москва
          </div>
          <h2 className="mt-4 font-display text-3xl sm:text-4xl">
            Ещё <span className="italic text-gradient-gold">{models.length}</span>{" "}
            {models.length === 1 ? "модель" : models.length < 5 ? "модели" : "моделей"} в наличии
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Одна карточка — одна модель: внутри все машины этой модели на складе, с цветами,
            комплектациями и ценами. Наличие и цену выбранного варианта подтверждаю перед сделкой.
          </p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {models.map((model) => (
          <StockModelCard key={model.id} model={model} />
        ))}
      </div>
    </section>
  );
}
