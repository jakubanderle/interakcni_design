/*
 * Form Factory - CookieConsent + Google Consent Mode v2
 *
 * Tento soubor se nacita s atributem defer az po cookieconsent.umd.js.
 * Consent default se proto zaradi do dataLayeru synchronne pred dynamickym
 * nactenim GTM. V hlavicce stranek neni nutna zadna dalsi zmena.
 */

window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function () {
  window.dataLayer.push(arguments);
};

/* Consent Mode v2 - vychozi stav musi byt nastaven pred nactenim GTM. */
window.gtag('consent', 'default', {
  ad_storage: 'denied',
  analytics_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  functionality_storage: 'granted',
  security_storage: 'granted',
  personalization_storage: 'denied',
  wait_for_update: 500
});

window.gtag('set', 'ads_data_redaction', true);
window.gtag('set', 'url_passthrough', true);

/* GTM se nacte na kazde strance, ale az po zarazeni consent default. */
(function loadGtmOnce() {
  const containerId = 'GTM-MHSJ66N';
  const existingGtmScript = document.querySelector(
    'script[src*="googletagmanager.com/gtm.js?id=' + containerId + '"]'
  );

  if (
    existingGtmScript ||
    (window.google_tag_manager && window.google_tag_manager[containerId])
  ) {
    return;
  }

  window.dataLayer.push({
    'gtm.start': new Date().getTime(),
    event: 'gtm.js'
  });

  const gtmScript = document.createElement('script');
  gtmScript.async = true;
  gtmScript.src =
    'https://www.googletagmanager.com/gtm.js?id=' +
    encodeURIComponent(containerId);

  document.head.appendChild(gtmScript);
})();

(function () {
  const cookieDomain = /(^|\.)formfactory\.cz$/i.test(location.hostname)
    ? 'formfactory.cz'
    : location.hostname;

  var linkCookies =
    document.querySelectorAll('a[href="#nastaveni-cookies"]')[0];

  if (linkCookies) {
    linkCookies.setAttribute('data-cc', 'show-preferencesModal');
  }

  CookieConsent.run({
    revision: 1,
    autoShow: true,
    manageScriptTags: true,
    autoClearCookies: true,

    cookie: {
      name: 'cc_cookie',
      domain: cookieDomain,
      path: '/',
      secure: true,
      sameSite: 'Lax',
      expiresAfterDays: 182
    },

    guiOptions: {
      consentModal: {
        layout: 'box wide',
        position: 'bottom center'
      }
    },

    categories: {
      functional: {
        readOnly: true
      },

      statistic: {
        autoClear: {
          reloadPage: false,
          cookies: [
            { name: /^_ga$/ },
            { name: /^_ga_.*$/ },
            { name: /^_gid$/ },
            { name: /^_gat_UA-.*$/ },
            { name: /^_hjSessionUser_.*$/ },
            { name: /^_hjSession_.*$/ },
            { name: /^_clck$/ },
            { name: /^_clsk$/ }
          ]
        }
      },

      marketing: {
        autoClear: {
          reloadPage: false,
          cookies: [
            { name: /^_fbp$/ },
            { name: /^_gcl_au$/ },
            { name: /^google_adsense_settings$/ },
            { name: /^prism_.*$/ },
            { name: /^_uetsid$/ },
            { name: /^_uetvid$/ },
            { name: /^_tt_enable_cookie$/ },
            { name: /^_ttp$/ },
            { name: /^ttcsid$/ },
            { name: /^ttcsid_.*$/ },
            { name: /^sid$/ },
            { name: /^udid$/ }
          ]
        }
      }
    },

    language: {
      default: 'cs',
      autoDetect: 'document',

      translations: {
        cs: {
          consentModal: {
            title: 'Souhlas s použitím cookies',
            description:
              'Cookies jsou malé datové soubory, které jsou nezbytné pro správnou funkci stránek, a které proto umísťujeme na Váš počítač tak, jako většina internetových stránek. Jedná se o textové soubory, které internetové stránky ukládají na Váš počítač nebo mobilní zařízení v okamžiku, kdy tyto stránky začnete využívat. Stránky si tak na určitou dobu zapamatují úkony a nastavení, které jste na nich provedli. Tyto údaje tedy nemusíte zadávat znovu při opětovné návštěvě stránek a přechodem mezi jednotlivými sekcemi webu.',
            acceptAllBtn: 'Povolit všechny',
            showPreferencesBtn: 'Nastavení',
            acceptNecessaryBtn: 'Odmítnout'
          },

          preferencesModal: {
            title: 'Nastavení cookies',
            acceptAllBtn: 'Povolit všechny',
            acceptNecessaryBtn: 'Odmítnout',
            savePreferencesBtn: 'Uložit aktuální',

            sections: [
              {
                title: 'Souhlas s použitím cookies',
                description:
                  'Cookies jsou malé datové soubory, které jsou nezbytné pro správnou funkci stránek, a které proto umísťujeme na Váš počítač tak, jako většina internetových stránek. Jedná se o textové soubory, které internetové stránky ukládají na Váš počítač nebo mobilní zařízení v okamžiku, kdy tyto stránky začnete využívat. Stránky si tak na určitou dobu zapamatují úkony a nastavení, které jste na nich provedli. Tyto údaje tedy nemusíte zadávat znovu při opětovné návštěvě stránek a přechodem mezi jednotlivými sekcemi webu.'
              },
              {
                title: 'Funkční (nezbytné)',
                description:
                  'Tyto cookies jsou nezbytně nutné pro správné fungování našeho webu a nelze je vypnout.',
                linkedCategory: 'functional',

                cookieTable: {
                  headers: {
                    name: 'Název',
                    duration: 'Expirace',
                    description: 'Funkce'
                  },

                  body: [
                    {
                      name: 'cc_cookie',
                      duration: '6 měsíců',
                      description: 'uložení stavu souhlasu s cookies'
                    },
                    {
                      name: 'PHPSESSID, ASP.NET_SessionId',
                      duration: 'relace',
                      description: 'session cookie'
                    },
                    {
                      name: 'startDate',
                      duration: '1 den',
                      description: 'začátek platnosti členství'
                    },
                    {
                      name: 'language',
                      duration: 'relace',
                      description: 'zvolený jazyk webu'
                    },
                    {
                      name: '_GRECAPTCHA',
                      duration: '2 měsíce',
                      description: 'Google reCaptcha'
                    }
                  ]
                }
              },
              {
                title: 'Statistické',
                description:
                  'Umožňují anonymně měřit chování návštěvníků a zlepšovat web.',
                linkedCategory: 'statistic',

                cookieTable: {
                  headers: {
                    name: 'Název',
                    duration: 'Expirace',
                    description: 'Funkce'
                  },

                  body: [
                    {
                      name: '_ga',
                      duration: '2 roky',
                      description: 'Google Analytics'
                    },
                    {
                      name: '_ga_.*',
                      duration: '1 rok',
                      description: 'Google Analytics'
                    },
                    {
                      name: '_gid',
                      duration: '1 den',
                      description: 'Google Analytics'
                    },
                    {
                      name: '_gat_UA-.*',
                      duration: 'relace',
                      description: 'Google Analytics'
                    },
                    {
                      name: '_hjSessionUser_*',
                      duration: '1 rok',
                      description: 'Hotjar'
                    },
                    {
                      name: '_hjSession_*',
                      duration: '30 minut',
                      description: 'Hotjar'
                    },
                    {
                      name: '_clck',
                      duration: '1 rok',
                      description: 'Microsoft Clarity'
                    },
                    {
                      name: '_clsk',
                      duration: '1 den',
                      description: 'Microsoft Clarity'
                    }
                  ]
                }
              },
              {
                title: 'Marketingové',
                description:
                  'Uložení cookies je vyžadováno pro vytvoření uživatelských profilů pro odesílání marketingových sdělení nebo pro ukládání uživatelských profilů při používání více webových stránek.',
                linkedCategory: 'marketing',

                cookieTable: {
                  headers: {
                    name: 'Název',
                    duration: 'Expirace',
                    description: 'Funkce'
                  },

                  body: [
                    {
                      name: '_fbp',
                      duration: '3 měsíce',
                      description: 'Facebook Pixel'
                    },
                    {
                      name: '_gcl_au',
                      duration: 'trvalé',
                      description: 'Google Adsense – konverze'
                    },
                    {
                      name: 'google_adsense_settings',
                      duration: 'trvalé',
                      description: 'Google Adsense – reklamy'
                    },
                    {
                      name: 'prism_.*',
                      duration: '2 roky',
                      description: 'Active Campaign'
                    },
                    {
                      name: '_uetsid',
                      duration: '1 den',
                      description: 'Microsoft Bing Ads'
                    },
                    {
                      name: '_uetvid',
                      duration: '13 měsíců',
                      description: 'Microsoft Bing Ads'
                    },
                    {
                      name: '_tt_enable_cookie',
                      duration: '13 měsíců',
                      description: 'TikTok Pixel'
                    },
                    {
                      name: '_ttp',
                      duration: '13 měsíců',
                      description: 'TikTok Pixel'
                    },
                    {
                      name: 'ttcsid',
                      duration: 'relace',
                      description: 'TikTok Pixel'
                    },
                    {
                      name: 'ttcsid_*',
                      duration: 'relace',
                      description: 'TikTok Pixel'
                    },
                    {
                      name: 'sid',
                      duration: '30 dní',
                      description: 'Seznam Sklik retargeting'
                    },
                    {
                      name: 'udid',
                      duration: '1 rok',
                      description: 'Seznam Sklik retargeting'
                    }
                  ]
                }
              },
              {
                title: 'Více informací',
                description:
                  'Podrobnosti na <a class="cc-link" target="_blank" href="https://www.formfactory.cz/ochrana-osobnich-udaju/">stránce o osobních údajích</a>.'
              }
            ]
          }
        },

        en: {
          consentModal: {
            title: 'Manage Cookie Consent',
            description:
              'To provide the best experiences, we use technologies like cookies to store and/or access device information. Consenting to these technologies will allow us to process data such as browsing behavior or unique IDs on this site. Not consenting or withdrawing consent, may adversely affect certain features and functions.',
            acceptAllBtn: 'Allow all',
            showPreferencesBtn: 'Settings',
            acceptNecessaryBtn: 'Allow necessary'
          },

          preferencesModal: {
            title: 'Cookie Settings',
            acceptAllBtn: 'Allow all',
            acceptNecessaryBtn: 'Allow necessary',
            savePreferencesBtn: 'Save preferences',

            sections: [
              {
                title: 'Manage Cookie Consent',
                description:
                  'To provide the best experiences, we use technologies like cookies to store and/or access device information. Consenting to these technologies will allow us to process data such as browsing behavior or unique IDs on this site. Not consenting or withdrawing consent, may adversely affect certain features and functions.'
              },
              {
                title: 'Functional (required)',
                description:
                  'Strictly necessary for the service.',
                linkedCategory: 'functional',

                cookieTable: {
                  headers: {
                    name: 'Name',
                    duration: 'Expiration',
                    description: 'Usage'
                  },

                  body: [
                    {
                      name: 'cc_cookie',
                      duration: '6 months',
                      description: 'stores consent state'
                    },
                    {
                      name: 'PHPSESSID, ASP.NET_SessionId',
                      duration: 'session',
                      description: 'session cookie'
                    },
                    {
                      name: 'startDate',
                      duration: '1 day',
                      description: 'membership validity start'
                    },
                    {
                      name: 'language',
                      duration: 'session',
                      description: 'selected site language'
                    },
                    {
                      name: '_GRECAPTCHA',
                      duration: '2 months',
                      description: 'Google reCaptcha'
                    }
                  ]
                }
              },
              {
                title: 'Statistics',
                description:
                  'Used exclusively for statistical purposes.',
                linkedCategory: 'statistic',

                cookieTable: {
                  headers: {
                    name: 'Name',
                    duration: 'Expiration',
                    description: 'Usage'
                  },

                  body: [
                    {
                      name: '_ga',
                      duration: '2 years',
                      description: 'Google Analytics'
                    },
                    {
                      name: '_ga_.*',
                      duration: '1 year',
                      description: 'Google Analytics'
                    },
                    {
                      name: '_gid',
                      duration: '1 day',
                      description: 'Google Analytics'
                    },
                    {
                      name: '_gat_UA-.*',
                      duration: 'session',
                      description: 'Google Analytics'
                    },
                    {
                      name: '_hjSessionUser_*',
                      duration: '1 year',
                      description: 'Hotjar'
                    },
                    {
                      name: '_hjSession_*',
                      duration: '30 minutes',
                      description: 'Hotjar'
                    },
                    {
                      name: '_clck',
                      duration: '1 year',
                      description: 'Microsoft Clarity'
                    },
                    {
                      name: '_clsk',
                      duration: '1 day',
                      description: 'Microsoft Clarity'
                    }
                  ]
                }
              },
              {
                title: 'Marketing',
                description:
                  'The technical storage or access is required to create user profiles to send advertising, or to track the user on a website or across several websites for similar marketing purposes.',
                linkedCategory: 'marketing',

                cookieTable: {
                  headers: {
                    name: 'Name',
                    duration: 'Expiration',
                    description: 'Usage'
                  },

                  body: [
                    {
                      name: '_fbp',
                      duration: '3 months',
                      description: 'Facebook Pixel'
                    },
                    {
                      name: '_gcl_au',
                      duration: 'persistent',
                      description: 'Google Adsense – conversions'
                    },
                    {
                      name: 'google_adsense_settings',
                      duration: 'persistent',
                      description: 'Google Adsense – ads'
                    },
                    {
                      name: 'prism_.*',
                      duration: '2 years',
                      description: 'Active Campaign'
                    },
                    {
                      name: '_uetsid',
                      duration: '1 day',
                      description: 'Microsoft Bing Ads'
                    },
                    {
                      name: '_uetvid',
                      duration: '13 months',
                      description: 'Microsoft Bing Ads'
                    },
                    {
                      name: '_tt_enable_cookie',
                      duration: '13 months',
                      description: 'TikTok Pixel'
                    },
                    {
                      name: '_ttp',
                      duration: '13 months',
                      description: 'TikTok Pixel'
                    },
                    {
                      name: 'ttcsid',
                      duration: 'session',
                      description: 'TikTok Pixel'
                    },
                    {
                      name: 'ttcsid_*',
                      duration: 'session',
                      description: 'TikTok Pixel'
                    },
                    {
                      name: 'sid',
                      duration: '30 days',
                      description: 'Seznam Sklik retargeting'
                    },
                    {
                      name: 'udid',
                      duration: '1 year',
                      description: 'Seznam Sklik retargeting'
                    }
                  ]
                }
              },
              {
                title: 'More information',
                description:
                  'See the <a class="cc-link" target="_blank" href="https://www.formfactory.cz/en/privacy-policy/">privacy policy</a>.'
              }
            ]
          }
        }
      }
    },

    onConsent: () => {
      try {
        updateGtagConsentFromCC();
      } catch (_) {}

      try {
        consent2dataLayer();
      } catch (_) {}
    },

    onChange: () => {
      try {
        updateGtagConsentFromCC();
      } catch (_) {}

      try {
        consent2dataLayer();
      } catch (_) {}
    }
  });

  /* GTM eventy pro každou přijatou kategorii */
  function consent2dataLayer() {
    const prefs = CookieConsent.getUserPreferences();

    const accepted = Array.isArray(prefs?.acceptedCategories)
      ? prefs.acceptedCategories
      : [];

    const uniqueCategories = Array.from(new Set(accepted));

    uniqueCategories.forEach((category) => {
      window.dataLayer.push({
        event: 'cmplz_event_' + category
      });
    });
  }

  /* Mapování CookieConsent v3 → Google Consent Mode v2 */
  function updateGtagConsentFromCC() {
    const prefs = CookieConsent.getUserPreferences();
    const accepted = new Set(prefs?.acceptedCategories || []);

    const adGranted = accepted.has('marketing')
      ? 'granted'
      : 'denied';

    const analyticsGranted = accepted.has('statistic')
      ? 'granted'
      : 'denied';

    window.gtag('consent', 'update', {
      ad_storage: adGranted,
      analytics_storage: analyticsGranted,
      ad_user_data: adGranted,
      ad_personalization: adGranted,
      functionality_storage: 'granted',
      security_storage: 'granted',
      personalization_storage: adGranted
    });

    window.dataLayer.push({
      event: 'consent_update'
    });
  }
})();