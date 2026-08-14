'use client';

import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

interface DualRangeSliderProps {
  min: number;
  max: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  step?: number;
  className?: string;
  formatValue?: (value: number) => string;
}

export default function DualRangeSlider({
  min,
  max,
  value,
  onChange,
  step = 1,
  className = '',
  formatValue = (val) => val.toString(),
}: DualRangeSliderProps) {
  const [isDragging, setIsDragging] = useState<'min' | 'max' | null>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const [minValue, maxValue] = value;

  // Calculate percentages for positioning
  const minPercent = ((minValue - min) / (max - min)) * 100;
  const maxPercent = ((maxValue - min) / (max - min)) * 100;

  const getValueFromPosition = useCallback(
    (clientX: number) => {
      if (!sliderRef.current) return min;

      const rect = sliderRef.current.getBoundingClientRect();
      const percent = Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
      const rawValue = min + (percent / 100) * (max - min);

      // Round to nearest step
      return Math.round(rawValue / step) * step;
    },
    [min, max, step],
  );

  const handleMouseDown = useCallback(
    (handle: 'min' | 'max') => (e: React.MouseEvent) => {
      e.preventDefault();
      setIsDragging(handle);
    },
    [],
  );

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isDragging) return;

      const newValue = getValueFromPosition(e.clientX);

      if (isDragging === 'min') {
        // Min handle can't go above max value
        const clampedValue = Math.min(newValue, maxValue);
        if (clampedValue !== minValue) {
          onChange([clampedValue, maxValue]);
        }
      } else {
        // Max handle can't go below min value
        const clampedValue = Math.max(newValue, minValue);
        if (clampedValue !== maxValue) {
          onChange([minValue, clampedValue]);
        }
      }
    },
    [isDragging, minValue, maxValue, onChange, getValueFromPosition],
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(null);
  }, []);

  const handleTouchMove = useCallback(
    (e: TouchEvent) => {
      if (!isDragging) return;

      const touch = e.touches[0];
      if (!touch) return;
      const newValue = getValueFromPosition(touch.clientX);

      if (isDragging === 'min') {
        const clampedValue = Math.min(newValue, maxValue);
        if (clampedValue !== minValue) {
          onChange([clampedValue, maxValue]);
        }
      } else {
        const clampedValue = Math.max(newValue, minValue);
        if (clampedValue !== maxValue) {
          onChange([minValue, clampedValue]);
        }
      }
    },
    [isDragging, minValue, maxValue, onChange, getValueFromPosition],
  );

  const handleTouchEnd = useCallback(() => {
    setIsDragging(null);
  }, []);

  // Handle track click
  const handleTrackClick = useCallback(
    (e: React.MouseEvent) => {
      if (isDragging) return;

      const newValue = getValueFromPosition(e.clientX);
      const distanceToMin = Math.abs(newValue - minValue);
      const distanceToMax = Math.abs(newValue - maxValue);

      // Move the closest handle
      if (distanceToMin <= distanceToMax) {
        const clampedValue = Math.min(newValue, maxValue);
        onChange([clampedValue, maxValue]);
      } else {
        const clampedValue = Math.max(newValue, minValue);
        onChange([minValue, clampedValue]);
      }
    },
    [minValue, maxValue, onChange, getValueFromPosition, isDragging],
  );

  // Add event listeners
  useEffect(() => {
    if (!isDragging) {
      return undefined;
    }

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    document.addEventListener('touchmove', handleTouchMove);
    document.addEventListener('touchend', handleTouchEnd);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.removeEventListener('touchmove', handleTouchMove);
      document.removeEventListener('touchend', handleTouchEnd);
    };
  }, [isDragging, handleMouseMove, handleMouseUp, handleTouchMove, handleTouchEnd]);

  return (
    <div className={`space-y-3 dual-range-slider ${className}`}>
      {/* Value Display */}
      <div className="flex items-center justify-between text-sm text-gray-600">
        <span>{formatValue(minValue)}</span>
        <span>-</span>
        <span>{formatValue(maxValue)}</span>
      </div>

      {/* Slider Container */}
      <div className="relative">
        {/* Track */}
        <div
          ref={sliderRef}
          className="relative h-2 bg-gray-200 rounded-lg cursor-pointer touch-pan-y"
          onClick={handleTrackClick}
        >
          {/* Active Range */}
          <div
            className="absolute h-2 bg-primary rounded-lg"
            style={{
              left: `${minPercent}%`,
              width: `${maxPercent - minPercent}%`,
            }}
          />

          {/* Min Handle */}
          <div
            className="slider-handle absolute w-5 h-5 bg-white border-2 border-primary rounded-full cursor-grab active:cursor-grabbing transform -translate-x-1/2 -translate-y-1/2 top-1/2 shadow-md"
            style={{ left: `${minPercent}%` }}
            onMouseDown={handleMouseDown('min')}
            onTouchStart={(e) => {
              e.preventDefault();
              setIsDragging('min');
            }}
            role="slider"
            aria-valuemin={min}
            aria-valuemax={maxValue}
            aria-valuenow={minValue}
            aria-label="Minimum price"
            tabIndex={0}
            onKeyDown={(e) => {
              let newValue = minValue;
              if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                newValue = Math.max(min, minValue - step);
              } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                newValue = Math.min(maxValue, minValue + step);
              }
              if (newValue !== minValue) {
                onChange([newValue, maxValue]);
              }
            }}
          />

          {/* Max Handle */}
          <div
            className="slider-handle absolute w-5 h-5 bg-white border-2 border-primary rounded-full cursor-grab active:cursor-grabbing transform -translate-x-1/2 -translate-y-1/2 top-1/2 shadow-md"
            style={{ left: `${maxPercent}%` }}
            onMouseDown={handleMouseDown('max')}
            onTouchStart={(e) => {
              e.preventDefault();
              setIsDragging('max');
            }}
            role="slider"
            aria-valuemin={minValue}
            aria-valuemax={max}
            aria-valuenow={maxValue}
            aria-label="Maximum price"
            tabIndex={0}
            onKeyDown={(e) => {
              let newValue = maxValue;
              if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                newValue = Math.max(minValue, maxValue - step);
              } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                newValue = Math.min(max, maxValue + step);
              }
              if (newValue !== maxValue) {
                onChange([minValue, newValue]);
              }
            }}
          />
        </div>

        {/* Min/Max Labels */}
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>{formatValue(min)}</span>
          <span>{formatValue(max)}</span>
        </div>
      </div>
    </div>
  );
}
