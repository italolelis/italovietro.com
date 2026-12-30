// The speaker kit's copy buttons. They are `hidden` in the markup and shown here, so a
// browser that cannot copy never offers to.
(() => {
    if (!navigator.clipboard) return;

    document.querySelectorAll('.kit__copy').forEach((button) => {
        const bio = button.closest('.kit__bio');
        const status = bio.querySelector('.kit__copied');
        let timer;

        button.hidden = false;
        button.addEventListener('click', async () => {
            const text = [...bio.querySelectorAll('p')].map((p) => p.textContent.trim()).join('\n\n');
            try {
                await navigator.clipboard.writeText(text);
            } catch {
                return; // permission refused: the text is still there to select
            }
            status.textContent = status.dataset.done;
            clearTimeout(timer);
            timer = setTimeout(() => { status.textContent = ''; }, 2500);
        });
    });
})();
