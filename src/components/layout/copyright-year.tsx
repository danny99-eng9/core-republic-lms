"use client";

import { useEffect, useState } from "react";

/** Current year, resolved on the client so static prerendering stays valid. */
export function CopyrightYear() {
  const [year, setYear] = useState<number>(2026);
  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);
  return <>{year}</>;
}
