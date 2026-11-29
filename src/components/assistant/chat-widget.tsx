import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Bot, Loader2, RotateCcw, Send, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActionCard, type AssistantAction } from "./action-card";
import { Textarea } from "@/components/ui/textarea";
import { api, errorMessage } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { formatBDT, formatShortDate } from "@/lib/format";
import { tourImage } from "@/lib/tour";
import { cn } from "@/lib/utils";

interface TourCard {
  slug: string;
  title: string;
  thumbnail?: string;
  location?: string;
  costFrom?: number;
  startDate?: string;
}
interface ChatTurn {
  role: "user" | "assistant";
  content: string;
  tours?: TourCard[];
  actions?: AssistantAction[];
  error?: boolean;
}

/** sessionStorage prefix; the full key adds the account id (or "guest"). Cleared on sign-out. */
export const STORAGE_KEY = "tourpro-assistant";

function loadHistory(owner: string): ChatTurn[] {
  try {
    sessionStorage.removeItem(STORAGE_KEY); // old shared key from before histories were per account
    return JSON.parse(sessionStorage.getItem(`${STORAGE_KEY}:${owner}`) ?? "[]") as ChatTurn[];
  } catch {
    return [];
  }
}
const SUGGESTIONS = ["Beach tours under ৳15,000", "সিলেটে কী কী ট্যুর আছে?", "Book Sajek for 2 people", "Show my bookings"];

/* ---------- tiny, safe markdown: **bold**, [link](/path), bullet lists. No raw HTML. ---------- */

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\*\*([^*]+)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    if (m[1]) out.push(<strong key={`${keyBase}-${i++}`}>{m[1]}</strong>);
    else if (m[3].startsWith("/")) {
      out.push(
        <Link key={`${keyBase}-${i++}`} to={m[3]} className="font-medium text-primary underline-offset-2 hover:underline">
          {m[2]}
        </Link>,
      );
    } else out.push(m[2]); // only site-relative links are clickable
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Markdown({ text }: { text: string }) {
  const blocks: ReactNode[] = [];
  let list: string[] = [];
  const flush = (key: number) => {
    if (!list.length) return;
    blocks.push(
      <ul key={`ul-${key}`} className="my-1 list-disc space-y-0.5 pl-5">
        {list.map((li, i) => (
          <li key={i}>{inline(li, `li-${key}-${i}`)}</li>
        ))}
      </ul>,
    );
    list = [];
  };
  text.split("\n").forEach((line, idx) => {
    const bullet = line.match(/^\s*[*-]\s+(.*)$/);
    if (bullet) {
      list.push(bullet[1]);
      return;
    }
    flush(idx);
    if (line.trim()) blocks.push(<p key={`p-${idx}`}>{inline(line, `p-${idx}`)}</p>);
  });
  flush(-1);
  return <div className="space-y-1.5">{blocks}</div>;
}

/* ------------------------------------ widget ------------------------------------ */

/** Floating AI travel assistant for the public site. Hidden when the backend has no AI key. */
export function ChatWidget() {
  const status = useQuery({
    queryKey: ["assistant", "status"],
    queryFn: async () => (await api<{ enabled: boolean }>("/assistant/status")).data,
    staleTime: 10 * 60 * 1000,
    retry: false,
  });
  const [open, setOpen] = useState(false);
  const [greet, setGreet] = useState(() => !localStorage.getItem("tourpro-assistant-greeted"));
  const dismissGreet = () => {
    setGreet(false);
    localStorage.setItem("tourpro-assistant-greeted", "1");
  };
  const [input, setInput] = useState("");
  // each account (or guest) has its own history in this browser tab; switching account switches history
  const { user } = useAuth();
  const owner = user?._id ?? "guest";
  const [chat, setChat] = useState(() => ({ owner, turns: loadHistory(owner) }));
  if (chat.owner !== owner) setChat({ owner, turns: loadHistory(owner) });
  const turns = chat.owner === owner ? chat.turns : [];
  const setTurns = (update: ChatTurn[] | ((t: ChatTurn[]) => ChatTurn[])) =>
    setChat((c) => ({ owner: c.owner, turns: typeof update === "function" ? update(c.turns) : update }));
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    sessionStorage.setItem(`${STORAGE_KEY}:${chat.owner}`, JSON.stringify(chat.turns.slice(-30)));
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [chat]);
  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  const send = useMutation({
    mutationFn: async (history: ChatTurn[]) =>
      (
        await api<{ reply: string; tours: TourCard[]; actions?: AssistantAction[] }>("/assistant/chat", {
          method: "POST",
          body: { messages: history.filter((t) => !t.error).map(({ role, content }) => ({ role, content })) },
        })
      ).data,
    onSuccess: (data) => setTurns((t) => [...t, { role: "assistant", content: data.reply, tours: data.tours, actions: data.actions }]),
    onError: (e) => setTurns((t) => [...t, { role: "assistant", content: errorMessage(e), error: true }]),
  });

  const ask = (text: string) => {
    const content = text.trim();
    if (!content || send.isPending) return;
    const next = [...turns, { role: "user" as const, content: content.slice(0, 2000) }];
    setTurns(next);
    setInput("");
    send.mutate(next);
  };

  if (!status.data?.enabled) return null;

  return (
    <div className="fixed right-4 bottom-[calc(1rem+var(--mobile-bar,0px))] z-50 flex flex-col items-end gap-3 transition-[bottom] duration-200 sm:right-6 sm:bottom-[calc(1.5rem+var(--mobile-bar,0px))]">
      {open && (
        <section
          aria-label="TourPro travel assistant"
          className="flex h-[min(600px,calc(100dvh-7rem))] w-[min(400px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border bg-card shadow-2xl shadow-ink/20"
        >
          <header className="flex items-center gap-3 border-b bg-gradient-to-r from-primary to-brand-accent px-4 py-3 text-primary-foreground">
            <span className="flex size-9 items-center justify-center rounded-full bg-white/20">
              <Sparkles className="size-5" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="font-semibold leading-tight">TourPro Assistant</div>
              <div className="text-xs opacity-80">Ask about tours, prices & bookings · AI may make mistakes</div>
            </div>
            {turns.length > 0 && (
              <Button size="icon-sm" variant="ghost" className="text-primary-foreground hover:bg-white/15 hover:text-primary-foreground" aria-label="New chat" onClick={() => setTurns([])}>
                <RotateCcw />
              </Button>
            )}
            <Button size="icon-sm" variant="ghost" className="text-primary-foreground hover:bg-white/15 hover:text-primary-foreground" aria-label="Close assistant" onClick={() => setOpen(false)}>
              <X />
            </Button>
          </header>

          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-4 text-sm" aria-live="polite">
            {turns.length === 0 && (
              <div className="space-y-3">
                <div className="flex gap-2">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Bot className="size-4" /></span>
                  <div className="rounded-2xl rounded-tl-sm bg-muted px-3 py-2">
                    Hi! I can find tours, check dates and seats, book a trip for you, take payments for unpaid bookings and pass messages to our planners. ইংরেজি বা বাংলায় জিজ্ঞেস করুন।
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pl-9">
                  {SUGGESTIONS.map((s) => (
                    <button key={s} type="button" onClick={() => ask(s)} className="rounded-full border bg-background px-3 py-1.5 text-xs transition-colors hover:border-primary hover:text-primary">
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {turns.map((t, i) =>
              t.role === "user" ? (
                <div key={i} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-3 py-2 whitespace-pre-line text-primary-foreground">{t.content}</div>
                </div>
              ) : (
                <div key={i} className="flex gap-2">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"><Bot className="size-4" /></span>
                  <div className="min-w-0 max-w-[85%] space-y-2">
                    <div className={cn("rounded-2xl rounded-tl-sm px-3 py-2", t.error ? "bg-destructive/10 text-destructive" : "bg-muted")}>
                      {t.error ? t.content : <Markdown text={t.content} />}
                    </div>
                    {!!t.actions?.length && (
                      <div className="space-y-2">
                        {t.actions.map((a, ai) => (
                          // the note goes into the history so the assistant knows what was done
                          <ActionCard key={`${i}-${ai}`} action={a} onDone={(note) => setTurns((all) => [...all, { role: "user", content: note }])} />
                        ))}
                      </div>
                    )}
                    {!!t.tours?.length && (
                      <div className="space-y-2">
                        {t.tours.map((c) => (
                          <Fragment key={c.slug}>
                            <Link to={`/tours/${c.slug}`} className="flex gap-3 rounded-xl border bg-background p-2 transition-colors hover:border-primary/40">
                              <img src={tourImage({ thumbnail: c.thumbnail, images: [] })} alt="" className="size-14 shrink-0 rounded-lg object-cover" />
                              <div className="min-w-0">
                                <div className="truncate font-medium">{c.title}</div>
                                <div className="truncate text-xs text-muted-foreground">
                                  {c.location}
                                  {c.startDate && ` · ${formatShortDate(c.startDate)}`}
                                </div>
                                {c.costFrom ? <div className="text-xs font-semibold text-primary">{formatBDT(c.costFrom)} /person</div> : null}
                              </div>
                            </Link>
                          </Fragment>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ),
            )}

            {send.isPending && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <span className="flex size-7 items-center justify-center rounded-full bg-primary/10 text-primary"><Bot className="size-4" /></span>
                <Loader2 className="size-4 animate-spin" /> Looking that up…
              </div>
            )}
          </div>

          <form
            className="flex items-end gap-2 border-t p-3"
            onSubmit={(e) => {
              e.preventDefault();
              ask(input);
            }}
          >
            <Textarea
              ref={inputRef}
              rows={1}
              maxLength={2000}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  ask(input);
                }
              }}
              placeholder="Ask about a trip…"
              aria-label="Message"
              className="max-h-32 min-h-10 resize-none"
            />
            <Button type="submit" size="icon" aria-label="Send" disabled={!input.trim() || send.isPending}>
              <Send />
            </Button>
          </form>
        </section>
      )}

      {/* one-time hello so first-time visitors notice the assistant */}
      {!open && greet && (
        <div className="assistant-hello relative max-w-60 rounded-2xl rounded-br-sm border bg-card px-4 py-3 text-sm shadow-xl">
          <button type="button" aria-label="Dismiss" onClick={dismissGreet} className="absolute top-1.5 right-1.5 rounded p-0.5 text-muted-foreground hover:text-foreground">
            <X className="size-3.5" />
          </button>
          <p className="pr-4 font-medium">Planning a trip?</p>
          <p className="mt-0.5 text-muted-foreground">I can find tours, check seats and book for you.</p>
        </div>
      )}

      <button
        type="button"
        aria-label={open ? "Close assistant" : "Ask TourPro AI, the travel assistant"}
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => !o);
          dismissGreet();
        }}
        className={cn(
          "group relative flex h-14 items-center gap-2.5 rounded-full bg-primary pr-5 pl-4 font-medium text-primary-foreground transition-transform hover:scale-[1.03] focus-visible:ring-4 focus-visible:ring-ring/40 focus-visible:outline-none active:scale-95",
          open ? "w-14 justify-center px-0 pr-0 pl-0" : "assistant-glow",
        )}
      >
        {open ? (
          <X className="size-6" />
        ) : (
          <>
            <span className="relative">
              <Sparkles className="size-5" />
              <span className="absolute -top-1 -right-1 size-2.5 rounded-full bg-sun ring-2 ring-primary" aria-hidden />
            </span>
            <span className="hidden sm:inline">Ask TourPro AI</span>
          </>
        )}
      </button>
    </div>
  );
}
