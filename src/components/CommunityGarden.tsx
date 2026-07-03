import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PixelButton } from "./PixelButton";
import { timeAgo } from "./TimeAgo";
import { useSave } from "@/context/SaveContext";
import { useSettings } from "@/context/SettingsContext";
import { SEED_KINDNESS, POSTCARD_BG } from "@/data/kindness";
import { moderatePost } from "@/services/community/moderation";
import {
  createPost,
  deletePost,
  fetchFeed,
  isCommunityEnabled,
  reportPost,
  setReaction,
  subscribeFeed,
} from "@/services/community/client";
import { POST_TAGS, REACTIONS, type GardenPost, type PostTag, type ReactionKind } from "@/services/community/types";

export function CommunityGarden() {
  return isCommunityEnabled ? <LiveGarden /> : <LocalWall />;
}

/* ------------------------------------------------------------------ */
/* Composer shared by both modes                                       */
/* ------------------------------------------------------------------ */
function Composer({
  onSubmit,
  busy,
}: {
  onSubmit: (body: string, tag: PostTag) => Promise<void> | void;
  busy?: boolean;
}) {
  const { sfx } = useSettings();
  const [tag, setTag] = useState<PostTag>("gratitude");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const active = POST_TAGS.find((t) => t.tag === tag)!;

  const submit = async () => {
    const result = moderatePost(body);
    if (!result.ok) {
      setError(result.reason ?? "Try rephrasing.");
      sfx("error");
      return;
    }
    setError(null);
    await onSubmit(result.text, tag);
    setBody("");
    sfx("place");
  };

  return (
    <div className="bg-parchment border-4 border-ink p-3">
      <div className="flex gap-1.5 mb-2">
        {POST_TAGS.map((t) => (
          <button
            key={t.tag}
            onClick={() => {
              sfx("hover");
              setTag(t.tag);
            }}
            aria-pressed={tag === t.tag}
            className={
              "font-pixel text-[0.5rem] px-2.5 py-1.5 border-4 flex items-center gap-1 " +
              (tag === t.tag ? "bg-meadow text-cream border-meadow-deep" : "bg-cream border-ink")
            }
          >
            <span aria-hidden>{t.emoji}</span>
            {t.label}
          </button>
        ))}
      </div>
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value.slice(0, 280))}
        rows={2}
        placeholder={active.placeholder}
        className="w-full bg-cream border-4 border-ink p-2 text-lg resize-none focus:outline-none"
        aria-label="Write an anonymous post"
      />
      <div className="flex items-center justify-between mt-2">
        <span className="text-base text-ink/50">{body.length}/280 · anonymous</span>
        <PixelButton size="sm" onClick={submit} disabled={!body.trim() || busy}>
          {busy ? "sharing…" : "share 💛"}
        </PixelButton>
      </div>
      {error && <p className="text-base text-berry mt-2">{error}</p>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Live (Supabase-backed) garden                                       */
/* ------------------------------------------------------------------ */
function LiveGarden() {
  const { sfx } = useSettings();
  const [posts, setPosts] = useState<GardenPost[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [busy, setBusy] = useState(false);
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    try {
      const feed = await fetchFeed();
      setPosts(feed);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    load();
    let unsub = () => {};
    subscribeFeed(() => {
      if (debounce.current) clearTimeout(debounce.current);
      debounce.current = setTimeout(load, 400);
    }).then((fn) => (unsub = fn));
    return () => {
      if (debounce.current) clearTimeout(debounce.current);
      unsub();
    };
  }, [load]);

  const post = async (body: string, tag: PostTag) => {
    setBusy(true);
    const created = await createPost(body, tag);
    if (created) setPosts((p) => [created, ...p]);
    else await load();
    setBusy(false);
  };

  const react = async (p: GardenPost, kind: ReactionKind) => {
    sfx("pop");
    const next = p.myReaction === kind ? null : kind;
    // optimistic
    setPosts((list) =>
      list.map((x) => {
        if (x.id !== p.id) return x;
        const reactions = { ...x.reactions };
        if (x.myReaction) reactions[x.myReaction] = Math.max(0, (reactions[x.myReaction] ?? 1) - 1);
        if (next) reactions[next] = (reactions[next] ?? 0) + 1;
        const reactionTotal = Object.values(reactions).reduce((s, n) => s + (n ?? 0), 0);
        return { ...x, reactions, reactionTotal, myReaction: next ?? undefined };
      })
    );
    await setReaction(p.id, next);
  };

  const report = async (p: GardenPost) => {
    if (!confirm("Report this post for the moderators to review?")) return;
    sfx("back");
    await reportPost(p.id);
    setPosts((list) => list.filter((x) => x.id !== p.id));
  };

  const remove = async (p: GardenPost) => {
    if (!confirm("Remove your post?")) return;
    sfx("back");
    await deletePost(p.id);
    setPosts((list) => list.filter((x) => x.id !== p.id));
  };

  return (
    <div>
      <Composer onSubmit={post} busy={busy} />

      {status === "loading" && (
        <div className="mt-4 grid sm:grid-cols-2 gap-3" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-cream/60 border-4 border-ink/30 animate-pulse" />
          ))}
        </div>
      )}

      {status === "error" && (
        <div className="space-y-4">
          <div className="mt-4 bg-cream border-4 border-ink p-4 text-center">
            <p className="text-lg text-ink/75 mb-3">The garden's a little hard to reach right now. Showing default wall notes.</p>
            <PixelButton size="sm" onClick={load}>try again</PixelButton>
          </div>
          <div className="mt-4 columns-1 sm:columns-2 lg:columns-3 gap-3 [column-fill:_balance]">
            {SEED_KINDNESS.map((s, i) => (
              <div
                key={"seed" + i}
                className="break-inside-avoid mb-3 border-4 border-ink p-3 shadow-pixel-sm postcard-card"
                style={{ background: POSTCARD_BG[i % POSTCARD_BG.length], transform: `rotate(${(i % 3) - 1}deg)` }}
              >
                <p className="text-lg leading-snug">{s.text}</p>
                <p className="pixel-tag text-ink/50 mt-2">— {s.from}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {status === "ready" && posts.length === 0 && (
        <div className="space-y-4">
          <p className="mt-4 text-lg text-ink/60 bg-cream border-4 border-ink p-4 text-center">
            The garden is quiet. Be the first to plant a kind word. 🌱 Showing default wall notes.
          </p>
          <div className="mt-4 columns-1 sm:columns-2 lg:columns-3 gap-3 [column-fill:_balance]">
            {SEED_KINDNESS.map((s, i) => (
              <div
                key={"seed" + i}
                className="break-inside-avoid mb-3 border-4 border-ink p-3 shadow-pixel-sm postcard-card"
                style={{ background: POSTCARD_BG[i % POSTCARD_BG.length], transform: `rotate(${(i % 3) - 1}deg)` }}
              >
                <p className="text-lg leading-snug">{s.text}</p>
                <p className="pixel-tag text-ink/50 mt-2">— {s.from}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {status === "ready" && posts.length > 0 && (
        <div className="mt-4 columns-1 sm:columns-2 gap-3 [column-fill:_balance]">
          <AnimatePresence>
            {posts.map((p, i) => (
              <motion.div
                key={p.id}
                layout
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                className="break-inside-avoid mb-3 border-4 border-ink p-3 shadow-pixel-sm postcard-card"
                style={{ background: POSTCARD_BG[i % POSTCARD_BG.length] }}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="pixel-tag text-meadow-deep">
                    {POST_TAGS.find((t) => t.tag === p.tag)?.emoji} {p.tag}
                  </span>
                  <span className="text-sm text-ink/45">{timeAgo(p.createdAt)}</span>
                </div>
                <p className="text-lg leading-snug">{p.body}</p>
                <div className="mt-2 flex items-center gap-1 flex-wrap">
                  {REACTIONS.map((r) => {
                    const count = p.reactions[r.kind] ?? 0;
                    const on = p.myReaction === r.kind;
                    return (
                      <button
                        key={r.kind}
                        onClick={() => react(p, r.kind)}
                        aria-label={`${r.label} (${count})`}
                        aria-pressed={on}
                        className={
                          "text-base px-1.5 py-0.5 border-2 leading-none " +
                          (on ? "bg-sun border-soil" : "bg-cream/70 border-ink/30 hover:border-ink")
                        }
                      >
                        <span aria-hidden>{r.emoji}</span>
                        {count > 0 && <span className="ml-1 text-sm">{count}</span>}
                      </button>
                    );
                  })}
                  <span className="flex-1" />
                  {p.mine ? (
                    <button onClick={() => remove(p)} className="text-sm text-ink/40 hover:text-berry" aria-label="Remove your post">
                      remove
                    </button>
                  ) : (
                    <button onClick={() => report(p)} className="text-sm text-ink/40 hover:text-berry" aria-label="Report this post">
                      report
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Offline fallback — the local Kindness Wall                          */
/* ------------------------------------------------------------------ */
function LocalWall() {
  const { data, addKindness } = useSave();
  const { sfx } = useSettings();

  const wall = [
    ...data.kindness.map((k) => ({ key: k.id, text: k.text, from: "you" })),
    ...SEED_KINDNESS.map((s, i) => ({ key: "seed" + i, text: s.text, from: s.from })),
  ];

  const submit = (body: string) => {
    addKindness(body);
    sfx("place");
  };

  return (
    <div>
      <Composer onSubmit={(b) => submit(b)} />
      <p className="text-base text-ink/55 mt-2">
        You're offline, so these notes stay on your device. Connect a backend (see
        SUPABASE_SETUP) to join the live community garden.
      </p>
      <div className="mt-4 columns-1 sm:columns-2 lg:columns-3 gap-3 [column-fill:_balance]">
        {wall.map((c, i) => (
          <div
            key={c.key}
            className="break-inside-avoid mb-3 border-4 border-ink p-3 shadow-pixel-sm postcard-card"
            style={{ background: POSTCARD_BG[i % POSTCARD_BG.length], transform: `rotate(${(i % 3) - 1}deg)` }}
          >
            <p className="text-lg leading-snug">{c.text}</p>
            <p className="pixel-tag text-ink/50 mt-2">— {c.from}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
