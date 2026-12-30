// Every page: the theme switch, and the button to the top.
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

    // The light through the wall on the home page falls as it does at this hour: leaning one
    // way in the morning, the other in the evening, short at one in the afternoon.
    const now = new Date();
    const sun = Math.max(-1, Math.min(1, (now.getHours() + now.getMinutes() / 60 - 13) / 6)) || 0.1;
    document.querySelector('.home-floor')?.style.setProperty('--lean', `${(-sun * 48).toFixed(1)}deg`);

    // The button to the top comes once there is a top to go back to. On a phone it goes
    // again on the way down, where it would sit on the text. A scroll of a few pixels is a
    // thumb resting, not a change of direction.
    const toTop = document.getElementById('back-to-top');
    const phone = matchMedia('(max-width: 680px)');
    const STEP = 20;
    const TOP = 600;
    let last = window.scrollY;
    addEventListener('scroll', () => {
        const now = window.scrollY;
        const down = now - last > STEP;
        const up = last - now > STEP;
        last = now;
        if (now <= TOP || (phone.matches && down)) toTop.classList.remove('is-shown');
        else if (!phone.matches || up) toTop.classList.add('is-shown');
    }, { passive: true });
})();
