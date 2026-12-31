'use client';

import { useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

export function usePrefersReducedMotion() {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  return mounted ? reduced === true : false;
}
