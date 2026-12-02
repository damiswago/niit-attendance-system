// Header hamburger menu: Notifications, Change password and Log out.
// Those three buttons keep their IDs and their own click handlers (dashboard.js
// and notifications.js); this file only opens, closes and positions the menu.
// Needs: nothing. Load before notifications.js and dashboard.js is not required.
document.addEventListener("DOMContentLoaded", () => {
  const wrap = document.getElementById("headerMenu");
  const trigger = document.getElementById("headerMenuButton");
  const panel = document.getElementById("headerMenuPanel");

  if (!wrap || !trigger || !panel) {
    return;
  }

  const items = () =>
    Array.from(panel.querySelectorAll('[role="menuitem"]')).filter(
      (item) => !item.disabled,
    );

  const isOpen = () => panel.classList.contains("is-open");

  const setOpen = (open, { restoreFocus = false } = {}) => {
    panel.classList.toggle("is-open", open);
    trigger.setAttribute("aria-expanded", String(open));

    if (!open && restoreFocus) {
      trigger.focus();
    }
  };

  const focusItem = (index) => {
    const list = items();

    if (list.length) {
      list[(index + list.length) % list.length].focus();
    }
  };

  trigger.addEventListener("click", (event) => {
    const open = !isOpen();

    setOpen(open);

    // keyboard activation (detail 0) moves into the menu; a tap does not
    if (open && event.detail === 0) {
      focusItem(0);
    }
  });

  trigger.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      focusItem(event.key === "ArrowDown" ? 0 : -1);
    }
  });

  panel.addEventListener("keydown", (event) => {
    const index = items().indexOf(document.activeElement);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      focusItem(index + 1);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      focusItem(index - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      focusItem(0);
    } else if (event.key === "End") {
      event.preventDefault();
      focusItem(-1);
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  });

  // Capture phase: runs before the item's own handler. Focus goes back to the
  // trigger first, so a dialog or panel opened by the item remembers a
  // focusable element (not a button inside the closed menu) to return to.
  panel.addEventListener(
    "click",
    (event) => {
      const item = event.target.closest('[role="menuitem"]');

      // items marked data-keep-open (the theme switch) leave the menu open so
      // the change is visible straight away
      if (item && !item.hasAttribute("data-keep-open")) {
        setOpen(false, { restoreFocus: true });
      }
    },
    true,
  );

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      setOpen(false, { restoreFocus: true });
    }
  });

  document.addEventListener("pointerdown", (event) => {
    if (isOpen() && !wrap.contains(event.target)) {
      setOpen(false);
    }
  });

  // Theme switch: theme-init.js owns the logic; the icon and label follow
  // data-theme through CSS
  const themeToggle = document.getElementById("themeToggle");

  if (themeToggle && window.NIITTheme) {
    themeToggle.addEventListener("click", () => window.NIITTheme.toggle());
  }

  // The bell is inside the menu, so show unread notifications on the trigger.
  // notifications.js writes the count into #notificationsCount; watch it.
  const count = document.getElementById("notificationsCount");

  if (count) {
    const sync = () => {
      const unread = !count.hidden && count.textContent.trim() !== "";

      trigger.classList.toggle("has-unread", unread);
      trigger.setAttribute(
        "aria-label",
        unread ? `Menu, ${count.textContent.trim()} unread notifications` : "Menu",
      );
    };

    new MutationObserver(sync).observe(count, {
      attributes: true,
      childList: true,
      characterData: true,
      subtree: true,
    });
    sync();
  }
});