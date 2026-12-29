/* =========================================================
   KHK TOURS — i18n engine
   Combines per-section translation dictionaries (window.KHK_I18N_*)
   into one table, applies them to [data-i18n] elements, and
   remembers the visitor's chosen language.
   ========================================================= */

(function () {
    "use strict";

    var STORAGE_KEY = "khk_lang";
    var DEFAULT_LANG = "en";

    var FLAG_GB = '<svg viewBox="0 0 60 30" xmlns="http://www.w3.org/2000/svg"><rect width="60" height="30" fill="#00247d"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" stroke-width="6"/><path d="M0,0 L60,30 M60,0 L0,30" stroke="#cf142b" stroke-width="2"/><path d="M30,0 V30 M0,15 H60" stroke="#fff" stroke-width="10"/><path d="M30,0 V30 M0,15 H60" stroke="#cf142b" stroke-width="6"/></svg>';
    var FLAG_NL = '<svg viewBox="0 0 30 20" xmlns="http://www.w3.org/2000/svg"><rect width="30" height="20" fill="#21468B"/><rect y="0" width="30" height="6.67" fill="#AE1C28"/><rect y="6.67" width="30" height="6.66" fill="#FFFFFF"/></svg>';
    var FLAG_DE = '<svg viewBox="0 0 30 20" xmlns="http://www.w3.org/2000/svg"><rect y="0" width="30" height="6.67" fill="#000000"/><rect y="6.67" width="30" height="6.67" fill="#DD0000"/><rect y="13.34" width="30" height="6.66" fill="#FFCE00"/></svg>';

    var LANGS = [
        { code: "en", name: "English", flag: FLAG_GB },
        { code: "nl", name: "Nederlands", flag: FLAG_NL },
        { code: "de", name: "Deutsch", flag: FLAG_DE }
    ];

    function buildDictionary() {
        // Every page/section defines window.KHK_I18N_<NAME> = { en:{}, nl:{}, de:{} }
        // We merge them all together here so one page can use header + footer + its own keys.
        var merged = { en: {}, nl: {}, de: {} };
        for (var key in window) {
            if (key.indexOf("KHK_I18N_") === 0 && window[key]) {
                var part = window[key];
                ["en", "nl", "de"].forEach(function (lang) {
                    if (part[lang]) {
                        for (var k in part[lang]) {
                            merged[lang][k] = part[lang][k];
                        }
                    }
                });
            }
        }
        return merged;
    }

    function getSavedLang() {
        try {
            var saved = localStorage.getItem(STORAGE_KEY);
            if (saved && LANGS.some(function (l) { return l.code === saved; })) {
                return saved;
            }
        } catch (e) { /* localStorage unavailable */ }
        return DEFAULT_LANG;
    }

    function setSavedLang(code) {
        try { localStorage.setItem(STORAGE_KEY, code); } catch (e) { /* ignore */ }
    }

    function applyTranslations(lang, dict) {
        var table = dict[lang] || dict[DEFAULT_LANG];

        document.querySelectorAll("[data-i18n]").forEach(function (el) {
            var key = el.getAttribute("data-i18n");
            if (table[key] !== undefined) {
                el.innerHTML = table[key];
            }
        });

        document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
            var key = el.getAttribute("data-i18n-placeholder");
            if (table[key] !== undefined) {
                el.setAttribute("placeholder", table[key]);
            }
        });

        document.querySelectorAll("[data-i18n-title]").forEach(function (el) {
            var key = el.getAttribute("data-i18n-title");
            if (table[key] !== undefined) {
                el.setAttribute("title", table[key]);
            }
        });

        document.documentElement.setAttribute("lang", lang);
    }

    function buildSwitcher(container, currentLang, onChange) {
        container.innerHTML = "";
        container.classList.add("khk-lang-switch");

        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "khk-lang-btn";
        btn.setAttribute("aria-haspopup", "true");
        btn.setAttribute("aria-expanded", "false");

        var current = LANGS.find(function (l) { return l.code === currentLang; }) || LANGS[0];
        btn.innerHTML =
            '<span class="khk-lang-flag">' + current.flag + '</span>' +
            '<span class="khk-lang-name">' + current.name + '</span>' +
            '<i class="fa fa-caret-down khk-lang-caret"></i>';

        var menu = document.createElement("div");
        menu.className = "khk-lang-menu";

        LANGS.forEach(function (l) {
            var item = document.createElement("button");
            item.type = "button";
            item.className = "khk-lang-item" + (l.code === currentLang ? " active" : "");
            item.innerHTML =
                '<span class="khk-lang-flag">' + l.flag + '</span>' +
                '<span class="khk-lang-name">' + l.name + '</span>';
            item.addEventListener("click", function () {
                menu.classList.remove("open");
                btn.setAttribute("aria-expanded", "false");
                onChange(l.code);
            });
            menu.appendChild(item);
        });

        btn.addEventListener("click", function (e) {
            e.stopPropagation();
            var isOpen = menu.classList.toggle("open");
            btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
        });

        document.addEventListener("click", function (e) {
            if (!container.contains(e.target)) {
                menu.classList.remove("open");
                btn.setAttribute("aria-expanded", "false");
            }
        });

        container.appendChild(btn);
        container.appendChild(menu);
    }

    function init() {
        var dict = buildDictionary();
        var lang = getSavedLang();

        applyTranslations(lang, dict);

        function changeLang(code) {
            lang = code;
            setSavedLang(code);
            applyTranslations(lang, dict);
            document.querySelectorAll(".khk-lang-switch").forEach(function (container) {
                buildSwitcher(container, lang, changeLang);
            });
        }

        document.querySelectorAll(".khk-lang-switch").forEach(function (container) {
            buildSwitcher(container, lang, changeLang);
        });

        window.khkSetLanguage = changeLang;
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
