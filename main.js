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

// 2. ABOUT PAGE: Full-Screen Cursor & Touch Circle Reveal (front.jpeg -> real.jpg)
const revealHero = document.getElementById('revealHero');
const revealReal = document.getElementById('revealReal');
const revealRing = document.getElementById('revealRing');

if (revealHero && revealReal && revealRing) {
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const firstBadge = revealHero.querySelector('.reveal-badge');
    if (isCoarsePointer && firstBadge) {
        firstBadge.textContent = 'TOUCH & DRAG TO REVEAL REALITY';
    }

    let targetX = 0;
    let targetY = 0;
    let curX = 0;
    let curY = 0;
    let targetR = 0;
    let curR = 0;
    let hovering = false;

    const getSpotlightRadius = () => {
        const w = revealHero.clientWidth;
        return Math.round(Math.max(72, Math.min(115, w * 0.24)));
    };

    const syncRingSize = (radius) => {
        const d = radius * 2;
        revealRing.style.width = `${d}px`;
        revealRing.style.height = `${d}px`;
        revealRing.style.margin = `${-radius}px 0 0 ${-radius}px`;
    };

    let activeRadius = getSpotlightRadius();
    syncRingSize(activeRadius);

    window.addEventListener('resize', () => {
        activeRadius = getSpotlightRadius();
        syncRingSize(activeRadius);
        if (hovering) targetR = activeRadius;
    });

    const updatePointer = (clientX, clientY) => {
        const rect = revealHero.getBoundingClientRect();
        targetX = clientX - rect.left;
        targetY = clientY - rect.top;
    };

    // Desktop Mouse / Pen hover
    revealHero.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'touch') return;
        hovering = true;
        updatePointer(e.clientX, e.clientY);
        curX = targetX;
        curY = targetY;
        targetR = activeRadius;
        revealHero.classList.add('is-hovering');
    });

    revealHero.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        if (!hovering) {
            hovering = true;
            revealHero.classList.add('is-hovering');
            targetR = activeRadius;
        }
        updatePointer(e.clientX, e.clientY);
    });

    revealHero.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'touch') return;
        hovering = false;
        targetR = 0;
        revealHero.classList.remove('is-hovering');
    });

    // Mobile Touch Support (Tap & Drag to reveal, lift to close)
    revealHero.addEventListener(
        'touchstart',
        (e) => {
            const touch = e.touches[0];
            if (!touch) return;
            hovering = true;
            updatePointer(touch.clientX, touch.clientY);
            curX = targetX;
            curY = targetY;
            targetR = activeRadius;
            revealHero.classList.add('is-hovering');
        },
        { passive: true }
    );

    revealHero.addEventListener(
        'touchmove',
        (e) => {
            const touch = e.touches[0];
            if (!touch) return;
            updatePointer(touch.clientX, touch.clientY);
        },
        { passive: true }
    );

    const endTouch = () => {
        hovering = false;
        targetR = 0;
        revealHero.classList.remove('is-hovering');
    };

    revealHero.addEventListener('touchend', endTouch, { passive: true });
    revealHero.addEventListener('touchcancel', endTouch, { passive: true });

    // Smooth springy lerp loop
    const tickReveal = () => {
        curX += (targetX - curX) * 0.18;
        curY += (targetY - curY) * 0.18;
        curR += (targetR - curR) * 0.15;

        revealReal.style.clipPath = `circle(${curR.toFixed(1)}px at ${curX.toFixed(1)}px ${curY.toFixed(1)}px)`;
        const scale = Math.max(0.01, curR / activeRadius);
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

// 4. WORK PAGE: Horizontal Bookshelf (Desktop) + Vertical Accordion (Mobile/Tablet)
const shelf = document.getElementById('bookshelf');
const spines = document.querySelectorAll('.book-spine');

spines.forEach((spine) => {
    spine.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;

        const isMobile = window.innerWidth <= 960;
        const wasOpen = spine.classList.contains('is-open');

        if (isMobile) {
            spines.forEach((s) => s.classList.remove('is-open'));
            if (!wasOpen) {
                spine.classList.add('is-open');
                setTimeout(() => {
                    spine.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                }, 60);
            }
        } else {
            if (wasOpen) return;
            spines.forEach((s) => s.classList.remove('is-open'));
            spine.classList.add('is-open');
            setTimeout(() => {
                spine.scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
            }, 120);
        }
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
