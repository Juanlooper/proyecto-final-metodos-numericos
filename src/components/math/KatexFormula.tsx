import { useMemo } from 'react';
import katex from 'katex';

interface KatexFormulaProps {
  latex: string;
  display?: boolean;
  className?: string;
}

export function KatexFormula({ latex, display = false, className = '' }: KatexFormulaProps) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode: display,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return latex;
    }
  }, [latex, display]);

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
