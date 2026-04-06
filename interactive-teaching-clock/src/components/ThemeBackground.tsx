'use client';

import { useEffect } from 'react';
import { useStyleStore } from '../stores/styleStore';
import { getTheme } from '../lib/themes';

export default function ThemeBackground() {
  const themeId = useStyleStore((s) => s.config.themeId);

  useEffect(() => {
    const theme = getTheme(themeId);
    document.body.style.background = theme.background;
    document.body.style.color = theme.foreground;
    return () => {
      document.body.style.background = '';
      document.body.style.color = '';
    };
  }, [themeId]);

  return null;
}
