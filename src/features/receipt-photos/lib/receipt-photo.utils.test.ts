import { findOrphanedPhotoIds } from './receipt-photo.utils';

describe('findOrphanedPhotoIds', () => {
	it('не считает осиротевшим платёж, который есть только в архиве', () => {
		expect(findOrphanedPhotoIds(['p1'], [], [{ id: 'p1' }])).toEqual([]);
	});

	it('считает осиротевшим платёж, которого нет ни в одном списке', () => {
		expect(findOrphanedPhotoIds(['p1', 'p2'], [{ id: 'p2' }], [])).toEqual(['p1']);
	});

	it('при пустых списках платежей все фото осиротели, а без фото ничего нет', () => {
		expect(findOrphanedPhotoIds(['p1'], [], [])).toEqual(['p1']);
		expect(findOrphanedPhotoIds([], [], [])).toEqual([]);
	});
});
