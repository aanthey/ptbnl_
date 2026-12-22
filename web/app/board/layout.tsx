import type { ReactNode } from "react";
import { PrivateBoard } from "../auth";

export default function BoardLayout({ children }: { children: ReactNode }) {
  return <PrivateBoard>{children}</PrivateBoard>;
}
