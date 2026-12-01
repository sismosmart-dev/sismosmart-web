type MobileNavigationLink = {
  href: string;
  label: string;
};

type MobileNavigationLanguage = {
  href: string;
  isActive: boolean;
  label: string;
  locale: string;
};

type MobileNavigationProps = {
  closeLabel: string;
  ctaHref: string;
  ctaLabel: string;
  languages: MobileNavigationLanguage[];
  menuLabel: string;
  navigation: MobileNavigationLink[];
};

/**
 * Use the server-rendered native modal in supporting scripted browsers.
 * Keep a disclosure for non-scripted and older browsers. Event delegation
 * avoids mutating the server-rendered tree before React attaches.
 */
const NAVIGATION_SCRIPT = `
(function () {
  var desktop = window.matchMedia("(min-width: 64rem)");
  function getDialog() { return document.querySelector("dialog[data-mobile-nav-dialog]"); }
  function getTrigger() { return document.querySelector("[data-mobile-nav-trigger]"); }

  // Handle our own controls before descendant listeners can interrupt bubbling
  // during initial load. Do not cancel or intercept unrelated clicks.
  document.addEventListener("click", function (event) {
    var dialog = getDialog();
    var trigger = getTrigger();
    if (!dialog || !trigger) return;
    if (event.target.closest("[data-mobile-nav-trigger]")) {
      if (desktop.matches || dialog.open) return;
      dialog.showModal();
      dialog.querySelector("nav").scrollTop = 0;
      dialog.querySelector("[data-mobile-nav-close]").focus({ preventScroll: true });
      trigger.setAttribute("aria-expanded", "true");
      return;
    }
    if (dialog.open && (event.target === dialog ||
        event.target.closest("[data-mobile-nav-dialog] [data-mobile-nav-close]"))) {
      dialog.close();
    }
  }, true);
  document.addEventListener("close", function (event) {
    var dialog = getDialog();
    var trigger = getTrigger();
    if (!dialog || !trigger || event.target !== dialog || dialog.open) return;
    trigger.setAttribute("aria-expanded", "false");
    if (!desktop.matches) trigger.focus({ preventScroll: true });
  }, true);
  // Handle only the modal boundary before descendant listeners can stop
  // propagation. Intermediate Tab and Escape retain their native behavior.
  document.addEventListener("keydown", function (event) {
    var dialog = getDialog();
    if (!dialog || !dialog.open || event.key !== "Tab" || !dialog.contains(event.target)) return;
    var close = dialog.querySelector("[data-mobile-nav-close]");
    var links = dialog.querySelectorAll("a[href]");
    var last = links[links.length - 1];
    if (!last) return;
    if (event.shiftKey && document.activeElement === close) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      close.focus();
    }
  }, true);
  desktop.addEventListener("change", function () {
    var dialog = getDialog();
    if (desktop.matches && dialog && dialog.open) dialog.close();
  });
})();
`;

function CloseGlyph() {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height="18"
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
      width="18"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

const toggleClass = "inline-flex h-11 w-11 shrink-0 cursor-pointer list-none items-center justify-center rounded-full border border-brand-bright/30 bg-brand-bright/10 text-white marker:hidden";

function MenuGlyph() {
  return (
    <span aria-hidden="true" className="grid gap-1.5">
      <span className="block h-0.5 w-5 rounded-full bg-current" />
      <span className="block h-0.5 w-5 rounded-full bg-current" />
      <span className="block h-0.5 w-5 rounded-full bg-current" />
    </span>
  );
}

function NavigationLinks({
  closeLabel,
  ctaHref,
  ctaLabel,
  languages,
  menuLabel,
  navigation,
  modal,
}: MobileNavigationProps & { modal: boolean }) {
  return (
    <nav
      aria-label={menuLabel}
      className="flex flex-col gap-6 overflow-y-auto overscroll-contain bg-surface-2 p-6 text-fg shadow-2xl"
    >
      <div className="flex items-center justify-between gap-4">
        <p className="font-heading text-xl tracking-normal">SismoSmart</p>
        {modal && (
          <button
            aria-label={closeLabel}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-fg hover:border-primary-600 hover:text-primary-600"
            data-mobile-nav-close=""
            type="button"
          >
            <CloseGlyph />
          </button>
        )}
      </div>
      <div className="grid gap-2">
        {navigation.map((item) => (
          <a
            key={item.href}
            className="rounded-md border border-border bg-surface px-4 py-3 font-medium text-fg hover:border-primary-300"
            href={item.href}
          >
            {item.label}
          </a>
        ))}
        <a
          className="rounded-md bg-primary-600 px-4 py-3 text-center font-semibold text-fg-on-primary"
          href={ctaHref}
        >
          {ctaLabel}
        </a>
      </div>
      <div className="grid grid-cols-2 gap-2 text-sm">
        {languages.map((entry) => (
          <a
            key={entry.locale}
            className={`rounded-full border px-3 py-2 text-center ${
              entry.isActive
                ? "border-primary-600 bg-primary-50 text-primary-800"
                : "border-border bg-surface text-fg-muted"
            }`}
            data-locale-switch={entry.locale}
            href={entry.href}
            hrefLang={entry.locale}
            lang={entry.locale}
          >
            {entry.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

export function MobileNavigation(props: MobileNavigationProps) {
  return (
    <>
      <details className="group lg:hidden" data-mobile-nav-fallback="">
        <summary aria-label={props.menuLabel} className={toggleClass}>
          <span className="group-open:hidden"><MenuGlyph /></span>
          <span aria-hidden="true" className="hidden group-open:block"><CloseGlyph /></span>
        </summary>
        <NavigationLinks {...props} modal={false} />
      </details>
      <button
        aria-controls="mobile-navigation-dialog"
        aria-expanded="false"
        aria-haspopup="dialog"
        aria-label={props.menuLabel}
        className={toggleClass}
        data-mobile-nav-trigger=""
        hidden
        type="button"
      >
        <MenuGlyph />
      </button>
      <dialog
        aria-label={props.menuLabel}
        data-mobile-nav-dialog=""
        id="mobile-navigation-dialog"
      >
        <NavigationLinks {...props} modal />
      </dialog>
      <script dangerouslySetInnerHTML={{ __html: NAVIGATION_SCRIPT }} />
    </>
  );
}
