import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service'; // Ensure path is correct
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async login(emailOrUsername: string, pass: string) {
    const user = await this.usersService.findOneByLogin(emailOrUsername);
    const isMatch = user ? await bcrypt.compare(pass, user.password) : false;

    if (!user || !isMatch) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // This data is encoded into the JWT
    const payload = {
      username: user.username,
      sub: user.id,
      role: user.role,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        username: user.username,
        email: user.email,
        role: user.role,
      },
    };
  }
}
