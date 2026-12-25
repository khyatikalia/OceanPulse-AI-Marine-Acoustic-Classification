import { useEffect, useRef, useState } from 'react';

/**
 * Tracks whether an element has entered the viewport.
 * Fires once by default, which is all a landing page's reveal/
 * counter animations need — re-triggering on every scroll is
 * distracting rather than premium.
 */
export default function useInView({ threshold = 0.3, once = true } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (once) observer.unobserve(node);
        } else if (!once) {
          setInView(false);
        }
      },
      { threshold }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, once]);

  return [ref, inView];
}
