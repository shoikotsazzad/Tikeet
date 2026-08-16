import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Settings, SettingsDocument } from './settings.schema';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class SettingsService {
  constructor(
    @InjectModel(Settings.name)
    private readonly settingsModel: Model<SettingsDocument>,
  ) {}

  async get() {
    const settings = await this.settingsModel.findOneAndUpdate(
      {},
      { $setOnInsert: {} },
      { new: true, upsert: true },
    );
    return settings;
  }

  async update(dto: UpdateSettingsDto) {
    const settings = await this.settingsModel.findOneAndUpdate({}, dto, {
      new: true,
      upsert: true,
    });
    return settings;
  }
}
