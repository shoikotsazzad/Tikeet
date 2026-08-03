import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Coupon, CouponDocument } from './coupon.schema';
import { CreateCouponDto } from './dto/create-coupon.dto';

@Injectable()
export class CouponsService {
  constructor(
    @InjectModel(Coupon.name)
    private readonly couponModel: Model<CouponDocument>,
  ) {}

  create(organizationId: string, dto: CreateCouponDto) {
    return this.couponModel.create({
      ...dto,
      code: dto.code.toUpperCase(),
      organization: organizationId,
    });
  }

  findByOrganization(organizationId: string) {
    return this.couponModel
      .find({ organization: organizationId })
      .sort({ createdAt: -1 });
  }

  async findByCode(code: string) {
    const coupon = await this.couponModel.findOne({
      code: code.toUpperCase(),
    });
    if (!coupon) throw new NotFoundException('Coupon not found');
    return coupon;
  }

  async remove(id: string, organizationId: string) {
    const result = await this.couponModel.findOneAndDelete({
      _id: id,
      organization: organizationId,
    });
    if (!result) throw new NotFoundException('Coupon not found');
    return { success: true };
  }
}
