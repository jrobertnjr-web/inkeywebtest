"use client";

import { useEffect, useRef, useState } from "react";

// Black and white until the visitor engages: hover or keyboard focus on the parent `group`,
// or, on touch screens (no hover), scrolling the portrait into the middle of the screen.
export function Portrait({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLImageElement>(null);
  const [centered, setCentered] = useState(false);

  useEffect(() => {
    if (!ref.current || !window.matchMedia("(hover: none)").matches) return;
    const observer = new IntersectionObserver(([entry]) => setCentered(entry.isIntersecting), {
      rootMargin: "-30% 0px -30% 0px",
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    // eslint-disable-next-line @next/next/no-img-element -- small local headshots
    <img
      ref={ref}
      src={src}
      alt={alt}
      className={`h-full w-full object-cover transition duration-700 group-hover:scale-[1.03] group-hover:grayscale-0 group-focus-visible:grayscale-0 group-focus-within:grayscale-0 ${
        centered ? "" : "grayscale"
      }`}
    />
  );
}
