// What the header needs beyond the theme's script, on every page.
//
// The theme opens and closes the phone menu by toggling `active` on the button and the
// menu, from three places (the button, a tap outside, a resize), and tells assistive
// technology nothing. This mirrors that class into aria-expanded, wherever the change
// came from, and lets Escape close the menu.
(() => {
    const toggle = document.getElementById('menu-toggle-mobile');
    if (!toggle) return;

    const isOpen = () => toggle.classList.contains('active');
    const sync = () => toggle.setAttribute('aria-expanded', String(isOpen()));

    new MutationObserver(sync).observe(toggle, { attributes: true, attributeFilter: ['class'] });
    sync();

    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || !isOpen()) return;
        toggle.click();
        toggle.focus();
    });
})();
