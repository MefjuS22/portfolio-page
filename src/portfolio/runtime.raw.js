(() => {
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const clamp = (n, min, max) => Math.min(Math.max(n, min), max);
      const easeOutCubic = t => 1 - Math.pow(1 - t, 3);
      const scrubs = [...document.querySelectorAll("[data-scrub]")];
      let frame = 0;

      // Soft settle-snap (no CSS scroll-snap): direction-aware, skips middle-click + active scrubs.
      // From hero, even a small downward nudge commits to the next section (avoids sticky half-scroll).
      if (!reduce) {
        const snapSections = [...document.querySelectorAll("[data-snap]")];
        const hero = document.querySelector(".hero");
        const navPad = 52;
        let settleTimer = 0;
        let snapping = false;
        let middleScroll = false;
        let lastY = scrollY;
        let lastTs = performance.now();
        let velocity = 0;
        let gestureDelta = 0;

        const maxScroll = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);

        const targetFor = el => {
          const top = el.getBoundingClientRect().top + scrollY;
          const height = el.offsetHeight;
          const mode = el.getAttribute("data-snap") || "center";
          const useCenter = mode === "center" && height <= innerHeight * 1.35;
          let y = useCenter
            ? top + height / 2 - innerHeight / 2
            : top - navPad;
          return clamp(y, 0, maxScroll());
        };

        const inHeroZone = () => {
          if (!hero) return scrollY < innerHeight * 0.45;
          const rect = hero.getBoundingClientRect();
          return rect.bottom > innerHeight * 0.55 && rect.top < innerHeight * 0.35;
        };

        const insideScrub = () => scrubs.some(section => {
          const rect = section.getBoundingClientRect();
          return rect.top < innerHeight * 0.35 && rect.bottom > innerHeight * 0.65;
        });

        const pickDirectional = dir => {
          if (dir > 0) {
            return snapSections.find(el => targetFor(el) > scrollY + 28) || null;
          }
          if (dir < 0) {
            for (let i = snapSections.length - 1; i >= 0; i--) {
              if (targetFor(snapSections[i]) < scrollY - 28) return snapSections[i];
            }
            return snapSections[0] || null;
          }
          return null;
        };

        const snapTo = (el, durationMs = 640) => {
          if (!el) return;
          const target = targetFor(el);
          const delta = target - scrollY;
          if (Math.abs(delta) < 18) return;
          snapping = true;
          scrollTo({ top: target, behavior: "smooth" });
          setTimeout(() => { snapping = false; }, durationMs);
        };

        const nearPageEnd = () => scrollY >= maxScroll() - 64;

        const settleSnap = () => {
          settleTimer = 0;
          if (middleScroll || snapping) return;
          if (Math.abs(velocity) > 1.85) return;
          if (insideScrub()) {
            gestureDelta = 0;
            return;
          }
          // Don't yank the footer/contact away when the user is already at the bottom.
          if (nearPageEnd()) {
            gestureDelta = 0;
            return;
          }
          const fromHero = inHeroZone();
          const downNeed = fromHero ? 3 : 10;
          const upNeed = fromHero ? 14 : 10;
          const dir = gestureDelta > downNeed ? 1 : gestureDelta < -upNeed ? -1 : 0;
          gestureDelta = 0;
          if (!dir) return;
          const el = pickDirectional(dir);
          if (!el) return;
          const delta = targetFor(el) - scrollY;
          if (Math.abs(delta) < 18) return;
          // Leaving hero: always commit even when the next snap is ~1 viewport away.
          // Elsewhere: only soft-settle within ~half a viewport (avoids giant section skips).
          if (!fromHero && Math.abs(delta) > innerHeight * 0.55) return;
          snapTo(el, fromHero ? 720 : 520);
        };

        const onScroll = () => {
          const now = performance.now();
          const dy = scrollY - lastY;
          const dt = Math.max(1, now - lastTs);
          velocity = dy / dt;
          gestureDelta += dy;
          lastY = scrollY;
          lastTs = now;
          if (snapping || middleScroll) return;
          clearTimeout(settleTimer);
          settleTimer = setTimeout(settleSnap, inHeroZone() ? 70 : 140);
        };

        addEventListener("wheel", event => {
          if (snapping || middleScroll || event.ctrlKey) return;
          if (!inHeroZone() || event.deltaY <= 0) return;
          // Small wheel ticks from hero jump straight into the next snap target.
          if (Math.abs(event.deltaY) < 2) return;
          const next = pickDirectional(1);
          if (!next || next === hero) return;
          event.preventDefault();
          gestureDelta = 0;
          snapTo(next, 720);
        }, { passive: false });

        addEventListener("scroll", onScroll, { passive: true });
        addEventListener("mousedown", event => {
          if (event.button === 1) middleScroll = true;
        });
        addEventListener("mouseup", event => {
          if (event.button === 1) {
            middleScroll = false;
            clearTimeout(settleTimer);
            settleTimer = setTimeout(settleSnap, 180);
          }
        });
        addEventListener("blur", () => { middleScroll = false; });
      }

      const render = () => {
        frame = 0;
        scrubs.forEach(section => {
          const distance = section.offsetHeight - innerHeight;
          const raw = distance > 0 ? clamp(-section.getBoundingClientRect().top / distance, 0, 1) : 1;
          const p = easeOutCubic(raw);
          section.style.setProperty("--p", p.toFixed(4));

          let stageP = p;
          if (section.hasAttribute("data-handoff")) {
            const zoom = clamp(raw / 0.52, 0, 1);
            stageP = easeOutCubic(clamp((raw - 0.4) / 0.6, 0, 1));
            section.style.setProperty("--zoom", zoom.toFixed(4));
            section.style.setProperty("--stage", stageP.toFixed(4));
            // Soft fade only after sticky finishes (pin leaves the top).
            const pin = section.querySelector(".handoff-pin");
            const pinTop = pin ? pin.getBoundingClientRect().top : 0;
            const exit = clamp((-pinTop) / Math.max(innerHeight * 0.35, 1), 0, 1);
            section.style.setProperty("--exit", exit.toFixed(4));
          }

          const target = section.querySelector("[data-progress-target]");
          if (target) target.style.setProperty("--p", stageP.toFixed(4));
          const words = [...section.querySelectorAll("[data-word]")];
          words.forEach((word, index) => {
            const start = index / words.length;
            const wordProgress = clamp((p - start) * words.length * .72, 0, 1);
            word.style.setProperty("--w", wordProgress.toFixed(3));
          });
        });
      };
      const requestRender = () => {
        if (!frame) frame = requestAnimationFrame(render);
      };

      if (reduce) {
        scrubs.forEach(section => {
          section.style.setProperty("--p", "1");
          section.style.setProperty("--zoom", "1");
          section.style.setProperty("--stage", "1");
          section.querySelectorAll("[data-progress-target]").forEach(target => target.style.setProperty("--p", "1"));
          section.querySelectorAll("[data-word]").forEach(word => word.style.setProperty("--w", "1"));
        });
      } else {
        render();
        addEventListener("scroll", requestRender, { passive: true });
        addEventListener("resize", requestRender);
      }

      if (!reduce) {
        document.querySelectorAll(".type-cycle").forEach((typeCycle, index) => {
          const words = (typeCycle.dataset.words || "").split(",").filter(Boolean);
          if (!words.length) return;
          let wordIndex = 0;
          let character = words[0].length;
          let deleting = true;
          const tick = () => {
            const word = words[wordIndex];
            if (!word) return;
            character += deleting ? -1 : 1;
            typeCycle.textContent = word.slice(0, Math.max(0, character));
            if (!deleting && character === word.length) {
              deleting = true;
              setTimeout(tick, 1400);
              return;
            }
            if (deleting && character <= 0) {
              deleting = false;
              wordIndex = (wordIndex + 1) % words.length;
              character = 0;
            }
            setTimeout(tick, 95);
          };
          setTimeout(tick, 1400 + index * 700);
        });

        const glow = document.querySelector(".page-glow");
        const canvas = document.getElementById("energy-field");
        const finePointer = matchMedia("(pointer: fine)").matches;
        if (glow && finePointer) {
          let smearX = 0;
          let smearY = 0;
          let smearTx = 0;
          let smearTy = 0;
          let mx = innerWidth * .5;
          let my = innerHeight * .42;
          let tx = mx;
          let ty = my;

          if (canvas) {
            const ctx = canvas.getContext("2d", { alpha: true });
            let w = 0, h = 0, dpr = 1, t = 0, gap = 128;
            let nodes = [];
            let flows = [];
            let reshuffleIn = 0;

            const hash = n => {
              const s = Math.sin(n) * 43758.5453;
              return s - Math.floor(s);
            };

            const rebuild = () => {
              dpr = Math.min(Math.max(devicePixelRatio || 1, 1), 2);
              w = innerWidth;
              h = innerHeight;
              canvas.width = Math.max(1, Math.floor(w * dpr));
              canvas.height = Math.max(1, Math.floor(h * dpr));
              canvas.style.width = `${w}px`;
              canvas.style.height = `${h}px`;
              ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
              ctx.imageSmoothingEnabled = true;
              ctx.imageSmoothingQuality = "high";
              gap = w < 700 ? 120 : 140;
              nodes = [];
              const count = Math.max(18, Math.floor((w * h) / (gap * gap * 1.55)));
              for (let i = 0; i < count; i++) {
                const ox = hash(i * 17.13 + 2.1) * w;
                const oy = hash(i * 9.77 + 5.4) * h;
                nodes.push({
                  x: ox, y: oy, ox, oy,
                  phase: hash(i * 3.1) * Math.PI * 2,
                  seed: i * 41.7,
                  i
                });
              }
              mx = tx = w * .5;
              my = ty = h * .42;
              flows = [];
              reshuffleIn = 0;
            };

            const drawSoftDot = (x, y, radius, color, alpha) => {
              if (alpha < 0.02 || radius < 0.2) return;
              const r = Math.max(radius * 2.4, 3.5);
              const g = ctx.createRadialGradient(x, y, 0, x, y, r);
              g.addColorStop(0, color.replace("ALPHA", Math.min(1, alpha).toFixed(3)));
              g.addColorStop(0.35, color.replace("ALPHA", (alpha * 0.45).toFixed(3)));
              g.addColorStop(1, color.replace("ALPHA", "0"));
              ctx.beginPath();
              ctx.fillStyle = g;
              ctx.arc(x, y, r, 0, Math.PI * 2);
              ctx.fill();
            };

            const drawArc = (x1, y1, x2, y2, energy, seed) => {
              if (energy < 0.06) return;
              const steps = 5;
              const pts = [{ x: x1, y: y1 }];
              const ox = -(y2 - y1);
              const oy = x2 - x1;
              const len = Math.hypot(ox, oy) || 1;
              for (let i = 1; i < steps; i++) {
                const p = i / steps;
                const amp = (3 + energy * 6) * Math.sin(Math.PI * p);
                const j = (hash(seed + i * 17 + Math.floor(t * 0.006)) - .5) * 2;
                const wobble = Math.sin(t * 0.01 + seed + i) * energy * 0.85;
                pts.push({
                  x: x1 + (x2 - x1) * p + (ox / len) * (amp * j + wobble),
                  y: y1 + (y2 - y1) * p + (oy / len) * (amp * j - wobble * .5)
                });
              }
              pts.push({ x: x2, y: y2 });

              ctx.beginPath();
              ctx.moveTo(pts[0].x, pts[0].y);
              for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
              ctx.strokeStyle = `rgba(90, 190, 255, ${0.04 + energy * 0.12})`;
              ctx.lineWidth = 2.2 + energy * 1.4;
              ctx.lineCap = "round";
              ctx.lineJoin = "round";
              ctx.stroke();

              ctx.beginPath();
              ctx.moveTo(pts[0].x, pts[0].y);
              for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
              ctx.strokeStyle = `rgba(210, 242, 255, ${0.07 + energy * 0.2})`;
              ctx.lineWidth = 0.9 + energy * 0.45;
              ctx.stroke();
            };

            const addFlow = (fromCursor, a, b, life) => {
              flows.push({
                fromCursor: !!fromCursor,
                a: fromCursor ? -1 : a.i,
                b: b.i,
                seed: (fromCursor ? 11.3 : a.seed) + b.seed,
                age: 0,
                life: life || (180 + Math.floor(Math.random() * 160)),
                strength: 0.32 + Math.random() * 0.3
              });
            };

            const reshuffleFlows = lit => {
              if (lit.length < 2) return;
              const maxLink = gap * 1.95;
              const maxLink2 = maxLink * maxLink;
              if (flows.length > 12) {
                flows.sort((u, v) => (v.age / v.life) - (u.age / u.life));
                flows.length = 9;
              }
              const hubs = Math.min(1, lit.length);
              for (let k = 0; k < hubs; k++) {
                const pick = lit[Math.floor(Math.random() * Math.min(lit.length, 8))];
                if (pick.light < 0.28) continue;
                addFlow(true, null, pick, 180 + Math.floor(Math.random() * 90));
              }
              const edgeAdds = 1 + Math.floor(Math.random() * 2);
              let tries = 0;
              let added = 0;
              while (added < edgeAdds && tries < 28) {
                tries += 1;
                const a = lit[Math.floor(Math.random() * lit.length)];
                const b = lit[Math.floor(Math.random() * lit.length)];
                if (a.i === b.i) continue;
                const dx = a.ox - b.ox;
                const dy = a.oy - b.oy;
                const d2 = dx * dx + dy * dy;
                if (d2 > maxLink2 || d2 < gap * gap * 0.3) continue;
                if (flows.some(f => !f.fromCursor && ((f.a === a.i && f.b === b.i) || (f.a === b.i && f.b === a.i)))) continue;
                addFlow(false, a, b, 170 + Math.floor(Math.random() * 140));
                added += 1;
              }
            };

            rebuild();
            addEventListener("resize", rebuild);

            const tick = () => {
              t += 1;
              mx += (tx - mx) * .05;
              my += (ty - my) * .05;
              smearX += (smearTx - smearX) * .05;
              smearY += (smearTy - smearY) * .05;
              if ((t & 1) === 0) {
                glow.style.setProperty("--x", `${(mx / Math.max(w, 1)) * 100}%`);
                glow.style.setProperty("--y", `${(my / Math.max(h, 1)) * 100}%`);
                glow.style.setProperty("--mx", smearX.toFixed(2));
                glow.style.setProperty("--my", smearY.toFixed(2));
              }

              ctx.clearRect(0, 0, w, h);
              const reach = Math.min(w, h) * .62;
              const lit = [];

              for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                const dx = n.ox - mx;
                const dy = n.oy - my;
                const dist = Math.hypot(dx, dy) || 1;
                const light = Math.max(0, 1 - dist / reach);
                n.light = light;
                n.dist = dist;
                if (light > 0.06) {
                  const force = Math.min(28, 5200 / (dist + 60)) * (.08 + light);
                  n.x += ((n.ox - (dx / dist) * force * .28) - n.x) * .07;
                  n.y += ((n.oy - (dy / dist) * force * .28) - n.y) * .07;
                } else {
                  n.x += (n.ox - n.x) * .09;
                  n.y += (n.oy - n.y) * .09;
                }
                if (light > 0.18) lit.push(n);
              }

              lit.sort((a, b) => a.dist - b.dist);
              if (reshuffleIn <= 0) {
                reshuffleFlows(lit);
                reshuffleIn = 110 + Math.floor(Math.random() * 70);
              } else {
                reshuffleIn -= 1;
              }

              for (let i = flows.length - 1; i >= 0; i--) {
                const f = flows[i];
                f.age += 1;
                const lifeT = f.age / f.life;
                if (lifeT >= 1) {
                  flows.splice(i, 1);
                  continue;
                }
                const fade = lifeT < 0.22 ? lifeT / 0.22 : lifeT > 0.78 ? (1 - lifeT) / 0.22 : 1;
                const b = nodes[f.b];
                if (!b || b.light < 0.1) {
                  f.age += 2;
                  continue;
                }
                let x1 = mx;
                let y1 = my;
                let lightA = 1;
                if (!f.fromCursor) {
                  const a = nodes[f.a];
                  if (!a || a.light < 0.1) {
                    f.age += 2;
                    continue;
                  }
                  x1 = a.x;
                  y1 = a.y;
                  lightA = a.light;
                }
                const pulse = 0.88 + 0.12 * Math.sin(t * 0.018 + f.seed);
                const energy = Math.min(lightA, b.light) * f.strength * fade * pulse;
                drawArc(x1, y1, b.x, b.y, energy, f.seed);
              }

              for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                const light = n.light;
                if (light < 0.08) continue;
                const pulse = .86 + .14 * Math.sin(t * .018 + n.phase);
                const alpha = 0.08 + light * 0.42 * pulse;
                const radius = 1.4 + light * 2.1 * pulse;
                const color = light > .58
                  ? "rgba(255, 236, 170, ALPHA)"
                  : "rgba(140, 214, 255, ALPHA)";
                drawSoftDot(n.x, n.y, radius, color, alpha);
              }

              const corePulse = .88 + .12 * Math.sin(t * .022);
              drawSoftDot(mx, my, 3.2 * corePulse, "rgba(255, 246, 210, ALPHA)", 0.55 * corePulse);
              drawSoftDot(mx, my, 9 * corePulse, "rgba(77, 196, 255, ALPHA)", 0.18 * corePulse);
              ctx.beginPath();
              ctx.strokeStyle = `rgba(120, 210, 255, ${0.14 * corePulse})`;
              ctx.lineWidth = 1.25;
              ctx.arc(mx, my, 14 + 2 * corePulse, 0, Math.PI * 2);
              ctx.stroke();

              requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          } else {
            const tickGlow = () => {
              smearX += (smearTx - smearX) * .055;
              smearY += (smearTy - smearY) * .055;
              glow.style.setProperty("--mx", smearX.toFixed(2));
              glow.style.setProperty("--my", smearY.toFixed(2));
              requestAnimationFrame(tickGlow);
            };
            requestAnimationFrame(tickGlow);
          }

          addEventListener("pointermove", event => {
            tx = event.clientX;
            ty = event.clientY;
            smearTx = (event.clientX / Math.max(innerWidth, 1) - 0.5) * 24;
            smearTy = (event.clientY / Math.max(innerHeight, 1) - 0.5) * 16;
          }, { passive: true });
        }
      }
    })();
