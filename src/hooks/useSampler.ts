import { useCallback, useEffect, useRef } from "react";
import unmute from "@/lib/unmute";
import * as Tone from "tone";

const useSampler = () => {
  const players = useRef(new Map<number, Promise<Tone.Player>>());
  const lastStarts = useRef(new WeakMap<Tone.Player, number>());

  useEffect(() => {
    const soundSourceUrl = `${import.meta.env.BASE_URL}samples/`;

    const pending = new Map<number, Promise<Tone.Player>>();
    const instances: Tone.Player[] = [];
    const audio = unmute(Tone.getContext().rawContext, false, false);
    players.current = pending;

    for (let index = 0; index < 16; index++) {
      const loaded = new Promise<Tone.Player>((resolve, reject) => {
        const player = new Tone.Player({
          url: `${soundSourceUrl}${index + 1}.wav`,
          onload: () => resolve(player),
          onerror: reject,
        }).toDestination();
        instances.push(player);
      });
      pending.set(index, loaded);
      void loaded.catch((error) => console.error("Could not load sample", index + 1, error));
    }

    return () => {
      players.current = new Map();
      instances.forEach((player) => player.dispose());
      audio.dispose();
    };
  }, []);

  const unlock = useCallback(async () => {
    const context = Tone.getContext();
    if (context.state !== "running") await Tone.start();
    context.lookAhead = 0;
  }, []);

  const play = useCallback(async (notes: number[], isCurrent: () => boolean = () => true) => {
    const bank = players.current;
    try {
      await unlock();
      await Promise.all(notes.map(async (note) => {
        const player = await bank.get(note);
        if (player && bank === players.current && isCurrent()) {
          const previousStart = lastStarts.current.get(player);
          const now = Tone.now();
          // Several hits can arrive within the same audio render quantum.
          const start = previousStart === undefined
            ? now
            : Math.max(now, previousStart + player.sampleTime);
          player.start(start);
          lastStarts.current.set(player, start);
        }
      }));
    } catch (error) {
      console.error("Could not play sample", error);
    }
  }, [unlock]);

  return { play, unlock };
};

export default useSampler;
