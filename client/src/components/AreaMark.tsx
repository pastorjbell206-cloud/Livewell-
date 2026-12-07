/** Keeps `data-area` on <html> in step with the address (lib/area.ts). */
import { useEffect } from "react";
import { useLocation } from "wouter";
import { markArea } from "@/lib/area";

export default function AreaMark() {
  const [path] = useLocation();
  useEffect(() => markArea(path), [path]);
  return null;
}
