import { act, render, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TurnstileField, type TurnstileFieldHandle, type TurnstileOptions } from "@/components/TurnstileField";

const renderMock = vi.fn((_container: HTMLElement, _options: TurnstileOptions) => "widget-1");
const resetMock = vi.fn();
const removeMock = vi.fn();

afterEach(() => {
  delete window.turnstile;
  vi.clearAllMocks();
});

describe("TurnstileField", () => {
  it("renders one managed mobile-friendly widget and handles token expiry and reset", async () => {
    window.turnstile = { render: renderMock, reset: resetMock, remove: removeMock };
    const onTokenChange = vi.fn();
    const onError = vi.fn();
    const ref = createRef<TurnstileFieldHandle>();
    const view = render(
      <TurnstileField
        ref={ref}
        siteKey="public-test-site-key"
        action="preorder"
        onTokenChange={onTokenChange}
        onError={onError}
      />,
    );

    await waitFor(() => expect(renderMock).toHaveBeenCalledTimes(1));
    const options = renderMock.mock.calls[0]?.[1];
    if (!options) throw new Error("Turnstile did not render");
    expect(options).toMatchObject({ sitekey: "public-test-site-key", action: "preorder", size: "flexible", theme: "light" });

    act(() => options.callback("fresh-token"));
    expect(onTokenChange).toHaveBeenLastCalledWith("fresh-token");
    expect(onError).toHaveBeenLastCalledWith(null);

    act(() => options["expired-callback"]());
    expect(onTokenChange).toHaveBeenLastCalledWith(null);
    expect(onError).toHaveBeenLastCalledWith("The security check expired. Please verify again.");

    act(() => ref.current!.reset());
    expect(resetMock).toHaveBeenCalledWith("widget-1");

    act(() => options.callback("second-token"));
    expect(onTokenChange).toHaveBeenLastCalledWith("second-token");

    view.unmount();
    expect(removeMock).toHaveBeenCalledWith("widget-1");
    // A removed widget must not leave a usable-looking token behind.
    expect(onTokenChange).toHaveBeenLastCalledWith(null);
  });

  it("clears the token and reports a widget error", async () => {
    window.turnstile = { render: renderMock, reset: resetMock, remove: removeMock };
    const onTokenChange = vi.fn();
    const onError = vi.fn();
    render(<TurnstileField siteKey="public-test-site-key" action="contact" onTokenChange={onTokenChange} onError={onError} />);
    await waitFor(() => expect(renderMock).toHaveBeenCalledTimes(1));

    const options = renderMock.mock.calls[0]?.[1];
    if (!options) throw new Error("Turnstile did not render");
    act(() => options["error-callback"]());
    expect(onTokenChange).toHaveBeenCalledWith(null);
    expect(onError).toHaveBeenCalledWith("The security check could not load. Please try again.");
  });
});
