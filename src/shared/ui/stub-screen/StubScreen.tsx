import { Link, type Href } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface IStubLink {
	label: string;
	href: Href;
}

interface IStubScreenProps {
	title: string;
	description: string;
	links?: IStubLink[];
}

/** Временный экран: показывает название и ссылки на соседние экраны, пока настоящий не сделан. */
export function StubScreen({ title, description, links = [] }: IStubScreenProps) {
	return (
		<View style={styles.root}>
			<Text style={styles.title}>{title}</Text>
			<Text style={styles.description}>{description}</Text>
			{links.map((link) => (
				<Link key={link.label} href={link.href} asChild>
					<Pressable accessibilityRole='button' style={styles.button}>
						<Text style={styles.buttonText}>{link.label}</Text>
					</Pressable>
				</Link>
			))}
		</View>
	);
}

const styles = StyleSheet.create({
	root: {
		flex: 1,
		gap: 12,
		padding: 16,
		backgroundColor: '#f4f4f4',
	},
	title: {
		fontSize: 24,
		fontWeight: '900',
		textTransform: 'uppercase',
		color: '#000000',
	},
	description: {
		fontSize: 15,
		color: '#4d4d4d',
	},
	button: {
		minHeight: 48,
		justifyContent: 'center',
		paddingHorizontal: 16,
		borderRadius: 12,
		backgroundColor: '#4cc6f1',
	},
	buttonText: {
		fontSize: 15,
		fontWeight: '700',
		color: '#000000',
	},
});
