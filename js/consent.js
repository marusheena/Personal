const MM_CONSENT_KEY = "mm_cookie_consent";

const getStoredConsent = () => {
  try {
    return localStorage.getItem(MM_CONSENT_KEY);
  } catch (error) {
    return null;
  }
};

const storeConsent = (value) => {
  try {
    localStorage.setItem(MM_CONSENT_KEY, value);
  } catch (error) {
    /* ignore quota / private mode */
  }
};

const updateAnalyticsConsent = (granted) => {
  if (typeof gtag !== "function") return;
  gtag("consent", "update", {
    analytics_storage: granted ? "granted" : "denied",
  });
};

const ensureBanner = () => {
  let banner = document.querySelector(".cookie-banner");
  if (banner) return banner;

  banner = document.createElement("div");
  banner.className = "cookie-banner";
  banner.setAttribute("role", "dialog");
  banner.setAttribute("aria-label", "Cookies");
  banner.hidden = true;
  banner.innerHTML = `
    <p>Uso cookies de analítica para saber cuántas personas visitan la web.</p>
    <div class="cookie-banner-actions">
      <button type="button" data-cookie-accept>Aceptar</button>
      <button type="button" data-cookie-reject>Rechazar</button>
    </div>
  `;
  document.body.appendChild(banner);

  banner.querySelector("[data-cookie-accept]").addEventListener("click", () => {
    storeConsent("granted");
    updateAnalyticsConsent(true);
    hideBanner();
  });

  banner.querySelector("[data-cookie-reject]").addEventListener("click", () => {
    storeConsent("denied");
    updateAnalyticsConsent(false);
    hideBanner();
  });

  return banner;
};

const showBanner = () => {
  const banner = ensureBanner();
  banner.hidden = false;
};

const hideBanner = () => {
  const banner = document.querySelector(".cookie-banner");
  if (banner) banner.hidden = true;
};

document.addEventListener("DOMContentLoaded", () => {
  ensureBanner();

  document.querySelectorAll("[data-cookie-settings]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      showBanner();
    });
  });

  if (!getStoredConsent()) {
    showBanner();
  }

  const discoveryLink = document.querySelector(".hr-github-link");
  if (discoveryLink) {
    discoveryLink.addEventListener("click", () => {
      if (typeof gtag === "function") {
        gtag("event", "click_product_discovery");
      }
    });
  }
});
