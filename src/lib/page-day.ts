import { keepUntilMidnight, todayInOsaka } from "./format";

/** A view and its layout must agree even if their database reads span midnight. */
export function pageDay(locals: Pick<App.Locals, "scheduleDay">, now?: Date) {
	return (locals.scheduleDay ??= todayInOsaka(now));
}

/** Only whole seconds remaining when the completed HTML is ready to store. */
export function pageLifetime(day: string, now = new Date()) {
	if (todayInOsaka(now) !== day) return 0;
	return keepUntilMidnight(now).maxAge - Math.ceil(now.getMilliseconds() / 1000);
}
