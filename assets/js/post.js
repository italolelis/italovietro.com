// A post: the Contents box, and the blocks of code.
(() => {
    // Code. The bar opens and closes the block; the button copies what is in it.
    document.querySelectorAll('.code-block').forEach((block) => {
        const title = block.querySelector('.code-title');
        const setOpen = (open) => {
            block.classList.toggle('open', open);
            title.setAttribute('aria-expanded', String(open));
        };
        const flip = () => setOpen(!block.classList.contains('open'));
        title.addEventListener('click', flip);
        block.querySelector('.ellipses').addEventListener('click', flip);

        const copy = block.querySelector('.copy');
        if (!copy) return;
        if (!navigator.clipboard) {
            copy.remove(); // never offer what the browser cannot do
            return;
        }
        const status = block.querySelector('.code-status');
        let timer;
        copy.addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(block.querySelector('code').textContent);
            } catch {
                return; // permission refused: the text is still there to select
            }
            status.textContent = status.dataset.done;
            clearTimeout(timer);
            timer = setTimeout(() => { status.textContent = ''; }, 2500);
        });
    });

    // Contents. One list and two boxes: on a narrow screen it is in the text, behind a
    // title you press, and on a wide one it floats in the margin and follows the reader.
    const list = document.getElementById('TableOfContents');
    if (!list) return;
    const fixed = document.getElementById('toc-static');
    const floating = document.getElementById('toc-auto');

    const summary = fixed.querySelector('.details-summary');
    summary.addEventListener('click', () => {
        summary.setAttribute('aria-expanded', String(fixed.classList.toggle('open')));
    });

    const page = document.querySelector('.page');
    const footer = document.getElementById('post-footer');
    const bar = document.getElementById('header-desktop');
    const narrow = matchMedia('(max-width: 960px)');
    const GAP = 20;
    const entries = [...list.querySelectorAll('a')].map((link) => ({
        link,
        heading: document.getElementById(decodeURIComponent(link.hash.slice(1))),
    })).filter((entry) => entry.heading);
    let home = 0; // where the floating box starts, from the top of the page

    const follow = () => {
        if (narrow.matches) return;
        const under = bar.offsetHeight + GAP;
        // It starts level with the text, stays under the header, and stops at the footer.
        const end = footer.offsetTop - floating.offsetHeight;
        const top = Math.min(Math.max(home, window.scrollY + under), end);
        const stuck = top === window.scrollY + under;
        floating.style.position = stuck ? 'fixed' : 'absolute';
        floating.style.top = `${stuck ? under : top}px`;

        // The section being read is the last whose heading has passed under the header.
        const read = entries.filter((entry) => entry.heading.getBoundingClientRect().top <= under).pop() ?? entries[0];
        list.querySelectorAll('.active, .has-active').forEach((el) => el.classList.remove('active', 'has-active'));
        if (!read) return;
        read.link.classList.add('active');
        for (let item = read.link.closest('li'); item; item = item.parentElement.closest('li')) item.classList.add('has-active');
    };

    const place = () => {
        const box = document.getElementById(narrow.matches ? 'toc-content-static' : 'toc-content-auto');
        if (list.parentElement !== box) box.append(list);
        if (narrow.matches) return;
        const { left, right } = page.getBoundingClientRect();
        // Once, before it is moved: read back after a move, it can still be on its way.
        home ||= floating.offsetTop;
        floating.style.left = `${right + GAP}px`;
        floating.style.maxWidth = `${left - GAP}px`;
        floating.style.visibility = 'visible';
        follow();
    };

    place();
    addEventListener('resize', place);
    // The text settles after the window does, and grows when a picture arrives.
    new ResizeObserver(place).observe(page);
    addEventListener('scroll', follow, { passive: true });
})();
