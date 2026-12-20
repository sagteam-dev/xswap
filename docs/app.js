const quoteForm = document.querySelector("#quote-form");
const quoteResult = document.querySelector("#quote-result");

quoteForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(quoteForm);
  const params = new URLSearchParams({
    from: String(data.get("from") || "").trim(),
    to: String(data.get("to") || "").trim(),
    amount: String(data.get("amount") || "").trim(),
  });
  quoteResult.textContent = "Fetching quote…";
  try {
    const response = await fetch(`https://xswap.to/api/v1/quote?${params.toString()}`);
    const body = await response.json();
    quoteResult.textContent = JSON.stringify(body, null, 2);
  } catch (error) {
    quoteResult.textContent = error instanceof Error ? error.message : "Quote request failed.";
  }
});

function copyValue(button) {
  const explicit = button.getAttribute("data-copy");
  if (explicit) return explicit;
  const snippet = button.closest(".snippet");
  const code = snippet?.querySelector("pre code, pre");
  return code ? code.textContent : "";
}

document.querySelectorAll(".copy").forEach((button) => {
  button.addEventListener("click", async () => {
    const value = copyValue(button);
    try {
      await navigator.clipboard.writeText(value);
      button.textContent = "Copied";
      setTimeout(() => {
        button.textContent = "Copy";
      }, 1500);
    } catch {
      button.textContent = "Copy failed";
    }
  });
});

document.querySelectorAll("[data-tabs]").forEach((root) => {
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = [...root.querySelectorAll('[role="tabpanel"]')];

  function activate(panelId) {
    tabs.forEach((tab) => {
      const on = tab.getAttribute("aria-controls") === panelId;
      tab.setAttribute("aria-selected", on ? "true" : "false");
      tab.tabIndex = on ? 0 : -1;
    });
    panels.forEach((panel) => {
      panel.hidden = panel.id !== panelId;
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      activate(tab.getAttribute("aria-controls"));
    });
    tab.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const next = event.key === "ArrowRight" ? (index + 1) % tabs.length : (index - 1 + tabs.length) % tabs.length;
      tabs[next].focus();
      activate(tabs[next].getAttribute("aria-controls"));
    });
  });
});
