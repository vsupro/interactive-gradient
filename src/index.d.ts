import type { ReactNode, ReactElement } from 'react';

export interface GradientColors {
  rose: string;
  peach: string;
  lilac: string;
  violet: string;
  ink: string;
}

export interface InteractiveGradientProps {
  speed?: number;
  intensity?: number;
  paused?: boolean;
  colors?: Partial<GradientColors>;
  className?: string;
  children?: ReactNode;
}

export declare const defaultColors: GradientColors;
export declare function InteractiveGradient(props: InteractiveGradientProps): ReactElement;
export default InteractiveGradient;
