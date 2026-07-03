import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";
import { useSettings } from "@/context/SettingsContext";

type Variant = "primary" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const VARIANTS: Record<Variant, string> = {
  primary: "bg-meadow text-cream border-meadow-deep",
  secondary: "bg-sun text-ink border-soil",
  ghost: "bg-cream text-ink border-ink",
  danger: "bg-berry text-cream border-bark",
};

const SIZES: Record<Size, string> = {
  sm: "px-3 py-1.5 text-[0.55rem]",
  md: "px-4 py-2.5 text-[0.7rem]",
  lg: "px-6 py-3.5 text-[0.8rem]",
};

/**
 * Chunky pixel button: a hard 4px border, offset drop-shadow, and a tactile
 * "press down" on click. Plays a soft synth blip on hover / press.
 */
export const PixelButton = forwardRef<HTMLButtonElement, Props>(
  (
    { variant = "primary", size = "md", className = "", children, onMouseEnter, onClick, ...rest },
    ref
  ) => {
    const { sfx } = useSettings();
    return (
      <button
        ref={ref}
        onMouseEnter={(e) => {
          sfx("hover");
          onMouseEnter?.(e);
        }}
        onClick={(e) => {
          sfx("click");
          onClick?.(e);
        }}
        className={[
          "font-pixel inline-flex items-center justify-center gap-2 select-none",
          "border-4 rounded-none leading-none",
          "shadow-pixel active:translate-x-[2px] active:translate-y-[2px] active:shadow-pixel-sm",
          "transition-transform duration-75",
          "disabled:opacity-50 disabled:pointer-events-none",
          VARIANTS[variant],
          SIZES[size],
          className,
        ].join(" ")}
        {...rest}
      >
        {children}
      </button>
    );
  }
);
PixelButton.displayName = "PixelButton";
