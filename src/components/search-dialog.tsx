"use client";

import type { SharedProps } from "fumadocs-ui/components/dialog/search";
import { lazy, useState } from "react";

const SearchContent = lazy(() => import("./search-content"));

export default function SearchDialog(props: SharedProps) {
  const [mounted, setMounted] = useState(false);

  if (!mounted && props.open) {
    setMounted(true);
  }

  return mounted ? <SearchContent {...props} /> : null;
}
