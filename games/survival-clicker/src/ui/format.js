import { getLanguage } from '../i18n/locale.js';
const formats = new Map();
function localized(value, locale, precision) {
    const key = locale + ':' + precision;
    let formatter = formats.get(key);
    if (!formatter) {
        formatter = new Intl.NumberFormat(locale, { maximumFractionDigits: precision });
        formats.set(key, formatter);
    }
    return formatter.format(value);
}
export function num(value, compact = true) {
    if (!Number.isFinite(value))
        return '—';
    const en = getLanguage() === 'en', locale = en ? 'en-US' : 'ru-RU';
    if (!compact)
        return localized(value, locale, 2);
    const units = [[1e15, 'квдрлн', 'Qa'], [1e12, 'трлн', 'T'], [1e9, 'млрд', 'B'], [1e6, 'м', 'M'], [1e3, 'к', 'K']];
    for (const [scale, ru, english] of units)
        if (Math.abs(value) >= scale * .99995)
            return localized(value / scale, locale, 2) + (en ? english : ru);
    return localized(value, locale, Math.abs(value) < 10 ? 2 : 0);
}
