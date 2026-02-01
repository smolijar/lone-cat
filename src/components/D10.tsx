import { gsap } from "gsap";
import { useCallback, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

interface D10Props {
  value?: number;
  onRoll?: (result: number) => void;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: { scene: "w-32 h-32", dice: "w-24 h-24", text: "text-4xl", offset: "4px" },
  md: { scene: "w-48 h-48", dice: "w-36 h-36", text: "text-6xl", offset: "6px" },
  lg: { scene: "w-80 h-80", dice: "w-60 h-60", text: "text-8xl", offset: "8px" },
};

export function D10({ value: controlledValue, onRoll, size = "md", disabled = false, className }: D10Props) {
  const [internalValue, setInternalValue] = useState<number | undefined>(undefined);
  const [isRolling, setIsRolling] = useState(false);
  const diceRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef<HTMLDivElement>(null);
  const shockwaveRef = useRef<HTMLDivElement>(null);

  const value = controlledValue !== undefined ? controlledValue : internalValue;
  const sizeConfig = sizeClasses[size];

  const roll = useCallback(() => {
    if (isRolling || disabled) return;
    setIsRolling(true);

    const result = Math.floor(Math.random() * 10);
    const side = Math.random() > 0.5 ? 1 : -1;

    const tl = gsap.timeline({
      onComplete: () => {
        if (valueRef.current) valueRef.current.textContent = result.toString();
        setInternalValue(result);
        onRoll?.(result);
        setIsRolling(false);
      },
    });

    // Fast phase 1: Instant hide
    tl.to(valueRef.current, { opacity: 0, scale: 0.2, duration: 0.03 });

    // Fast phase 2: Hyper-Spin with Blur, Glitch & Jitter
    tl.to(
      diceRef.current,
      {
        rotationX: 2880 * side,
        rotationY: 2880 * -side,
        rotationZ: 720 * side,
        scale: 1.2,
        x: (Math.random() - 0.5) * 15,
        y: (Math.random() - 0.5) * 15,
        filter: "blur(3px) brightness(1.4) contrast(1.1)",
        duration: 0.26,
        ease: "expo.out",
      },
      "-=0.03",
    );

    // Fast phase 3: Sudden snap back & clear filters
    tl.to(
      diceRef.current,
      {
        rotationX: 0,
        rotationY: 0,
        rotationZ: 0,
        scale: 1,
        x: 0,
        y: 0,
        filter: "blur(0px) brightness(1) contrast(1)",
        duration: 0.1,
        ease: "back.out(4)",
      },
      "-=0.08",
    );

    // Reveal result instantly with shockwave & impact flash
    tl.to(
      valueRef.current,
      {
        opacity: 1,
        scale: 1,
        duration: 0.08,
        onStart: () => {
          if (valueRef.current) valueRef.current.textContent = result.toString();

          // Enhanced Shockwave
          gsap.fromTo(
            shockwaveRef.current,
            { scale: 0.6, opacity: 0.4, borderWidth: "1px" },
            { scale: 1.8, opacity: 0, borderWidth: "0px", duration: 0.3, ease: "power2.out" },
          );
        },
      },
      "-=0.08",
    );
  }, [isRolling, disabled, onRoll]);

  // Set initial transform for value
  useEffect(() => {
    if (valueRef.current) {
      gsap.set(valueRef.current, { y: parseInt(sizeConfig.offset) });
    }
  }, [sizeConfig.offset]);

  return (
    <div
      className={cn(
        "relative flex items-center justify-center cursor-pointer select-none",
        "[perspective:1200px]",
        disabled && "opacity-50 cursor-not-allowed",
        sizeConfig.scene,
        className,
      )}
      onClick={roll}
      role="button"
      tabIndex={disabled ? -1 : 0}
      onKeyDown={e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          roll();
        }
      }}
      aria-label={`D10 dice showing ${value}. Click to roll.`}
      aria-disabled={disabled}
    >
      {/* Shockwave effect */}
      <div
        ref={shockwaveRef}
        className="absolute w-24 h-24 rounded-full border-2 border-white/50 opacity-0 pointer-events-none z-0 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2"
      />

      {/* Dice */}
      <div
        ref={diceRef}
        className={cn(
          "relative flex items-center justify-center z-10",
          "[transform-style:preserve-3d] [will-change:transform,filter]",
          sizeConfig.dice,
        )}
      >
        {/* SVG Dice Shape - Noir D10 */}
        <svg
          className="absolute w-full h-full [filter:drop-shadow(0_8px_20px_rgba(0,0,0,0.9))]"
          viewBox="0 0 831 822"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path className="fill-[#1a1a1a] stroke-[#333] [stroke-width:2]" d="m394 4.6c-8.8 2-16.3 4.2-17.4 5.2-1.1 0.9-73.8 69.1-161.5 151.6-87.8 82.4-161.1 151.3-162.9 153-3.3 3.1-3.6 4.4-23.6 85.1l-20.3 82c-1 34.5-1 44.7-0.5 44.8 0.4 0.2 22.3-0.2 48.7-0.9 37.3-1 48.3-1.5 49.1-2.6 0.6-0.7 17.3-29 37.1-62.8 19.8-33.8 74.4-127 121.3-207 46.9-80 99.2-169.2 116.1-198.2 17-29.1 30.9-53 30.9-53.3 0-0.3-0.3-0.5-0.7-0.4-0.5 0-7.8 1.6-16.3 3.5z"/>
          <path className="fill-[#121212] stroke-[#222] [stroke-width:2]" d="m427.1 1.4c-0.1 0.3 13.8 24.3 30.8 53.4 16.9 29 69.2 118.2 116.1 198.2 46.9 80 101.5 173.2 121.3 207 19.8 33.8 36.5 62.1 37.1 62.8 0.8 1.1 11.8 1.6 49.1 2.6 26.4 0.7 48.3 1.1 48.8 0.9 0.4-0.1 0.4-10.3 0-22.5l-0.6-22.3c-40.3-162.7-40.6-164-43.9-167.1-1.8-1.7-75.1-70.6-162.9-153-87.7-82.5-160.4-150.7-161.5-151.6-1.1-1-8.1-3-16.4-4.8-8-1.7-15.2-3.4-16.2-3.6-0.9-0.3-1.7-0.3-1.7 0z"/>
          <path className="fill-[#1a1a1a] stroke-[#222] [stroke-width:2]" d="m27.5 566.5l11.7 15.2c203.3 137 284.7 191.7 312.1 210.1 27.3 18.4 49.7 33.1 49.7 32.7 0-0.5 1.4-22.6 3-49.3 1.6-26.7 2.6-48.8 2.2-49.1-0.4-0.4-69.9-39.9-154.4-87.8l-153.8-87.1h-82.2z"/>
          <path className="fill-[#0a0a0a] stroke-[#1a1a1a] [stroke-width:2]" d="m585.9 638.6c-84.6 47.9-153.9 87.4-154.2 87.7-0.3 0.2 0.8 22.3 2.4 49 1.5 26.6 2.9 48.8 2.9 49.2 0 0.4 22.4-14.3 49.8-32.6 27.3-18.4 108.7-73.2 180.9-121.8l131.1-88.3 23.2-30.5-82.5 0.1z"/>
          <path className="fill-[#2a2a2a] stroke-[#444] [stroke-width:2]" d="m268.8 283.8c-82.4 144.4-149.7 262.8-149.7 263.2 0 0.4 5 3.6 11.2 6.9 6.2 3.4 73.6 40.5 149.8 82.3 76.1 41.9 138.7 76.1 139 76.1 0.2 0 62.8-34.2 139-76.1 76.1-41.8 143.5-78.9 149.7-82.3 6.2-3.3 11.2-6.5 11.2-6.9 0.1-0.4-67.2-118.8-149.3-263.2-82.2-144.4-149.8-262.5-150.3-262.5-0.5 0-68.2 118.2-150.6 262.5z"/>
        </svg>

        {/* Dice Value */}
        <div
          ref={valueRef}
          className={cn(
            "relative font-black z-10 pointer-events-none text-white",
            "flex items-center justify-center",
            sizeConfig.text,
          )}
        >
          {value ?? "?"}
        </div>
      </div>
    </div>
  );
}

export default D10;
