import { useEffect, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, MessageCircle, Phone, Send } from "lucide-react";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import LeadForm from "@/components/LeadForm";
import { SectionLabel } from "@/components/site/SectionLabel";
import { useStock, pluralCars, type StockVariant } from "@/lib/chatium-stock";
import { useSeo } from "@/lib/seo";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { MESSENGER_MAX_URL, PHONE, PHONE_FORMATTED, TELEGRAM_HANDLE, TELEGRAM_URL } from "@/lib/brand";

/**
 * Страница модели склада: /catalog/model/mercedes-benz-g-class
 *
 * Одна страница на модель, внутри — все машины этой модели в наличии: мотор,
 * год, цвет, цена и количество. Нужна для рекламы и поиска: человек ищет
 * «Mercedes G-Class купить», а не конкретный цвет. Кнопка «Запросить» кладёт
 * выбранный вариант в форму заявки.
 */
export default function StockModel() {
  const { slug = "" } = useParams();
  const { models, loading } = useStock();
  const model = useMemo(() => models.find((item) => item.slug === slug), [models, slug]);

  useSeo({
    title: model
      ? `${model.brand} ${model.model} — ${model.totalCars} ${pluralCars(model.totalCars)} в наличии | Николаев Premium auto`
      : "Модель — Николаев Premium Auto",
    description: model
      ? `${model.brand} ${model.model} в наличии на складе в Москве: ${model.totalCars} ${pluralCars(model.totalCars)}, ${model.priceFromText}. Цвета, комплектации и цены — выберите вариант и оставьте заявку.`
      : "Автомобили в наличии на складе в Москве.",
    path: `/catalog/model/${slug}`,
  });

  useHashScroll();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  const groups = useMemo(() => {
    if (!model) return [];
    const map = new Map<string, StockVariant[]>();
    for (const variant of model.variants) {
      const key = variant.trim;
      const list = map.get(key) ?? [];
      list.push(variant);
      map.set(key, list);
    }
    return [...map.entries()].map(([trim, variants]) => ({ trim, variants }));
  }, [model]);

  const requestVariant = (variant: StockVariant) => {
    if (!model) return;
    const car = [model.brand + " " + model.model, variant.trim, String(variant.year), variant.colorText]
      .filter(Boolean)
      .join(", ");
    window.dispatchEvent(new CustomEvent("car-selected", { detail: { car } }));
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (!model) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <SiteHeader />
        <main className="container pt-40 pb-24">
          <SectionLabel>Склад Москва</SectionLabel>
          <h1 className="mt-6 font-display text-4xl">{loading ? "Смотрю склад…" : "Модель не найдена"}</h1>
          {!loading && (
            <p className="mt-4 max-w-xl text-muted-foreground">
              Такой модели в списке склада нет. Посмотрите весь каталог — там витрина и все модели в наличии.
            </p>
          )}
          <Link
            to="/catalog"
            className="mt-8 inline-flex h-12 items-center border border-border px-6 text-xs uppercase tracking-[0.2em] transition-smooth hover:border-primary"
          >
            Весь каталог
          </Link>
        </main>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <main className="pt-32 pb-24">
        <section className="container">
          <Link
            to="/catalog"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground transition-smooth hover:text-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Весь каталог
          </Link>

          <div className="mt-8">
            <SectionLabel>Склад Москва</SectionLabel>
            <h1 className="mt-5 font-display text-4xl leading-tight lg:text-5xl">
              {model.brand} <span className="italic text-gradient-gold">{model.model}</span>
            </h1>
            <div className="mt-5 flex flex-wrap items-baseline gap-x-6 gap-y-2">
              <span className="text-xl text-foreground">
                {model.totalCars} {pluralCars(model.totalCars)} в наличии
              </span>
              <span className="text-xl text-primary">{model.priceFromText}</span>
            </div>
            <p className="mt-5 max-w-2xl leading-relaxed text-muted-foreground">
              Наличие и цены — по складу в Москве. Перед сделкой подтверждаю наличие и условия
              выбранной машины; если её уже забрали — предложу такую же или похожую.
            </p>
          </div>
        </section>

        <section className="container mt-16">
          <div className="border border-border">
            {groups.map((group) => (
              <div key={group.trim || "no-trim"} className="border-b border-border last:border-b-0">
                {(group.trim || groups.length > 1) && (
                  <div className="flex flex-wrap items-baseline justify-between gap-2 bg-graphite-deep px-5 py-3 sm:px-6">
                    <h2 className="font-display text-xl text-gradient-soft">{group.trim || "Комплектация уточняется"}</h2>
                    <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                      {group.variants.reduce((sum, variant) => sum + variant.quantity, 0)} шт.
                    </span>
                  </div>
                )}
                <div className="divide-y divide-border">
                  {group.variants.map((variant, index) => (
                    <div
                      key={index}
                      className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4 sm:px-6"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-sm text-foreground">
                          {variant.year} год{variant.mileageText ? ` · ${variant.mileageText}` : ""}
                        </div>
                        <div className="mt-1 text-xs text-muted-foreground">{variant.colorText}</div>
                        {variant.quantity > 1 && (
                          <div className="mt-2 inline-flex items-center gap-1 border border-primary/40 px-2 py-0.5 text-[10px] uppercase tracking-[0.2em] text-primary">
                            {variant.quantity} шт. в наличии
                          </div>
                        )}
                      </div>
                      <div className="font-display text-xl text-primary">{variant.priceCashText}</div>
                      <button
                        type="button"
                        onClick={() => requestVariant(variant)}
                        className="inline-flex h-10 items-center border border-border px-5 text-[10px] uppercase tracking-[0.2em] transition-smooth hover:border-primary hover:bg-primary/10"
                      >
                        Запросить
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
            Цены указаны так, как их отдаёт склад: без пометки — за наличные, «с НДС» — с налогом.
            Наличие и состав комплектации подтверждаю перед сделкой.
          </p>
        </section>

        <section id="contact" className="container mt-24">
          <div className="grid items-start gap-14 lg:grid-cols-2">
            <div>
              <SectionLabel>Персональный запрос</SectionLabel>
              <h2 className="mt-6 font-display text-3xl leading-tight sm:text-4xl">
                Подберу <span className="italic text-gradient-gold">под вашу задачу</span>
              </h2>
              <p className="mt-6 max-w-lg leading-relaxed text-muted-foreground">
                Напишите, какой вариант интересует, — проверю наличие и цену, пришлю фотографии
                и условия. Если машина не подходит под то, как вы ездите, скажу об этом прямо
                и предложу другую.
              </p>

              <div className="mt-10">
                <div className="mb-4 text-xs uppercase tracking-widest text-muted-foreground">Связь напрямую</div>
                <div className="flex flex-wrap gap-4">
                  <a
                    href={`tel:${PHONE}`}
                    className="group flex items-center gap-3 rounded-sm border border-border bg-graphite-deep p-4 transition-smooth hover:border-primary"
                  >
                    <div className="flex h-10 w-10 items-center justify-center bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-smooth">
                      <Phone className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Звонок</div>
                      <div className="text-sm font-medium">{PHONE_FORMATTED}</div>
                    </div>
                  </a>
                  <a
                    href={TELEGRAM_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 rounded-sm border border-border bg-graphite-deep p-4 transition-smooth hover:border-primary"
                  >
                    <div className="flex h-10 w-10 items-center justify-center bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-smooth">
                      <Send className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Telegram</div>
                      <div className="text-sm font-medium">{TELEGRAM_HANDLE}</div>
                    </div>
                  </a>
                  <a
                    href={MESSENGER_MAX_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 rounded-sm border border-border bg-graphite-deep p-4 transition-smooth hover:border-primary"
                  >
                    <div className="flex h-10 w-10 items-center justify-center bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-smooth">
                      <MessageCircle className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Max</div>
                      <div className="text-sm font-medium">Messenger</div>
                    </div>
                  </a>
                </div>
              </div>
            </div>

            <LeadForm defaultModel={`${model.brand} ${model.model}`} />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
