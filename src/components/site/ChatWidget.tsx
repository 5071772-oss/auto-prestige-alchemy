import { useState } from "react";
import { useLocation } from "react-router-dom";
import { MessageCircle, X } from "lucide-react";

/**
 * Чат с Алексеем Николаевым на всех страницах сайта.
 *
 * Кнопка открывает панель с публичной страницей чата из Chatium. Сообщения
 * попадают в канал Sender «Чат на сайте nixxon-auto.ru», оттуда их получает
 * продавец. Со страницы автомобиля или модели в адрес чата передаётся, какую
 * машину смотрит человек: продавец сразу видит контекст.
 */
const CHAT_URL = "https://avnhome2012.chatium.ru/premium-auto/chat";

function buildChatUrl(pathname: string): string {
  const params = new URLSearchParams();
  const modelMatch = pathname.match(/^\/catalog\/model\/([^/]+)\/?$/);
  const carMatch = pathname.match(/^\/catalog\/([^/]+)\/?$/);

  if (modelMatch?.[1]) {
    params.set("model", decodeURIComponent(modelMatch[1]));
  } else if (carMatch?.[1] && carMatch[1] !== "model") {
    params.set("car", decodeURIComponent(carMatch[1]));
  }

  params.set("page", pathname);
  return `${CHAT_URL}?${params.toString()}`;
}

export default function ChatWidget() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [src, setSrc] = useState("");

  const openChat = () => {
    setSrc(buildChatUrl(location.pathname));
    setOpen(true);
  };

  return (
    <>
      {open && (
        <div
          className="fixed bottom-4 right-4 z-[60] h-[min(640px,calc(100vh-2rem))] w-[calc(100vw-2rem)] max-w-[390px] overflow-hidden rounded-2xl border border-primary/30 bg-background shadow-2xl sm:bottom-6 sm:right-6"
          role="dialog"
          aria-label="Чат с Алексеем Николаевым"
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Закрыть чат"
            className="absolute right-3 top-3 z-10 flex size-8 items-center justify-center rounded-full border border-border bg-background/80 text-muted-foreground backdrop-blur transition-colors hover:border-primary/60 hover:text-primary"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
          <iframe
            src={src}
            title="Чат с Алексеем Николаевым"
            className="h-full w-full border-0"
            allow="clipboard-write"
          />
        </div>
      )}

      {!open && (
        <button
          type="button"
          onClick={openChat}
          aria-label="Открыть чат с Алексеем Николаевым"
          className="group fixed bottom-4 right-4 z-[60] flex items-center gap-2 rounded-full border border-primary/40 bg-background/95 px-4 py-3 text-sm font-medium text-foreground shadow-2xl backdrop-blur transition-smooth hover:border-primary hover:text-primary sm:bottom-6 sm:right-6"
        >
          <MessageCircle className="size-5 text-primary" aria-hidden="true" />
          <span>Чат с Алексеем</span>
        </button>
      )}
    </>
  );
}
