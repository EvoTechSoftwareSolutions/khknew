(function () {
    "use strict";
    var lastScroll = 0;
    var topbar = document.querySelector(".khk-topbar");
    if (!topbar) return;

    window.addEventListener("scroll", function () {
        var current = window.scrollY;
        if (current > 80 && current > lastScroll) {
            topbar.classList.add("khk-topbar-hidden");
            document.body.classList.add("khk-topbar-hidden");
        } else {
            topbar.classList.remove("khk-topbar-hidden");
            document.body.classList.remove("khk-topbar-hidden");
        }
        lastScroll = current;
    }, { passive: true });
})();
