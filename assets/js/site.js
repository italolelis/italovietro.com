// Every page: the theme switch, the phone menu, and what moves as you scroll.
//
// The theme itself is set before the page is drawn, by the line at the top of the body
// (layouts/_default/baseof.html). This only changes it.
(() => {
    const body = document.body;

    document.querySelectorAll('.theme-switch').forEach((button) => {
        button.addEventListener('click', () => {
            const theme = body.getAttribute('theme') === 'dark' ? 'light' : 'dark';
            body.setAttribute('theme', theme);
            try {
                localStorage.setItem('theme', theme);
            } catch {
                // Storage is blocked: the choice lasts for this page.
            }
        });
    });

    // The phone menu. `blur` on the body is what brings up the shade behind it, #mask.
    const toggle = document.getElementById('menu-toggle-mobile');
    const menu = document.getElementById('menu-mobile');
    const isOpen = () => toggle.classList.contains('active');
    const setMenu = (open) => {
        toggle.classList.toggle('active', open);
        menu.classList.toggle('active', open);
        body.classList.toggle('blur', open);
        toggle.setAttribute('aria-expanded', String(open));
    };
    toggle.addEventListener('click', () => setMenu(!isOpen()));
    document.getElementById('mask').addEventListener('click', () => setMenu(false));
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || !isOpen()) return;
        setMenu(false);
        toggle.focus();
    });

    // On a phone the header slides away on the way down a page and comes back on the way
    // up, and the button to the top comes and goes with it. On a wide screen the header
    // stays, and so does the button once there is a top to go back to. A scroll of a few
    // pixels is a thumb resting, not a change of direction.
    const header = document.getElementById('header-mobile');
    const toTop = document.getElementById('back-to-top');
    const phone = matchMedia('(max-width: 680px)');
    const STEP = 20;
    const TOP = 100;
    let last = window.scrollY;
    addEventListener('scroll', () => {
        const now = window.scrollY;
        const down = now - last > STEP;
        const up = last - now > STEP;
        last = now;
        if (down) header.classList.add('is-away');
        if (up) header.classList.remove('is-away');
        if (now <= TOP || (phone.matches && down)) toTop.classList.remove('is-shown');
        else if (!phone.matches || up) toTop.classList.add('is-shown');
    }, { passive: true });
})();
