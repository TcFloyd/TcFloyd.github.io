document.addEventListener("DOMContentLoaded", () => {
    const navbar = document.getElementById("navbar");
    const navToggle = document.getElementById("navToggle");
    const navLinks = document.getElementById("navLinks");

    window.addEventListener("scroll", () => {
        navbar.classList.toggle("scrolled", window.scrollY > 40);
    });

    navToggle.addEventListener("click", () => {
        navLinks.classList.toggle("open");
    });

    navLinks.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => navLinks.classList.remove("open"));
    });

    const observer = new IntersectionObserver(
        entries => entries.forEach(e => {
            if (e.isIntersecting) e.target.classList.add("visible");
        }),
        { threshold: 0.15 }
    );

    document.querySelectorAll(
        ".project-card, .skill-category, .about-text, .about-stats, .contact-item"
    ).forEach(el => {
        el.classList.add("fade-in");
        observer.observe(el);
    });

    document.querySelectorAll(".stat-number").forEach(counter => {
        const target = +counter.dataset.target;
        const step = Math.ceil(target / 40);
        let current = 0;
        const tick = () => {
            current += step;
            if (current >= target) {
                counter.textContent = target;
                return;
            }
            counter.textContent = current;
            requestAnimationFrame(tick);
        };
        const obs = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) {
                tick();
                obs.disconnect();
            }
        }, { threshold: 0.5 });
        obs.observe(counter);
    });
});
