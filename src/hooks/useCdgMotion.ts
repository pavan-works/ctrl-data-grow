import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';
import { CDG_MASCOT_PATH } from '../components/CdgMascot';
import { pad2, ramp, type RoutePath } from '../utils/cdg';

declare global {
  interface Window {
    ScrollTrigger?: typeof ScrollTrigger;
    gsap?: typeof gsap;
  }
}

const $ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) =>
  c.querySelector<T>(s);
const $$ = <T extends Element = HTMLElement>(s: string, c: ParentNode = document) =>
  Array.from(c.querySelectorAll<T>(s));

function gaze(mascot: Element, x: number, y: number) {
  const pupil = $('.fx-pupil', mascot);
  if (!pupil) return;
  const r = mascot.getBoundingClientRect();
  const dx = x - (r.left + r.width / 2);
  const dy = y - (r.top + r.height * 0.42);
  const k = Math.min(1, Math.hypot(dx, dy) / 260);
  const a = Math.atan2(dy, dx);
  pupil.setAttribute(
    'transform',
    `translate(${(Math.cos(a) * 3.2 * k).toFixed(2)} ${(Math.sin(a) * 3.2 * k).toFixed(2)})`,
  );
}

function setControlledRangeValue(input: HTMLInputElement, value: number) {
  const setter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    'value',
  )?.set;
  if (setter) {
    setter.call(input, String(value));
  } else {
    input.value = String(value);
  }
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

export function useCdgMotion(route: RoutePath) {
  useEffect(() => {
    const root = document.documentElement;
    const cleanups: Array<() => void> = [];
    const observers: IntersectionObserver[] = [];
    let disposed = false;

    const addCleanup = (fn: () => void) => cleanups.push(fn);
    const trackObserver = (io: IntersectionObserver) => {
      observers.push(io);
      return io;
    };
    const on = (
      target: EventTarget,
      type: string,
      listener: EventListenerOrEventListenerObject,
      options?: boolean | AddEventListenerOptions,
    ) => {
      target.addEventListener(type, listener, options);
      addCleanup(() => target.removeEventListener(type, listener, options));
    };

    const canHover = window.matchMedia('(hover:hover)').matches;
    const hasMotion = root.classList.contains('motion');

    // Mascot click-pop & eye gaze (footer mascot)
    $$('[data-mascot]').forEach((box) => {
      on(box, 'click', () => {
        box.classList.remove('is-pop');
        void box.offsetWidth;
        box.classList.add('is-pop');
      });
      if (!hasMotion || !canHover) return;
      let seen = false;
      const io = trackObserver(
        new IntersectionObserver(([en]) => {
          seen = en.isIntersecting;
        }),
      );
      io.observe(box);
      on(
        window,
        'pointermove',
        (ev) => {
          const e = ev as PointerEvent;
          if (seen) gaze(box, e.clientX, e.clientY);
        },
        { passive: true },
      );
    });

    // Hero mascot click-pop & pointer depth parallax
    $$('[data-fx]').forEach((fx) => {
      const mascot = $('.fx-mascot', fx);
      if (!mascot) return;
      on(mascot, 'click', () => {
        mascot.classList.remove('is-pop');
        void mascot.offsetWidth;
        mascot.classList.add('is-pop');
      });
      if (!hasMotion || !canHover || !fx.parentElement) return;
      const items = $$('[data-depth]', fx.parentElement);
      let tx = 0;
      let ty = 0;
      let cx = 0;
      let cy = 0;
      let raf = 0;
      const loop = () => {
        if (disposed) return;
        cx += (tx - cx) * 0.08;
        cy += (ty - cy) * 0.08;
        items.forEach((el) => {
          const d = parseFloat(el.dataset.depth || '0');
          el.style.translate = `${(cx * d).toFixed(2)}px ${(cy * d).toFixed(2)}px`;
        });
        gaze(mascot, tx + window.innerWidth / 2, ty + window.innerHeight / 2);
        raf =
          Math.abs(tx - cx) + Math.abs(ty - cy) > 0.2
            ? requestAnimationFrame(loop)
            : 0;
      };
      on(
        window,
        'pointermove',
        (ev) => {
          const e = ev as PointerEvent;
          tx = e.clientX - window.innerWidth / 2;
          ty = e.clientY - window.innerHeight / 2;
          if (!raf) raf = requestAnimationFrame(loop);
        },
        { passive: true },
      );
      addCleanup(() => {
        if (raf) cancelAnimationFrame(raf);
      });
    });

    if (!hasMotion) {
      return () => {
        disposed = true;
        observers.forEach((io) => io.disconnect());
        cleanups.forEach((fn) => fn());
      };
    }

    gsap.registerPlugin(ScrollTrigger, SplitText);
    window.ScrollTrigger = ScrollTrigger;
    window.gsap = gsap;

    const lenis = new Lenis({ lerp: 0.075 });
    lenis.on('scroll', ScrollTrigger.update);
    const lenisTick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(lenisTick);
    gsap.ticker.lagSmoothing(0);
    addCleanup(() => {
      gsap.ticker.remove(lenisTick);
      lenis.destroy();
    });

    // Smooth in-page anchor scrolling only (never hijack SPA route links like /books)
    on(document, 'click', (ev) => {
      const e = ev as MouseEvent;
      const target = e.target as Element | null;
      const a = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!a || e.defaultPrevented) return;
      const id = a.getAttribute('href') || '';
      if (id.length < 2) return;
      const dest = id === '#top' ? 0 : document.getElementById(id.slice(1));
      if (dest == null) return;
      e.preventDefault();
      const far = Math.abs(
        dest === 0 ? window.scrollY : dest.getBoundingClientRect().top,
      );
      lenis.scrollTo(dest, {
        offset: id === '#top' ? 0 : -24,
        duration: gsap.utils.clamp(1.1, 2.4, far / 2600),
        easing: (x: number) =>
          x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2,
      });
    });

    // Smoothed scroll velocity tracker
    let vel = 0;
    type FeelFn = (v: number, dv: number, k: number, t: number) => void;
    const feel = new Set<FeelFn>();
    const velTick = (t: number, dt: number) => {
      const raw = lenis.velocity || 0;
      const was = vel;
      vel += (raw - vel) * Math.min(1, dt / 110);
      if (Math.abs(vel) < 0.01) vel = 0;
      feel.forEach((fn) => fn(vel, vel - was, Math.min(2.5, dt / 16.7), t));
    };
    gsap.ticker.add(velTick);
    addCleanup(() => {
      gsap.ticker.remove(velTick);
      feel.clear();
    });

    const whileSeen = (el: Element, fn: FeelFn) => {
      const io = trackObserver(
        new IntersectionObserver(([en]) => {
          if (en.isIntersecting) feel.add(fn);
          else feel.delete(fn);
        }),
      );
      io.observe(el);
    };

    const roll = (el: HTMLElement | null, txt: string) => {
      if (!el) return;
      const old = el.dataset.v || el.textContent || '';
      if (old === txt) return;
      el.dataset.v = txt;
      el.classList.add('roll');
      el.style.setProperty('--dir', +txt > +old ? '1' : '-1');
      el.innerHTML = `<span class="roll__o">${old}</span><span class="roll__n">${txt}</span>`;
    };

    const sparkSvg = () => {
      const v = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      const u = document.createElementNS('http://www.w3.org/2000/svg', 'use');
      u.setAttribute('href', '#i-spark');
      v.append(u);
      v.setAttribute('class', 'burst');
      v.setAttribute('aria-hidden', 'true');
      return v;
    };

    const burst = (
      x: number,
      y: number,
      n = 9,
      reach = 90,
      into: Element = document.body,
    ) => {
      const colors = ['var(--coral)', 'var(--hi)', 'var(--accent-ink)'];
      for (let i = 0; i < n; i++) {
        const p = sparkSvg();
        const a = ((i + Math.random() * 0.7) / n) * Math.PI * 2;
        const d = reach * (0.55 + Math.random() * 0.6);
        if (into === document.body) p.style.color = colors[i % 3];
        into.append(p);
        gsap.fromTo(
          p,
          { x, y, scale: 0, rotate: 0 },
          {
            x: x + Math.cos(a) * d,
            y: y + Math.sin(a) * d,
            rotate: 120,
            duration: 0.95,
            ease: 'power3.out',
          },
        );
        gsap.to(p, {
          keyframes: { scale: [0, 0.5 + Math.random() * 0.6, 0] },
          duration: 0.95,
          ease: 'none',
          onComplete: () => p.remove(),
        });
      }
    };

    const mid = (el: Element): [number, number] => {
      const r = el.getBoundingClientRect();
      return [r.left + r.width / 2, r.top + r.height / 2];
    };

    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    const splitInstances: SplitText[] = [];
    const trackSplit = (st: SplitText) => {
      splitInstances.push(st);
      return st;
    };

    const ctx = gsap.context(() => {
      const panel = (el: Element | null, end: string) => {
        if (!el) return;
        const r = getComputedStyle(el).borderTopLeftRadius;
        gsap.fromTo(
          el,
          { clipPath: 'inset(0% 3.4% 0% 3.4% round 90px)' },
          {
            clipPath: `inset(0% 0% 0% 0% round ${r})`,
            ease: 'none',
            scrollTrigger: { trigger: el, start: 'top bottom', end, scrub: 0.8 },
          },
        );
      };

      const flag = (
        trigger: Element,
        start: string,
        el: Element,
        cls: string,
      ) =>
        ScrollTrigger.create({
          trigger,
          start,
          onEnter: () => el.classList.add(cls),
          onLeaveBack: () => el.classList.remove(cls),
        });

      const onEnter = (
        el: Element,
        fn: (target: Element) => gsap.core.Animation | void,
        start = 'top 85%',
      ) => {
        let a: gsap.core.Animation | undefined;
        return ScrollTrigger.create({
          trigger: el,
          start,
          onEnter: () => {
            if (a) a.timeScale(1).play();
            else {
              const res = fn(el);
              if (res) a = res;
            }
          },
          onLeaveBack: () => {
            if (a) a.timeScale(1.25).reverse();
          },
        });
      };

      // Hero: arch window grows into the full frame, chips drift away
      $$('[data-hero]').forEach((hero) => {
        const stage = $('.hero__stage', hero);
        const arch = $('.arch', hero);
        const slot = $('.arch-slot', hero);
        const img = arch ? $('img', arch) : null;
        const chips = $$('[data-chip]', hero);
        if (!stage || !arch || !slot || !img) return;

        const io = trackObserver(
          new IntersectionObserver(([en]) =>
            hero.classList.toggle('is-still', !en.isIntersecting),
          ),
        );
        io.observe(hero);

        const startClip = () => {
          const s = stage.getBoundingClientRect();
          const f = slot.getBoundingClientRect();
          const r = (f.width / 2).toFixed(1);
          return `inset(${(f.top - s.top).toFixed(1)}px ${(s.right - f.right).toFixed(1)}px ${(s.bottom - f.bottom).toFixed(1)}px ${(f.left - s.left).toFixed(1)}px round ${r}px ${r}px 26px 26px)`;
        };
        const frame = () => {
          const f =
            parseFloat(getComputedStyle(root).getPropertyValue('--frame')) || 10;
          const top = parseFloat(getComputedStyle(stage).paddingTop) * 0.62;
          return `inset(${top.toFixed(1)}px ${f}px ${f}px ${f}px round 30px 30px 30px 30px)`;
        };

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
        tl.fromTo(
          arch,
          { clipPath: startClip },
          { clipPath: frame, duration: 0.6, ease: 'power2.inOut' },
          0,
        ).fromTo(img, { scale: 1.3 }, { scale: 1, duration: 0.7, ease: 'power1.out' }, 0);
        const heroTop = $('.hero__top', hero);
        if (heroTop) tl.to(heroTop, { yPercent: -28, opacity: 0, duration: 0.3 }, 0);
        const heroFx = $('.hero__fx', hero);
        if (heroFx) tl.to(heroFx, { yPercent: -18, opacity: 0, duration: 0.3 }, 0);
        const veil = $('.arch__veil', hero);
        if (veil) tl.fromTo(veil, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.3);

        chips.forEach((c) => {
          const d = parseFloat(c.dataset.chip || '0');
          tl.to(
            c,
            {
              x: () => d * window.innerWidth * 0.42,
              y: () => -window.innerHeight * 0.42,
              rotate: d * 14,
              opacity: 0,
              duration: 0.42,
              ease: 'power1.in',
            },
            0,
          );
        });
        $$('.arch__text > *', hero).forEach((el, i) =>
          tl.fromTo(
            el,
            { y: 60, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.2, ease: 'power2.out' },
            0.55 + i * 0.07,
          ),
        );
        tl.to({}, { duration: 0.2 });

        gsap.from(arch, {
          y: () => window.innerHeight * 0.55,
          duration: 1.5,
          ease: 'power4.out',
          delay: 0.15,
        });
        $$('.fx-o').forEach((p) => p.setAttribute('pathLength', '1'));
        const heroMascot = $('.fx-mascot', hero);
        if (heroMascot) {
          on(heroMascot, 'click', (e) => {
            const [mx, my] = mid(e.currentTarget as Element);
            burst(mx, my, 12, 120);
          });
        }
        const heroSub = $('.hero__sub', hero);
        if (heroSub) {
          gsap.from(heroSub, {
            y: 30,
            opacity: 0,
            duration: 1.1,
            ease: 'power3.out',
            delay: 0.45,
          });
        }
        const title = $('.hero__title', hero);
        if (title) {
          fontsReady.then(() => {
            if (disposed) return;
            const st = trackSplit(
              SplitText.create(title, {
                type: 'lines',
                mask: 'lines',
                linesClass: 'ln',
              }),
            );
            gsap.set(title, { opacity: 1 });
            gsap.from(st.lines, {
              yPercent: 132,
              rotate: 4,
              transformOrigin: '0 100%',
              duration: 1.3,
              ease: 'power4.out',
              stagger: 0.1,
            });
          });
        }
      });

      // Trust marquee
      $$('[data-marquee]').forEach((row) => {
        const tr = row.firstElementChild as HTMLElement | null;
        if (!tr) return;
        const clones: Element[] = [];
        Array.from(tr.children).forEach((li) => {
          const c = li.cloneNode(true) as Element;
          c.setAttribute('aria-hidden', 'true');
          tr.appendChild(c);
          clones.push(c);
        });
        addCleanup(() => clones.forEach((c) => c.remove()));
        const tw = gsap.to(tr, {
          xPercent: -50,
          ease: 'none',
          repeat: -1,
          duration: Math.max(26, tr.scrollWidth / 2 / 45),
        });
        tw.totalTime(tw.duration() * 500);
        let dir = 1;
        let now = 1;
        ScrollTrigger.create({
          trigger: row,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (s) => (s.isActive ? tw.resume() : tw.pause()),
        });
        whileSeen(row, (v, _dv, k) => {
          if (Math.abs(v) > 1) dir = v < 0 ? -1 : 1;
          now += (dir * (1 + Math.min(5, Math.abs(v) * 0.12)) - now) * 0.06 * k;
          tw.timeScale(now);
        });
      });

      // Statement: photo pills open as the ink reaches them
      $$('.pill-img').forEach((p) => {
        const st = { trigger: p, start: 'top 82%', end: 'top 52%', scrub: true };
        gsap.fromTo(
          p,
          { clipPath: 'inset(0% 50% 0% 50% round 99px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 99px)',
            ease: 'power2.out',
            scrollTrigger: st,
          },
        );
        const im = $('img', p);
        if (im) {
          gsap.fromTo(
            im,
            { scale: 1.7 },
            { scale: 1, ease: 'none', scrollTrigger: { ...st } },
          );
        }
      });

      // Architect's drafting pencil sketching the learning journey ribbon
      $$('[data-paste]').forEach((box) => {
        const ls = $$<SVGPathElement>('.paste__l', box);
        const pencil = $('.paste__tube', box);
        const body = $('.paste__body', box);
        const path = ls[0];
        if (!path || !pencil || !body) return;
        const len = path.getTotalLength();
        const o = { p: 0 };
        const draw = () => {
          const a = path.getPointAtLength(len * o.p);
          const b = path.getPointAtLength(Math.max(0, len * o.p - 6));
          const tilt = (Math.atan2(a.y - b.y, a.x - b.x) * 180) / Math.PI;
          ls.forEach((l) => {
            l.style.strokeDashoffset = String(1 - o.p);
          });
          pencil.setAttribute(
            'transform',
            `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)}) rotate(${(tilt * 0.35).toFixed(1)})`,
          );
        };
        draw();
        gsap
          .timeline({
            defaults: { ease: 'none' },
            scrollTrigger: {
              trigger: box,
              start: 'top 92%',
              end: 'bottom 45%',
              scrub: 1.2,
            },
          })
          .to(o, { p: 1, duration: 1, onUpdate: draw }, 0)
          .fromTo(
            body,
            { scale: 0.96 },
            { scale: 1, duration: 1, transformOrigin: '0% 50%' },
            0,
          );
      });

      // Domains: pinned horizontal track
      $$('[data-htrack]').forEach((track) => {
        const sec = track.closest('section');
        if (!sec) return;
        const pin = $('.treat__pin', sec);
        const bar = $('.treat__bar i', sec);
        const now = $('.treat__now', sec);
        const cards = $$('.tcard', track);
        const count = $$('.tcard:not(.tcard--cta)', track).length;
        if (!pin || !bar || !now) return;
        gsap.matchMedia().add('(min-width: 900px)', () => {
          const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
          let idle = 0;
          const tw = gsap.to(track, {
            x: () => -dist(),
            ease: 'none',
            scrollTrigger: {
              trigger: pin,
              start: 'top top',
              end: () => `+=${dist()}`,
              pin: true,
              scrub: 0.6,
              invalidateOnRefresh: true,
              anticipatePin: 1,
              onUpdate: (s) => {
                track.classList.add('is-moving');
                window.clearTimeout(idle);
                idle = window.setTimeout(
                  () => track.classList.remove('is-moving'),
                  160,
                );
                bar.style.transform = `scaleX(${s.progress.toFixed(3)})`;
                roll(now, pad2(Math.min(count, 1 + Math.floor(s.progress * count))));
              },
            },
          });
          addCleanup(() => window.clearTimeout(idle));
          cards.forEach((c) => {
            const im = $('.tcard__media img', c);
            if (im) {
              gsap.fromTo(
                im,
                { '--px': '-7%' } as gsap.TweenVars,
                {
                  '--px': '7%',
                  ease: 'none',
                  scrollTrigger: {
                    trigger: c,
                    containerAnimation: tw,
                    start: 'left right',
                    end: 'right left',
                    scrub: true,
                  },
                } as gsap.TweenVars,
              );
            }
          });
          cards.forEach((c, i) =>
            gsap.fromTo(
              c,
              { rotate: i % 2 ? 5 : -5, yPercent: 8 },
              {
                rotate: 0,
                yPercent: 0,
                ease: 'none',
                scrollTrigger: {
                  trigger: c,
                  containerAnimation: tw,
                  start: 'left right',
                  end: 'center 62%',
                  scrub: true,
                },
              },
            ),
          );
        });
      });

      panel($('.treat'), 'top top');

      // Illustrated scroll bands
      const band = (
        sel: string,
        make: (svg: SVGSVGElement, edge: number) => (p: number) => void,
      ) =>
        $$('[data-walker], [data-relief]')
          .filter((el) => el.matches(sel))
          .forEach((box) => {
            const svg = $<SVGSVGElement>('svg', box);
            if (!svg) return;
            const o = { p: 0 };
            let draw: ((p: number) => void) | null = null;
            let w = 0;
            const fit = () => {
              const r = svg.getBoundingClientRect();
              const vw = document.documentElement.clientWidth;
              if (vw === w) return;
              w = vw;
              draw = make(svg, r.width ? ((vw - r.left) / r.width) * 1440 : 1440);
              draw(o.p);
            };
            fit();
            ScrollTrigger.addEventListener('refresh', fit);
            addCleanup(() => {
              ScrollTrigger.removeEventListener('refresh', fit);
              svg.innerHTML = '';
            });
            gsap.to(o, {
              p: 1,
              ease: 'none',
              onUpdate: () => draw?.(o.p),
              scrollTrigger: {
                trigger: box,
                start: 'top 96%',
                end: 'bottom 38%',
                scrub: 1.2,
              },
            });
          });

      const ribbon = (k: number, d = '') =>
        (
          [
            [12, 'var(--ink)'],
            [7, 'var(--teal)'],
            [2.2, 'var(--butter)'],
          ] as Array<[number, string]>
        )
          .map(
            ([w, c]) =>
              `<path class="paste__l" pathLength="1" d="${d}" stroke-width="${(w * k).toFixed(1)}" style="stroke:${c}"/>`,
          )
          .join('');

      // CDG Graduation-Cap Scholar Bot matching CdgMascot.tsx (viewBox 140x124)
      const cdgNode = (extra = '') =>
        `<g class="ty">` +
        // Ear dials framing horizontal visor head
        `<rect x="1" y="70" width="10" height="22" rx="5" style="fill:var(--teal)" stroke="var(--ink)" stroke-width="2.4"/>` +
        `<rect x="129" y="70" width="10" height="22" rx="5" style="fill:var(--teal)" stroke="var(--ink)" stroke-width="2.4"/>` +
        // Wide horizontal robot chassis
        `<path d="${CDG_MASCOT_PATH}" style="fill:var(--paper)"/>` +
        `<path d="M8 90H132V92C132 103 125 110 114 110H26C15 110 8 103 8 92Z" style="fill:color-mix(in oklab,var(--teal) 14%,var(--paper))"/>` +
        `<path class="ty-raw" d="${CDG_MASCOT_PATH}" style="fill:color-mix(in oklab,var(--ink) 18%,var(--paper))"/>` +
        `<path class="paste__o" d="${CDG_MASCOT_PATH}" style="stroke:var(--outline,var(--ink))"/>` +
        // Dark glass visor display
        `<rect x="20" y="61" width="100" height="40" rx="16" fill="#132321" stroke="var(--ink)" stroke-width="2.4"/>` +
        `<path d="M26 65C44 63 68 63 86 65" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity="0.22"/>` +
        // Luminous visor eyes & friendly LED mouth
        `<g class="ty-eyes" style="fill:var(--hi)"><ellipse cx="52" cy="79" rx="5.8" ry="6.8"/><ellipse cx="88" cy="79" rx="5.8" ry="6.8"/></g>` +
        `<path class="ty-mouth" fill="none" style="stroke:var(--hi)" stroke-width="2.8" stroke-linecap="round"/>` +
        // Mortarboard graduation cap + dangling coral tassel
        `<path d="M42 42H98V52H42Z" style="fill:var(--teal)" stroke="var(--ink)" stroke-width="2.4" stroke-linejoin="round"/>` +
        `<path d="M70 16L124 34L70 50L16 34Z" style="fill:var(--ink)" stroke="var(--ink)" stroke-width="2.4" stroke-linejoin="round"/>` +
        `<path d="M32 34L70 21L108 34" fill="none" stroke="var(--paper)" stroke-width="1.5" opacity="0.28" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="M70 33L110 40L116 56" fill="none" style="stroke:var(--coral)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<circle cx="70" cy="33" r="4.2" style="fill:var(--coral)" stroke="var(--ink)" stroke-width="2"/>` +
        `<path d="M116 55L112 66H120Z" style="fill:var(--coral)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>${extra}</g>`;

      const mood = (g: Element, k: number, look = 0) => {
        const rawLayer = $('.ty-raw', g) as SVGElement | null;
        const eyes = $('.ty-eyes', g);
        const mouth = $('.ty-mouth', g);
        if (rawLayer) rawLayer.style.opacity = String((1 - k) * 0.65);
        if (eyes) {
          eyes.setAttribute(
            'transform',
            `translate(${look} ${(79 * (1 - (0.35 + 0.65 * k))).toFixed(2)}) scale(1 ${(0.35 + 0.65 * k).toFixed(3)})`,
          );
        }
        if (mouth) {
          mouth.setAttribute(
            'd',
            `M${60 + look} ${(92 - k * 3).toFixed(1)}q10 ${(-4 + 12 * k).toFixed(1)} 20 0`,
          );
        }
      };

      // Generic reveals
      $$('[data-reveal="rise"]').forEach((el) =>
        onEnter(
          el,
          () => {
            el.classList.add('is-in');
            return gsap.fromTo(
              el.children,
              { clipPath: 'inset(100% 0% 0% 0% round 28px)', y: 60 },
              {
                clipPath: 'inset(0% 0% 0% 0% round 28px)',
                y: 0,
                duration: 1.5,
                ease: 'expo.out',
                stagger: { each: 0.1, from: 'center' },
              },
            );
          },
          'top 80%',
        ),
      );
      $$('[data-reveal]:not([data-reveal="rise"])').forEach((el) => {
        const kids =
          el.dataset.reveal === 'stagger' ? Array.from(el.children) : [el];
        onEnter(
          el,
          () =>
            gsap.fromTo(
              kids,
              { y: 44, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 1.4,
                ease: 'expo.out',
                stagger: 0.09,
              },
            ),
          'top 88%',
        );
      });
      $$('[data-open]').forEach((el) => {
        const img = $('img', el);
        onEnter(el, () => {
          const tl = gsap.timeline().fromTo(
            el,
            { clipPath: 'inset(100% 0% 0% 0%)' },
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.out' },
            0,
          );
          if (img) {
            tl.fromTo(
              img,
              { scale: 1.2 },
              { scale: 1, duration: 1.6, ease: 'power3.out' },
              0,
            );
          }
          return tl;
        });
      });

      fontsReady.then(() => {
        if (disposed) return;
        $$('[data-split]').forEach((el) =>
          trackSplit(
            SplitText.create(el, {
              type: 'lines',
              mask: 'lines',
              linesClass: 'ln',
              autoSplit: true,
              onSplit: (s) => {
                gsap.set(el, { opacity: 1 });
                return gsap.from(s.lines, {
                  yPercent: 132,
                  rotate: 3,
                  transformOrigin: '0 100%',
                  duration: 1.5,
                  ease: 'expo.out',
                  stagger: 0.11,
                  scrollTrigger: {
                    trigger: el,
                    start: 'top 88%',
                    toggleActions: 'play none none reverse',
                  },
                });
              },
            }),
          ),
        );
        $$('[data-ink]').forEach((el) => {
          const s = trackSplit(SplitText.create(el, { type: 'words' }));
          gsap.fromTo(
            s.words,
            { opacity: 0.14 },
            {
              opacity: 1,
              ease: 'none',
              stagger: 0.1,
              scrollTrigger: {
                trigger: el,
                start: 'top 80%',
                end: 'bottom 55%',
                scrub: true,
              },
            },
          );
        });
        const big = $('.foot__big');
        if (big) {
          const s = trackSplit(
            SplitText.create(big, {
              type: 'lines',
              mask: 'lines',
              linesClass: 'ln',
            }),
          );
          gsap.from(s.lines, {
            yPercent: 125,
            ease: 'none',
            stagger: 0.18,
            scrollTrigger: {
              trigger: big,
              start: 'top 95%',
              end: 'bottom 70%',
              scrub: true,
            },
          });
        }
        ScrollTrigger.refresh();
      });

      // Outcomes comparison slider demo
      $$('[data-compare]').forEach((box) => {
        const r = $<HTMLInputElement>('input', box);
        if (!r) return;
        let last = 86;
        let demo: gsap.core.Tween | undefined;
        on(r, 'input', () => {
          const v = +r.value;
          if (v > last) last = v;
          else if (last - v > 9) {
            last = v;
            burst(
              box.clientWidth * (v / 100),
              box.clientHeight * (0.35 + Math.random() * 0.35),
              3,
              46,
              box,
            );
          }
        });
        on(r, 'pointerdown', () => demo?.kill());
        setControlledRangeValue(r, 86);
        onEnter(
          box,
          () => {
            const o = { v: 86 };
            demo = gsap.to(o, {
              v: 50,
              duration: 1.9,
              delay: 0.6,
              ease: 'power3.inOut',
              onUpdate: () => setControlledRangeValue(r, o.v),
            });
            return demo;
          },
          'top 70%',
        );
      });

      // Walking Scholar Bot band after outcomes with floating idea sparks & mini bulbs
      band('[data-walker]', (svg, edge) => {
        const from = edge + 180;
        const to = 280;
        const ground = (x: number) => 162 + Math.sin(x / 165) * 16;
        const pts: string[] = [];
        for (let x = from; x >= to; x -= 8) {
          pts.push(`${x} ${ground(x).toFixed(1)}`);
        }
        const leg =
          '<g class="leg"><path fill="none" style="stroke:var(--ink)" stroke-width="6" stroke-linecap="round"/><path class="paste__o" d="M9 5H-13C-19 5-19-3-12-4L-3-6V-11H9Z" style="fill:var(--coral)"/></g>';
        const arm =
          '<path class="arm" fill="none" style="stroke:var(--ink)" stroke-width="5" stroke-linecap="round"/>';
        const ideaToken = (i: number) => {
          if (i % 3 === 0) {
            // Mini glowing idea bulb
            return '<g class="bubble"><circle cx="0" cy="-2" r="5.5" style="fill:var(--butter)" stroke="var(--ink)" stroke-width="1.6"/><rect x="-3" y="3.2" width="6" height="3.2" rx="1.2" style="fill:var(--teal)" stroke="var(--ink)" stroke-width="1.2"/></g>';
          }
          if (i % 3 === 1) {
            // Tiny four-point idea spark
            return '<g class="bubble" style="color:var(--coral)"><use href="#i-spark" x="-8" y="-8" width="16" height="16"/></g>';
          }
          // Mini open-book glyph
          return '<g class="bubble"><path d="M-8 -4h6a2 2 0 0 1 2 2v7a2 2 0 0 0-2-1.5h-6ZM8 -4H2a2 2 0 0 0-2 2v7a2 2 0 0 1 2-1.5h6Z" style="fill:var(--hi)" stroke="var(--ink)" stroke-width="1.4" stroke-linejoin="round"/></g>';
        };
        svg.innerHTML =
          ribbon(1, `M${pts.join('L')}`) +
          `<g class="walker">${leg}${arm}${arm}${cdgNode()}${leg}${Array.from(
            { length: 6 },
            (_, i) => ideaToken(i),
          ).join('')}` +
          '<g class="glad" style="color:var(--coral)"><use href="#i-spark" x="-24" y="6" width="24" height="24"/><use href="#i-spark" x="132" y="10" width="18" height="18" style="color:var(--accent-ink)"/></g></g>';
        const ls = $$<SVGPathElement>('.paste__l', svg);
        const walker = $('.walker', svg);
        const face = $('.ty', svg);
        const legs = $$('.leg', svg);
        const arms = $$('.arm', svg);
        const nodes = $$('.bubble', svg);
        const glad = $('.glad', svg) as SVGElement | null;
        let len = 0;
        return (p: number) => {
          len = len || ls[0].getTotalLength();
          ls.forEach((l) => {
            l.style.strokeDashoffset = String(1 - p);
          });
          const x = ls[0].getPointAtLength(len * p).x + 12;
          const step = x / 27;
          const k = ramp(p, 0.2, 0.72);
          const bob = Math.abs(Math.sin(step)) * 5;
          walker?.setAttribute(
            'transform',
            `translate(${(x - 70).toFixed(1)} ${(ground(x) - 144).toFixed(1)})`,
          );
          face?.setAttribute(
            'transform',
            `translate(0 ${(-bob).toFixed(1)}) rotate(${(-2 + Math.sin(step) * 3).toFixed(1)} 70 110)`,
          );
          legs.forEach((g, i) => {
            const a = step + i * Math.PI;
            const hip = i ? 94 : 46;
            const fx = hip - Math.cos(a) * -15;
            const fy = 138 - Math.max(0, Math.sin(a)) * 12;
            (g.firstChild as Element).setAttribute(
              'd',
              `M${hip} ${(108 - bob).toFixed(1)}Q${(hip - 6).toFixed(1)} ${(124 - bob / 2).toFixed(1)} ${fx.toFixed(1)} ${(fy - 8).toFixed(1)}`,
            );
            (g.lastChild as Element).setAttribute(
              'transform',
              `translate(${fx.toFixed(1)} ${fy.toFixed(1)}) rotate(${(Math.max(0, Math.sin(a)) * 15).toFixed(1)})`,
            );
          });
          arms.forEach((m, i) => {
            const w = Math.cos(step + i * Math.PI) * 14;
            const sx = i ? 126 : 14;
            m.setAttribute(
              'd',
              `M${sx} ${(86 - bob).toFixed(1)}Q${sx + (i ? 18 : -18)} ${(92 - bob).toFixed(1)} ${(sx + (i ? 18 : -18) + w).toFixed(1)} ${(106 - bob).toFixed(1)}`,
            );
          });
          if (face) mood(face, k, -5);
          const pulse = Math.sin(Math.PI * ramp(p, 0.14, 0.86));
          nodes.forEach((b, j) => {
            const life = (p * 6 + j / 6) % 1;
            b.setAttribute(
              'transform',
              `translate(${(22 + ((j * 45) % 98) + life * 24).toFixed(1)} ${(30 - ((j * 17) % 24) - life * 36).toFixed(1)}) scale(${(Math.sin(Math.PI * life) * pulse * (0.7 + (j % 3) * 0.2)).toFixed(3)})`,
            );
          });
          if (glad) glad.style.opacity = String(ramp(p, 0.74, 0.92));
        };
      });

      // Gliding Scholar Bot band riding a calming learning curve beneath FAQ
      band('[data-relief]', (svg, edge) => {
        const X = 1250;
        const pts: Array<[number, number]> = [];
        let ph = 0.6;
        for (let x = 1360 - edge; x <= X; x += 8) {
          const t = Math.max(0, x / X);
          ph += 8 * (0.0175 - 0.0085 * t);
          pts.push([1440 - x, 168 + Math.sin(ph) * 44 * (1 - t * 0.72) - t * t * 14]);
        }
        svg.innerHTML =
          ribbon(1, `M${pts.map((q) => `${q[0]} ${q[1].toFixed(1)}`).join('L')}`) +
          '<g class="rider">' +
          cdgNode() +
          '<g class="glad" style="color:var(--coral)">' +
          '<circle cx="-24" cy="24" r="5" style="fill:var(--butter)" stroke="var(--ink)" stroke-width="1.6"/>' +
          '<circle cx="-42" cy="14" r="3" style="fill:var(--teal)"/>' +
          '<use href="#i-spark" x="128" y="-2" width="24" height="24"/>' +
          '<use href="#i-spark" x="-18" y="16" width="18" height="18" style="color:var(--accent-ink)"/>' +
          '</g></g>';
        const ls = $$<SVGPathElement>('.paste__l', svg);
        const rider = $('.rider', svg);
        const glad = $('.glad', svg) as SVGElement | null;
        const face = $('.ty', svg);
        let len = 0;
        return (p: number) => {
          len = len || ls[0].getTotalLength();
          ls.forEach((l) => {
            l.style.strokeDashoffset = String(1 - p);
          });
          const at = Math.max(0, len * p - 74);
          const a = ls[0].getPointAtLength(at);
          const b = ls[0].getPointAtLength(at + 10);
          const tilt = (Math.atan((b.y - a.y) / (b.x - a.x || 1)) * 180) / Math.PI;
          const k = ramp(p, 0.38, 0.78);
          rider?.setAttribute(
            'transform',
            `translate(${(a.x - 70).toFixed(1)} ${(a.y - 115).toFixed(1)}) rotate(${(tilt * 0.7).toFixed(1)} 70 115)`,
          );
          if (face) {
            mood(face, k, -5);
            const rawLayer = $('.ty-raw', face) as SVGElement | null;
            if (rawLayer) rawLayer.style.opacity = '0';
          }
          if (glad) glad.style.opacity = String(ramp(p, 0.72, 0.92));
        };
      });

      // How we teach: images wipe in as each step arrives
      $$('[data-visit]').forEach((sec) => {
        const media = $$('.visit__img', sec);
        const steps = $$('.vstep', sec);
        const now = $('.visit__now', sec);
        const ruler = $('.ruler', sec);
        const thumb = $('.ruler__thumb', sec);
        const stepsWrap = $('.visit__steps', sec);
        if (!stepsWrap) return;

        if (ruler && thumb) {
          ScrollTrigger.create({
            trigger: stepsWrap,
            start: 'top 62%',
            end: 'bottom 62%',
            onUpdate: (s) => {
              ruler.style.setProperty('--p', s.progress.toFixed(4));
              thumb.textContent = `${Math.round(s.progress * 100)}%`;
            },
          });
        }
        media.forEach((m, i) => {
          if (!i || !steps[i]) return;
          gsap.fromTo(
            m,
            { clipPath: 'inset(100% 0% 0% 0%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              ease: 'none',
              scrollTrigger: {
                trigger: steps[i],
                start: 'top 92%',
                end: 'top 48%',
                scrub: true,
              },
            },
          );
          const im = $('img', m);
          if (im) {
            gsap.fromTo(
              im,
              { scale: 1.25 },
              {
                scale: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: steps[i],
                  start: 'top 92%',
                  end: 'top 30%',
                  scrub: true,
                },
              },
            );
          }
        });
        let activeIdx = -1;
        const pick = () => {
          const y = window.innerHeight * 0.62;
          let i = steps.findIndex((x) => x.getBoundingClientRect().bottom > y);
          if (i < 0) i = steps.length - 1;
          if (i === activeIdx) return;
          activeIdx = i;
          steps.forEach((x, j) => x.classList.toggle('is-on', j === i));
          roll(now, pad2(i + 1));
        };
        ScrollTrigger.create({
          trigger: stepsWrap,
          start: 'top bottom',
          end: 'bottom top',
          onUpdate: pick,
          onRefresh: pick,
        });
        pick();
      });

      // Impact bento counters, ring, sparkbars, stars
      $$('[data-count]').forEach((el) => {
        const raw = el.dataset.count || '0';
        const end = parseFloat(raw);
        const dec = (raw.split('.')[1] || '').length;
        const o = { v: 0 };
        const fmt = (v: number) =>
          v.toLocaleString('en', {
            minimumFractionDigits: dec,
            maximumFractionDigits: dec,
          });
        el.textContent = fmt(0);
        onEnter(el, () =>
          gsap.to(o, {
            v: end,
            duration: 1.8,
            ease: 'power3.out',
            onUpdate: () => {
              el.textContent = fmt(o.v);
            },
          }),
        );
      });
      $$('[data-ring]').forEach((box) => {
        const fg = $<SVGElement>('.ring__m', box);
        if (!fg) return;
        const v = parseFloat(fg.style.getPropertyValue('--v')) || 0;
        gsap.set(fg, { strokeDashoffset: 100 });
        onEnter(box, () =>
          gsap.to(fg, {
            strokeDashoffset: 100 - v,
            duration: 1.8,
            ease: 'power3.inOut',
          }),
        );
      });
      $$('[data-spark]').forEach((sp) => {
        const bars = Array.from(sp.children);
        gsap.set(bars, { scaleY: 0 });
        onEnter(
          sp,
          () =>
            gsap.to(bars, {
              scaleY: 1,
              duration: 1,
              ease: 'power3.out',
              stagger: 0.05,
            }),
          'top 90%',
        );
      });
      $$('.bento .stars,.score .stars').forEach((st) => {
        gsap.set(st.children, { scale: 0, rotate: -70 });
        onEnter(
          st,
          () =>
            gsap.to(st.children, {
              scale: 1,
              rotate: 0,
              duration: 0.9,
              delay: 0.35,
              ease: 'back.out(2.4)',
              stagger: 0.09,
            }),
          'top 90%',
        );
      });

      // Mentor badges swing on lanyards + spring pendulum physics
      const swing: Array<[number, number]> = [
        [-7, -1.5],
        [5, 1.2],
        [-4, -0.8],
        [6, 1.6],
      ];
      $$('.badge').forEach((b, i) => {
        const [a, z] = swing[i % 4];
        gsap.fromTo(
          b,
          { rotate: a, y: 70 },
          {
            rotate: z,
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: b.parentElement,
              start: 'top 95%',
              end: 'top 35%',
              scrub: 1.1,
            },
          },
        );
      });
      $$('.badge').forEach((b, i) => {
        const body = $('.badge__body', b);
        if (!body) return;
        const reach = [1, 0.8, 1.1, 0.9][i % 4];
        let a = 0;
        let w = 0;
        let shown = 0;
        on(
          b,
          'pointermove',
          (ev) => {
            const e = ev as PointerEvent;
            if (e.pointerType === 'mouse') {
              w -= gsap.utils.clamp(-14, 14, e.movementX) * 0.016;
            }
          },
          { passive: true },
        );
        whileSeen(b, (_v, dv, k, t) => {
          w +=
            (-a * 0.011 +
              gsap.utils.clamp(-6, 6, dv) * 0.008 * reach +
              Math.sin(t * 1.1 + i * 1.7) * 0.0035) *
            k;
          w *= Math.pow(0.965, k);
          a += w * k;
          if (Math.abs(a) > 7) {
            a = Math.sign(a) * 7;
            w *= -0.25;
          }
          if (Math.abs(a - shown) > 0.015) {
            shown = a;
            body.style.setProperty('--a', a.toFixed(2));
          }
        });
      });

      // Thought-to-Action Conduit: flowing knowledge line threading mentor lanyards
      // into an Open Book -> Synaptic Brain Constellation -> Illuminated Lightbulb emblem.
      $$('[data-rope]').forEach((box) => {
        const svg = $<SVGSVGElement>('svg', box);
        const badges = $$('.badge');
        const badgesWrap = $('.badges');
        if (!svg || !badgesWrap) return;
        const o = { p: 0 };
        const nodeMarks = badges
          .map(
            () =>
              '<g class="rope__node">' +
              '<circle r="10.5" style="fill:var(--paper)" stroke="var(--ink)" stroke-width="2"/>' +
              '<circle r="4.6" style="fill:var(--butter)" stroke="var(--teal)" stroke-width="1.6"/>' +
              '</g>',
          )
          .join('');
        svg.innerHTML =
          ribbon(0.76) +
          nodeMarks +
          '<defs><clipPath id="rope-brain-clip"><circle cx="62" cy="24" r="42"/></clipPath></defs>' +
          '<g class="rope__box">' +
          '<g transform="translate(-8 -62)">' +
          // Ambient sunlit halo & crisp circular white medallion so artwork reads cleanly on all 5 themes
          '<circle cx="62" cy="24" r="51" style="fill:var(--butter)" opacity="0.24"/>' +
          '<circle cx="62" cy="24" r="44" fill="#ffffff" stroke="var(--ink)" stroke-width="2.2"/>' +
          // Brain-lightbulb artwork clipped tightly inside the circular medallion
          '<image href="/assets/aistudio/image_9cb3b229.png" x="18" y="-20" width="88" height="88" preserveAspectRatio="xMidYMid slice" clip-path="url(#rope-brain-clip)"/>' +
          '<circle cx="62" cy="24" r="42" fill="none" stroke="var(--teal)" stroke-width="1.3" opacity="0.35"/>' +
          // Open hardcover book foundation cradling the creative mind crest
          '<path d="M12 64H56C59.5 64 62 66.5 62 70V92C52 87 26 87 12 92Z" style="fill:var(--paper)" stroke="var(--ink)" stroke-width="2.1" stroke-linejoin="round"/>' +
          '<path d="M112 64H68C64.5 64 62 66.5 62 70V92C72 87 98 87 112 92Z" style="fill:var(--paper)" stroke="var(--ink)" stroke-width="2.1" stroke-linejoin="round"/>' +
          // Subtle book cover edge underneath
          '<path d="M8 90C24 85 50 85 62 93C74 85 100 85 116 90L114 95C100 90 74 90 62 98C50 90 24 90 10 95Z" style="fill:var(--teal)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/>' +
          // Delicate ruled page lines
          '<path d="M22 73H51M22 81H47M73 73H102M77 81H102" fill="none" style="stroke:var(--ink)" stroke-width="1.3" stroke-linecap="round" opacity="0.32"/>' +
          // Coral bookmark ribbon emerging from center spine
          '<path d="M62 72V101L57 96.5L52 101V87" style="fill:var(--coral)" stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round"/>' +
          // Orbiting tiny idea sparks framing the crest
          '<use href="#i-spark" x="102" y="-6" width="16" height="16" style="color:var(--coral)"/>' +
          '<use href="#i-spark" x="4" y="14" width="14" height="14" style="color:var(--accent-ink)"/>' +
          '</g></g>';
        addCleanup(() => {
          svg.innerHTML = '';
        });
        const ls = $$<SVGPathElement>('.paste__l', svg);
        const nodes = $$<SVGGElement>('.rope__node', svg);
        const spool = $('.rope__box', svg);
        let was = '';
        let slack = 0;
        gsap.to(o, {
          p: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: box,
            start: 'top 104%',
            end: 'top 42%',
            scrub: 1.2,
          },
        });
        whileSeen(badgesWrap, (v, _dv, k) => {
          if (!box.offsetWidth || !ls[0] || !spool) return;
          const W = box.offsetWidth;
          slack +=
            (Math.min(14, Math.abs(v) * 0.25) - slack) * Math.min(1, 0.05 * k);
          const knots: Array<[number, number]> = badges.map((b) => [
            b.offsetLeft + b.offsetWidth / 2,
            4 + Number(gsap.getProperty(b, 'y') || 0),
          ]);
          const q: Array<[number, number]> = [
            [-60 - box.getBoundingClientRect().left, 18],
          ];
          knots.forEach((n, i) => {
            q.push(n);
            const next = knots[i + 1];
            if (next) {
              q.push([
                (n[0] + next[0]) / 2,
                (n[1] + next[1]) / 2 + 24 + slack,
              ]);
            }
          });
          q.push([W - 128, 16]);
          const d =
            `M${q[0].join(' ')}` +
            q
              .slice(1)
              .map((n, i) => {
                const h = (n[0] - q[i][0]) * 0.45;
                return (
                  'C' +
                  [q[i][0] + h, q[i][1], n[0] - h, n[1], n[0], n[1]]
                    .map((z) => z.toFixed(1))
                    .join(' ')
                );
              })
              .join('');
          const key = d + o.p;
          if (key === was) return;
          was = key;
          ls.forEach((l) => {
            l.setAttribute('d', d);
            l.style.strokeDashoffset = String(1 - o.p);
          });
          nodes.forEach((nodeEl, idx) => {
            const pt = knots[idx];
            if (!pt) return;
            nodeEl.setAttribute('transform', `translate(${pt[0].toFixed(1)} ${pt[1].toFixed(1)})`);
            const approx = W > 0 ? Math.min(1, Math.max(0, pt[0] / W)) : 0;
            nodeEl.style.opacity = o.p >= approx * 0.85 ? '1' : '0';
          });
          const L = ls[0].getTotalLength();
          const e = ls[0].getPointAtLength(L * o.p);
          const f = ls[0].getPointAtLength(Math.max(0, L * o.p - 8));
          const tilt = (Math.atan2(e.y - f.y, e.x - f.x) * 180) / Math.PI;
          spool.setAttribute(
            'transform',
            `translate(${e.x.toFixed(1)} ${e.y.toFixed(1)}) rotate(${(tilt * 0.28).toFixed(1)})`,
          );
        });
      });

      // Partnership briefs print out of the slot + period toggle pop
      $$('[data-receipts]').forEach((list) => {
        const cards = $$('.receipt', list);
        gsap.set(cards, { yPercent: -101 });
        const settle: gsap.TweenVars = {
          scaleY: 1,
          duration: 0.8,
          ease: 'elastic.out(1,.42)',
          transformOrigin: '50% 0%',
        };
        onEnter(
          list,
          () => {
            const tl = gsap.timeline();
            cards.forEach((c, i) => {
              const at = i * 0.11;
              const printer = c.closest('.printer');
              if (printer) {
                tl.fromTo(
                  printer,
                  { y: 0 },
                  { keyframes: { y: [0, 9, 0] }, duration: 0.34, ease: 'power2.out' },
                  at,
                );
              }
              tl.to(c, { yPercent: 0, duration: 0.3, ease: 'power2.out' }, at + 0.06).fromTo(
                c,
                { scaleY: 1.08 },
                { ...settle, immediateRender: false },
                at + 0.3,
              );
              const emo = $('.emo', c);
              if (emo) {
                tl.fromTo(
                  emo,
                  { scale: 0, rotate: -80 },
                  { scale: 1, rotate: 0, duration: 0.7, ease: 'back.out(2.6)' },
                  at + 0.4,
                );
              }
            });
            return tl;
          },
          'top 75%',
        );

        const sec = list.closest('section');
        if (sec) {
          let lastPeriod = 'single';
          $$('[data-period]', sec).forEach((b) =>
            on(b, 'click', () => {
              const p = b.dataset.period || '';
              if (!p || p === lastPeriod) return;
              lastPeriod = p;
              gsap.fromTo(cards, { scaleY: 1.035 }, { ...settle, stagger: 0.05 });
              const els = $$(`[data-${p}]`, sec);
              gsap.fromTo(
                els,
                { yPercent: 60, opacity: 0 },
                {
                  yPercent: 0,
                  opacity: 1,
                  duration: 0.6,
                  ease: 'power3.out',
                  stagger: 0.03,
                },
              );
            }),
          );
        }
      });

      $$('[data-emos]').forEach((q) =>
        onEnter(
          q,
          () =>
            gsap.fromTo(
              q.children,
              { scale: 0, rotate: -80 },
              {
                scale: 1,
                rotate: 0,
                duration: 0.8,
                delay: 0.4,
                ease: 'back.out(2.4)',
                stagger: 0.1,
              },
            ),
          'top 90%',
        ),
      );

      // Fast-response list ticks itself off
      $$('.sos__list').forEach((l) => flag(l, 'top 82%', l, 'is-in'));

      // Footer: panel opens, content catches up, mascot rolls in, ring spins with scroll
      $$('.foot').forEach((foot) => {
        panel(foot, 'top 35%');
        const mascot = $('.foot__mascot', foot);
        if (mascot) {
          gsap.fromTo(
            mascot,
            { xPercent: 135, rotate: 110 },
            {
              xPercent: 0,
              rotate: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: foot,
                start: 'top 70%',
                end: 'bottom bottom',
                scrub: 1.2,
              },
            },
          );
          flag(foot, 'bottom bottom+=140', mascot, 'is-grin');
          on(mascot, 'click', () => {
            const [mx, my] = mid(mascot);
            burst(mx, my, 14, 170);
          });
        }
        const wrap = $('.wrap', foot);
        if (wrap) {
          gsap.fromTo(
            wrap,
            { y: -110 },
            {
              y: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: foot,
                start: 'top bottom',
                end: 'bottom bottom',
                scrub: true,
              },
            },
          );
        }
        const spinRing = $('.spin__ring', foot);
        const spinWrap = $('.spin', foot);
        const spinAnim = spinRing?.getAnimations?.()[0];
        if (spinAnim && spinWrap) {
          let rate = 1;
          whileSeen(spinWrap, (v) => {
            const r = 1 + Math.min(9, Math.abs(v) * 0.35);
            if (Math.abs(r - rate) > 0.04) {
              rate = r;
              spinAnim.playbackRate = r;
            }
          });
        }
      });
    });

    let loaded = document.readyState === 'complete';
    on(window, 'load', () => {
      loaded = true;
      ScrollTrigger.refresh();
    });
    fontsReady.then(() => {
      if (!disposed && loaded) ScrollTrigger.refresh();
    });

    return () => {
      disposed = true;
      splitInstances.forEach((st) => st.revert());
      ctx.revert();
      observers.forEach((io) => io.disconnect());
      cleanups.forEach((fn) => fn());
      const win = window as unknown as Record<string, unknown>;
      delete win.ScrollTrigger;
      delete win.gsap;
    };
  }, [route]);
}
