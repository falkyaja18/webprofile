(() => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '0';
    document.body.prepend(canvas);

    const spacing = 28;
    const baseRadius = 1.4;
    const influenceRadius = 110;
    const maxOffset = 14;
    const mouse = { x: -9999, y: -9999 };
    let dots = [];

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = window.innerWidth * dpr;
        canvas.height = window.innerHeight * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        dots = [];
        const cols = Math.ceil(window.innerWidth / spacing) + 1;
        const rows = Math.ceil(window.innerHeight / spacing) + 1;

        for (let y = 0; y < rows; y++) {
            for (let x = 0; x < cols; x++) {
                dots.push({
                    ox: x * spacing,
                    oy: y * spacing,
                    x: x * spacing,
                    y: y * spacing
                });
            }
        }
    }

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
        mouse.x = -9999;
        mouse.y = -9999;
    });

    window.addEventListener('resize', resize);
    resize();

    function animate() {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

        for (let i = 0; i < dots.length; i++) {
            const dot = dots[i];
            const dx = dot.ox - mouse.x;
            const dy = dot.oy - mouse.y;
            const dist = Math.hypot(dx, dy);

            let targetX = dot.ox;
            let targetY = dot.oy;
            let radius = baseRadius;
            let alpha = 0.14;

            if (dist < influenceRadius && dist > 0) {
                const force = (1 - dist / influenceRadius);
                targetX = dot.ox + (dx / dist) * force * maxOffset;
                targetY = dot.oy + (dy / dist) * force * maxOffset;
                radius = baseRadius + force * 1.4;
                alpha = 0.14 + force * 0.25;
            }

            dot.x += (targetX - dot.x) * 0.14;
            dot.y += (targetY - dot.y) * 0.14;

            ctx.beginPath();
            ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(20, 20, 20, ${alpha})`;
            ctx.fill();
        }

        requestAnimationFrame(animate);
    }

    animate();
})();
