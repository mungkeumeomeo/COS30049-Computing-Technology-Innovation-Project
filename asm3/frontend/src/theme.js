// Get theme colours from computed styles
const rootStyles = getComputedStyle(document.documentElement);

export const mainBackgroundColor = rootStyles.getPropertyValue('--main-bg-color');
export const themeRedColor = rootStyles.getPropertyValue('--theme-red-color');
export const chartOrangeColor = rootStyles.getPropertyValue('--chart-orange-color');
export const chartTealColor = rootStyles.getPropertyValue('--chart-teal-color');
export const chartBlueColor = rootStyles.getPropertyValue('--chart-blue-color');
export const chartGoldColor = rootStyles.getPropertyValue('--chart-gold-color');

export const chartFont = { family: 'Newsreader, Baskerville, serif' };