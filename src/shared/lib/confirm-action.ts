import { Alert } from 'react-native';

import { i18n } from '@/shared/i18n';

interface IConfirmOptions {
	title: string;
	message: string;
	action: string;
	destructive?: boolean;
}

/** Показывает системное окно с кнопкой «Отмена» и действием; возвращает, согласился ли пользователь. */
export function confirmAction({ title, message, action, destructive = true }: IConfirmOptions): Promise<boolean> {
	return new Promise((resolve) => {
		Alert.alert(
			title,
			message,
			[
				{ text: i18n.t('common.cancel'), style: 'cancel', onPress: () => resolve(false) },
				{ text: action, style: destructive ? 'destructive' : 'default', onPress: () => resolve(true) },
			],
			{ cancelable: true, onDismiss: () => resolve(false) }
		);
	});
}
