"use client";

import { useEffect, useRef } from "react";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * スクロールで要素が画面内に入ったときにフェードインさせるラッパー。
 *
 * 子要素はサーバーレンダリング時点から通常表示されており（JS無効環境でも
 * 内容は見える）、IntersectionObserverが交差を検知した瞬間にCSSクラスを
 * 直接付与してアニメーションを開始する。Reactのstateを介さないため、
 * `prefers-reduced-motion`環境ではそもそも何もしない。
 */
export function Reveal({ children, className = "" }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          node.classList.add("animate-fade-up");
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
