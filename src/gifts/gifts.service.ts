import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Gift } from './gift.entity';
import { UsersService } from '../users/users.service';
import { User } from 'src/users/user.entity';

@Injectable()
export class GiftsService {
  constructor(
    @InjectRepository(Gift) private giftRepo: Repository<Gift>,
    private dataSource: DataSource,
    private usersService: UsersService,
  ) {}

  private calculateStars(sum: number, count: number): number {
    if (!count || count === 0) return 0;
    const average = sum / count;
    return Math.round(average * 2) / 2;
  }

  async findAll(
    page: number,
    limit: number,
    sortBy: string,
    sortOrder: 'ASC' | 'DESC',
  ) {
    const [items, total] = await this.giftRepo.findAndCount({
      take: limit,
      skip: (page - 1) * limit,
      order: { [sortBy]: sortOrder },
    });

    return items.map((gift) => ({
      ...gift,
      stars: this.calculateStars(gift.ratingSum, gift.reviewCount),
    }));
  }

  async findOne(id: number) {
    const gift = await this.giftRepo.findOneBy({ id });
    if (!gift) throw new NotFoundException();
    return {
      ...gift,
      stars: this.calculateStars(gift.ratingSum, gift.reviewCount),
    };
  }

  async create(dto: any) {
    return await this.giftRepo.save(dto);
  }

  async update(id: number, dto: any) {
    await this.giftRepo.update(id, dto);
    return this.findOne(id);
  }

  async partialUpdate(id: number, dto: any) {
    await this.giftRepo.update(id, dto);
    return this.findOne(id);
  }

  async remove(id: number) {
    return await this.giftRepo.delete(id);
  }

  async redeemGifts(userId: number, giftId: number, qty: number) {
    return await this.dataSource.transaction(async (manager) => {
      // 1. Get gift and user within the transaction
      const gift = await manager.findOne(Gift, { where: { id: giftId }, lock: { mode: 'pessimistic_write' } });
      const user = await manager.findOne(User, { where: { id: userId }, lock: { mode: 'pessimistic_write' } });

      if (!gift) throw new NotFoundException('Gift not found');
      if (!user) throw new NotFoundException('User not found');

      const totalCost = gift.points * qty;

      if (user.points < totalCost) throw new BadRequestException('Insufficient points');
      if (gift.stock < qty) throw new BadRequestException('Insufficient stock');

      user.points -= totalCost;
      gift.stock -= qty;

      // 3. Save both
      await manager.save(user);
      await manager.save(gift);

      return { message: 'Redemption successful' };
    });
  }

  async addRating(id: number, stars: number) {
    const gift = await this.giftRepo.findOneBy({ id });
    if (!gift) throw new NotFoundException();
    gift.ratingSum += stars;
    gift.reviewCount += 1;
    return await this.giftRepo.save(gift);
  }
}
