import { Volume2 } from 'lucide-react';
import { isSpeechSupported, speakJapanese } from '../utils/speech';

interface SpeakButtonProps {
  text: string;
  label?: string;
  buttonText?: string;
  compact?: boolean;
}

export function SpeakButton({
  text,
  label = '発音を聞く',
  buttonText = '聞く',
  compact = false,
}: SpeakButtonProps) {
  if (!isSpeechSupported()) return null;

  return (
    <button
      type="button"
      className={compact ? 'speak-btn speak-btn--compact' : 'speak-btn'}
      onClick={(e) => {
        e.stopPropagation();
        speakJapanese(text);
      }}
      title={label}
      aria-label={label}
    >
      <Volume2 size={compact ? 14 : 16} />
      {!compact && <span>{buttonText}</span>}
    </button>
  );
}
