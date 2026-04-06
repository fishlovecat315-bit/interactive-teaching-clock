'use client';
import { useEffect } from 'react';
import { useStyleStore } from '../stores/styleStore';
import { useUIStore } from '../stores/uiStore';

export default function StoreInitializer({ locale }: { locale: string }) {
  useEffect(() => {
    useStyleStore.getState().hydrate();
    useUIStore.getState().setLocale(locale as 'zh' | 'en');
  }, [locale]);
  return null;
}
