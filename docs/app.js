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

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    const value = button.getAttribute("data-copy") || "";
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
