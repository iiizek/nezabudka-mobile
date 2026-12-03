/** Фото чека платежа: файл на телефоне и время добавления в миллисекундах. */
export interface IReceiptPhoto {
	uri: string;
	addedAt: number;
}

/** Возвращает идентификаторы фото, чьих платежей нет ни среди активных, ни среди архивных. */
export function findOrphanedPhotoIds(
	photoIds: string[],
	payments: { id: string }[],
	archived: { id: string }[]
): string[] {
	const alive = new Set([...payments, ...archived].map((payment) => payment.id));

	return photoIds.filter((id) => !alive.has(id));
}
