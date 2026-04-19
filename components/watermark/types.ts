export type Mode = "full" | "area";
export type MediaKind = "video" | "image";
export type Rect = { x: number; y: number; w: number; h: number };
export type Dims = { w: number; h: number };

export const MIN_RECT = 0.008;
export const EDGE_PAD = 2;
