export interface PieSlice {
  value: number;
  label: string;
  color: string;
}

export interface PieChartConfig {
  width?: number;
  height?: number;
  innerRadius?: number;
  outerRadius?: number;
  explodeOffset?: number;
  animationDuration?: number;
  showLabels?: boolean;
  showPercentage?: boolean;
  showOuterLabels?: boolean;
  labelOffset?: number;
  strokeColor?: string;
  strokeWidth?: number;
}

export interface PieChartProps {
  data: PieSlice[];
  config?: PieChartConfig;
  className?: string;
  style?: React.CSSProperties;
  onSliceClick?: (slice: PieSlice, index: number) => void;
  onSliceHover?: (slice: PieSlice | null, index: number | null) => void;
  tooltipRenderer?: (slice: PieSlice, percentage: number) => React.ReactNode;
}

export interface SliceData extends PieSlice {
  startAngle: number;
  endAngle: number;
  percentage: number;
  path: string;
  labelX: number;
  labelY: number;
  centroidX: number;
  centroidY: number;
}
