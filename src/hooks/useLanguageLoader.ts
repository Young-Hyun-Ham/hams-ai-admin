'use client';

import { useCallback } from 'react';

import i18n from '@/lib/i18n/i18nClient';
import { languageService } from '@/lib/api/services/languageService';

export const useLanguageLoader = () => {
  const loadLanguageData = useCallback(async (lang: string) => {
    try {
      // ⚙️ 2. API 호출
      //const result = await languageService.getMultiLang(lang);
      const result: any = await languageService.getMultiLang(lang);
      // 예: [{ key: 'HELLO', value: '안녕' }, { key: 'SAVE', value: '저장' }]

      let resourceObj: Record<string, string> = {};

      if (Array.isArray(result)) {
        resourceObj = result.reduce<Record<string, string>>((acc, cur) => {
          const k = cur.key ?? cur.Key;
          const v = cur.value ?? cur.Value ?? '';
          if (k) acc[String(k)] = String(v);
          return acc;
        }, {});
      } else if (result && typeof result === 'object') {
        resourceObj = Object.keys(result).reduce<Record<string, string>>(
          (acc, k) => {
            const v = result[k];
            acc[k] = v == null ? '' : String(v);
            return acc;
          },
          {},
        );
      }

      const supported = Array.isArray(i18n.options.supportedLngs)
        ? i18n.options.supportedLngs
        : [];
      supported.forEach((lng) => {
        if (lng !== lang && i18n.hasResourceBundle(lng, 'translation')) {
          i18n.removeResourceBundle(lng, 'translation');
        }
      });

      // ⚙️ 3. i18next 리소스 주입
      //i18n.addResourceBundle(lang, 'translation', result, true, true);
      i18n.addResourceBundle(lang, 'translation', result, true, true);
      i18n.changeLanguage(lang);
      localStorage.setItem('nx_language', lang);
    } catch (err) {
      console.error('Error loading language data:', err);
    }
  }, []);

  return { loadLanguageData };
};
