// src/gifts/gifts.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GiftsService } from './gifts.service';
import { GiftsController } from './gifts.controller';
import { Gift } from './gift.entity';
import { UsersModule } from '../users/users.module';
@Module({
  imports: [TypeOrmModule.forFeature([Gift]), UsersModule],
  controllers: [GiftsController],
  providers: [GiftsService],
})
export class GiftsModule {}
