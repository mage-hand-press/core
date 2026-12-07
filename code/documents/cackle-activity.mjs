const CACKLE_UPDATES = Symbol("cackleUpdates");

/**
 * Activity that extends the duration if existing Hexes by a round.
 */
export class CackleActivity extends dnd5e.documents.activity.ActivityMixin(dnd5e.dataModels.activity.BaseActivityData) {
	/* -------------------------------------------- */
	/*  Model Configuration                         */
	/* -------------------------------------------- */

	/** @inheritDoc */
	static metadata = Object.freeze(
		foundry.utils.mergeObject(super.metadata, {
			type: "mage-hand-press-core.cackle",
			img: "modules/mage-hand-press-core/assets/svg/cackle.svg",
			title: "MageHandPress.Witch.Cackle.Title",
			hint: "MageHandPress.Witch.Cackle.Hint"
		}, { inplace: false })
	);

	/* -------------------------------------------- */
	/*  Activation                                  */
	/* -------------------------------------------- */

	/** @inheritDoc */
	async _prepareUsageUpdates(config, options={}) {
		const updates = await super._prepareUsageUpdates(config, options);
		if ( (updates === false) || Array.isArray(updates) ) return updates;

		const effects = this.actor.concentration.effects
			.filter(e => CackleActivity.isHex(e) && e.active)
			.reduce((arr, e) => {
				arr.push(e, ...dnd5e.registry.dependents.get(e));
				return arr;
			}, [])
			.filter(e => ((e.duration.expiry in CONFIG.DND5E.pseudoExpiryEvents) || (e.duration.units === "round"))
				&& (e.start.round < game.combat.round));

		for ( const effect of effects ) {
			await effect.update({ "start.round": effect.start.round + 1 });
		}

		updates[CACKLE_UPDATES] = effects;
		return updates;
	}

	/* -------------------------------------------- */

	/** @inheritDoc */
	async _finalizeMessageConfig(usageConfig, messageConfig, results) {
		await super._finalizeMessageConfig(usageConfig, messageConfig, results);
		if ( !results.updates?.[CACKLE_UPDATES]?.length ) return;

		const flag = results.updates[CACKLE_UPDATES].map(e =>
			({ name: e.name, img: e.img, type: e.type, uuid: e.uuid })
		);
		foundry.utils.setProperty(messageConfig.data, "flags.mage-hand-press-core.effects", flag);
	}

	/* -------------------------------------------- */

	/** @override */
	onRenderChatCard(message, element) {
		const effects = foundry.utils.getProperty(message, "flags.mage-hand-press-core.effects");
		if ( !effects?.length ) return;

		const card = element.querySelector(".chat-card");
		const row = document.createElement("section");
		row.classList.add("icon-row");
		row.innerHTML = `
			<i class="fa-fw fa-solid fa-broom" aria-label="${_loc("MageHandPress.Witch.Cackle.ExtendedEffects")}"></i>
			<ul class="pills unlist"></ul>
		`;
		const pills = row.querySelector(".pills");
		for ( const effect of effects ) {
			const pill = document.createElement("li");
			pill.classList.add("pill", "transparent");
			pill.innerHTML = '<span class="label"></span>';
			pill.querySelector("span").innerText = effect.name;
			pills.append(pill);
		}
		card.append(row);
	}

	/* -------------------------------------------- */
	/*  Helpers                                     */
	/* -------------------------------------------- */

	/**
	 * Determine if an Active Effect is applied by a Hex.
	 * @param {ActiveEffect} effect
	 * @returns {boolean}
	 */
	static isHex(effect) {
		const item = fromUuidSync(effect.origin, { strict: false });
		if ( !item ) return false;

		return dnd5e.settings.rulesVersion === "modern"
			? (item.type === "spell") && item.system.properties.has("hex")
			: (item.type === "feat") && (item.system.type.value === "class") && (item.system.type.subtype === "hex");
	}
}
