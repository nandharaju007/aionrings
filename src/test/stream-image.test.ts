import { afterEach, describe, expect, it, vi } from "vitest";
import { streamImage } from "@/lib/stream-image";

afterEach(() => vi.unstubAllGlobals());

describe("streamImage Turnstile token lifecycle", () => {
  it("never retries a request with the same single-use token", async () => {
    const fetchMock = vi.fn((_input: RequestInfo | URL, _init?: RequestInit) => Promise.resolve(new Response("", { status: 200 })));
    vi.stubGlobal("fetch", fetchMock);
    const form = new FormData();
    form.set("cf-turnstile-response", "single-use-token");

    await expect(streamImage("https://example.com/function", form, vi.fn())).rejects.toThrow("new security check");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const sent = fetchMock.mock.calls[0]?.[1]?.body as FormData;
    expect(sent.get("cf-turnstile-response")).toBe("single-use-token");
  });
});
