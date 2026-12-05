import { theme as antdTheme, type ThemeConfig } from 'antd';

import type { Theme } from '@/shared/lib/theme';

const FONT_SANS = "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
const FONT_MONO = "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";

const LIGHT_THEME: ThemeConfig = {
  algorithm: antdTheme.defaultAlgorithm,
  token: {
    colorPrimary: '#c23b2b',
    colorPrimaryHover: '#96291c',
    colorPrimaryActive: '#96291c',
    colorLink: '#c23b2b',
    colorLinkHover: '#96291c',
    colorLinkActive: '#96291c',
    colorBgBase: '#f6f1e7',
    colorBgContainer: '#fcf9f2',
    colorBgElevated: '#ffffff',
    colorBgLayout: '#f6f1e7',
    colorText: '#1a1714',
    colorTextSecondary: '#5c5449',
    colorTextTertiary: '#7c7264',
    colorBorder: '#e0d6c5',
    colorBorderSecondary: '#e0d6c5',
    fontFamily: FONT_SANS,
    fontFamilyCode: FONT_MONO,
    borderRadius: 6,
    borderRadiusLG: 10,
    borderRadiusSM: 6,
    controlHeight: 34,
  },
  components: {
    Button: {
      defaultBg: '#ffffff',
      defaultColor: '#1a1714',
      defaultBorderColor: '#e0d6c5',
      defaultHoverBorderColor: '#c9bca7',
      defaultHoverColor: '#1a1714',
      defaultHoverBg: '#f3ecdf',
    },
    Drawer: {
      colorBgElevated: '#fcf9f2',
    },
    Input: {
      colorBgContainer: '#ffffff',
      hoverBorderColor: '#c9bca7',
      activeBorderColor: '#c23b2b',
    },
    Popover: {
      colorBgElevated: '#ffffff',
    },
    Segmented: {
      trackBg: '#efe8da',
      trackPadding: 3,
      itemSelectedBg: '#ffffff',
      itemColor: '#5c5449',
      itemHoverColor: '#1a1714',
      itemSelectedColor: '#1a1714',
    },
    Select: {
      colorBgContainer: '#ffffff',
      colorBgElevated: '#ffffff',
      optionSelectedBg: '#faeae7',
      optionSelectedColor: '#c23b2b',
      hoverBorderColor: '#c9bca7',
    },
    Tag: {
      defaultBg: '#ffffff',
      defaultColor: '#1a1714',
    },
  },
};

const DARK_THEME: ThemeConfig = {
  algorithm: antdTheme.darkAlgorithm,
  token: {
    colorPrimary: '#e05a47',
    colorPrimaryHover: '#f07665',
    colorPrimaryActive: '#f07665',
    colorLink: '#e05a47',
    colorLinkHover: '#f07665',
    colorLinkActive: '#f07665',
    colorBgBase: '#141210',
    colorBgContainer: '#1d1a16',
    colorBgElevated: '#25211c',
    colorBgLayout: '#141210',
    colorText: '#f2ebe0',
    colorTextSecondary: '#c5baa9',
    colorTextTertiary: '#988d7e',
    colorBorder: '#312b24',
    colorBorderSecondary: '#312b24',
    fontFamily: FONT_SANS,
    fontFamilyCode: FONT_MONO,
    borderRadius: 6,
    borderRadiusLG: 10,
    borderRadiusSM: 6,
    controlHeight: 34,
  },
  components: {
    Button: {
      defaultBg: '#25211c',
      defaultColor: '#f2ebe0',
      defaultBorderColor: '#312b24',
      defaultHoverBorderColor: '#4a4237',
      defaultHoverColor: '#f2ebe0',
      defaultHoverBg: '#302a23',
    },
    Drawer: {
      colorBgElevated: '#1d1a16',
    },
    Input: {
      colorBgContainer: '#25211c',
      hoverBorderColor: '#4a4237',
      activeBorderColor: '#e05a47',
    },
    Popover: {
      colorBgElevated: '#25211c',
    },
    Segmented: {
      trackBg: '#141210',
      trackPadding: 3,
      itemSelectedBg: '#302a23',
      itemColor: '#c5baa9',
      itemHoverColor: '#f2ebe0',
      itemSelectedColor: '#f2ebe0',
    },
    Select: {
      colorBgContainer: '#25211c',
      colorBgElevated: '#25211c',
      optionSelectedBg: '#361d19',
      optionSelectedColor: '#e05a47',
      hoverBorderColor: '#4a4237',
    },
    Tag: {
      defaultBg: '#25211c',
      defaultColor: '#f2ebe0',
    },
  },
};

export const getAntdTheme = (mode: Theme): ThemeConfig =>
  mode === 'dark' ? DARK_THEME : LIGHT_THEME;
