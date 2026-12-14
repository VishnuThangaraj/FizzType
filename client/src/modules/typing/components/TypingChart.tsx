import { useEffect, useState, useRef, useMemo } from "react";
import type { SecondHistoryItem } from "../types/typing.types";
import { useTheme } from "../../../shared/context";

interface TypingChartProps {
  history: SecondHistoryItem[];
  duration: number;
  avgWpm: number;
  startGraphsAtZero?: boolean;
}

// Generates smooth SVG path string through points
const generateSmoothPath = (points: { x: number; y: number }[]): string => {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x} ${points[0].y}`;

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    // Catmull-Rom to Cubic Bezier conversion
    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;

    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }

  return path;
};

const TypingChart = ({
  history,
  duration,
  avgWpm,
  startGraphsAtZero = true,
}: TypingChartProps) => {
  const { accent, primary, tertiary, invalid, background } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState<number>(500);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(
    null,
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const updateWidth = () => {
      if (el.clientWidth > 0) setContainerWidth(el.clientWidth);
    };
    updateWidth();
    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateWidth);
      observer.observe(el);
      return () => observer.disconnect();
    }
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, []);

  // SVG dimensions & margins
  const svgWidth = 850;
  const svgHeight = 210;
  const margin = { top: 15, right: 45, bottom: 25, left: 55 };
  const plotWidth = svgWidth - margin.left - margin.right;
  const plotHeight = svgHeight - margin.top - margin.bottom;

  // Use only recorded second samples without padding gaps with fabricated avgWpm
  const normalizedData = useMemo(() => {
    if (history.length > 0) {
      return [...history].sort((a, b) => a.second - b.second);
    }
    return [
      {
        second: Math.max(1, duration || 1),
        wpm: avgWpm,
        raw: avgWpm,
        errors: 0,
      },
    ];
  }, [history, duration, avgWpm]);

  // Scale Y-axis naturally from observed data instead of a hardcoded 120 floor
  const { minWpmValue, maxWpmValue } = useMemo(() => {
    const allValues = [
      avgWpm,
      ...normalizedData.flatMap((d) => [d.wpm, d.raw]),
    ];
    const observedMin = Math.min(...allValues);
    const observedMax = Math.max(20, ...allValues);

    const minVal = startGraphsAtZero
      ? 0
      : Math.max(0, Math.floor(observedMin / 10) * 10);

    const step = observedMax <= 80 ? 20 : 40;
    const maxVal = Math.max(minVal + 20, Math.ceil(observedMax / step) * step);
    return { minWpmValue: minVal, maxWpmValue: maxVal };
  }, [normalizedData, avgWpm, startGraphsAtZero]);

  // Determine Y-axis max for Errors
  const maxErrorsValue = useMemo(() => {
    const maxErr = Math.max(3, ...normalizedData.map((d) => d.errors));
    return Math.max(3, maxErr);
  }, [normalizedData]);

  const totalPoints = normalizedData.length;

  const getX = (second: number) => {
    if (totalPoints <= 1) return margin.left + plotWidth / 2;
    return (
      margin.left +
      ((second - 1) / (totalPoints - 1)) * plotWidth
    );
  };

  const getY = (val: number) => {
    const span = Math.max(1, maxWpmValue - minWpmValue);
    return (
      margin.top +
      plotHeight -
      ((val - minWpmValue) / span) * plotHeight
    );
  };

  const getErrorY = (err: number) => {
    return (
      margin.top + plotHeight - (err / maxErrorsValue) * plotHeight
    );
  };

  // WPM and Raw point arrays
  const wpmPoints = useMemo(
    () => normalizedData.map((d) => ({ x: getX(d.second), y: getY(d.wpm) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [normalizedData, maxWpmValue],
  );

  const rawPoints = useMemo(
    () => normalizedData.map((d) => ({ x: getX(d.second), y: getY(d.raw) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [normalizedData, maxWpmValue],
  );

  const wpmPath = useMemo(() => generateSmoothPath(wpmPoints), [wpmPoints]);
  const rawPath = useMemo(() => generateSmoothPath(rawPoints), [rawPoints]);

  // Y-axis tick intervals (4 steps)
  const yTicks = [
    minWpmValue,
    minWpmValue + (maxWpmValue - minWpmValue) * 0.333,
    minWpmValue + (maxWpmValue - minWpmValue) * 0.666,
    maxWpmValue,
  ].map((v) => Math.round(v));

  // Error tick intervals (0 to maxErrorsValue)
  const errorTicks = [0, 1, 2, 3];
  if (maxErrorsValue > 3) {
    errorTicks.push(maxErrorsValue);
  }

  // Handle Mouse Hover
  const handleMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clientX = e.clientX - rect.left;
    const clientY = e.clientY - rect.top;

    const svgX = (clientX / rect.width) * svgWidth;

    if (svgX < margin.left || svgX > margin.left + plotWidth) {
      setHoveredIndex(null);
      setTooltipPos(null);
      return;
    }

    const ratio = (svgX - margin.left) / plotWidth;
    const closestIdx = Math.max(
      0,
      Math.min(totalPoints - 1, Math.round(ratio * (totalPoints - 1))),
    );

    setHoveredIndex(closestIdx);
    setTooltipPos({ x: clientX, y: clientY });
  };

  const handleMouseLeave = () => {
    setHoveredIndex(null);
    setTooltipPos(null);
  };

  const hoveredItem =
    hoveredIndex !== null ? normalizedData[hoveredIndex] : null;

  return (
    <div
      ref={containerRef}
      className="relative w-full select-none"
      style={{ color: primary }}
    >
      <svg
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        data-y-min={minWpmValue}
        data-y-max={maxWpmValue}
        className="w-full h-auto overflow-visible cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {/* Horizontal grid lines & Left Y-axis ticks */}
        {yTicks.map((tickVal) => {
          const y = getY(tickVal);
          return (
            <g key={`ytick-${tickVal}`}>
              <line
                x1={margin.left}
                y1={y}
                x2={margin.left + plotWidth}
                y2={y}
                stroke="currentColor"
                strokeOpacity={0.07}
                strokeWidth="1"
              />
              <text
                x={margin.left - 10}
                y={y + 3.5}
                textAnchor="end"
                className="text-[11px] font-mono fill-current opacity-40 select-none"
              >
                {tickVal}
              </text>
            </g>
          );
        })}

        {/* Left Y-axis label */}
        <text
          x={-(margin.top + plotHeight / 2)}
          y={16}
          transform="rotate(-90)"
          textAnchor="middle"
          className="text-[10px] font-mono fill-current opacity-40 select-none tracking-wider"
        >
          Words per Minute
        </text>

        {/* Right Y-axis (Errors) ticks */}
        {errorTicks.map((errVal) => {
          const y = getErrorY(errVal);
          return (
            <text
              key={`errtick-${errVal}`}
              x={margin.left + plotWidth + 10}
              y={y + 3.5}
              textAnchor="start"
              className="text-[11px] font-mono fill-current opacity-40 select-none"
            >
              {errVal}
            </text>
          );
        })}

        {/* Right Y-axis label */}
        <text
          x={margin.top + plotHeight / 2}
          y={-(svgWidth - 16)}
          transform="rotate(90)"
          textAnchor="middle"
          className="text-[10px] font-mono fill-current opacity-40 select-none tracking-wider"
        >
          Errors
        </text>

        {/* X-axis tick labels */}
        {normalizedData.map((d, i) => {
          // Show all if duration <= 30, else interval
          const showTick =
            totalPoints <= 30
              ? true
              : totalPoints <= 60
                ? d.second % 5 === 0 || d.second === 1
                : d.second % 10 === 0 || d.second === 1;

          if (!showTick) return null;

          const x = getX(d.second);
          return (
            <text
              key={`xtick-${i}`}
              x={x}
              y={margin.top + plotHeight + 18}
              textAnchor="middle"
              className="text-[10px] font-mono fill-current opacity-40 select-none"
            >
              {d.second}
            </text>
          );
        })}

        {/* Average WPM dashed line */}
        {avgWpm > 0 && (
          <line
            x1={margin.left}
            y1={getY(avgWpm)}
            x2={margin.left + plotWidth}
            y2={getY(avgWpm)}
            stroke={accent}
            strokeWidth="1.5"
            strokeDasharray="4 4"
            strokeOpacity={0.4}
          />
        )}

        {/* Raw WPM curve (Gray / Muted Primary) */}
        <path
          d={rawPath}
          fill="none"
          stroke={primary}
          strokeWidth="2"
          strokeOpacity={0.65}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Net WPM curve (Accent Yellow) */}
        <path
          d={wpmPath}
          fill="none"
          stroke={accent}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Net WPM point dots */}
        {wpmPoints.map((pt, i) => (
          <circle
            key={`dot-${i}`}
            cx={pt.x}
            cy={pt.y}
            r={2.2}
            fill={accent}
            className="transition-all duration-150"
          />
        ))}

        {/* Error '✕' Markers */}
        {normalizedData.map((d, i) => {
          if (d.errors <= 0) return null;
          const ex = getX(d.second);
          const ey = getErrorY(d.errors);
          return (
            <g key={`err-marker-${i}`} transform={`translate(${ex}, ${ey})`}>
              <line
                x1={-3}
                y1={-3}
                x2={3}
                y2={3}
                stroke={invalid}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <line
                x1={-3}
                y1={3}
                x2={3}
                y2={-3}
                stroke={invalid}
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </g>
          );
        })}

        {/* Hover Hairline */}
        {hoveredIndex !== null && (
          <line
            x1={getX(normalizedData[hoveredIndex].second)}
            y1={margin.top}
            x2={getX(normalizedData[hoveredIndex].second)}
            y2={margin.top + plotHeight}
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="2 2"
            strokeOpacity={0.35}
          />
        )}
      </svg>

      {/* Floating Hover Tooltip */}
      {hoveredItem && tooltipPos && (
        <div
          className="absolute pointer-events-none z-20 px-3 py-2 rounded-md shadow-lg border text-xs font-mono flex flex-col gap-1 transition-all duration-75"
          style={{
            left: `${Math.min(
              tooltipPos.x + 12,
              containerWidth - 130,
            )}px`,
            top: `${Math.max(10, tooltipPos.y - 70)}px`,
            backgroundColor: background,
            borderColor: primary + "30",
            color: tertiary,
          }}
        >
          <div className="text-[10px] opacity-60 font-semibold border-b pb-1" style={{ borderColor: primary + "20" }}>
            {hoveredItem.second}s
          </div>
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full inline-block"
              style={{ backgroundColor: accent }}
            />
            <span>wpm:</span>
            <span className="font-bold" style={{ color: accent }}>
              {hoveredItem.wpm}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full inline-block opacity-60"
              style={{ backgroundColor: primary }}
            />
            <span>raw:</span>
            <span className="font-bold opacity-80">{hoveredItem.raw}</span>
          </div>
          {hoveredItem.errors > 0 && (
            <div className="flex items-center gap-2">
              <span className="font-bold text-[10px]" style={{ color: invalid }}>
                ✕
              </span>
              <span>errors:</span>
              <span className="font-bold" style={{ color: invalid }}>
                {hoveredItem.errors}
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TypingChart;