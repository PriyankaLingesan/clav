import { features } from "@/config/features";
import type { GardenPost, PostTag, ReactionKind } from "./types";

export const isCommunityEnabled = features.community;

interface FeedRow {
  id: string;
  user_id: string;
  body: string;
  tag: PostTag;
  created_at: string;
  reactions: Partial<Record<ReactionKind, number>> | null;
  reaction_total: number | null;
}

/** Lazily load the Supabase client + ensure an (anonymous) session. */
async function backend() {
  if (!features.community) return null;
  const { supabase, ensureSession } = await import("@/lib/supabase");
  if (!supabase) return null;
  const session = await ensureSession();
  return { supabase, uid: session?.user.id ?? null };
}

export async function fetchFeed(limit = 60): Promise<GardenPost[]> {
  const b = await backend();
  if (!b) return [];
  const { data: rows, error } = await b.supabase
    .from("garden_feed")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error || !rows) return [];

  const feed = rows as FeedRow[];
  const myReactions: Record<string, ReactionKind> = {};
  if (b.uid && feed.length) {
    const { data: mine } = await b.supabase
      .from("post_reactions")
      .select("post_id, kind")
      .eq("user_id", b.uid)
      .in("post_id", feed.map((r) => r.id));
    (mine ?? []).forEach((m: { post_id: string; kind: ReactionKind }) => {
      myReactions[m.post_id] = m.kind;
    });
  }

  return feed.map((r) => ({
    id: r.id,
    userId: r.user_id,
    body: r.body,
    tag: r.tag,
    createdAt: r.created_at,
    reactions: r.reactions ?? {},
    reactionTotal: r.reaction_total ?? 0,
    mine: r.user_id === b.uid,
    myReaction: myReactions[r.id],
  }));
}

export async function createPost(body: string, tag: PostTag): Promise<GardenPost | null> {
  const b = await backend();
  if (!b || !b.uid) return null;
  const { data, error } = await b.supabase
    .from("garden_posts")
    .insert({ user_id: b.uid, body, tag })
    .select("id, user_id, body, tag, created_at")
    .single();
  if (error || !data) return null;
  return {
    id: data.id,
    userId: data.user_id,
    body: data.body,
    tag: data.tag,
    createdAt: data.created_at,
    reactions: {},
    reactionTotal: 0,
    mine: true,
  };
}

/** Set (or clear, with kind=null) the current user's single reaction on a post. */
export async function setReaction(postId: string, kind: ReactionKind | null): Promise<boolean> {
  const b = await backend();
  if (!b || !b.uid) return false;
  if (kind === null) {
    const { error } = await b.supabase
      .from("post_reactions")
      .delete()
      .eq("post_id", postId)
      .eq("user_id", b.uid);
    return !error;
  }
  const { error } = await b.supabase
    .from("post_reactions")
    .upsert({ post_id: postId, user_id: b.uid, kind }, { onConflict: "post_id,user_id" });
  return !error;
}

export async function reportPost(postId: string): Promise<boolean> {
  const b = await backend();
  if (!b || !b.uid) return false;
  const { error } = await b.supabase
    .from("post_reports")
    .upsert({ post_id: postId, user_id: b.uid }, { onConflict: "post_id,user_id" });
  return !error;
}

export async function deletePost(postId: string): Promise<boolean> {
  const b = await backend();
  if (!b || !b.uid) return false;
  const { error } = await b.supabase.from("garden_posts").delete().eq("id", postId);
  return !error;
}

/** Subscribe to live feed changes. Returns an unsubscribe function. */
export async function subscribeFeed(onChange: () => void): Promise<() => void> {
  const b = await backend();
  if (!b) return () => {};
  const channel = b.supabase
    .channel("garden-feed")
    .on("postgres_changes", { event: "*", schema: "public", table: "garden_posts" }, onChange)
    .on("postgres_changes", { event: "*", schema: "public", table: "post_reactions" }, onChange)
    .subscribe();
  return () => {
    void b.supabase.removeChannel(channel);
  };
}
