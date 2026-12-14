import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TurnstileOptions } from "@/components/TurnstileField";

const streamImage = vi.fn(async (_url: string, _form: FormData, onImage: (dataUrl: string, final: boolean) => void) => {
  onImage("data:image/png;base64,AAAA", true);
});
vi.mock("@/lib/stream-image", () => ({ streamImage: (...args: Parameters<typeof streamImage>) => streamImage(...args) }));

import { RingTryOn } from "@/components/RingTryOn";

const renderMock = vi.fn((_container: HTMLElement, _options: TurnstileOptions) => "widget-1");
const resetMock = vi.fn();

beforeEach(() => {
  window.turnstile = { render: renderMock, reset: resetMock, remove: vi.fn() };
  URL.createObjectURL = vi.fn(() => "blob:hand");
});

afterEach(() => {
  delete window.turnstile;
  vi.clearAllMocks();
});

describe("RingTryOn security check", () => {
  it("never sends the same security token for a second preview", async () => {
    const view = render(<RingTryOn />);
    const opener = screen.queryByRole("button", { name: /try/i });
    if (opener && !view.container.querySelector('input[type="file"]')) fireEvent.click(opener);

    const input = view.container.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(input, { target: { files: [new File(["x"], "hand.png", { type: "image/png" })] } });

    await waitFor(() => expect(renderMock).toHaveBeenCalledTimes(1));
    const options = renderMock.mock.calls[0]![1];
    act(() => options.callback("token-one"));

    const preview = screen.getByRole("button", { name: /preview on my hand/i });
    fireEvent.click(preview);
    await waitFor(() => expect(streamImage).toHaveBeenCalledTimes(1));
    expect(streamImage.mock.calls[0]![1].get("cf-turnstile-response")).toBe("token-one");
    // A successful preview uses the token up, so the widget is asked for a new one.
    await waitFor(() => expect(resetMock).toHaveBeenCalledWith("widget-1"));

    // Second preview with another finish, before a fresh token arrives: nothing is sent.
    fireEvent.click(screen.getByRole("button", { name: "Rose Gold" }));
    fireEvent.click(screen.getByRole("button", { name: /preview on my hand|try another|again/i }));
    expect(streamImage).toHaveBeenCalledTimes(1);
    expect(await screen.findByRole("alert")).toHaveTextContent(/security check/i);

    act(() => options.callback("token-two"));
    fireEvent.click(screen.getByRole("button", { name: /preview on my hand|try another|again/i }));
    await waitFor(() => expect(streamImage).toHaveBeenCalledTimes(2));
    expect(streamImage.mock.calls[1]![1].get("cf-turnstile-response")).toBe("token-two");
    expect(streamImage.mock.calls[1]![1].get("finish")).toBe("Rose Gold");
  });
});
