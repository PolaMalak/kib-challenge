import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../entities/user.entity';
import { CreateUserDto, LoginDto } from '../dto/user.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(
    email: string,
    password: string,
  ): Promise<{
    id: string;
    email: string;
    username: string;
    firstName: string;
    lastName: string;
    role: string;
  } | null> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (user && (await bcrypt.compare(password, user.password))) {
      const result = {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      };
      return result;
    }
    return null;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) throw new BadRequestException('Invalid credentials');

    return {
      access_token: this.jwtService.sign({
        userId: user.id,
        email: user.email,
        role: user.role,
      }),
    };
  }

  async register(createUserDto: CreateUserDto): Promise<{
    id: string;
    email: string;
    username: string;
    firstName: string;
    lastName: string;
    role: string;
  }> {
    const {
      email,
      password: userPassword,
      username,
      firstName,
      lastName,
      role,
    } = createUserDto;

    const existingUser = await this.userRepository.findOne({
      where: [{ email }, { username }],
    });

    if (existingUser) {
      throw new UnauthorizedException(
        'User with this email or username already exists',
      );
    }

    const hashedPassword = await bcrypt.hash(userPassword, 10);

    const user = this.userRepository.create({
      email,
      password: hashedPassword,
      username,
      firstName,
      lastName,
      role,
    });

    await this.userRepository.save(user);

    const result = {
      id: user.id,
      email: user.email,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    };
    return result;
  }

  async getUserById(id: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { id } });
  }
}
