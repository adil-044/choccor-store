import type { ReactNode } from "react";

/** Pass-through — avoid remount animations that blank the page. */
export default function Template({ children }: { children: ReactNode }) {
  return children;
}
