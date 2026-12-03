import React, { useEffect, useRef } from 'react';
import { fartSynth } from '../audio/fartSynth';

interface OscilloscopeProps {
  wetness: number;
  isSqueezing: boolean;
  onRmsUpdate?: (rms: number) => void;
}

export const Oscilloscope: React.FC<OscilloscopeProps> = ({
  wetness,
  isSqueezing,
  onRmsUpdate,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wetnessRef = useRef(wetness);
  const squeezingRef = useRef(isSqueezing);
  const onRmsRef = useRef(onRmsUpdate);

  wetnessRef.current = wetness;
  squeezingRef.current = isSqueezing;
  onRmsRef.current = onRmsUpdate;

  useEffect(() => {
    let rafId = 0;
    let lastEmit = 0;

    const render = (now: number) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const { waveform, rms } = fartSynth.readTelemetry();

          // Throttle React state RMS updates slightly for crisp 30fps shake/FX without excessive renders
          if (onRmsRef.current && now - lastEmit > 38) {
            onRmsRef.current(rms);
            lastEmit = now;
          }

          const width = canvas.width;
          const height = canvas.height;
          ctx.clearRect(0, 0, width, height);

          // Graticule grid
          ctx.strokeStyle = 'rgba(52, 211, 153, 0.12)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (let x = width / 8; x < width; x += width / 8) {
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
          }
          for (let y = height / 4; y < height; y += height / 4) {
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
          }
          ctx.stroke();

          // Center axis
          ctx.strokeStyle = 'rgba(52, 211, 153, 0.25)';
          ctx.beginPath();
          ctx.moveTo(0, height / 2);
          ctx.lineTo(width, height / 2);
          ctx.stroke();

          // Waveform color reacts to Wetness danger level
          const w = wetnessRef.current;
          const strokeColor =
            w >= 78 ? '#fb7185' : w >= 52 ? '#fbbf24' : '#34d399';
          const glowColor =
            w >= 78
              ? 'rgba(244, 63, 94, 0.7)'
              : w >= 52
              ? 'rgba(245, 158, 11, 0.65)'
              : 'rgba(16, 185, 129, 0.65)';

          ctx.lineWidth = squeezingRef.current ? 2.5 : 1.75;
          ctx.strokeStyle = strokeColor;
          ctx.shadowBlur = squeezingRef.current ? 10 : 4;
          ctx.shadowColor = glowColor;

          ctx.beginPath();
          const sliceWidth = width / waveform.length;
          let x = 0;

          for (let i = 0; i < waveform.length; i++) {
            const v = (waveform[i] - 128) / 128;
            // Subtle idle hum when silent so CRT looks alive
            const idleRipple =
              rms < 0.015 ? Math.sin(i * 0.05 + now * 0.004) * 0.025 : 0;
            const y = height / 2 + (v + idleRipple) * (height * 0.43);

            if (i === 0) {
              ctx.moveTo(x, y);
            } else {
              ctx.lineTo(x, y);
            }
            x += sliceWidth;
          }
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const statusText =
    wetness >= 78 ? 'BIOHAZARD' : wetness >= 52 ? 'DAMP ZONE' : 'DRY / SAFE';
  const statusColor =
    wetness >= 78
      ? 'text-rose-400'
      : wetness >= 52
      ? 'text-amber-300'
      : 'text-emerald-400';

  return (
    <div className="crt-screen rounded-lg border-2 border-[#0e1116] overflow-hidden h-[68px] sm:h-[78px] w-full flex flex-col justify-between">
      <canvas
        ref={canvasRef}
        width={420}
        height={84}
        className="w-full h-full block"
      />
      <div className="pointer-events-none absolute top-1 left-2 right-2 flex items-center justify-between text-[9px] font-mono tracking-wider uppercase">
        <span className="text-emerald-400/80 flex items-center gap-1">
          <span
            className={`inline-block w-1.5 h-1.5 rounded-full ${
              isSqueezing ? 'bg-rose-400 animate-ping' : 'bg-emerald-400'
            }`}
          />
          CRT-SCOPE // LIVE AUDIO
        </span>
        <span className={`font-bold ${statusColor}`}>{statusText}</span>
      </div>
    </div>
  );
};
