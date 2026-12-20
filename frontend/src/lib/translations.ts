import type { LanguageCode } from "$lib/stores/language";

type NavigationTranslation = {
  nav: {
    services: string;
    pricing: string;
    contact: string;
  };
  footer: {
    copyright: string;
    analyticsSettings: string;
  };
};

export const translations: Record<LanguageCode, NavigationTranslation> = {
  en: {
    nav: {
      services: "Services",
      pricing: "Pricing",
      contact: "Contact",
    },
    footer: {
      copyright: "© 2025 HostingQr. All rights reserved.",
      analyticsSettings: "Analytics settings",
    },
  },
  it: {
    nav: {
      services: "Servizi",
      pricing: "Prezzi",
      contact: "Contatto",
    },
    footer: {
      copyright: "© 2025 HostingQr. Tutti i diritti riservati.",
      analyticsSettings: "Impostazioni analisi",
    },
  },
  es: {
    nav: {
      services: "Servicios",
      pricing: "Precios",
      contact: "Contacto",
    },
    footer: {
      copyright: "© 2025 HostingQr. Todos los derechos reservados.",
      analyticsSettings: "Configuración de analítica",
    },
  },
  hr: {
    nav: {
      services: "Usluge",
      pricing: "Cijene",
      contact: "Kontakt",
    },
    footer: {
      copyright: "© 2025 HostingQr. Sva prava pridržana.",
      analyticsSettings: "Postavke analitike",
    },
  },
};
