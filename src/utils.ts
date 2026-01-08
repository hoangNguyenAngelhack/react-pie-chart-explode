import { PieSlice, SliceData } from './types';

export function calculateSlices(
  data: PieSlice[],
  centerX: number,
  centerY: number,
  innerRadius: number,
  outerRadius: number,
  labelOffset: number
): SliceData[] {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  if (total === 0) return [];

  let currentAngle = -Math.PI / 2; // Start from top

  return data.map((item) => {
    const percentage = (item.value / total) * 100;
    const sliceAngle = (item.value / total) * 2 * Math.PI;
    const startAngle = currentAngle;
    const endAngle = currentAngle + sliceAngle;

    // Calculate path
    const path = createArcPath(
      centerX,
      centerY,
      innerRadius,
      outerRadius,
      startAngle,
      endAngle
    );

    // Calculate centroid for explode effect
    const midAngle = (startAngle + endAngle) / 2;
    const centroidRadius = (innerRadius + outerRadius) / 2;
    const centroidX = Math.cos(midAngle);
    const centroidY = Math.sin(midAngle);

    // Calculate label position
    const labelRadius = outerRadius + labelOffset;
    const labelX = centerX + Math.cos(midAngle) * labelRadius;
    const labelY = centerY + Math.sin(midAngle) * labelRadius;

    currentAngle = endAngle;

    return {
      ...item,
      startAngle,
      endAngle,
      percentage,
      path,
      labelX,
      labelY,
      centroidX,
      centroidY,
    };
  });
}

export function createArcPath(
  centerX: number,
  centerY: number,
  innerRadius: number,
  outerRadius: number,
  startAngle: number,
  endAngle: number
): string {
  const startOuterX = centerX + Math.cos(startAngle) * outerRadius;
  const startOuterY = centerY + Math.sin(startAngle) * outerRadius;
  const endOuterX = centerX + Math.cos(endAngle) * outerRadius;
  const endOuterY = centerY + Math.sin(endAngle) * outerRadius;

  const startInnerX = centerX + Math.cos(startAngle) * innerRadius;
  const startInnerY = centerY + Math.sin(startAngle) * innerRadius;
  const endInnerX = centerX + Math.cos(endAngle) * innerRadius;
  const endInnerY = centerY + Math.sin(endAngle) * innerRadius;

  const largeArcFlag = endAngle - startAngle > Math.PI ? 1 : 0;

  if (innerRadius === 0) {
    // Full pie slice (no donut hole)
    return `
      M ${centerX} ${centerY}
      L ${startOuterX} ${startOuterY}
      A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${endOuterX} ${endOuterY}
      Z
    `.trim();
  }

  // Donut slice
  return `
    M ${startOuterX} ${startOuterY}
    A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 1 ${endOuterX} ${endOuterY}
    L ${endInnerX} ${endInnerY}
    A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${startInnerX} ${startInnerY}
    Z
  `.trim();
}

export function isPointInSlice(
  x: number,
  y: number,
  centerX: number,
  centerY: number,
  innerRadius: number,
  outerRadius: number,
  startAngle: number,
  endAngle: number
): boolean {
  const dx = x - centerX;
  const dy = y - centerY;
  const distance = Math.sqrt(dx * dx + dy * dy);

  // Check if within radius bounds
  if (distance < innerRadius || distance > outerRadius) {
    return false;
  }

  // Calculate angle
  let angle = Math.atan2(dy, dx);

  // Normalize angles for comparison
  const normalizeAngle = (a: number): number => {
    while (a < -Math.PI) a += 2 * Math.PI;
    while (a > Math.PI) a -= 2 * Math.PI;
    return a;
  };

  angle = normalizeAngle(angle);
  const normStart = normalizeAngle(startAngle);
  const normEnd = normalizeAngle(endAngle);

  // Handle wrap-around case
  if (normStart <= normEnd) {
    return angle >= normStart && angle <= normEnd;
  } else {
    return angle >= normStart || angle <= normEnd;
  }
}

export function formatPercentage(value: number, decimals: number = 2): string {
  return value.toFixed(decimals) + '%';
}
