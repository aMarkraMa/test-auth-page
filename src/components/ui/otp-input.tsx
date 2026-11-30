"use client";

import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

type OtpInputProps = {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  onComplete?: (value: string) => void;
  disabled?: boolean;
  className?: string;
  autoFocus?: boolean;
  /** Accessible name of a cell, e.g. `(n) => \`Chiffre ${n}\``. */
  cellLabel?: (position: number) => string;
};

const onlyDigits = (value: string) => value.replace(/\D/g, "");

/** Six tall OTP cells matching Figma MFA (52×80). */
export function OtpInput({
  length = 6,
  value,
  onChange,
  onComplete,
  disabled,
  className,
  autoFocus,
  cellLabel = (position) => `Digit ${position}`,
}: OtpInputProps) {
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

  // Disabled cells lose focus; once re-enabled and cleared (e.g. after a wrong code), start over at the first one.
  useEffect(() => {
    if (autoFocus && !disabled && value === "") inputsRef.current[0]?.focus();
  }, [autoFocus, disabled, value]);

  const setValue = (next: string) => {
    const cleaned = onlyDigits(next).slice(0, length);
    onChange(cleaned);
    if (cleaned.length === length) onComplete?.(cleaned);
  };

  const handleChange = (index: number, raw: string) => {
    const cleaned = onlyDigits(raw);
    if (!cleaned) {
      const chars = value.split("");
      chars[index] = "";
      setValue(chars.join(""));
      return;
    }
    if (cleaned.length > 1) {
      const merged = onlyDigits(value.slice(0, index) + cleaned + value.slice(index + 1)).slice(0, length);
      setValue(merged);
      inputsRef.current[Math.min(merged.length, length - 1)]?.focus();
      return;
    }
    const chars = value.padEnd(length, " ").split("");
    chars[index] = cleaned;
    const joined = chars.join("").replace(/\s/g, "").slice(0, length);
    setValue(joined);
    if (index < length - 1) inputsRef.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace") {
      event.preventDefault();
      if (value[index]) {
        const chars = value.split("");
        chars[index] = "";
        setValue(chars.join(""));
      } else if (index > 0) {
        inputsRef.current[index - 1]?.focus();
        const chars = value.split("");
        chars[index - 1] = "";
        setValue(chars.join(""));
      }
      return;
    }
    if (event.key === "ArrowLeft" && index > 0) {
      event.preventDefault();
      inputsRef.current[index - 1]?.focus();
    }
    if (event.key === "ArrowRight" && index < length - 1) {
      event.preventDefault();
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = onlyDigits(event.clipboardData.getData("text")).slice(0, length);
    if (!pasted) return;
    setValue(pasted);
    inputsRef.current[Math.min(pasted.length, length) - 1]?.focus();
  };

  return (
    <div className={cn("flex items-center justify-center gap-3", className)}>
      {Array.from({ length }, (_, index) => {
        const digit = value[index] ?? "";
        return (
          <input
            key={index}
            ref={(node) => {
              inputsRef.current[index] = node;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? "one-time-code" : "off"}
            maxLength={1}
            disabled={disabled}
            value={digit}
            placeholder="0"
            aria-label={cellLabel(index + 1)}
            onChange={(event) => handleChange(index, event.target.value)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={handlePaste}
            onFocus={(event) => event.target.select()}
            className={cn(
              "h-20 w-[52px] rounded-xs border border-white bg-transparent text-center text-[32px] font-semibold text-white",
              "placeholder:text-white/20 focus:outline-none focus:ring-1 focus:ring-primary-200",
              "disabled:opacity-50",
            )}
          />
        );
      })}
    </div>
  );
}
