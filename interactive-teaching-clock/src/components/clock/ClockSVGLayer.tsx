'use client';

import React from 'react';
import type { HandAngles, ClockTheme, StyleConfig, TeachingMode, StopwatchData, ClockTime } from '../../types/index';
import { sectorPath, polarToCartesian, handAngle, timeToAngles, calcElapsed } from '../../lib/clockMath';
import { ROMAN_NUMERALS } from '../../lib/themes';

interface ClockSVGLayerProps {
  angles: HandAngles;
  activeTheme: ClockTheme;
  config: StyleConfig;
  teachingMode: TeachingMode;
  stopwatchData?: StopwatchData;
  startTime?: ClockTime | null;
  currentTime?: ClockTime;
}

const CX = 200;
const CY = 200;

const R_OUTER2 = 193;   // second outer ring (thin)
const R_OUTER = 188;    // main outer ring
const R_DIAL = 180;
const R_TICK_5MIN_OUTER = 180;
const R_TICK_5MIN_INNER = 168;   // 5-min ticks: longer
const R_TICK_MIN_OUTER = 180;
const R_TICK_MIN_INNER = 174;    // 1-min ticks: shorter
const R_NUMBER = 154;

function getStopwatchColor(data: StopwatchData): string {
  const { elapsedSeconds, targetSeconds, mode } = data;
  if (mode === 'stopwatch') return 'rgba(59,130,246,0.4)';
  const remaining = Math.max(0, targetSeconds - elapsedSeconds);
  const ratio = targetSeconds > 0 ? remaining / targetSeconds : 1;
  if (ratio > 0.5) return 'rgba(34,197,94,0.4)';
  if (ratio > 0.2) return 'rgba(234,179,8,0.4)';
  return 'rgba(239,68,68,0.4)';
}

export default function ClockSVGLayer({
  angles,
  activeTheme,
  config,
  teachingMode,
  stopwatchData,
  startTime,
  currentTime,
}: ClockSVGLayerProps) {
  const { hourAngle, minuteAngle } = angles;
  const { tickWeight, numberSize, showNumbers } = config;

  const minTickWidth = tickWeight === 'thick' ? 1.5 : 1;
  const hrTickWidth = tickWeight === 'thick' ? 4 : 3;
  const fiveMinTickWidth = tickWeight === 'thick' ? 3 : 2;

  // 60 minute ticks — skip positions that are 5-min marks
  const minuteTicks = Array.from({ length: 60 }, (_, i) => {
    const deg = i * 6;
    if (i % 5 === 0) return null; // 5-min ticks drawn separately
    const inner = polarToCartesian(CX, CY, R_TICK_MIN_INNER, deg);
    const outer = polarToCartesian(CX, CY, R_TICK_MIN_OUTER, deg);
    return { inner, outer, deg };
  }).filter(Boolean) as { inner: {x:number;y:number}; outer: {x:number;y:number}; deg: number }[];

  // 12 five-minute ticks (longer)
  const fiveMinTicks = Array.from({ length: 12 }, (_, i) => {
    const deg = i * 30;
    const inner = polarToCartesian(CX, CY, R_TICK_5MIN_INNER, deg);
    const outer = polarToCartesian(CX, CY, R_TICK_5MIN_OUTER, deg);
    return { inner, outer, deg };
  });

  // 1–12 number positions
  const numbers = Array.from({ length: 12 }, (_, i) => {
    const num = i + 1;
    const deg = num * 30;
    const pos = polarToCartesian(CX, CY, R_NUMBER, deg);
    return { num, pos };
  });

  // Unique gradient id per theme to avoid collisions
  const gradId = `dial-grad-${activeTheme.id}`;
  const shadowId = `hand-shadow-${activeTheme.id}`;

  // Radial gradient: center slightly lighter, edge slightly darker
  // We derive lighter/darker variants from dialBackground
  const dialBg = activeTheme.dialBackground;

  // Teaching mode overlays
  let teachingOverlay: React.ReactNode = null;

  if (teachingMode === 'time') {
    if (startTime && currentTime) {
      const startAngles = timeToAngles(startTime.hours, startTime.minutes, startTime.seconds ?? 0);
      const startMinAngle = startAngles.minuteAngle;
      const endMinAngle = minuteAngle;

      let sectorStart = startMinAngle;
      let sectorEnd = endMinAngle;
      if (sectorEnd < sectorStart) sectorEnd += 360;
      const sectorDeg = sectorEnd - sectorStart;
      const path = sectorPath(CX, CY, R_DIAL, sectorStart, sectorStart + sectorDeg);

      const markerPt = polarToCartesian(CX, CY, R_DIAL - 10, startMinAngle);

      const elapsed = calcElapsed(startTime, currentTime);
      const elapsedStr = elapsed.hours > 0
        ? `${elapsed.hours}h ${elapsed.minutes}m`
        : `${elapsed.minutes}m`;

      const pad = (n: number) => String(n).padStart(2, '0');
      const startStr = `${pad(startTime.hours)}:${pad(startTime.minutes)}`;
      const endStr = `${pad(currentTime.hours)}:${pad(currentTime.minutes)}`;

      teachingOverlay = (
        <g>
          <path d={path} fill={activeTheme.accent} fillOpacity={0.25} stroke={activeTheme.accent} strokeOpacity={0.5} strokeWidth={1} />
          <circle cx={markerPt.x} cy={markerPt.y} r={7} fill={activeTheme.accent} fillOpacity={0.9} />
          <text x={markerPt.x} y={markerPt.y} textAnchor="middle" dominantBaseline="middle" fontSize={7} fill="white" fontWeight="bold">S</text>
          <text x={CX} y={CY - 14} textAnchor="middle" dominantBaseline="middle" fontSize={22} fill={activeTheme.accent} fontWeight="bold" opacity={0.9}>
            {elapsedStr}
          </text>
          <text x={CX} y={CY + 12} textAnchor="middle" dominantBaseline="middle" fontSize={11} fill={activeTheme.accent} opacity={0.7}>
            {startStr} → {endStr}
          </text>
        </g>
      );
    } else {
      const path = sectorPath(CX, CY, R_DIAL, 0, minuteAngle);
      teachingOverlay = (
        <path d={path} fill={activeTheme.accent} fillOpacity={0.3} stroke="none" />
      );
    }
  } else if (teachingMode === 'fraction') {
    const path = sectorPath(CX, CY, R_DIAL, 0, minuteAngle);
    teachingOverlay = (
      <path d={path} fill={activeTheme.accent} fillOpacity={0.4} stroke="none" />
    );
  } else if (teachingMode === 'angle') {
    const R_PROTRACTOR = 160;
    const leftPt = polarToCartesian(CX, CY, R_PROTRACTOR, 270);
    const rightPt = polarToCartesian(CX, CY, R_PROTRACTOR, 90);
    const semicirclePath = `M ${leftPt.x} ${leftPt.y} A ${R_PROTRACTOR} ${R_PROTRACTOR} 0 0 1 ${rightPt.x} ${rightPt.y} Z`;

    const arc1Start = polarToCartesian(CX, CY, R_PROTRACTOR, 0);
    const arc1End = polarToCartesian(CX, CY, R_PROTRACTOR, minuteAngle);
    const arc1Large = minuteAngle > 180 ? 1 : 0;
    const arc1Path = `M ${CX} ${CY} L ${arc1Start.x} ${arc1Start.y} A ${R_PROTRACTOR} ${R_PROTRACTOR} 0 ${arc1Large} 1 ${arc1End.x} ${arc1End.y}`;

    const between = handAngle(hourAngle, minuteAngle);
    const arc2Start = polarToCartesian(CX, CY, R_PROTRACTOR, hourAngle);
    const arc2End = polarToCartesian(CX, CY, R_PROTRACTOR, minuteAngle);
    const arc2Large = between > 180 ? 1 : 0;
    const arc2Path = `M ${CX} ${CY} L ${arc2Start.x} ${arc2Start.y} A ${R_PROTRACTOR} ${R_PROTRACTOR} 0 ${arc2Large} 1 ${arc2End.x} ${arc2End.y}`;

    const protractorLabels = [0, 30, 60, 90, 120, 150, 180].map((deg) => {
      const svgDeg = 270 + deg;
      const pos = polarToCartesian(CX, CY, R_PROTRACTOR + 12, svgDeg);
      return { deg, pos };
    });

    teachingOverlay = (
      <g>
        <path d={semicirclePath} fill="rgba(255,255,255,0.6)" stroke="rgba(100,100,100,0.5)" strokeWidth={1} />
        {protractorLabels.map(({ deg, pos }) => (
          <text key={deg} x={pos.x} y={pos.y} textAnchor="middle" dominantBaseline="middle" fontSize={9} fill="rgba(60,60,60,0.9)">
            {deg}°
          </text>
        ))}
        <path d={arc1Path} fill="none" stroke={activeTheme.accent} strokeWidth={2} strokeOpacity={0.8} />
        <path d={arc2Path} fill="none" stroke={activeTheme.minuteHand} strokeWidth={2} strokeOpacity={0.8} strokeDasharray="4 3" />
      </g>
    );
  } else if (teachingMode === 'stopwatch' && stopwatchData) {
    const { elapsedSeconds, targetSeconds, mode } = stopwatchData;
    let sectorDeg = 0;
    if (mode === 'stopwatch') {
      sectorDeg = ((elapsedSeconds % 60) / 60) * 360;
    } else {
      const remaining = Math.max(0, targetSeconds - elapsedSeconds);
      sectorDeg = ((remaining % 60) / 60) * 360;
    }
    const color = getStopwatchColor(stopwatchData);
    const path = sectorPath(CX, CY, R_DIAL, 0, sectorDeg || 0.01);
    teachingOverlay = (
      <path d={path} fill={color} stroke="none" />
    );
  }

  return (
    <svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
      <defs>
        {/* Radial gradient for dial */}
        <radialGradient id={gradId} cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="white" stopOpacity={0.18} />
          <stop offset="100%" stopColor="black" stopOpacity={0.12} />
        </radialGradient>
        {/* Drop shadow filter for hands */}
        <filter id={shadowId} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="1" dy="2" stdDeviation="2" floodColor="rgba(0,0,0,0.45)" />
        </filter>
      </defs>

      {/* Double outer ring */}
      <circle cx={CX} cy={CY} r={R_OUTER2} fill="none" stroke={activeTheme.outerRing} strokeWidth={1} strokeOpacity={0.5} />
      <circle cx={CX} cy={CY} r={R_OUTER} fill="none" stroke={activeTheme.outerRing} strokeWidth={3} />

      {/* Dial background */}
      <circle cx={CX} cy={CY} r={R_DIAL} fill={dialBg} />
      {/* Radial gradient overlay */}
      <circle cx={CX} cy={CY} r={R_DIAL} fill={`url(#${gradId})`} />

      {/* Teaching overlay (behind ticks) */}
      {teachingOverlay}

      {/* 1-min ticks (shorter, thinner) */}
      {minuteTicks.map(({ inner, outer, deg }) => (
        <line
          key={`min-${deg}`}
          x1={inner.x} y1={inner.y}
          x2={outer.x} y2={outer.y}
          stroke={activeTheme.tickMarks}
          strokeWidth={minTickWidth}
          strokeOpacity={0.7}
        />
      ))}

      {/* 5-min ticks (longer, thicker) */}
      {fiveMinTicks.map(({ inner, outer, deg }) => (
        <line
          key={`5min-${deg}`}
          x1={inner.x} y1={inner.y}
          x2={outer.x} y2={outer.y}
          stroke={activeTheme.tickMarks}
          strokeWidth={fiveMinTickWidth}
        />
      ))}

      {/* Numbers */}
      {showNumbers &&
        numbers.map(({ num, pos }) => (
          <text
            key={num}
            x={pos.x}
            y={pos.y}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize={activeTheme.numberStyle === 'roman' ? numberSize * 0.75 : numberSize}
            fill={activeTheme.numbers}
            fontWeight="500"
            fontFamily={activeTheme.numberStyle === 'roman' ? 'Georgia, serif' : 'inherit'}
          >
            {activeTheme.numberStyle === 'roman' ? ROMAN_NUMERALS[num] : num}
          </text>
        ))}
    </svg>
  );
}
