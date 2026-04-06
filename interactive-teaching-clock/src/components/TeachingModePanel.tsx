'use client';
import dynamic from 'next/dynamic';
import { useClockStore } from '../stores/clockStore';

const TimeMode = dynamic(() => import('./modes/TimeMode'), { ssr: false });
const AngleMode = dynamic(() => import('./modes/AngleMode'), { ssr: false });
const FractionMode = dynamic(() => import('./modes/FractionMode'), { ssr: false });
const QuizMode = dynamic(() => import('./modes/QuizMode'), { ssr: false });
const StopwatchMode = dynamic(() => import('./modes/StopwatchMode'), { ssr: false });

export default function TeachingModePanel() {
  const teachingMode = useClockStore((s) => s.teachingMode);
  if (teachingMode === 'none') return null;
  return (
    <div className="w-full">
      {teachingMode === 'time' && <TimeMode />}
      {teachingMode === 'angle' && <AngleMode />}
      {teachingMode === 'fraction' && <FractionMode />}
      {teachingMode === 'quiz' && <QuizMode />}
      {teachingMode === 'stopwatch' && <StopwatchMode />}
    </div>
  );
}
