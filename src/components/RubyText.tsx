import { parseRuby } from '../utils/ruby';

interface RubyTextProps {
  text: string;
  showFurigana: boolean;
  className?: string;
}

export function RubyText({ text, showFurigana, className }: RubyTextProps) {
  const tokens = parseRuby(text);

  return (
    <span className={className}>
      {tokens.map((token, idx) => {
        if (token.type === 'text') {
          return <span key={idx}>{token.value}</span>;
        }
        if (!showFurigana) {
          return <span key={idx}>{token.base}</span>;
        }
        return (
          <ruby key={idx}>
            {token.base}
            <rp>(</rp>
            <rt>{token.reading}</rt>
            <rp>)</rp>
          </ruby>
        );
      })}
    </span>
  );
}
