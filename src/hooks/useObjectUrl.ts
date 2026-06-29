import { useEffect, useRef, useState } from 'react';

export function useObjectUrl(blob: Blob | null | undefined): string | null {
  const [url, setUrl] = useState<string | null>(null);
  const prevUrl = useRef<string | null>(null);

  useEffect(() => {
    if (!blob) {
      if (prevUrl.current) {
        URL.revokeObjectURL(prevUrl.current);
        prevUrl.current = null;
      }
      setUrl(null);
      return;
    }
    const next = URL.createObjectURL(blob);
    if (prevUrl.current) URL.revokeObjectURL(prevUrl.current);
    prevUrl.current = next;
    setUrl(next);

    return () => {
      URL.revokeObjectURL(next);
      prevUrl.current = null;
    };
  }, [blob]);

  return url;
}
