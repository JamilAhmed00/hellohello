interface TimerProps {
  timeLeft: number;
  isWarning?: boolean;
}

export default function Timer({ timeLeft, isWarning = false }: TimerProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <span 
      className={`font-mono font-semibold ${isWarning ? 'animate-pulse' : ''}`}
      data-testid="timer-display"
    >
      {formatTime(timeLeft)}
    </span>
  );
}
