import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { User, UserRole } from './user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

describe('UsersService', () => {
  let service: UsersService;
  let repo: Repository<User>;

  // Mock repository implementation
  const mockUserRepo = {
    create: jest.fn().mockImplementation(dto => dto),
    save: jest.fn().mockImplementation(user => Promise.resolve({ id: 1, ...user })),
    findOne: jest.fn(),
    find: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepo,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repo = module.get<Repository<User>>(getRepositoryToken(User));
  });

  it('should hash the password when creating a user', async () => {
    const password = 'password123';
    const userData = { username: 'testuser', password, email: 'test@test.com' };

    const result = await service.create(userData as any);

    // Verify bcrypt was called
    expect(result.password).not.toBe(password);
    expect(result.password.length).toBeGreaterThan(20); // Bcrypt hashes are long
    expect(mockUserRepo.save).toHaveBeenCalled();
  });

  it('should throw an error if deducting more points than available', async () => {
    const user = { id: 1, points: 50 };
    mockUserRepo.findOne.mockResolvedValue(user);

    // Attempt to deduct 100 points from a user who has 50
    await expect(service.deductPoints(1, 100)).rejects.toThrow('Insufficient points');
  });
});
