import { theme as antdTheme, type ThemeConfig } from 'antd';

import type { Theme } from '@/shared/lib/theme';

const FONT_SANS =
  "'Plus Jakarta Sans', 'Helvetica Neue', -apple-system, BlinkMacSystemFont, sans-serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

const RADIUS_SM = 0;
const RADIUS_MD = 0;
const CONTROL_HEIGHT = 28;
const BASE_FONT_SIZE = 12.5;

type ThemePalette = {
  accentObi: string;
  accentObiHover: string;
  accentObiSoft: string;
  bgPaper: string;
  bgSurface: string;
  bgElevated: string;
  bgSubtle: string;
  bgHover: string;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  borderHairline: string;
  borderStrong: string;
  segmentedTrackBg: string;
  segmentedSelectedBg: string;
};

// Single source of truth for shared light/dark tokens consumed by both Ant Design and CSS Modules.
const THEME_PALETTES: Record<Theme, ThemePalette> = {
  light: {
    accentObi: '#1e3a54',
    accentObiHover: '#152b40',
    accentObiSoft: '#e2eaf2',
    bgPaper: '#eef1f4',
    bgSurface: '#ffffff',
    bgElevated: '#ffffff',
    bgSubtle: '#e2e6eb',
    bgHover: '#e8ecf0',
    inkPrimary: '#090b0d',
    inkSecondary: '#272d34',
    inkMuted: '#47505a',
    borderHairline: '#bec6cf',
    borderStrong: '#7a8490',
    segmentedTrackBg: '#dfe4ea',
    segmentedSelectedBg: '#ffffff',
  },
  dark: {
    accentObi: '#7fb0dc',
    accentObiHover: '#9ec4e6',
    accentObiSoft: '#182634',
    bgPaper: '#090b0d',
    bgSurface: '#121519',
    bgElevated: '#1a1f25',
    bgSubtle: '#1d2229',
    bgHover: '#252c35',
    inkPrimary: '#f7f9fb',
    inkSecondary: '#cfd6de',
    inkMuted: '#9ea8b4',
    borderHairline: '#2f3741',
    borderStrong: '#566270',
    segmentedTrackBg: '#090b0d',
    segmentedSelectedBg: '#222931',
  },
};

const buildAntdTheme = (mode: Theme): ThemeConfig => {
  const palette = THEME_PALETTES[mode];

  return {
    algorithm: mode === 'dark' ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: palette.accentObi,
      colorPrimaryHover: palette.accentObiHover,
      colorPrimaryActive: palette.accentObiHover,
      colorLink: palette.accentObi,
      colorLinkHover: palette.accentObiHover,
      colorLinkActive: palette.accentObiHover,
      colorBgBase: palette.bgPaper,
      colorBgContainer: palette.bgSurface,
      colorBgElevated: palette.bgElevated,
      colorBgLayout: palette.bgPaper,
      colorText: palette.inkPrimary,
      colorTextSecondary: palette.inkSecondary,
      colorTextTertiary: palette.inkMuted,
      colorBorder: palette.borderHairline,
      colorBorderSecondary: palette.borderHairline,
      fontFamily: FONT_SANS,
      fontFamilyCode: FONT_MONO,
      fontSize: BASE_FONT_SIZE,
      borderRadius: RADIUS_SM,
      borderRadiusLG: RADIUS_MD,
      borderRadiusSM: RADIUS_SM,
      controlHeight: CONTROL_HEIGHT,
      boxShadow: 'none',
      boxShadowSecondary: 'none',
    },
    components: {
      Button: {
        primaryColor: mode === 'dark' ? palette.bgPaper : '#ffffff',
        defaultBg: palette.bgElevated,
        defaultColor: palette.inkPrimary,
        defaultBorderColor: palette.borderHairline,
        defaultHoverBorderColor: palette.borderStrong,
        defaultHoverColor: palette.inkPrimary,
        defaultHoverBg: palette.bgHover,
        primaryShadow: 'none',
        defaultShadow: 'none',
      },
      Card: {
        colorBgContainer: palette.bgSurface,
        colorBorderSecondary: palette.borderHairline,
      },
      Drawer: {
        colorBgElevated: palette.bgSurface,
      },
      Input: {
        colorBgContainer: palette.bgElevated,
        hoverBorderColor: palette.borderStrong,
        activeBorderColor: palette.accentObi,
        activeShadow: 'none',
      },
      Layout: {
        bodyBg: palette.bgPaper,
        headerBg: palette.bgSurface,
        headerPadding: 0,
        headerHeight: 'auto',
      },
      Popover: {
        colorBgElevated: palette.bgElevated,
      },
      Segmented: {
        trackBg: palette.segmentedTrackBg,
        trackPadding: 2,
        itemSelectedBg: palette.segmentedSelectedBg,
        itemColor: palette.inkSecondary,
        itemHoverColor: palette.inkPrimary,
        itemSelectedColor: palette.inkPrimary,
      },
      Select: {
        colorBgContainer: palette.bgElevated,
        colorBgElevated: palette.bgElevated,
        optionSelectedBg: palette.accentObiSoft,
        optionSelectedColor: palette.accentObi,
        hoverBorderColor: palette.borderStrong,
      },
      Slider: {
        trackBg: palette.accentObi,
        trackHoverBg: palette.accentObiHover,
        railBg: palette.borderHairline,
        railHoverBg: palette.borderStrong,
        handleColor: palette.accentObi,
        handleActiveColor: palette.accentObiHover,
        dotBorderColor: palette.borderStrong,
      },
      Tag: {
        defaultBg: palette.bgElevated,
        defaultColor: palette.inkPrimary,
      },
    },
  };
};

const LIGHT_THEME = buildAntdTheme('light');
const DARK_THEME = buildAntdTheme('dark');

export const getAntdTheme = (mode: Theme): ThemeConfig =>
  mode === 'dark' ? DARK_THEME : LIGHT_THEME;

// Mirror Ant Design theme tokens onto :root CSS variables so CSS Modules share the exact same values.
export const applyThemeCssVars = (mode: Theme): void => {
  const palette = THEME_PALETTES[mode];
  const rootStyle = document.documentElement.style;

  rootStyle.setProperty('--bg-paper', palette.bgPaper);
  rootStyle.setProperty('--bg-surface', palette.bgSurface);
  rootStyle.setProperty('--bg-subtle', palette.bgSubtle);
  rootStyle.setProperty('--bg-hover', palette.bgHover);
  rootStyle.setProperty('--ink-primary', palette.inkPrimary);
  rootStyle.setProperty('--ink-secondary', palette.inkSecondary);
  rootStyle.setProperty('--ink-muted', palette.inkMuted);
  rootStyle.setProperty('--border-hairline', palette.borderHairline);
  rootStyle.setProperty('--border-strong', palette.borderStrong);
  rootStyle.setProperty('--accent-obi', palette.accentObi);
  rootStyle.setProperty('--accent-obi-soft', palette.accentObiSoft);
  rootStyle.setProperty('--font-sans', FONT_SANS);
  rootStyle.setProperty('--font-mono', FONT_MONO);
  rootStyle.setProperty('--radius-sm', `${RADIUS_SM}px`);
  rootStyle.setProperty('--radius-md', `${RADIUS_MD}px`);
};
