import { SETTING_GROUPS, type SettingView } from '../../domain'

export class SettingsPresenter {
  static groups(views: SettingView[]) {
    return {
      groups: SETTING_GROUPS.map((group) => ({
        group,
        items: views
          .filter((view) => view.group === group)
          .map((view) => ({
            key: view.key,
            type: view.type,
            min: view.min,
            max: view.max,
            decimals: view.decimals,
            default: view.default,
            override: view.override,
            effective: view.effective,
            source: view.source,
            public: view.public,
            updatedAt: view.updatedAt?.toISOString() ?? null,
            updatedBy: view.updatedBy,
          })),
      })).filter((entry) => entry.items.length > 0),
    }
  }
}
