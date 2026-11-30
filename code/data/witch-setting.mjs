import BaseSettingData from "./base-setting.mjs";

const { BooleanField } = foundry.data.fields;

export default class WitchSettingData extends BaseSettingData {

	/** @override */
	static LOCALIZATION_PREFIXES = ["MageHandPress.Setting.Witch"];

	/* -------------------------------------------- */

	/** @override */
	static defineSchema() {
		return {
			customization: new BooleanField({ initial: true })
		};
	}
}
