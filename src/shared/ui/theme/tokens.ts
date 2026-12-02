import type { TextStyle } from 'react-native';

const lightColors = {
	canvas: '#f4f4f4',
	island: '#ffffff',
	raised: '#ffffff',
	inset: '#f4f4f4',
	hover: '#efefef',
	segTrack: 'rgba(0, 0, 0, 0.08)',
	segActive: '#ffffff',
	line: 'rgba(0, 0, 0, 0.08)',
	lineStrong: 'rgba(0, 0, 0, 0.16)',
	ink: '#000000',
	ink2: '#4d4d4d',
	ink3: '#6b6b6b',
	ink4: '#a6a6a6',
	primary: '#4cc6f1',
	onPrimary: '#000000',
	accentSoft: '#d2f3ff',
	onAccentSoft: '#000000',
	focus: '#006e8c',
	navActive: '#000000',
	onNavActive: '#ffffff',
	paid: '#1f9d55',
	onPaid: '#ffffff',
	paidInk: '#177a41',
	soon: '#ffc21a',
	onSoon: '#000000',
	soonInk: '#8a6100',
	overdue: '#e5383b',
	onOverdue: '#ffffff',
	overdueInk: '#c11f25',
	later: '#d6d6d6',
	onLater: '#000000',
	tooltip: '#182d48',
	onTooltip: '#ffffff',
	scrim: 'rgba(0, 0, 0, 0.4)',
	heroStart: '#4cc6f1',
	heroMid: '#81dcff',
	heroEnd: '#d2f3ff',
	heroInk: '#000000',
	heroInk2: 'rgba(0, 0, 0, 0.66)',
};

/** Цветовые роли схемы оформления; у светлой и тёмной схем один и тот же набор ролей. */
export type ThemeColors = typeof lightColors;

const darkColors: ThemeColors = {
	canvas: '#232323',
	island: '#0d0d0d',
	raised: '#262626',
	inset: '#000000',
	hover: '#262626',
	segTrack: 'rgba(0, 0, 0, 0.35)',
	segActive: '#333333',
	line: 'rgba(255, 255, 255, 0.08)',
	lineStrong: 'rgba(255, 255, 255, 0.16)',
	ink: '#f4f4f4',
	ink2: '#bdbdbd',
	ink3: '#8f8f8f',
	ink4: '#5c5c5c',
	primary: '#4cc6f1',
	onPrimary: '#000000',
	accentSoft: '#10303b',
	onAccentSoft: '#4cc6f1',
	focus: '#4cc6f1',
	navActive: '#f4f4f4',
	onNavActive: '#000000',
	paid: '#3cc273',
	onPaid: '#000000',
	paidInk: '#5ed48c',
	soon: '#ffc94a',
	onSoon: '#000000',
	soonInk: '#ffd36b',
	overdue: '#ff5a5f',
	onOverdue: '#000000',
	overdueInk: '#ff7a7e',
	later: '#3a3a3a',
	onLater: '#f4f4f4',
	tooltip: '#182d48',
	onTooltip: '#ffffff',
	scrim: 'rgba(0, 0, 0, 0.6)',
	heroStart: '#025066',
	heroMid: '#10303b',
	heroEnd: '#0d0d0d',
	heroInk: '#f4f4f4',
	heroInk2: 'rgba(244, 244, 244, 0.72)',
};

const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };

const radius = { field: 9, button: 12, island: 14, sheet: 18 };

const opacity = { pressed: 0.85 };

/** Толщина обводок: `ring` у поля и фокуса, `card` у карточки платежа. */
const border = { ring: 2, card: 1.5 };

/** Длительности анимаций в миллисекундах. */
const duration = { fast: 150, base: 300, slow: 700 };

const size = {
	chartBar: 112,
	touch: 44,
	field: 48,
	button: 50,
	icon: 24,
	iconSmall: 16,
	iconStroke: 1.75,
	header: 56,
	tab: 56,
};

/** Семейства шрифтов по начертаниям: Android не выбирает начертание подключённого шрифта по `fontWeight`. */
export const fontFamily = {
	exo700: 'Exo2_700Bold',
	exo800: 'Exo2_800ExtraBold',
	exo900: 'Exo2_900Black',
	inter400: 'Inter_400Regular',
	inter500: 'Inter_500Medium',
	inter600: 'Inter_600SemiBold',
	inter700: 'Inter_700Bold',
};

const typography = {
	screenTitle: {
		fontFamily: fontFamily.exo900,
		fontSize: 24,
		lineHeight: 30,
		letterSpacing: 0.24,
		textTransform: 'uppercase',
	},
	headerTitle: { fontFamily: fontFamily.exo800, fontSize: 18 },
	body: { fontFamily: fontFamily.inter400, fontSize: 15, lineHeight: 21 },
	button: { fontFamily: fontFamily.inter700, fontSize: 15, lineHeight: 20 },
	cardTitle: { fontFamily: fontFamily.inter600, fontSize: 15, lineHeight: 21 },
	heroAmount: { fontFamily: fontFamily.exo800, fontSize: 30, lineHeight: 34, fontVariant: ['tabular-nums'] },
	amount: { fontFamily: fontFamily.exo700, fontSize: 18, lineHeight: 24, fontVariant: ['tabular-nums'] },
	caption: { fontFamily: fontFamily.inter400, fontSize: 13, lineHeight: 18, fontVariant: ['tabular-nums'] },
	captionBold: { fontFamily: fontFamily.inter700, fontSize: 13, lineHeight: 18, fontVariant: ['tabular-nums'] },
	label: { fontFamily: fontFamily.inter600, fontSize: 13, lineHeight: 18 },
	tabLabel: { fontFamily: fontFamily.inter600, fontSize: 12, lineHeight: 16 },
} satisfies Record<string, TextStyle>;

/** Роли типографики, которые можно передать в `AppText`. */
export type TypographyVariant = keyof typeof typography;

const shared = { space, radius, size, opacity, border, duration, typography };

/** Значения оформления одной схемы: цвета, отступы, радиусы, размеры и типографика. */
export interface Theme {
	scheme: 'light' | 'dark';
	colors: ThemeColors;
	space: typeof space;
	radius: typeof radius;
	size: typeof size;
	opacity: typeof opacity;
	border: typeof border;
	duration: typeof duration;
	typography: typeof typography;
}

export const lightTheme: Theme = { scheme: 'light', colors: lightColors, ...shared };

export const darkTheme: Theme = { scheme: 'dark', colors: darkColors, ...shared };
