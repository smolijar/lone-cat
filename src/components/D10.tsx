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
  sm: { scene: "w-32 h-32", dice: "w-24 h-24", text: "text-3xl", offset: "-12px" },
  md: { scene: "w-48 h-48", dice: "w-36 h-36", text: "text-5xl", offset: "-18px" },
  lg: { scene: "w-80 h-80", dice: "w-60 h-60", text: "text-7xl", offset: "-24px" },
};

export function D10({ value: controlledValue, onRoll, size = "md", disabled = false, className }: D10Props) {
  const [internalValue, setInternalValue] = useState(0);
  const [isRolling, setIsRolling] = useState(false);
  const diceRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef<HTMLDivElement>(null);
  const shockwaveRef = useRef<HTMLDivElement>(null);

  const value = controlledValue ?? internalValue;
  const sizeConfig = sizeClasses[size];

  const roll = useCallback(() => {
    if (isRolling || disabled) return;
    setIsRolling(true);

    const result = Math.floor(Math.random() * 10);
    const direction = Math.random() > 0.5 ? 1 : -1;
    const rollDuration = 0.28;

    const tl = gsap.timeline({
      onComplete: () => {
        setInternalValue(result);
        onRoll?.(result);
        setIsRolling(false);

        gsap.to(valueRef.current, { opacity: 1, scale: 1, skewX: 0, duration: 0.1 });

        gsap.fromTo(
          diceRef.current,
          { scale: 1.4, y: 15, filter: "brightness(2)" },
          { scale: 1, y: 0, filter: "brightness(1)", duration: 0.4, ease: "back.out(1.5)" },
        );

        gsap.fromTo(
          shockwaveRef.current,
          { scale: 0.8, opacity: 0.8, borderWidth: "2px" },
          { scale: 2.5, opacity: 0, borderWidth: "0px", duration: 0.5, ease: "power2.out" },
        );

        gsap.fromTo(
          valueRef.current,
          { y: -15, opacity: 0 },
          { y: parseInt(sizeConfig.offset), opacity: 1, duration: 0.25, ease: "power2.out" },
        );
      },
    });

    tl.to(valueRef.current, { opacity: 0, scale: 0.5, skewX: 20 * direction, duration: 0.05 });

    tl.to(
      diceRef.current,
      {
        rotationX: 720 * direction,
        rotationY: 360 * (Math.random() - 0.5),
        rotationZ: 180 * direction,
        x: (Math.random() - 0.5) * 40,
        y: (Math.random() - 0.5) * 40,
        scale: 1.2 + Math.random() * 0.3,
        filter: "blur(2px) contrast(1.2)",
        duration: rollDuration,
        ease: "circ.inOut",
      },
      "-=0.05",
    );

    tl.set(diceRef.current, { rotationX: 0, rotationY: 0, rotationZ: 0, x: 0, y: 0, filter: "blur(0px)" });
  }, [isRolling, disabled, onRoll, sizeConfig.offset]);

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
        {/* SVG Dice Shape */}
        <svg
          className="absolute w-full h-full [filter:drop-shadow(0_0_15px_rgba(255,255,255,0.1))]"
          viewBox="0 0 400 400"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Top Side Faces (Triangles) */}
          <path
            className="fill-[#1c1c1f] stroke-[#52525b] [stroke-width:1.5] [stroke-linejoin:round]"
            d="M 200,40 L 80,170 L 60,160 Z"
          />
          <path
            className="fill-[#1c1c1f] stroke-[#52525b] [stroke-width:1.5] [stroke-linejoin:round]"
            d="M 200,40 L 320,170 L 340,160 Z"
          />

          {/* Bottom Side Faces (Large base shapes) */}
          <path
            className="fill-[#0a0a0c] stroke-[#3f3f46] [stroke-width:1.5] [stroke-linejoin:round]"
            d="M 80,170 L 200,270 L 200,360 L 60,210 L 60,160 Z"
          />
          <path
            className="fill-[#0a0a0c] stroke-[#3f3f46] [stroke-width:1.5] [stroke-linejoin:round]"
            d="M 320,170 L 200,270 L 200,360 L 340,210 L 340,160 Z"
          />

          {/* Central Face (The main kite) */}
          <path
            className="fill-[#18181b] stroke-white [stroke-width:2.5] [stroke-linejoin:round]"
            d="M 200,40 L 320,170 L 200,270 L 80,170 Z"
          />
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
          {value}
        </div>
      </div>
    </div>
  );
}

export default D10;
