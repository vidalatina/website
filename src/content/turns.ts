/**
 * Who may render a page right now.
 *
 * The site's content is one set of objects shared by every request (see sync.ts). An editor's page in edit
 * mode is rendered with the unpublished drafts written into them, and a render stops at every read of the
 * database, where another request carries on. A visitor's page rendered across such a stop would pick up
 * the drafts, and Cloudflare would keep that page for a day. So an editor's page is rendered alone:
 * visitors' pages share the content with each other, never with it.
 *
 * Waiting is a short sleep and another look, not a promise another request resolves: on Workers a request
 * that is cancelled (the visitor closed the tab) never runs its `finally`, and the request it should have
 * woken would wait for ever. For the same reason a turn runs out by itself after `lease` milliseconds.
 */
export function createTurns({ lease = 15_000, pause = 20, now = () => Date.now() } = {}) {
	/** When each turn in progress runs out. */
	const shared = new Set<{ until: number }>();
	let alone: { until: number } | undefined;
	/** An editor's page is waiting: visitors' pages that arrive now let it go first. */
	let asked: { until: number } | undefined;

	const tidy = () => {
		const time = now();
		for (const turn of shared) if (turn.until <= time) shared.delete(turn);
		if (alone && alone.until <= time) alone = undefined;
		if (asked && asked.until <= time) asked = undefined;
	};
	const sleep = () => new Promise<void>((resolve) => setTimeout(resolve, pause));

	return {
		/** A visitor's page: with other visitors' pages, not while an editor's is rendered or waiting. */
		async together<T>(work: () => Promise<T>): Promise<T> {
			for (tidy(); alone || asked; tidy()) await sleep();
			const turn = { until: now() + lease };
			shared.add(turn);
			try {
				return await work();
			} finally {
				shared.delete(turn);
			}
		},
		/** An editor's page with the drafts: once no other page is being rendered, and nothing beside it. */
		async alone<T>(work: () => Promise<T>): Promise<T> {
			const mine = { until: now() + lease };
			for (tidy(); alone || shared.size || (asked && asked !== mine); tidy()) {
				asked ??= mine;
				await sleep();
			}
			if (asked === mine) asked = undefined;
			const turn = { until: now() + lease };
			alone = turn;
			try {
				return await work();
			} finally {
				if (alone === turn) alone = undefined;
			}
		},
	};
}

/** The site's own: one per Worker, like the content it guards. */
export const turns = createTurns();
