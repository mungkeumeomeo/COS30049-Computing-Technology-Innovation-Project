// Get theme colours from computed styles
const rootStyles = getComputedStyle(document.documentElement);

export const mainBackgroundColor = rootStyles.getPropertyValue('--main-bg-color');
export const lightBackgroundColor = rootStyles.getPropertyValue('--light-bg-color');

export const themeRedColor = rootStyles.getPropertyValue('--theme-red-color');
export const themeGreenColor = rootStyles.getPropertyValue('--theme-green-color');
export const chartOrangeColor = rootStyles.getPropertyValue('--chart-orange-color');
export const chartTealColor = rootStyles.getPropertyValue('--chart-teal-color');
export const chartBlueColor = rootStyles.getPropertyValue('--chart-blue-color');
export const chartGoldColor = rootStyles.getPropertyValue('--chart-gold-color');

export const headerFont = { family: 'UnifrakturMaguntia, Baskerville, serif' };
export const mainFont = { family: 'Newsreader, Baskerville, serif' };