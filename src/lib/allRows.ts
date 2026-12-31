/** What Supabase gives at most in one answer, without a word about the rest. */
const MOST = 1_000;
type Answer<T> = { data: T[] | null; error: { code?: string; message: string } | null };

/**
 * Every row, in portions. The query must have an order that never leaves two rows equal (end with the key), or
 * a row can be missed between two portions. One failed portion fails it all: a part would look like everything.
 */
export const allRows = async <T,>(portion: (from: number, to: number) => PromiseLike<Answer<unknown>>, size = MOST): Promise<Answer<T>> => {
  const out: T[] = [];
  for (;;) {
    const { data, error } = await portion(out.length, out.length + size - 1);
    if (error) return { data: null, error };
    out.push(...(data as T[]));
    if (!data || data.length < size) return { data: out, error: null };
  }
};
