/* =========================================================
   ALLWEB | JAVASCRIPT PRINCIPAL
   Menú, WhatsApp, navegación, láser y fondo premium
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    /* 1. AÑO AUTOMÁTICO DEL FOOTER */
    const currentYear = document.getElementById("current-year");

    if (currentYear) {
        currentYear.textContent = new Date().getFullYear();
    }

    document.querySelectorAll("[data-year]").forEach(element => {
        element.textContent = new Date().getFullYear();
    });

    /* BIENVENIDA ALLWEB: entrada visual y firma sonora espacial breve */
    const welcomeIntro = document.getElementById("welcome-intro");
    if (welcomeIntro) {
        let alreadyShown = false;
        try {
            alreadyShown = sessionStorage.getItem("allweb-welcome-shown") === "1";
            if (!alreadyShown) sessionStorage.setItem("allweb-welcome-shown", "1");
        } catch (_) {}

        if (alreadyShown) {
            welcomeIntro.remove();
        } else {
            const AudioContextClass = window.AudioContext || window.webkitAudioContext;
            let audioContext = null;
            let audioStarted = false;
            let gestureHandler = null;
            let gestureExpiry = null;

            const playWelcomeSound = () => {
                if (audioStarted || !AudioContextClass) return;
                try {
                    audioContext = audioContext || new AudioContextClass();
                    if (audioContext.state !== "running") {
                        audioContext.resume().then(() => {
                            if (!audioStarted && welcomeIntro.isConnected) playWelcomeSound();
                        }).catch(() => {});
                        return;
                    }

                    audioStarted = true;
                    if (gestureHandler) {
                        ["pointerdown", "touchstart", "keydown"].forEach(type =>
                            window.removeEventListener(type, gestureHandler, true)
                        );
                    }
                    window.clearTimeout(gestureExpiry);

                    const now = audioContext.currentTime;
                    const master = audioContext.createGain();
                    const filter = audioContext.createBiquadFilter();
                    const panner = audioContext.createStereoPanner
                        ? audioContext.createStereoPanner()
                        : null;

                    filter.type = "lowpass";
                    filter.frequency.setValueAtTime(1500, now);
                    filter.frequency.exponentialRampToValueAtTime(620, now + 1.8);
                    master.gain.setValueAtTime(0.0001, now);
                    master.gain.exponentialRampToValueAtTime(0.14, now + 0.22);
                    master.gain.setValueAtTime(0.10, now + 0.75);
                    master.gain.exponentialRampToValueAtTime(0.0001, now + 1.9);

                    if (panner) {
                        panner.pan.setValueAtTime(-0.72, now);
                        panner.pan.linearRampToValueAtTime(0.72, now + 0.72);
                        panner.pan.linearRampToValueAtTime(-0.55, now + 1.42);
                        panner.pan.linearRampToValueAtTime(0, now + 1.9);
                        filter.connect(panner);
                        panner.connect(master);
                    } else {
                        filter.connect(master);
                    }
                    master.connect(audioContext.destination);

                    [196, 293.66, 392].forEach((frequency, index) => {
                        const oscillator = audioContext.createOscillator();
                        const voiceGain = audioContext.createGain();
                        oscillator.type = index === 2 ? "sine" : "triangle";
                        oscillator.frequency.setValueAtTime(frequency, now);
                        oscillator.detune.setValueAtTime(index === 1 ? -4 : 3, now);
                        voiceGain.gain.setValueAtTime(index === 2 ? 0.28 : 0.20, now);
                        oscillator.connect(voiceGain);
                        voiceGain.connect(filter);
                        oscillator.start(now);
                        oscillator.stop(now + 1.95);
                    });

                    window.setTimeout(() => {
                        if (audioContext && audioContext.state !== "closed") audioContext.close().catch(() => {});
                    }, 2300);
                } catch (_) {
                    /* El sitio continúa funcionando aunque el dispositivo no admita audio web. */
                }
            };

            // El sonido se intenta al abrir; algunos navegadores solo lo habilitan tras el primer toque.
            playWelcomeSound();
            gestureHandler = () => playWelcomeSound();
            ["pointerdown", "touchstart", "keydown"].forEach(type =>
                window.addEventListener(type, gestureHandler, { capture: true, once: true, passive: true })
            );
            gestureExpiry = window.setTimeout(() => {
                if (!audioStarted && audioContext && audioContext.state !== "closed") {
                    audioContext.close().catch(() => {});
                }
            }, 2600);

            window.setTimeout(() => {
                welcomeIntro.classList.add("is-closing");
                window.setTimeout(() => welcomeIntro.remove(), 750);
            }, 2000);
        }
    }

    /* 2. MENÚ MÓVIL */
    const menuToggle = document.getElementById("menu-toggle");
    const siteNav = document.getElementById("site-nav");

    if (menuToggle && siteNav) {
        menuToggle.setAttribute("aria-expanded", "false");

        menuToggle.addEventListener("click", () => {
            const isOpen = siteNav.classList.toggle("open");

            menuToggle.classList.toggle("active", isOpen);
            menuToggle.setAttribute("aria-expanded", String(isOpen));

            menuToggle.querySelectorAll("span").forEach((line, index) => {
                if (isOpen) {
                    if (index === 0) {
                        line.style.transform = "translateY(7px) rotate(45deg)";
                    } else if (index === 1) {
                        line.style.opacity = "0";
                    } else if (index === 2) {
                        line.style.transform = "translateY(-7px) rotate(-45deg)";
                    }
                } else {
                    line.style.transform = "";
                    line.style.opacity = "";
                }
            });
        });

        siteNav.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                siteNav.classList.remove("open");
                menuToggle.classList.remove("active");
                menuToggle.setAttribute("aria-expanded", "false");

                menuToggle.querySelectorAll("span").forEach(line => {
                    line.style.transform = "";
                    line.style.opacity = "";
                });
            });
        });
    }

    window.addEventListener("resize", () => {
        if (window.innerWidth > 900 && siteNav && menuToggle) {
            siteNav.classList.remove("open");
            menuToggle.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
        }
    }, { passive: true });

    /* 3. HEADER AL DESPLAZARSE */
    const header = document.querySelector(
        ".site-header, header, .navbar"
    );

    const updateHeader = () => {
        if (header) {
            header.classList.toggle("scrolled", window.scrollY > 30);
        }
    };

    window.addEventListener("scroll", updateHeader, { passive: true });
    updateHeader();

    /* Firma sonora espacial breve para los enlaces entre páginas */
    const playNavigationSound = () => {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;

        try {
            const context = new AudioContextClass();
            const play = () => {
                if (context.state !== "running") return;
                const now = context.currentTime;
                const master = context.createGain();
                const filter = context.createBiquadFilter();
                const panner = context.createStereoPanner ? context.createStereoPanner() : null;

                filter.type = "lowpass";
                filter.frequency.setValueAtTime(1800, now);
                filter.frequency.exponentialRampToValueAtTime(700, now + 0.34);
                master.gain.setValueAtTime(0.0001, now);
                master.gain.exponentialRampToValueAtTime(0.12, now + 0.045);
                master.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

                if (panner) {
                    panner.pan.setValueAtTime(-0.78, now);
                    panner.pan.linearRampToValueAtTime(0.78, now + 0.17);
                    panner.pan.linearRampToValueAtTime(0, now + 0.34);
                    filter.connect(panner);
                    panner.connect(master);
                } else {
                    filter.connect(master);
                }
                master.connect(context.destination);

                [261.63, 392, 523.25].forEach((frequency, index) => {
                    const oscillator = context.createOscillator();
                    const voice = context.createGain();
                    oscillator.type = index === 2 ? "sine" : "triangle";
                    oscillator.frequency.setValueAtTime(frequency, now);
                    oscillator.detune.setValueAtTime(index === 1 ? -5 : 2, now);
                    voice.gain.setValueAtTime(index === 2 ? 0.26 : 0.19, now);
                    oscillator.connect(voice);
                    voice.connect(filter);
                    oscillator.start(now);
                    oscillator.stop(now + 0.36);
                });

                window.setTimeout(() => {
                    if (context.state !== "closed") context.close().catch(() => {});
                }, 550);
            };

            if (context.state === "running") {
                play();
            } else {
                context.resume().then(play).catch(() => {
                    if (context.state !== "closed") context.close().catch(() => {});
                });
            }
        } catch (_) {
            /* La navegación sigue funcionando si el dispositivo no permite audio. */
        }
    };

    /* 4. NAVEGACIÓN ENTRE PÁGINAS */
    document.querySelectorAll('a[href$=".html"]:not([target="_blank"])')
        .forEach(link => {
            link.addEventListener("click", event => {
                if (
                    event.ctrlKey ||
                    event.metaKey ||
                    event.shiftKey ||
                    event.altKey ||
                    event.button !== 0
                ) {
                    return;
                }

                const href = link.getAttribute("href");

                if (!href || href.startsWith("#")) return;
                // Mantén el sitio en GitHub Pages si se abrió por el dominio no configurado.
                const legacyHosts = ["www.allwebcolombia.com.co", "allwebcolombia.com.co"];
                const cameFromLegacyHost = legacyHosts.includes(window.location.hostname.toLowerCase());
                const isAbsoluteLink = href.includes("://") || href.startsWith("//") || href.startsWith("mailto:") || href.startsWith("tel:");
                const isRelativeLink = !isAbsoluteLink;
                if (!isRelativeLink && !cameFromLegacyHost) return;

                const canonicalBase = "https://allwebcom.github.io/ALLWEB/";
                const destination = new URL(
                    href,
                    cameFromLegacyHost ? canonicalBase : window.location.href
                );
                if (destination.origin !== window.location.origin && !cameFromLegacyHost) return;

                event.preventDefault();
                playNavigationSound();
                document.body.classList.add("page-changing");

                window.setTimeout(() => {
                    window.location.href = destination.href;
                }, 360);
            });
        });

    /* 5. WHATSAPP */
    const whatsappNumber = "573042753303";

    function openWhatsApp(message) {
        const url =
            "https://wa.me/" + whatsappNumber +
            "?text=" + encodeURIComponent(message);

        window.open(url, "_blank", "noopener,noreferrer");
    }

    const defaultMessage =
        "Hola ALLWEB, deseo asesoría para crear mi página web.";

    document.querySelectorAll("[data-whatsapp]").forEach(button => {
        button.addEventListener("click", event => {
            event.preventDefault();

            const message =
                button.getAttribute("data-whatsapp-message") ||
                defaultMessage;

            openWhatsApp(message);
        });
    });

    /* Botón de cotización en la página de precios */
    document.querySelectorAll(".offer-whatsapp").forEach(button => {
        button.addEventListener("click", event => {
            event.preventDefault();

            openWhatsApp(
                 "Hola ALLWEB, quiero solicitar una cotización para crear mi página web. Mi negocio es:"
            );
        });
    });

    /* 6. FORMULARIO DE CONTACTO A WHATSAPP */
    const whatsappForm = document.getElementById("whatsapp-form");

    if (whatsappForm) {
        whatsappForm.addEventListener("submit", event => {
            event.preventDefault();

            const getValue = id => {
                const element = document.getElementById(id);
                return element ? element.value.trim() : "";
            };

            const name = getValue("name");
            const business = getValue("business");
            const service = getValue("service");
            const message = getValue("message");

            const whatsappMessage = [
                "Hola ALLWEB, deseo información para crear mi página web.",
                "",
                "Nombre: " + (name || "No indicado"),
                "Negocio: " + (business || "No indicado"),
                "Servicio: " + (service || "Por asesorar"),
                "",
                "Detalles: " + (message || "Quiero recibir asesoría.")
            ].join("\n");

            openWhatsApp(whatsappMessage);
        });
    }

    /* 7. INTERACCIÓN CON LAS LÍNEAS LÁSER */
    function createLaserInteraction(laser) {
        const parent = laser.parentElement;

        if (!parent || laser.dataset.interactive === "true") return;

        laser.dataset.interactive = "true";

        if (getComputedStyle(parent).position === "static") {
            parent.style.position = "relative";
        }

        const interaction = document.createElement("div");
        interaction.className = "laser-interaction-layer";
        interaction.setAttribute("aria-hidden", "true");

        Object.assign(interaction.style, {
            position: "absolute",
            left: "0",
            right: "0",
            zIndex: "5",
            pointerEvents: "auto",
            background: "transparent"
        });

        const updatePosition = () => {
            const parentRect = parent.getBoundingClientRect();
            const laserRect = laser.getBoundingClientRect();

            interaction.style.top =
                (laserRect.top - parentRect.top - 12) + "px";

            interaction.style.height =
                Math.max(laserRect.height + 24, 28) + "px";
        };

        parent.appendChild(interaction);
        updatePosition();

        window.addEventListener("resize", updatePosition, {
            passive: true
        });

        interaction.addEventListener("pointerdown", event => {
            const rect = interaction.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;

            createLaserPulse(interaction, x, y);

            laser.style.filter =
                "brightness(1.45) " +
                "drop-shadow(0 0 8px rgba(0,242,254,.95)) " +
                "drop-shadow(0 0 20px rgba(121,40,202,.75))";

            window.setTimeout(() => {
                laser.style.filter = "";
            }, 220);
        });

        let lastMove = 0;

        interaction.addEventListener("pointermove", event => {
            if (event.pointerType !== "mouse") return;

            const now = Date.now();
            if (now - lastMove < 80) return;

            lastMove = now;

            const rect = interaction.getBoundingClientRect();

            createLaserTrail(
                interaction,
                event.clientX - rect.left,
                event.clientY - rect.top
            );
        });
    }

    function createLaserPulse(container, x, y) {
        const pulse = document.createElement("span");
        pulse.className = "laser-pulse";
        pulse.style.left = x + "px";
        pulse.style.top = y + "px";

        const wave = document.createElement("span");
        wave.className = "laser-wave";
        wave.style.left = x + "px";
        wave.style.top = y + "px";

        container.append(pulse, wave);

        window.setTimeout(() => pulse.remove(), 900);
        window.setTimeout(() => wave.remove(), 1000);
    }

    function createLaserTrail(container, x, y) {
        const trail = document.createElement("span");
        trail.className = "laser-pulse";
        trail.style.left = x + "px";
        trail.style.top = y + "px";
        trail.style.animationDuration = ".45s";

        container.appendChild(trail);

        window.setTimeout(() => trail.remove(), 500);
    }

    document.querySelectorAll(".brand-line, .video-line").forEach(
        createLaserInteraction
    );

    /* 8. DETECTAR DISPOSITIVOS TÁCTILES */
    document.addEventListener("touchstart", () => {
        document.body.classList.add("touch-device");
    }, { passive: true, once: true });

    /* 9. FONDO AMBIENTAL INTERACTIVO */
    const root = document.documentElement;
    const motionBg = document.querySelector(".allweb-motion-bg");
    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (motionBg && !reducedMotion) {
        let targetX = window.innerWidth / 2;
        let targetY = window.innerHeight / 2;
        let currentX = targetX;
        let currentY = targetY;
        let frameId;

        const updateBackground = () => {
            currentX += (targetX - currentX) * 0.12;
            currentY += (targetY - currentY) * 0.12;

            const dx = currentX - window.innerWidth / 2;
            const dy = currentY - window.innerHeight / 2;

            root.style.setProperty("--pointer-x", currentX + "px");
            root.style.setProperty("--pointer-y", currentY + "px");
            root.style.setProperty("--motion-x", (dx * 0.045) + "px");
            root.style.setProperty("--motion-y", (dy * 0.045) + "px");
            root.style.setProperty("--grid-x", (dx * 0.018) + "px");
            root.style.setProperty("--grid-y", (dy * 0.018) + "px");

            if (Math.abs(targetX - currentX) > 0.5 || Math.abs(targetY - currentY) > 0.5) {
                frameId = requestAnimationFrame(updateBackground);
            } else {
                frameId = null;
            }
        };

        const scheduleBackgroundUpdate = () => {
            if (!frameId) frameId = requestAnimationFrame(updateBackground);
        };

        window.addEventListener("pointermove", event => {
            if (event.pointerType === "touch") return;

            targetX = event.clientX;
            targetY = event.clientY;
            scheduleBackgroundUpdate();
        }, { passive: true });

        window.addEventListener("pointerleave", () => {
            targetX = window.innerWidth / 2;
            targetY = window.innerHeight / 2;
            scheduleBackgroundUpdate();
        }, { passive: true });

        window.addEventListener("resize", () => {
            targetX = Math.min(targetX, window.innerWidth);
            targetY = Math.min(targetY, window.innerHeight);
            scheduleBackgroundUpdate();
        }, { passive: true });

        scheduleBackgroundUpdate();

        window.addEventListener("pagehide", () => {
            if (frameId) cancelAnimationFrame(frameId);
        }, { once: true });
    }

    /* 10. PARTÍCULAS SUAVES */
    if (motionBg && !reducedMotion) {
        const canvas = document.createElement("canvas");
        canvas.className = "allweb-particles";
        canvas.setAttribute("aria-hidden", "true");

        motionBg.parentNode.insertBefore(canvas, motionBg.nextSibling);

        const ctx = canvas.getContext("2d");

        if (ctx) {
            let width = 0;
            let height = 0;
            let particles = [];
            let animationFrame = null;
            let lastTime = 0;

            const getParticleCount = () => {
                if (window.innerWidth < 600) return 10;
                if (window.innerWidth < 1000) return 16;
                return 24;
            };

            const resizeCanvas = () => {
                const ratio = Math.min(window.devicePixelRatio || 1, 1.25);

                width = window.innerWidth;
                height = window.innerHeight;

                canvas.width = Math.floor(width * ratio);
                canvas.height = Math.floor(height * ratio);
                canvas.style.width = width + "px";
                canvas.style.height = height + "px";

                ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

                particles = Array.from(
                    { length: getParticleCount() },
                    () => ({
                        x: Math.random() * width,
                        y: Math.random() * height,
                        r: Math.random() * 1.2 + 0.35,
                        vx: (Math.random() - 0.5) * 0.05,
                        vy: (Math.random() - 0.5) * 0.05,
                        phase: Math.random() * Math.PI * 2
                    })
                );
            };

            const drawParticles = time => {
                if (time - lastTime < 33) {
                    animationFrame = requestAnimationFrame(drawParticles);
                    return;
                }

                const delta = Math.min(time - lastTime || 33, 50);
                lastTime = time;

                ctx.clearRect(0, 0, width, height);

                particles.forEach(p => {
                    p.x += p.vx * delta;
                    p.y += p.vy * delta;
                    p.phase += 0.001 * delta;

                    if (p.x < -5) p.x = width + 5;
                    if (p.x > width + 5) p.x = -5;
                    if (p.y < -5) p.y = height + 5;
                    if (p.y > height + 5) p.y = -5;

                    const alpha =
                        0.14 + ((Math.sin(p.phase) + 1) * 0.5) * 0.25;

                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fillStyle = `rgba(120,220,255,${alpha})`;
                    ctx.fill();
                });

                if (!document.hidden) {
                    animationFrame = requestAnimationFrame(drawParticles);
                }
            };

            resizeCanvas();

            window.addEventListener("resize", resizeCanvas, {
                passive: true
            });

            animationFrame = requestAnimationFrame(drawParticles);

            document.addEventListener("visibilitychange", () => {
                if (document.hidden) {
                    if (animationFrame) {
                        cancelAnimationFrame(animationFrame);
                    }

                    animationFrame = null;
                } else if (!animationFrame) {
                    lastTime = performance.now();
                    animationFrame = requestAnimationFrame(drawParticles);
                }
            });
        }
    }

    /* 11. EFECTO 3D SUTIL EN TARJETAS */
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;

    if (!reducedMotion && !coarsePointer) {
        const cards = document.querySelectorAll(
            ".service-card, .review-card, .payment-card, " +
            ".portfolio-card, .plan-card, .project-card"
        );

        cards.forEach(card => {
            if (card.dataset.tiltReady === "true") return;
            card.dataset.tiltReady = "true";

            card.addEventListener("pointermove", event => {
                const rect = card.getBoundingClientRect();

                if (!rect.width || !rect.height) return;

                const x = (event.clientX - rect.left) / rect.width;
                const y = (event.clientY - rect.top) / rect.height;

                const rotateY = (x - 0.5) * 4;
                const rotateX = (0.5 - y) * 4;

                card.style.transform =
                    `perspective(900px) rotateX(${rotateX}deg) ` +
                    `rotateY(${rotateY}deg) translateY(-2px)`;
            });

            card.addEventListener("pointerleave", () => {
                card.style.transform = "";
            });
        });
    }

    /* 12. REVELAR ELEMENTOS AL DESPLAZARSE */
    const revealElements = document.querySelectorAll(
        ".reveal, .fade-in, .animate-on-scroll"
    );

    if ("IntersectionObserver" in window && !reducedMotion) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        revealElements.forEach(element => observer.observe(element));
    } else {
        revealElements.forEach(element => element.classList.add("visible"));
    }

    /* 13. ENLACES INTERNOS CON DESPLAZAMIENTO SUAVE */
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener("click", event => {
            const targetId = anchor.getAttribute("href");

            if (!targetId || targetId === "#") return;

            const target = document.querySelector(targetId);

            if (!target) return;

            event.preventDefault();

            target.scrollIntoView({
                behavior: reducedMotion ? "auto" : "smooth",
                block: "start"
            });
        });
    });

    /* 14. AUTOPLAY SILENCIOSO PARA VIDEOS ALLWEB */
    document.querySelectorAll(".allweb-video").forEach(video => {
        video.muted = true;
        video.playsInline = true;

        const playVideo = () => {
            const promise = video.play();

            if (promise && typeof promise.catch === "function") {
                promise.catch(() => {
                    /* Algunos navegadores requieren interacción del usuario. */
                });
            }
        };

        if (document.visibilityState === "visible") {
            playVideo();
        }

        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "visible") {
                playVideo();
            } else {
                video.pause();
            }
        });
    });

    /* SECCIÓN DE SEGUIMIENTO Y COTIZACIÓN DEL INICIO */
    const domainToggle = document.getElementById("project-domain-toggle");
    const domainLine = document.getElementById("project-domain-line");
    const domainStatus = document.getElementById("project-domain-status");
    const quoteButton = document.getElementById("project-quote-button");

    if (domainToggle && domainLine && domainStatus && quoteButton) {
        domainToggle.addEventListener("click", () => {
            const selected = domainToggle.getAttribute("aria-pressed") !== "true";
            domainToggle.setAttribute("aria-pressed", String(selected));
            domainToggle.innerHTML = selected
                ? '<i class="fa-solid fa-check" aria-hidden="true"></i> Dominio añadido a la cotización'
                : '<i class="fa-solid fa-plus" aria-hidden="true"></i> Añadir dominio a la cotización';
            domainLine.hidden = !selected;
            domainStatus.textContent = selected
                ? "Dominio incluido en tu solicitud. Confirmaremos disponibilidad y precio antes de cualquier pago."
                : "Puedes sumar el dominio a tu solicitud; confirmaremos disponibilidad y precio antes de cualquier pago.";
        });

        quoteButton.addEventListener("click", event => {
            event.preventDefault();
            const includesDomain = domainToggle.getAttribute("aria-pressed") === "true";
            const message = [
                "Hola ALLWEB, quiero cotizar una página web desde $200.000 COP.",
                "Quiero revisar los avances del proyecto y conversar sobre los ajustes antes de publicar.",
                includesDomain
                    ? "También quiero agregar un dominio. Por favor confirmen disponibilidad y valor antes de comprar."
                    : "Por ahora no necesito agregar un dominio."
            ].join("\n");
            openWhatsApp(message);
        });
    }

    /* 15. CLASE FINAL DE CARGA */
    document.body.classList.add("allweb-loaded");

});

/* Quita la transición al volver con el botón "atrás" del navegador */
window.addEventListener("pageshow", () => {
    document.body.classList.remove("page-changing");
});
