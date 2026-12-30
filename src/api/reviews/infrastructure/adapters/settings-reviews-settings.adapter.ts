import { Inject, Injectable } from '@nestjs/common'

import { type ISettingsReader, SETTINGS_READER } from '@api/settings/application'

@Injectable()
export class SettingsReviewsSettings {
  constructor(@Inject(SETTINGS_READER) private readonly settings: ISettingsReader) {}

  autoPublish(): boolean {
    return this.settings.getBoolean('reviews.autoPublish')
  }
}
