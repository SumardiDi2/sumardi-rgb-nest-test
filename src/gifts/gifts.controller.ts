import {
  Controller,
  Get,
  Post,
  Patch,
  Put,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
  SetMetadata,
} from '@nestjs/common';
import { GiftsService } from './gifts.service';
import { RolesGuard } from '../auth/roles.guard';
import { AuthGuard } from '@nestjs/passport';

@Controller('gifts')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class GiftsController {
  constructor(private readonly giftsService: GiftsService) {}

  @Get()
  @SetMetadata('roles', ['user', 'admin'])
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('sortBy') sortBy: string = 'createdAt',
    @Query('sortOrder') sortOrder: 'ASC' | 'DESC' = 'DESC',
  ) {
    return this.giftsService.findAll(page, limit, sortBy, sortOrder);
  }

  @Get(':id')
  @SetMetadata('roles', ['user', 'admin'])
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.giftsService.findOne(id);
  }

  @Post()
  @SetMetadata('roles', ['admin'])
  async create(@Body() createGiftDto: any) {
    return this.giftsService.create(createGiftDto);
  }

  @Put(':id')
  @SetMetadata('roles', ['admin'])
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateGiftDto: any,
  ) {
    return this.giftsService.update(id, updateGiftDto);
  }

  @Patch(':id')
  @SetMetadata('roles', ['admin'])
  async partialUpdate(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateAttr: any,
  ) {
    return this.giftsService.partialUpdate(id, updateAttr);
  }

  @Delete(':id')
  @SetMetadata('roles', ['admin'])
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.giftsService.remove(id);
  }

  @Post(':id/redeem')
  @SetMetadata('roles', ['admin', 'user'])
  async redeem(
    @Param('id', ParseIntPipe) id: number, // The gift ID from URL
    @Body() body: { userId: number; qty: number }, // The user ID and qty from Body
  ) {
    // Pass all 3 required arguments to the service
    return this.giftsService.redeemGifts(body.userId, id, body.qty);
  }

  @Post(':id/rating')
  @SetMetadata('roles', ['admin', 'user'])
  async rate(
    @Param('id', ParseIntPipe) id: number,
    @Body('stars') stars: number,
  ) {
    return this.giftsService.addRating(id, stars);
  }
}
