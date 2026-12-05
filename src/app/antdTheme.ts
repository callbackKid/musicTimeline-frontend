import { theme as antdTheme, type ThemeConfig } from 'antd';

import type { Theme } from '@/shared/lib/theme';

const FONT_SANS = "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

const RADIUS_SM = 6;
const RADIUS_MD = 10;
const CONTROL_HEIGHT = 34;

interface ThemePalette {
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
}

// Single source of truth for shared light/dark tokens consumed by both Ant Design and CSS Modules.
const THEME_PALETTES: Record<Theme, ThemePalette> = {
  light: {
    accentObi: '#c23b2b',
    accentObiHover: '#96291c',
    accentObiSoft: '#faeae7',
    bgPaper: '#f6f1e7',
    bgSurface: '#fcf9f2',
    bgElevated: '#ffffff',
    bgSubtle: '#efe8da',
    bgHover: '#f3ecdf',
    inkPrimary: '#1a1714',
    inkSecondary: '#5c5449',
    inkMuted: '#7c7264',
    borderHairline: '#e0d6c5',
    borderStrong: '#c9bca7',
    segmentedTrackBg: '#efe8da',
    segmentedSelectedBg: '#ffffff',
  },
  dark: {
    accentObi: '#e05a47',
    accentObiHover: '#f07665',
    accentObiSoft: '#361d19',
    bgPaper: '#141210',
    bgSurface: '#1d1a16',
    bgElevated: '#25211c',
    bgSubtle: '#28231d',
    bgHover: '#302a23',
    inkPrimary: '#f2ebe0',
    inkSecondary: '#c5baa9',
    inkMuted: '#988d7e',
    borderHairline: '#312b24',
    borderStrong: '#4a4237',
    segmentedTrackBg: '#141210',
    segmentedSelectedBg: '#302a23',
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
      borderRadius: RADIUS_SM,
      borderRadiusLG: RADIUS_MD,
      borderRadiusSM: RADIUS_SM,
      controlHeight: CONTROL_HEIGHT,
    },
    components: {
      Button: {
        defaultBg: palette.bgElevated,
        defaultColor: palette.inkPrimary,
        defaultBorderColor: palette.borderHairline,
        defaultHoverBorderColor: palette.borderStrong,
        defaultHoverColor: palette.inkPrimary,
        defaultHoverBg: palette.bgHover,
      },
      Drawer: {
        colorBgElevated: palette.bgSurface,
      },
      Input: {
        colorBgContainer: palette.bgElevated,
        hoverBorderColor: palette.borderStrong,
        activeBorderColor: palette.accentObi,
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
        trackPadding: 3,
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
  rootStyle.setProperty('--bg-elevated', palette.bgElevated);
  rootStyle.setProperty('--bg-subtle', palette.bgSubtle);
  rootStyle.setProperty('--bg-hover', palette.bgHover);
  rootStyle.setProperty('--ink-primary', palette.inkPrimary);
  rootStyle.setProperty('--ink-secondary', palette.inkSecondary);
  rootStyle.setProperty('--ink-muted', palette.inkMuted);
  rootStyle.setProperty('--border-hairline', palette.borderHairline);
  rootStyle.setProperty('--border-strong', palette.borderStrong);
  rootStyle.setProperty('--accent-obi', palette.accentObi);
  rootStyle.setProperty('--accent-obi-hover', palette.accentObiHover);
  rootStyle.setProperty('--accent-obi-soft', palette.accentObiSoft);
  rootStyle.setProperty('--font-sans', FONT_SANS);
  rootStyle.setProperty('--font-mono', FONT_MONO);
  rootStyle.setProperty('--radius-sm', `${RADIUS_SM}px`);
  rootStyle.setProperty('--radius-md', `${RADIUS_MD}px`);
};
