import React, { useState, useCallback, useMemo, useRef } from 'react';
import { PieChartProps, PieChartConfig, SliceData } from './types';
import { calculateSlices, isPointInSlice, formatPercentage } from './utils';

const defaultColors = [
  '#4CAF50', '#2196F3', '#FF9800', '#E91E63', '#9C27B0',
  '#00BCD4', '#FFEB3B', '#795548', '#607D8B', '#F44336',
];

const defaultConfig: Required<PieChartConfig> = {
  width: 400,
  height: 400,
  innerRadius: 0,
  outerRadius: 0, // 0 means auto-calculate
  explodeOffset: 15,
  animationDuration: 200,
  showLabels: true,
  showPercentage: true,
  showOuterLabels: true,
  labelOffset: 20,
  strokeColor: '#1a1a2e',
  strokeWidth: 2,
};

export const PieChart: React.FC<PieChartProps> = ({
  data,
  config = {},
  className,
  style,
  onSliceClick,
  onSliceHover,
  tooltipRenderer,
}) => {
  // Merge config with defaults
  const {
    width,
    height,
    innerRadius,
    outerRadius: configOuterRadius,
    explodeOffset,
    animationDuration,
    showLabels,
    showPercentage,
    showOuterLabels,
    labelOffset,
    strokeColor,
    strokeWidth,
  } = { ...defaultConfig, ...config };

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement>(null);

  const centerX = width / 2;
  const centerY = height / 2;
  const outerRadius = configOuterRadius || Math.min(width, height) / 2 - 40;

  // Assign colors if not provided
  const coloredData = useMemo(() => {
    return data.map((item, index) => ({
      ...item,
      color: item.color || defaultColors[index % defaultColors.length],
    }));
  }, [data]);

  const slices = useMemo(() => {
    return calculateSlices(
      coloredData,
      centerX,
      centerY,
      innerRadius,
      outerRadius,
      labelOffset
    );
  }, [coloredData, centerX, centerY, innerRadius, outerRadius, labelOffset]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (!svgRef.current) return;

      const rect = svgRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      setTooltipPos({ x: e.clientX, y: e.clientY });

      // Find which slice is being hovered
      let foundIndex: number | null = null;
      for (let i = 0; i < slices.length; i++) {
        const slice = slices[i];
        if (
          isPointInSlice(
            x,
            y,
            centerX,
            centerY,
            innerRadius,
            outerRadius,
            slice.startAngle,
            slice.endAngle
          )
        ) {
          foundIndex = i;
          break;
        }
      }

      if (foundIndex !== hoveredIndex) {
        setHoveredIndex(foundIndex);
        onSliceHover?.(
          foundIndex !== null ? slices[foundIndex] : null,
          foundIndex
        );
      }
    },
    [slices, centerX, centerY, innerRadius, outerRadius, hoveredIndex, onSliceHover]
  );

  const handleMouseLeave = useCallback(() => {
    setHoveredIndex(null);
    onSliceHover?.(null, null);
  }, [onSliceHover]);

  const handleClick = useCallback(
    (slice: SliceData, index: number) => {
      onSliceClick?.(slice, index);
    },
    [onSliceClick]
  );

  const renderSlice = (slice: SliceData, index: number) => {
    const isHovered = hoveredIndex === index;
    const translateX = isHovered ? slice.centroidX * explodeOffset : 0;
    const translateY = isHovered ? slice.centroidY * explodeOffset : 0;

    return (
      <g key={index}>
        <path
          d={slice.path}
          fill={slice.color}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
          style={{
            transform: `translate(${translateX}px, ${translateY}px)`,
            transition: `transform ${animationDuration}ms ease-out`,
            cursor: 'pointer',
            filter: isHovered ? 'brightness(1.1)' : undefined,
          }}
          onClick={() => handleClick(slice, index)}
        />
      </g>
    );
  };

  const renderLabel = (slice: SliceData, index: number) => {
    if (!showOuterLabels || (!showLabels && !showPercentage)) return null;

    const isHovered = hoveredIndex === index;
    const translateX = isHovered ? slice.centroidX * explodeOffset : 0;
    const translateY = isHovered ? slice.centroidY * explodeOffset : 0;

    // Determine text anchor based on position
    const midAngle = (slice.startAngle + slice.endAngle) / 2;
    const textAnchor = Math.cos(midAngle) > 0.1 ? 'start' : Math.cos(midAngle) < -0.1 ? 'end' : 'middle';

    const label = showLabels ? slice.label : '';
    const percentage = showPercentage ? formatPercentage(slice.percentage) : '';
    const displayText = [label, percentage].filter(Boolean).join(' ');

    return (
      <text
        key={`label-${index}`}
        x={slice.labelX}
        y={slice.labelY}
        textAnchor={textAnchor}
        dominantBaseline="middle"
        fill="#fff"
        fontSize="12"
        fontWeight="bold"
        style={{
          transform: `translate(${translateX}px, ${translateY}px)`,
          transition: `transform ${animationDuration}ms ease-out`,
          pointerEvents: 'none',
          textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
        }}
      >
        {displayText}
      </text>
    );
  };

  const renderTooltip = () => {
    if (hoveredIndex === null || !tooltipRenderer) return null;

    const slice = slices[hoveredIndex];

    return (
      <div
        style={{
          position: 'fixed',
          left: tooltipPos.x + 10,
          top: tooltipPos.y + 10,
          pointerEvents: 'none',
          zIndex: 1000,
        }}
      >
        {tooltipRenderer(slice, slice.percentage)}
      </div>
    );
  };

  return (
    <div style={{ position: 'relative', display: 'inline-block', ...style }} className={className}>
      <svg
        ref={svgRef}
        width={width}
        height={height}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ overflow: 'visible' }}
      >
        {/* Render slices */}
        {slices.map(renderSlice)}

        {/* Render labels */}
        {slices.map(renderLabel)}
      </svg>

      {/* Render tooltip */}
      {renderTooltip()}
    </div>
  );
};

export default PieChart;
