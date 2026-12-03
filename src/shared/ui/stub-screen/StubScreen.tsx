import type { ReactNode } from 'react';
import { View } from 'react-native';
import { type Href, Link } from 'expo-router';

import { AppText } from '../app-text';
import { Button } from '../button';
import { Island } from '../island';
import { ScreenHeader } from '../screen-header';
import { createStyles } from '../theme';

interface IStubLink {
	label: string;
	href: Href;
}

interface IStubScreenProps {
	/** Заголовок экрана-вкладки; у экранов стека заголовок показывает шапка навигации. */
	title?: string;
	headerActions?: ReactNode;
	description: string;
	links?: IStubLink[];
	/** Дополнительное содержимое под ссылками, например временные образцы. */
	children?: ReactNode;
}

/** Временный экран: показывает назначение экрана и ссылки на соседние экраны, пока настоящий не сделан. */
export function StubScreen({ title, headerActions, description, links = [], children }: IStubScreenProps) {
	const styles = useStyles();

	return (
		<View style={styles.root}>
			{title && <ScreenHeader title={title} actions={headerActions} />}
			<Island>
				<AppText color='ink2'>{description}</AppText>
				{links.map((link) => (
					<Link key={link.label} href={link.href} asChild>
						<Button label={link.label} />
					</Link>
				))}
			</Island>
			{children}
		</View>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		flex: 1,
		gap: t.space.xs,
		padding: t.space.xs,
		backgroundColor: t.colors.canvas,
	},
}));
