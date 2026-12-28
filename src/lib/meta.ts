/**
 * Meta's pixel, counting visits only, and only for people who say yes to it. Nothing of Meta's
 * is loaded or sent before that: UK law wants consent for an advertising pixel, and a browser
 * sending Global Privacy Control is taken as a no. The question is built here, not in React,
 * so the prerendered pages stay the same for everyone.
 */

const PIXEL = "529972709844829";
const KEY = "meta-pixel";

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue: unknown[][];
  push: unknown;
  loaded: boolean;
  version: string;
  disablePushState: boolean;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

const answer = {
  get: () => {
    try {
      return localStorage.getItem(KEY);
    } catch {
      return null;
    }
  },
  set: (value: "yes" | "no") => {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      // Asked again next time.
    }
  },
};

/** The pixel reads the address by itself, so a page with anything but campaign tags in it is left out (preview keys). */
const cleanAddress = () =>
  [...new URLSearchParams(location.search).keys()].every((k) => /^(?:utm_\w+|ref|fbclid)$/.test(k));

function load() {
  if (window.fbq || !cleanAddress()) return;
  const fbq = ((...args: unknown[]) => {
    if (fbq.callMethod) fbq.callMethod(...args);
    else fbq.queue.push(args);
  }) as Fbq;
  Object.assign(fbq, { push: fbq, loaded: true, version: "2.0", queue: [], disablePushState: true });
  window.fbq = window._fbq = fbq;
  // Visits only: without this it would also report clicks and read the page.
  fbq("set", "autoConfig", false, PIXEL);
  fbq("init", PIXEL);
  fbq("track", "PageView");
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://connect.facebook.net/en_US/fbevents.js";
  document.head.appendChild(script);
}

function forget() {
  window.fbq?.("consent", "revoke");
  const domain = location.hostname.replace(/^www\./, "");
  for (const name of ["_fbp", "_fbc"])
    for (const scope of ["", `; domain=.${domain}`]) document.cookie = `${name}=; path=/; max-age=0${scope}`;
}

const buttonClass =
  "eyebrow min-w-20 cursor-pointer border border-black px-4 py-2 text-black transition-colors hover:bg-black hover:text-white";

/** Ask once, then load the pixel or leave it out. A "Cookies" link at the foot of the page reopens the question. */
export function startMeta(): void {
  if (location.hostname === "localhost" || location.hostname === "127.0.0.1") return;

  const bar = document.createElement("section");
  bar.setAttribute("aria-label", "Meta’s cookies");
  bar.className = "fixed inset-x-0 bottom-0 z-[60] border-t border-black bg-white px-6 py-4";
  bar.innerHTML = `
    <div class="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-x-10 gap-y-3">
      <p class="max-w-xl text-base leading-snug font-light">Can I tell Meta you were here? It helps me reach people like you on Facebook and Instagram. Meta would see which pages you open, your IP address and your browser, and keep cookies on your device for up to 90 days. <a class="underline" href="https://www.facebook.com/privacy/policy/" target="_blank" rel="nofollow noopener noreferrer">Meta’s policy</a></p>
      <div class="flex gap-3">
        <button type="button" data-say="no" class="${buttonClass}">No</button>
        <button type="button" data-say="yes" class="${buttonClass}">Yes</button>
      </div>
    </div>`;
  bar.addEventListener("click", (e) => {
    const say = (e.target as Element).closest<HTMLElement>("[data-say]")?.dataset.say;
    if (!say) return;
    answer.set(say === "yes" ? "yes" : "no");
    bar.hidden = true;
    if (say === "yes") load();
    else forget();
  });

  const foot = document.createElement("p");
  foot.className = "mx-auto w-full max-w-2xl px-6 pb-8";
  const reopen = document.createElement("button");
  reopen.type = "button";
  reopen.className = "eyebrow cursor-pointer text-gray-500 hover:text-black";
  reopen.textContent = "Cookies";
  reopen.addEventListener("click", () => {
    bar.hidden = false;
    bar.querySelector("button")?.focus();
  });
  foot.append(reopen);

  const said = answer.get();
  const refused = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;
  bar.hidden = said !== null || Boolean(refused);
  document.body.append(foot, bar);
  if (said === "yes") load();
}
