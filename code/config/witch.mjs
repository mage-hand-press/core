import { CackleActivity } from "../documents/cackle-activity.mjs";

/**
 * Initialize Witch configuration changes.
 */
export function initialize() {
	Object.assign(CONFIG.DND5E.activityTypes, activityTypes);
	dnd5e.registry.spellLists.register(dnd5e.settings.rulesVersion === "legacy"
		? "Compendium.mage-hand-press-core.journal.JournalEntry.mhpWitch5e000000.JournalEntryPage.mhpWitchSpells00"
		: "Compendium.mage-hand-press-core.journal.JournalEntry.mhpWitch55e00000.JournalEntryPage.mhpWitchSpellLis"
	);

	if ( !game.settings.get("mage-hand-press-core", "witch").customization ) return;
	Object.assign(CONFIG.DND5E.featureTypes.class.subtypes, featureTypes.class);

	if ( dnd5e.settings.rulesVersion === "modern" ) {
		Object.assign(CONFIG.DND5E.itemProperties, itemPropertiesModern);
		validPropertiesModern.spell.forEach(p => CONFIG.DND5E.validProperties.spell.add(p));
	}
}

/* -------------------------------------------- */
/*  System Config Changes                       */
/* -------------------------------------------- */

/** @inheritDoc */
const activityTypes = {
	"mage-hand-press-core.cackle": {
		documentClass: CackleActivity,
		hidden: true
	}
};

/* -------------------------------------------- */

/** @inheritDoc */
const featureTypes = {
	class: {
		grandHex: "MageHandPress.Witch.GrandHex",
		hex: "MageHandPress.Witch.Hex",
		witchCurse: "MageHandPress.Witch.WitchCurse"
	}
};

/* -------------------------------------------- */

/** @inheritDoc */
const itemPropertiesModern = {
	hex: {
		label: "MageHandPress.Properties.Hex",
		abbreviation: "MageHandPress.Properties.HexAbbr",
		icon: "",
		isTag: true
	}
};

/* -------------------------------------------- */

/** @inheritDoc */
const validPropertiesModern = {
	spell: ["hex"]
};
