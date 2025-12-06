export type ScreeningResult = {
  name: string;
  badPress: "Yes" | "No" | "Unclear";
  sources: number;
  recent5y: "Yes" | "No";
  details?: any[];
};