// script.js
// Cutesy pink interactive portfolio — hearts, sparkles, cursor halo and playful interactions.

(() => {
    // ---------- Config / Demo Data ----------
    const PROJECTS = [
        { id: 1, title: "Neon Studio", tags: ["UI", "Animation"], desc: "A neon-themed UI playground with kinetic interactions.", color: "#ff7ab6" },
        { id: 2, title: "Particle Lab", tags: ["Canvas", "Physics"], desc: "Interactive particle system with mouse repulsion and line links.", color: "#ffd1f0" },
        { id: 3, title: "Data Viz", tags: ["D3", "Charts"], desc: "Animated, responsive charts for playful dashboards.", color: "#ffd1a8" },
        { id: 4, title: "Micro-Interactions", tags: ["Micro", "JS"], desc: "Tiny delights: button morphs, loaders and transitions.", color: "#bff7d6" },
        { id: 5, title: "Portfolio Engine", tags: ["SPA", "Design"], desc: "A small engine for portfolio pages with live-editing.", color: "#d6c1ff" },
    ];

    // ---------- Inject CSS ----------
    const style = document.createElement("style");
    style.textContent = `
        :root{
            --bg1: #fff6fb; --bg2: #ffeef8;
            --card-bg: rgba(255,255,255,0.9);
            --muted: #7b6470;
            --accent: #ff6ea6;
            --chip-bg: rgba(255,238,246,0.8);
            --card-w: 260px;
        }
        html,body{height:100%;margin:0;background:linear-gradient(160deg,var(--bg1),var(--bg2));font-family: 'Poppins', Inter, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial; color:#30232b; -webkit-font-smoothing:antialiased; -moz-osx-font-smoothing:grayscale;}
        #gh-portfolio{position:relative;min-height:100vh;overflow:hidden;}
        canvas#bgCanvas{position:fixed;inset:0;z-index:0;display:block;pointer-events:none;}
        header{position:relative;z-index:6;padding:24px 36px;display:flex;align-items:center;gap:18px;}
        .logo{font-weight:800;letter-spacing:0.6px;font-size:18px;color:#2b1020}
        .hero{padding:18px 36px 8px;z-index:6;position:relative;}
        .hero .intro{max-width:920px;}
        h1{font-size:36px;margin:4px 0;color:#3a0f1e;text-shadow:0 6px 18px rgba(255,110,166,0.08)}
        p.lead{color:var(--muted);margin:8px 0 18px;}
        .projects{display:flex;flex-wrap:wrap;gap:18px;padding:16px 36px 120px;z-index:6;position:relative;}
        .card{
            width:var(--card-w);height:180px;background:var(--card-bg);
            border-radius:18px;padding:16px;position:relative;cursor:pointer;
            transition:transform 280ms cubic-bezier(.2,.9,.2,1), box-shadow 300ms, opacity 300ms;
            transform-style:preserve-3d;box-shadow: 0 6px 20px rgba(40,20,30,0.06);
            display:flex;flex-direction:column;justify-content:space-between;overflow:hidden;
            border: 1px solid rgba(255,192,220,0.65);
        }
        .card:hover{transform:translateY(-8px) scale(1.02); box-shadow: 0 18px 40px rgba(255,110,166,0.12);}
        .card .title{font-weight:700;font-size:16px;color:#3a0f1e}
        .card .tags{display:flex;gap:8px;flex-wrap:wrap}
        .chip{background: var(--chip-bg);padding:6px 8px;border-radius:999px;font-size:12px;color:#50293a}
        .card .accentDot{position:absolute;width:72px;height:72px;border-radius:50%;right:-18px;top:-18px;opacity:0.9;transform:translateZ(-30px);filter: blur(10px); mix-blend-mode:screen}
        .reveal{opacity:0;transform:translateY(18px) scale(.98);transition:opacity 550ms ease, transform 650ms cubic-bezier(.2,.9,.2,1);}
        .reveal.visible{opacity:1;transform:translateY(0) scale(1)}
        .modal{
            position:fixed;inset:0;display:flex;align-items:center;justify-content:center;z-index:40;pointer-events:none;
        }
        .modal .backdrop{position:absolute;inset:0;background:linear-gradient(180deg, rgba(255,238,246,0.6), rgba(255,238,246,0.95));backdrop-filter: blur(6px);}
        .sheet{width:min(920px,92%);max-height:86vh;background:linear-gradient(180deg, rgba(255,255,255,0.95), rgba(255,250,252,0.98));border-radius:18px;padding:22px;position:relative;z-index:2;pointer-events:auto;transform:translateY(40px) scale(.96);opacity:0;transition:all 320ms cubic-bezier(.2,.9,.2,1);box-shadow:0 24px 60px rgba(255,110,166,0.08);}
        .sheet.show{transform:none;opacity:1}
        .sheet .close{position:absolute;right:12px;top:12px;background:transparent;border:0;color:var(--muted);cursor:pointer;font-size:18px;padding:8px;border-radius:8px;}
        .sheet h3{margin:6px 0 10px;color:#3a0f1e}
        .sheet .meta{color:var(--muted);margin-bottom:12px}
        footer{padding:28px 36px 60px;color:var(--muted);z-index:6}
        /* cute cursor halo */
        .cursor-halo{position:fixed;z-index:80;pointer-events:none;width:36px;height:36px;border-radius:50%;transform:translate(-50%,-50%);mix-blend-mode:screen;box-shadow:0 6px 30px rgba(255,110,166,0.18);background: radial-gradient(circle at 30% 30%, rgba(255,110,166,0.35), rgba(255,182,205,0.08));transition:width 160ms,height 160ms,opacity 160ms;}
        /* floating small heart quick pulse */
        .tiny-heart{
            position:absolute;width:16px;height:16px;right:12px;top:12px;background:transparent;pointer-events:none;
            background-image: url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="%23ff6ea6" d="M12.1 21.35l-1.1-1.04C5.4 15.36 2 12.28 2 8.5 2 6 4 4 6.5 4c1.54 0 3.04.99 3.57 2.36h1.87C13.46 4.99 14.96 4 16.5 4 19 4 21 6 21 8.5c0 3.78-3.4 6.86-8.9 11.81l-0.99.04z"/></svg>');
            background-size:contain;background-repeat:no-repeat;opacity:0.95;
        }

        @media (max-width:720px){ .card{width:calc(50% - 18px);} h1{font-size:28px} }
        @media (max-width:420px){ .card{width:100%} header{padding:20px} .hero{padding:18px} }
    `;
    document.head.appendChild(style);

    // add cursor halo element
    const cursorHalo = document.createElement("div");
    cursorHalo.className = "cursor-halo";
    cursorHalo.style.opacity = "0.9";
    document.body.appendChild(cursorHalo);

    // ---------- Build DOM ----------
    const root = document.createElement("div");
    root.id = "gh-portfolio";
    root.innerHTML = `
        <canvas id="bgCanvas"></canvas>
        <header>
            <div class="logo">Sugar & Sparks</div>
            <nav style="margin-left:auto;color:var(--muted);display:flex;gap:12px;align-items:center">
                <div class="nav-item">Projects</div>
                <div class="nav-item">About</div>
                <div class="nav-item">Contact</div>
            </nav>
        </header>
        <section class="hero">
            <div class="intro">
                <h1>Pretty, playful portfolio</h1>
                <p class="lead">Hover, click and sprinkle hearts — dreamy particles, playful project cards and a bubbly modal viewer.</p>
            </div>
        </section>
        <section class="projects" id="projects"></section>
        <div class="modal" id="modal" aria-hidden="true" style="display:none">
            <div class="backdrop"></div>
            <div class="sheet" role="dialog" aria-modal="true">
                <button class="close" id="modalClose">✕</button>
                <h3 id="modalTitle"></h3>
                <div class="meta" id="modalTags"></div>
                <p id="modalDesc"></p>
            </div>
        </div>
        <footer>Made with sprinkles • interact & animate</footer>
    `;
    document.body.appendChild(root);

    // ---------- Projects / Cards ----------
    const projectsEl = document.getElementById("projects");

    function createCard(p) {
        const el = document.createElement("div");
        el.className = "card reveal";
        el.dataset.id = p.id;
        el.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:flex-start;">
                <div>
                    <div class="title">${p.title}</div>
                    <div class="tags" style="margin-top:10px;"></div>
                </div>
                <div style="font-size:12px;color:var(--muted)">#${String(p.id).padStart(2,'0')}</div>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center">
                <div class="desc" style="color:var(--muted);font-size:13px">${p.desc}</div>
                <div class="accentDot" style="background: radial-gradient(circle at 30% 20%, ${p.color}, rgba(255,255,255,0.4)); transform: rotate(12deg)"></div>
            </div>
            <div class="tiny-heart"></div>
        `;
        const tagsEl = el.querySelector(".tags");
        p.tags.forEach(t => {
            const chip = document.createElement("span");
            chip.className = "chip";
            chip.textContent = t;
            tagsEl.appendChild(chip);
        });

        // Hover tilt and cute wobble
        let hoverRAF = null;
        el.addEventListener("mousemove", (e) => {
            const r = el.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width;
            const py = (e.clientY - r.top) / r.height;
            const tiltX = (py - 0.5) * -8;
            const tiltY = (px - 0.5) * 12;
            // apply transform smoothly via rAF
            if (hoverRAF) cancelAnimationFrame(hoverRAF);
            hoverRAF = requestAnimationFrame(() => {
                el.style.transform = `perspective(800px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateZ(8px)`;
                el.style.boxShadow = `0 14px 34px rgba(255,110,166,0.08)`;
            });
            // make cursor halo pop
            cursorHalo.style.width = "48px";
            cursorHalo.style.height = "48px";
        });
        el.addEventListener("mouseleave", () => {
            if (hoverRAF) cancelAnimationFrame(hoverRAF);
            el.style.transform = "";
            el.style.boxShadow = "";
            cursorHalo.style.width = "36px";
            cursorHalo.style.height = "36px";
        });

        // Click open modal and sprinkle hearts on click
        el.addEventListener("click", (ev) => {
            sprinkleHearts(ev.clientX, ev.clientY, 12);
            openModal(p.id);
        });
        return el;
    }

    PROJECTS.forEach(p => projectsEl.appendChild(createCard(p)));

    // ---------- Scroll reveal ----------
    const obs = new IntersectionObserver((entries) => {
        entries.forEach(en => {
            if (en.isIntersecting) en.target.classList.add("visible");
        });
    }, { threshold: 0.12 });
    document.querySelectorAll(".reveal").forEach(n => obs.observe(n));

    // ---------- Modal logic ----------
    const modal = document.getElementById("modal");
    const modalTitle = document.getElementById("modalTitle");
    const modalTags = document.getElementById("modalTags");
    const modalDesc = document.getElementById("modalDesc");
    const sheet = modal.querySelector(".sheet");
    const closeBtn = document.getElementById("modalClose");
    let currentIndex = -1;

    function openModal(id) {
        const idx = PROJECTS.findIndex(p => p.id === id);
        if (idx === -1) return;
        currentIndex = idx;
        const p = PROJECTS[idx];
        modalTitle.textContent = p.title;
        modalTags.innerHTML = p.tags.map(t => `<span class="chip" style="margin-right:8px">${t}</span>`).join("");
        modalDesc.textContent = p.desc;
        modal.style.display = "flex";
        modal.setAttribute("aria-hidden", "false");
        requestAnimationFrame(() => sheet.classList.add("show"));
        document.body.style.overflow = "hidden";
        // big heart burst on modal open
        modalHeartBurst(W/2, H/3, 26);
    }
    function closeModal() {
        sheet.classList.remove("show");
        modal.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        setTimeout(() => modal.style.display = "none", 260);
    }

    closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
        if (e.target.classList.contains("backdrop")) closeModal();
    });
    window.addEventListener("keydown", (e) => {
        if (modal.style.display === "flex") {
            if (e.key === "Escape") closeModal();
            if (e.key === "ArrowRight") { currentIndex = (currentIndex + 1) % PROJECTS.length; openModal(PROJECTS[currentIndex].id); }
            if (e.key === "ArrowLeft")  { currentIndex = (currentIndex - 1 + PROJECTS.length) % PROJECTS.length; openModal(PROJECTS[currentIndex].id); }
        }
    });

    // ---------- Canvas background / particles ----------
    const canvas = document.getElementById("bgCanvas");
    const ctx = canvas.getContext("2d");
    let W = window.innerWidth;
    let H = window.innerHeight;
    const DPR = Math.max(1, window.devicePixelRatio || 1);

    function resizeCanvas(){
        W = window.innerWidth;
        H = window.innerHeight;
        canvas.style.width = W + "px";
        canvas.style.height = H + "px";
        canvas.width = Math.floor(W * DPR);
        canvas.height = Math.floor(H * DPR);
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const MOUSE = { x: W/2, y: H/2, radius: 120 };
    window.addEventListener("mousemove", (e) => { MOUSE.x = e.clientX; MOUSE.y = e.clientY; cursorHalo.style.left = e.clientX + "px"; cursorHalo.style.top = e.clientY + "px"; });
    window.addEventListener("mouseout", () => { MOUSE.x = -9999; MOUSE.y = -9999; });

    function drawHeartPath(ctx, x, y, size){
        const s = size / 20;
        ctx.beginPath();
        ctx.moveTo(x, y + 4 * s);
        ctx.bezierCurveTo(x, y - 3 * s, x - 11 * s, y - 3 * s, x - 11 * s, y + 2 * s);
        ctx.bezierCurveTo(x - 11 * s, y + 8 * s, x, y + 13 * s, x, y + 16 * s);
        ctx.bezierCurveTo(x, y + 13 * s, x + 11 * s, y + 8 * s, x + 11 * s, y + 2 * s);
        ctx.bezierCurveTo(x + 11 * s, y - 3 * s, x, y - 3 * s, x, y + 4 * s);
        ctx.closePath();
    }

    class Particle {
        constructor(type="dot") {
            this.type = type; // "dot", "heart", "sparkle"
            this.reset();
        }
        reset() {
            this.x = Math.random() * W;
            this.y = Math.random() * H;
            this.vx = (Math.random() - 0.5) * 0.6;
            this.vy = (Math.random() - 0.5) * 0.6;
            this.r = 1 + Math.random() * 2.3;
            // choose pastel hue around pink/lavender/peach
            const hues = [330, 300, 20, 340, 280];
            this.hue = hues[Math.floor(Math.random() * hues.length)];
            // type probability
            if (Math.random() < 0.12) this.type = "heart";
            else if (Math.random() < 0.18) this.type = "sparkle";
            else this.type = "dot";
            this.alpha = 0.7 + Math.random() * 0.4;
            this.angle = Math.random() * Math.PI * 2;
            this.size = 4 + Math.random() * 6;
        }
        update() {
            // gentle drift + repel from mouse
            const dx = this.x - MOUSE.x;
            const dy = this.y - MOUSE.y;
            const dist = Math.sqrt(dx*dx + dy*dy);
            if (dist < MOUSE.radius) {
                const force = (MOUSE.radius - dist) / MOUSE.radius;
                const ang = Math.atan2(dy, dx);
                this.vx += Math.cos(ang) * force * 0.9;
                this.vy += Math.sin(ang) * force * 0.9;
            }
            this.x += this.vx * (this.type === "heart" ? 0.9 : 1);
            this.y += this.vy * (this.type === "heart" ? 0.9 : 1);
            // soft float
            this.vx += Math.sin(this.angle) * 0.002;
            this.vy += Math.cos(this.angle) * 0.002;
            this.vx *= 0.992;
            this.vy *= 0.992;
            this.angle += 0.01;
            // wrap edges
            if (this.x < -40) this.x = W + 40;
            if (this.x > W + 40) this.x = -40;
            if (this.y < -40) this.y = H + 40;
            if (this.y > H + 40) this.y = -40;
        }
        draw(ctx) {
            if (this.type === "heart") {
                ctx.fillStyle = `hsla(${this.hue}, 85%, 65%, ${this.alpha})`;
                drawHeartPath(ctx, this.x, this.y, this.size * 2.2);
                ctx.fill();
            } else if (this.type === "sparkle") {
                ctx.save();
                ctx.translate(this.x, this.y);
                ctx.rotate(this.angle);
                ctx.fillStyle = `hsla(${this.hue}, 90%, 70%, ${this.alpha})`;
                ctx.beginPath();
                const s = this.size * 0.9;
                for (let i=0;i<4;i++){
                    ctx.rect(-s/6, -s*1.1 + i * (s*0.6), s/3, s/3);
                    ctx.rotate(Math.PI/2);
                }
                ctx.fill();
                ctx.restore();
            } else {
                ctx.fillStyle = `hsla(${this.hue}, 90%, 70%, ${this.alpha*0.9})`;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.r, 0, Math.PI*2);
                ctx.fill();
            }
        }
    }

    // particles count relative to area but kept playful
    const particles = new Array(Math.max(12, Math.floor((W * H) / 90000))).fill(0).map(() => new Particle());

    // additional ephemeral heart sprites (from clicks/modal)
    const heartSprites = [];

    function step() {
        ctx.clearRect(0,0,W,H);

        // soft pastel background wash
        const g = ctx.createLinearGradient(0,0,W,H);
        g.addColorStop(0, "rgba(255,236,246,0.65)");
        g.addColorStop(1, "rgba(255,246,252,0.7)");
        ctx.fillStyle = g;
        ctx.fillRect(0,0,W,H);

        // update and draw base particles
        for (let i=0;i<particles.length;i++){
            const p = particles[i];
            p.update();
            p.draw(ctx);
        }

        // gentle links between very close sparkles to give twinkle
        for (let i=0;i<particles.length;i++){
            for (let j=i+1;j<particles.length;j++){
                const a = particles[i], b = particles[j];
                const dx = a.x - b.x, dy = a.y - b.y;
                const d2 = dx*dx + dy*dy;
                if (d2 < 9000 && (a.type === "sparkle" || b.type === "sparkle")) {
                    const alpha = 0.24 - (d2 / 9000) * 0.22;
                    ctx.strokeStyle = `rgba(255,150,200,${alpha})`;
                    ctx.lineWidth = 0.6;
                    ctx.beginPath();
                    ctx.moveTo(a.x, a.y);
                    ctx.lineTo(b.x, b.y);
                    ctx.stroke();
                }
            }
        }

        // draw and update heartSprites (ephemeral)
        for (let i = heartSprites.length - 1; i >= 0; i--) {
            const h = heartSprites[i];
            h.vy += 0.04; // gravity-ish
            h.x += h.vx;
            h.y += h.vy;
            h.angle += h.spin;
            h.life -= 1;
            ctx.save();
            ctx.translate(h.x, h.y);
            ctx.rotate(h.angle);
            ctx.globalAlpha = Math.max(0, h.life / h.maxLife);
            ctx.fillStyle = h.color;
            drawHeartPath(ctx, 0, 0, h.size);
            ctx.fill();
            ctx.restore();
            if (h.life <= 0) heartSprites.splice(i,1);
        }

        requestAnimationFrame(step);
    }
    step();

    // ---------- Extras: click ripples, sprinkle hearts ----------
    function sprinkleHearts(x, y, count = 12) {
        for (let i=0;i<count;i++){
            const vx = (Math.random()-0.5) * 6;
            const vy = (Math.random()-0.85) * 6;
            const size = 8 + Math.random()*12;
            const color = `hsla(${320 + Math.random()*40},90%,70%,1)`;
            heartSprites.push({ x, y, vx, vy, size, color, life: 40 + Math.random()*30, maxLife: 70, angle: Math.random()*Math.PI, spin: (Math.random()-0.5)*0.18 });
        }
    }

    // small heart burst for modal open
    function modalHeartBurst(x,y,count=24){
        modal.style.pointerEvents = "auto";
        sprinkleHearts(x,y,count);
        // add a few larger floating hearts
        for (let i=0;i<6;i++){
            heartSprites.push({ x: x + (Math.random()-0.5)*80, y: y + (Math.random()-0.5)*30, vx: (Math.random()-0.5)*2, vy: -Math.random()*2 - 1, size: 22 + Math.random()*10, color: `hsla(${320 + Math.random()*40},85%,70%,0.98)`, life: 80 + Math.random()*40, maxLife: 120, angle: Math.random()*Math.PI, spin:(Math.random()-0.5)*0.08 });
        }
    }

    // canvas click ripple + hearts
    canvas.addEventListener("click", (e) => {
        const rx = e.clientX, ry = e.clientY;
        sprinkleHearts(rx, ry, 10);
        // small ripple arcs
        let t=0;
        function rippleFrame(){
            t++;
            ctx.save();
            for (let i=0;i<8;i++){
                const alpha = Math.max(0, 0.9 - t * 0.06 - i*0.04);
                if (alpha <= 0) continue;
                ctx.beginPath();
                ctx.strokeStyle = `rgba(255,120,180,${alpha})`;
                ctx.lineWidth = 1 + i * 0.12;
                ctx.arc(rx + (i-4)*2, ry + Math.sin(t/6+i)*2, 8 + t*4 + i*6, 0, Math.PI*2);
                ctx.stroke();
            }
            ctx.restore();
            if (t < 24) requestAnimationFrame(rippleFrame);
        }
        rippleFrame();
    });

    // ---------- Cute cursor behavior: tiny pop on mousedown ----------
    window.addEventListener("mousedown", () => {
        cursorHalo.style.transform = "translate(-50%,-50%) scale(0.85)";
        cursorHalo.style.opacity = "1";
    });
    window.addEventListener("mouseup", () => {
        cursorHalo.style.transform = "translate(-50%,-50%) scale(1)";
        cursorHalo.style.opacity = "0.95";
    });

    // ---------- Suggestion: dynamic project load hook ----------
    // Hook here to load real projects or fetch from API if desired.
})();