/** Whether there is sound, and what goes on, told to sound.js. Off until somebody turns it on, and remembered on the device. */

import { useCallback, useEffect, useRef, useState } from 'react';
import { loadSound, storeSound } from '../save/device.js';
import { makeSound } from './sound.js';

export function useSound(moment, page, level) {
  const [isOn, setOn] = useState(loadSound);
  const sound = useRef(null);
  useEffect(() => {
    sound.current ??= makeSound();
    // Without Web Audio the game is silent, and goes on.
    try { sound.current.turn(isOn); } catch (error) { console.error(error); }
    return () => sound.current.turn(false);
  }, [isOn]);
  useEffect(() => sound.current?.place(page, level), [page, level, isOn]);
  useEffect(() => { try { sound.current?.moment(moment); } catch (error) { console.error(error); } }, [moment]);
  const toggle = useCallback(() => setOn((was) => { storeSound(!was); return !was; }), []);
  return { isOn, toggle };
}
