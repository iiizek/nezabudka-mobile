import { useState } from 'react';
import { type NativeScrollEvent, type NativeSyntheticEvent, RefreshControl } from 'react-native';

type ScrollEvent = NativeSyntheticEvent<NativeScrollEvent>;

/** Возвращает свойства списка, который обновляется вытягиванием вниз, если уже стоит в самом верху. */
export function usePullToRefresh(onRefresh: () => void) {
	// Включённое обновление перехватывает движения у краёв: Android не растягивает список, а прокрутка до верха
	// неожиданно заканчивается обновлением. Поэтому в середине списка оно выключено.
	const [atTop, setAtTop] = useState(true);

	const handleScrollEnd = ({ nativeEvent }: ScrollEvent) => setAtTop(nativeEvent.contentOffset.y <= 0);

	return {
		refreshControl: <RefreshControl enabled={atTop} refreshing={false} onRefresh={onRefresh} />,
		onScroll: ({ nativeEvent }: ScrollEvent) => {
			if (nativeEvent.contentOffset.y > 0) setAtTop(false);
		},
		onScrollEndDrag: handleScrollEnd,
		onMomentumScrollEnd: handleScrollEnd,
	};
}
