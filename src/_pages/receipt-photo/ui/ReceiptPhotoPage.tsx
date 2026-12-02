import { useTranslation } from '@/shared/i18n';
import { StubScreen } from '@/shared/ui/stub-screen';

export function ReceiptPhotoPage() {
	const { t } = useTranslation();

	return <StubScreen description={t('receiptPhoto.stub')} />;
}
