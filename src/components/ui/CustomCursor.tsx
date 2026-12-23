import { useEffect, useRef } from 'react';

const CLICKABLE_SELECTOR =
  'a, button, [role="button"], input[type="submit"], input[type="button"], input[type="checkbox"], input[type="radio"], select, summary, label[for], article, [data-cursor="pointer"], canvas[data-hover3d="true"]';

export function CustomCursor() {
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const desktopQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    let rafId = 0;
    let active = false;
    let visible = false;
    let hovering = false;
    let pressing = false;

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let currentScale = 1;
    let lastTime = performance.now();

    const setElementsOpacity = (show: boolean) => {
      const dot = dotRef.current;
      const ring = ringRef.current;
      if (dot) dot.style.opacity = show ? (hovering ? '0.45' : '1') : '0';
      if (ring) ring.style.opacity = show ? '1' : '0';
    };

    const isInteractive = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return false;
      return Boolean(target.closest(CLICKABLE_SELECTOR));
    };

    const syncStateClass = () => {
      const dot = dotRef.current;
      const ring = ringRef.current;
      if (!dot || !ring) return;

      if (visible) {
        dot.style.opacity = hovering ? '0.45' : '1';
        ring.style.opacity = '1';
      } else {
        dot.style.opacity = '0';
        ring.style.opacity = '0';
      }

      if (hovering) {
        ring.style.borderColor = 'rgba(31, 84, 174, 0.72)';
        ring.style.backgroundColor = 'rgba(31, 84, 174, 0.06)';
      } else {
        ring.style.borderColor = 'rgba(23, 33, 43, 0.48)';
        ring.style.backgroundColor = 'transparent';
      }
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const dot = dotRef.current;
      const ring = ringRef.current;

      if (dot) {
        dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-50%, -50%) scale(${pressing ? 0.8 : 1})`;
      }

      if (ring) {
        const lerpAlpha = 1 - Math.exp(-12 * dt);
        ringX += (mouseX - ringX) * lerpAlpha;
        ringY += (mouseY - ringY) * lerpAlpha;

        const targetScale = pressing ? (hovering ? 1.42 : 0.84) : hovering ? 1.65 : 1;
        currentScale += (targetScale - currentScale) * (1 - Math.exp(-14 * dt));

        ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${currentScale.toFixed(3)})`;
      }

      rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!visible) {
        // Snap trailing ring on first entry so it never swoops from (0,0)
        ringX = mouseX;
        ringY = mouseY;
        visible = true;
      }

      const nextHover = isInteractive(e.target);
      if (nextHover !== hovering) {
        hovering = nextHover;
      }
      syncStateClass();
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      const nextHover = isInteractive(e.target);
      if (nextHover !== hovering) {
        hovering = nextHover;
        syncStateClass();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      pressing = true;
    };

    const onPointerUp = () => {
      pressing = false;
    };

    const onWindowLeave = (e: MouseEvent) => {
      if (!e.relatedTarget) {
        visible = false;
        pressing = false;
        setElementsOpacity(false);
      }
    };

    const onWindowBlur = () => {
      visible = false;
      pressing = false;
      setElementsOpacity(false);
    };

    const enable = () => {
      if (active) return;
      active = true;
      document.documentElement.classList.add('custom-cursor-enabled');
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerover', onPointerOver, { passive: true });
      window.addEventListener('pointerdown', onPointerDown, { passive: true });
      window.addEventListener('pointerup', onPointerUp, { passive: true });
      document.documentElement.addEventListener('mouseout', onWindowLeave);
      window.addEventListener('blur', onWindowBlur);
      lastTime = performance.now();
      rafId = requestAnimationFrame(tick);
    };

    const disable = () => {
      if (!active) return;
      active = false;
      visible = false;
      hovering = false;
      pressing = false;
      cancelAnimationFrame(rafId);
      document.documentElement.classList.remove('custom-cursor-enabled');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerover', onPointerOver);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.documentElement.removeEventListener('mouseout', onWindowLeave);
      window.removeEventListener('blur', onWindowBlur);
      setElementsOpacity(false);
    };

    const evaluate = () => {
      if (desktopQuery.matches && !motionQuery.matches) {
        enable();
      } else {
        disable();
      }
    };

    evaluate();
    desktopQuery.addEventListener('change', evaluate);
    motionQuery.addEventListener('change', evaluate);

    return () => {
      desktopQuery.removeEventListener('change', evaluate);
      motionQuery.removeEventListener('change', evaluate);
      disable();
    };
  }, []);

  return (
    <div aria-hidden="true" className="custom-cursor-layer pointer-events-none fixed inset-0 z-[9999]">
      <div
        ref={ringRef}
        className="fixed left-0 top-0 h-[34px] w-[34px] rounded-full border-[1.5px] opacity-0 will-change-transform"
        style={{
          borderColor: 'rgba(23, 33, 43, 0.48)',
          transition: 'opacity 180ms ease, border-color 180ms ease, background-color 180ms ease',
        }}
      />
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-[6px] w-[6px] rounded-full bg-[#17212B] opacity-0 will-change-transform"
        style={{
          transition: 'opacity 150ms ease',
        }}
      />
    </div>
  );
}
