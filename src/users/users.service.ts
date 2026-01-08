import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { UserRole } from './user.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  // Used by AuthService for Login
  async findOneByUsername(username: string): Promise<User | null> {
    return this.userRepo.findOne({ where: { username } });
  }

  // Basic CRUD for User Management
  async findAll() {
    return this.userRepo.find();
  }

  async findOne(id: number): Promise<User> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException(`User with ID ${id} not found`);
    const { password, ...result } = user;
    return result as User;
  }

  async findOneByLogin(emailOrUsername: string): Promise<User | null> {
    return this.userRepo.findOne({
      where: [{ email: emailOrUsername }, { username: emailOrUsername }],
    });
  }

  async create(userData: Partial<User>) {
    if (userData.password) {
      userData.password = await bcrypt.hash(userData.password, 10);
    }
    const newUser = this.userRepo.create(userData);
    return this.userRepo.save(newUser);
  }

  async update(id: number, updateData: Partial<User>) {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }
    Object.assign(user, updateData);
    return this.userRepo.save(user);
  }

  async remove(id: number) {
    const user = await this.findOne(id);
    return this.userRepo.remove(user);
  }

  async seedAdmin() {
    const existingAdmin = await this.userRepo.findOne({
      where: { username: 'admin' },
    });
    if (existingAdmin) {
      return { message: 'Admin already exists' };
    }

    const hashedPassword = await bcrypt.hash('admin123', 10);

    const admin = this.userRepo.create({
      email: 'test1@admin.com',
      username: 'admin',
      password: hashedPassword,
      role: UserRole.ADMIN,
    });

    await this.userRepo.save(admin);
    return { message: 'Admin created successfully' };
  }

  async addPoints(id: number, points: number): Promise<User> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    user.points += points;
    return this.userRepo.save(user);
  }

  async deductPoints(id: number, amount: number): Promise<void> {
    const user = await this.userRepo.findOne({ where: { id } });
    if (!user || user.points < amount) {
      throw new BadRequestException('Insufficient points');
    }

    user.points -= amount;
    await this.userRepo.save(user);
  }
}
