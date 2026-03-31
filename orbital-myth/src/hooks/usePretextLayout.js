import { useCallback, useMemo } from 'react';
import { layoutWithLines, prepareWithSegments } from '@chenglou/pretext';

export function usePretextLayout(text, font, lineHeight) {
  const prepared = useMemo(() => prepareWithSegments(text, font), [text, font]);

  const getLines = useCallback(
    (width) => {
      if (width <= 0) return [];
      const result = layoutWithLines(prepared, width, lineHeight);
      return result.lines;
    },
    [prepared, lineHeight],
  );

  return { getLines };
}

