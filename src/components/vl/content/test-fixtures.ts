import { page } from "vitest/browser";
import type { Photo } from "@/data/types";

const photo = (id: string, width: number, height: number, en: string, ja: string): Photo => ({
	id,
	src: `/photos/${id}.jpg`,
	width,
	height,
	alt: { en, ja },
});

export const photos = {
	dancing: photo("lenny-mio-salsa-studio", 1440, 959, "Lenny and Mio in a salsa pose in the mirrored studio", "鏡張りのスタジオでサルサのポーズをとるレニーとミオ"),
	room: photo("room-stage-red-curtain", 1999, 1332, "Performers in front of the red curtain at Open Stage", "赤いカーテンの前に並ぶオープンステージの出演者"),
	floor: photo("floor-social-bar", 1500, 2000, "Couples dancing on the wooden floor, the bar behind them", "木のフロアで踊るペアたちと奥のバーカウンター"),
	bar: photo("room-bar-counter", 1799, 1198, "The bar counter, warmly lit", "暖かな照明のバーカウンター"),
	lenny: photo("lenny-mio-w-osaka", 1440, 1788, "Lenny and Mio in a dance hold at W Osaka", "W大阪でホールドを組むレニーとミオ"),
	mio: photo("mio-grand-piano", 1333, 1777, "Mio playing the grand piano", "グランドピアノを弾くミオ"),
	samba: photo("stage-samba-show", 1279, 1600, "The samba show at the 24th anniversary party", "24周年パーティーのサンバショー"),
	wOsaka: photo("hotel-w-osaka-night", 2000, 1500, "The Living Room at W Osaka full of dancing couples", "大勢のペアが踊るW大阪のリビングルーム"),
	band: photo("stage-latin-flamenco-band", 1474, 1107, "A Latin and flamenco band on the stage", "ステージで演奏するラテン&フラメンコバンド"),
	curtain: photo("lenny-mio-bachata-red-curtain", 1125, 2000, "Lenny and Mio dancing bachata by the red curtain", "赤いカーテンの前でバチャータを踊るレニーとミオ"),
};

const out = "../../../../.screenshots/content";

/** Screenshot the rendered component at desktop and phone width. */
export async function shoot(name: string, element: Element) {
	for (const [width, height] of [
		[1280, 800],
		[390, 844],
	] as const) {
		await page.viewport(width, height);
		await settle();
		const full = Math.ceil(element.getBoundingClientRect().height + 48);
		if (full > height) await page.viewport(width, full);
		await settle();
		await page.screenshot({ path: `${out}/${name}-${width}.png`, element });
	}
	await page.viewport(1280, 800);
}

async function settle() {
	await new Promise((r) => setTimeout(r, 60));
	await Promise.all(document.getAnimations().map((a) => a.finished.catch(() => undefined)));
	await Promise.all([...document.images].map((img) => img.decode().catch(() => undefined)));
}

export const fullBleed = () => {
	document.body.style.padding = "0";
};
