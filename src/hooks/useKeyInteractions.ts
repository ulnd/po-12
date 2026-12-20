import { useState, useMemo, useEffect } from "react";
import type { Dispatch, SetStateAction } from "react";
import { SelectingMode } from "@/lib/utils";

/**
 * Map of keys to button numbers.
 * Allows the user to use the keyboard to trigger button clicks.
 */
const keymap = {
  q: 5,
  w: 6,
  e: 7,
  r: 8,
  a: 9,
  s: 10,
  d: 11,
  f: 12,
  z: 13,
  x: 14,
  c: 15,
  v: 16,
};

const getPadForKey = (key: string) =>
  /^[1-9]$/.test(key) ? Number(key) : keymap[key as keyof typeof keymap];

/**
 * Allow the user to interact with the pocket operator with their keyboard.
 */
const useKeyInteractions = ({
  onButtonClick,
  setSelectingMode,
  setRecording,
  setPlaying,
  goToNextBPM,
}: {
  onButtonClick: Dispatch<SetStateAction<number>>;
  setSelectingMode: Dispatch<SetStateAction<SelectingMode>>;
  setRecording: Dispatch<SetStateAction<boolean>>;
  setPlaying: () => void;
  goToNextBPM: () => void;
}) => {
  const [keyedButtons, setKeyedButtons] = useState<number[]>([]);

  const keyActions = useMemo(
    () => ({
      " ": () => setPlaying(),
      ".": () => setRecording((recording) => !recording),
      Escape: () => setSelectingMode(SelectingMode.DEFAULT),
      j: () => setSelectingMode(SelectingMode.SOUND),
      k: () => setSelectingMode(SelectingMode.PATTERN),
      l: () => goToNextBPM(),
      ö: () => setRecording((recording) => !recording),
      ";": () => setRecording((recording) => !recording),
    }),
    [setSelectingMode, setRecording, setPlaying, goToNextBPM]
  );

  useEffect(() => {
    /**
     * Add a button to the keyed buttons array when a key is pressed.
     */
    const handleKeyDown = (event: KeyboardEvent) => {
      const buttonNumber = getPadForKey(event.key);

      if (event.defaultPrevented || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.target instanceof HTMLElement &&
        event.target.closest("button, input, textarea, select, [contenteditable], [role=button]")) return;

      if (typeof buttonNumber === "number") {
        onButtonClick(buttonNumber);
        setKeyedButtons((prev) => [...prev, buttonNumber]);
      } else if (Object.hasOwn(keyActions, event.key)) {
        event.preventDefault();
        keyActions[event.key as keyof typeof keyActions]();
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      const buttonNumber = getPadForKey(event.key);
      if (typeof buttonNumber === "number") {
        setKeyedButtons((prev) => prev.filter((key) => key !== buttonNumber));
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [onButtonClick, keyActions]);

  return { keyedButtons };
};

export default useKeyInteractions;
