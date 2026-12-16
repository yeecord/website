"use client";

import type { SharedProps } from "fumadocs-ui/components/dialog/search";
import { lazy, Suspense, useState } from "react";

const SearchContent = lazy(() => import("./search-content"));

export default function SearchDialog(props: SharedProps) {
  const [mounted, setMounted] = useState(false);

  if (!mounted && props.open) {
    setMounted(true);
  }

  return mounted ? (
    <Suspense fallback={null}>
      <SearchContent {...props} />
    </Suspense>
  ) : null;
}
