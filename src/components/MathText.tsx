import React, { useEffect, useRef } from 'react';
import katex from 'katex';

interface MathProps {
  tex: string;
  displayMode?: boolean;
  className?: string;
}

export const MathFormula: React.FC<MathProps> = ({
  tex,
  displayMode = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (containerRef.current) {
      katex.render(tex, containerRef.current, {
        displayMode,
        throwOnError: false,
        strict: false,
      });
    }
  }, [tex, displayMode]);

  return (
    <span
      ref={containerRef}
      className={`${displayMode ? 'block overflow-x-auto py-1' : 'inline-block align-baseline'} ${className}`}
    />
  );
};

interface RichMathTextProps {
  content: string;
  className?: string;
}

/**
 * Splits prose containing $$...$$ (block) and $...$ (inline) LaTeX segments
 * and renders each with KaTeX safely without raw HTML injection.
 */
export const RichMathText: React.FC<RichMathTextProps> = ({ content, className = '' }) => {
  const tokens: { type: 'text' | 'inline' | 'block'; value: string }[] = [];
  let remaining = content;

  while (remaining.length > 0) {
    const blockIdx = remaining.indexOf('$$');
    const inlineIdx = remaining.indexOf('$');

    if (blockIdx === -1 && inlineIdx === -1) {
      tokens.push({ type: 'text', value: remaining });
      break;
    }

    if (blockIdx !== -1 && (inlineIdx === -1 || blockIdx <= inlineIdx)) {
      if (blockIdx > 0) {
        tokens.push({ type: 'text', value: remaining.slice(0, blockIdx) });
      }
      const endIdx = remaining.indexOf('$$', blockIdx + 2);
      if (endIdx === -1) {
        tokens.push({ type: 'text', value: remaining.slice(blockIdx) });
        break;
      }
      tokens.push({ type: 'block', value: remaining.slice(blockIdx + 2, endIdx).trim() });
      remaining = remaining.slice(endIdx + 2);
    } else if (inlineIdx !== -1) {
      if (inlineIdx > 0) {
        tokens.push({ type: 'text', value: remaining.slice(0, inlineIdx) });
      }
      const endIdx = remaining.indexOf('$', inlineIdx + 1);
      if (endIdx === -1) {
        tokens.push({ type: 'text', value: remaining.slice(inlineIdx) });
        break;
      }
      tokens.push({ type: 'inline', value: remaining.slice(inlineIdx + 1, endIdx).trim() });
      remaining = remaining.slice(endIdx + 1);
    }
  }

  return (
    <span className={className}>
      {tokens.map((tok, i) => {
        if (tok.type === 'text') {
          return <React.Fragment key={i}>{tok.value}</React.Fragment>;
        }
        if (tok.type === 'block') {
          return <MathFormula key={i} tex={tok.value} displayMode className="my-2" />;
        }
        return <MathFormula key={i} tex={tok.value} displayMode={false} className="mx-0.5" />;
      })}
    </span>
  );
};
