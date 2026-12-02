import IconAlertCircle from '@tabler/icons-react-native/IconAlertCircle';
import IconEye from '@tabler/icons-react-native/IconEye';
import IconEyeOff from '@tabler/icons-react-native/IconEyeOff';
import { useState } from 'react';
import { Controller } from 'react-hook-form';
import { KeyboardAvoidingView, ScrollView, View } from 'react-native';

import { useTranslation } from '@/shared/i18n';
import { AppText } from '@/shared/ui/app-text';
import { Button } from '@/shared/ui/button';
import { Icon } from '@/shared/ui/icons';
import { IconButton } from '@/shared/ui/icon-button';
import { Island } from '@/shared/ui/island';
import { SegmentedControl, type ISegmentOption } from '@/shared/ui/segmented-control';
import { TextField } from '@/shared/ui/text-field';
import { createStyles, useTheme } from '@/shared/ui/theme';

import { useLoginForm, type AuthMode } from '../lib/hooks/useLoginForm.hook';

/** Форма входа и регистрации: переключатель режима, поля, ошибка сервера и кнопка отправки. */
export function LoginForm() {
	const theme = useTheme();
	const styles = useStyles();
	const { t } = useTranslation();
	const modeOptions: ISegmentOption<AuthMode>[] = [
		{ value: 'signIn', label: t('login.signIn') },
		{ value: 'signUp', label: t('login.signUp') },
	];
	const errorText = (message: string | undefined) => (message ? t(message) : undefined);
	const [passwordVisible, setPasswordVisible] = useState(false);
	const { control, setFocus, mode, setMode, pending, serverError, submit } = useLoginForm();

	return (
		<KeyboardAvoidingView behavior='padding' style={styles.root}>
			<ScrollView keyboardShouldPersistTaps='handled' contentContainerStyle={styles.content}>
				<Island style={styles.island}>
					<SegmentedControl label={t('login.mode')} options={modeOptions} value={mode} onChange={setMode} />
					<Controller
						control={control}
						name='email'
						render={({ field, fieldState }) => (
							<TextField
								label={t('login.email')}
								value={field.value}
								onChangeText={field.onChange}
								onBlur={field.onBlur}
								error={errorText(fieldState.error?.message)}
								keyboardType='email-address'
								autoCapitalize='none'
								autoCorrect={false}
								autoComplete='email'
								returnKeyType='next'
								submitBehavior='submit'
								onSubmitEditing={() => setFocus('password')}
							/>
						)}
					/>
					<Controller
						control={control}
						name='password'
						render={({ field, fieldState }) => (
							<TextField
								ref={field.ref}
								label={t('login.password')}
								value={field.value}
								onChangeText={field.onChange}
								onBlur={field.onBlur}
								error={errorText(fieldState.error?.message)}
								secureTextEntry={!passwordVisible}
								autoCapitalize='none'
								autoCorrect={false}
								autoComplete={mode === 'signIn' ? 'current-password' : 'new-password'}
								returnKeyType='done'
								onSubmitEditing={submit}
								accessory={
									<IconButton
										icon={passwordVisible ? IconEyeOff : IconEye}
										accessibilityLabel={
											passwordVisible ? t('login.hidePassword') : t('login.showPassword')
										}
										onPress={() => setPasswordVisible((visible) => !visible)}
									/>
								}
							/>
						)}
					/>
					{serverError && (
						<View role='alert' style={styles.error}>
							<Icon icon={IconAlertCircle} color={theme.colors.overdueInk} size={theme.size.iconSmall} />
							<AppText variant='caption' color='overdueInk' style={styles.errorText}>
								{serverError}
							</AppText>
						</View>
					)}
					<Button
						label={mode === 'signIn' ? t('login.submitSignIn') : t('login.submitSignUp')}
						loading={pending}
						onPress={submit}
					/>
					<AppText variant='caption' color='ink3' style={styles.hint}>
						{t('login.hint')}
					</AppText>
				</Island>
			</ScrollView>
		</KeyboardAvoidingView>
	);
}

const useStyles = createStyles((t) => ({
	root: {
		flex: 1,
		backgroundColor: t.colors.canvas,
	},
	content: {
		padding: t.space.xs,
	},
	island: {
		gap: t.space.lg,
	},
	error: {
		flexDirection: 'row',
		alignItems: 'center',
		gap: t.space.xs,
	},
	errorText: {
		flex: 1,
	},
	hint: {
		textAlign: 'center',
	},
}));
