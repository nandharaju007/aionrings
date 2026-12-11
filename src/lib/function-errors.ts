import { FunctionsHttpError } from "@supabase/supabase-js";

export async function publicFunctionError(error: unknown, fallback: string) {
  if (error instanceof FunctionsHttpError) {
    try {
      const body = await error.context.json() as { error?: string; message?: string };
      return body.error || body.message || fallback;
    } catch {
      return fallback;
    }
  }
  return error instanceof Error && error.message !== "Edge Function returned a non-2xx status code"
    ? error.message
    : fallback;
}
