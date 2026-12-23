// 1. 3-Line Menu Overlay
const menuBtn = document.getElementById('menuOpenBtn');
const menuClose = document.getElementById('menuCloseBtn');

const setMenu = (open) => {
    document.body.classList.toggle('menu-open', open);
};

if (menuBtn) menuBtn.addEventListener('click', () => setMenu(true));
if (menuClose) menuClose.addEventListener('click', () => setMenu(false));
window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setMenu(false);
});

// 2. ABOUT PAGE: Full-Screen Cursor Circle Reveal (front.jpeg -> real.jpg)
const revealHero = document.getElementById('revealHero');
const revealReal = document.getElementById('revealReal');
const revealRing = document.getElementById('revealRing');

if (revealHero && revealReal && revealRing) {
    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let targetR = 0;
    let curR = 0;
    let hovering = false;

    const updatePointer = (clientX, clientY) => {
        const rect = revealHero.getBoundingClientRect();
        targetX = clientX - rect.left;
        targetY = clientY - rect.top;
    };

    revealHero.addEventListener('pointerenter', (e) => {
        hovering = true;
        updatePointer(e.clientX, e.clientY);
        curX = targetX;
        curY = targetY;
        targetR = 115;
        revealHero.classList.add('is-hovering');
    });

    revealHero.addEventListener('pointermove', (e) => {
        if (!hovering) {
            hovering = true;
            revealHero.classList.add('is-hovering');
            targetR = 115;
        }
        updatePointer(e.clientX, e.clientY);
    });

    revealHero.addEventListener('pointerleave', () => {
        hovering = false;
        targetR = 0;
        revealHero.classList.remove('is-hovering');
    });

    // Smooth springy lerp loop
    const tickReveal = () => {
        curX += (targetX - curX) * 0.16;
        curY += (targetY - curY) * 0.16;
        curR += (targetR - curR) * 0.14;

        revealReal.style.clipPath = `circle(${curR.toFixed(1)}px at ${curX.toFixed(1)}px ${curY.toFixed(1)}px)`;
        const scale = Math.max(0.01, curR / 115);
        revealRing.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;

        requestAnimationFrame(tickReveal);
    };
    tickReveal();
}

// 3. ABOUT PAGE: Awards Accordion
document.querySelectorAll('.acc-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        const item = btn.closest('.acc-item');
        const wasOpen = item.classList.contains('is-open');
        document.querySelectorAll('.acc-item').forEach((el) => el.classList.remove('is-open'));
        if (!wasOpen) item.classList.add('is-open');
    });
});

// 4. WORK PAGE: Horizontal Bookshelf Spines + Wheel-to-Horizontal Scroll
const shelf = document.getElementById('bookshelf');
const spines = document.querySelectorAll('.book-spine');

spines.forEach((spine) => {
    spine.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        spines.forEach((s) => s.classList.remove('is-open'));
        spine.classList.add('is-open');
    });
});

if (shelf) {
    shelf.addEventListener(
        'wheel',
        (e) => {
            if (window.innerWidth > 960 && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                e.preventDefault();
                shelf.scrollLeft += e.deltaY * 1.1;
            }
        },
        { passive: false }
    );
}
