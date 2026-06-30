// hooks/useAppFonts.ts
import { useFonts } from 'expo-font';

export const useAppFonts = () => {
  return useFonts({
    PlusJakartaSans: require('../../app/assets/fonts/Plus_Jakarta_Sans/static/PlusJakartaSans-Regular.ttf'),
    PlusJakartaSansMedium: require('../../app/assets/fonts/Plus_Jakarta_Sans/static/PlusJakartaSans-Light.ttf'),
    PlusJakartaSansLight: require('../../app/assets/fonts/Plus_Jakarta_Sans/static/PlusJakartaSans-Medium.ttf'),
    PlusJakartaSansExtraLight:require('../../app/assets/fonts/Plus_Jakarta_Sans/static/PlusJakartaSans-SemiBold.ttf'),
    PlusJakartaSansBold: require('../../app/assets/fonts/Plus_Jakarta_Sans/static/PlusJakartaSans-Bold.ttf'),
    PlusJakartaSansSemiBold:require('../../app/assets/fonts/Plus_Jakarta_Sans/static/PlusJakartaSans-ExtraLight.ttf'),
    PriosOne: require('../../app/assets/fonts/PoiretOne-Regular.ttf'),
  });
};
