import { BadRequestException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { AuthService } from '../../../src/auth/auth.service';
import { User } from '../../../src/entities/user.entity';
import { CreateUserDto, LoginDto } from '../../../src/dto/user.dto';

jest.mock('bcryptjs');

describe('AuthService', () => {
  let service: AuthService;
  let userRepository: jest.Mocked<Repository<User>>;
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(() => {
    userRepository = {
      findOne: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    } as unknown as jest.Mocked<Repository<User>>;

    jwtService = {
      sign: jest.fn(),
    } as unknown as jest.Mocked<JwtService>;

    service = new AuthService(userRepository, jwtService);
    jest.clearAllMocks();
  });

  describe('validateUser', () => {
    it('should return user without password if credentials are valid', async () => {
      const mockUser = {
        id: '1',
        email: 'test@example.com',
        username: 'testuser',
        firstName: 'John',
        lastName: 'Doe',
        role: 'user',
        password: 'hashedPassword',
      } as User;

      userRepository.findOne.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.validateUser('test@example.com', 'password');

      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });
      expect(bcrypt.compare).toHaveBeenCalledWith('password', 'hashedPassword');
      expect(result).toEqual({
        id: '1',
        email: 'test@example.com',
        username: 'testuser',
        firstName: 'John',
        lastName: 'Doe',
        role: 'user',
      });
    });

    it('should return null if user not found', async () => {
      userRepository.findOne.mockResolvedValue(null);

      const result = await service.validateUser(
        'notfound@example.com',
        'password',
      );

      expect(result).toBeNull();
    });

    it('should return null if password does not match', async () => {
      userRepository.findOne.mockResolvedValue({
        password: 'hashedPassword',
      } as User);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const result = await service.validateUser(
        'test@example.com',
        'wrongPassword',
      );

      expect(result).toBeNull();
    });
  });

  describe('login', () => {
    it('should return access token for valid credentials', async () => {
      const loginDto: LoginDto = {
        email: 'test@example.com',
        password: 'password',
      };
      const mockUser = {
        id: '1',
        email: 'test@example.com',
        username: 'testuser',
        firstName: 'John',
        lastName: 'Doe',
        role: 'user',
      };

      jest.spyOn(service, 'validateUser').mockResolvedValue(mockUser);
      jwtService.sign.mockReturnValue('mockToken');

      const result = await service.login(loginDto);

      expect(service.validateUser).toHaveBeenCalledWith(
        'test@example.com',
        'password',
      );
      expect(jwtService.sign).toHaveBeenCalledWith({
        userId: '1',
        email: 'test@example.com',
        role: 'user',
      });
      expect(result).toEqual({ access_token: 'mockToken' });
    });

    it('should throw BadRequestException if credentials are invalid', async () => {
      const loginDto: LoginDto = {
        email: 'wrong@example.com',
        password: 'password',
      };
      jest.spyOn(service, 'validateUser').mockResolvedValue(null);

      await expect(service.login(loginDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('register', () => {
    it('should create a new user if email and username are unique', async () => {
      const createUserDto: CreateUserDto = {
        email: 'new@example.com',
        password: 'password',
        username: 'newuser',
        firstName: 'Jane',
        lastName: 'Doe',
        role: 'user',
      };

      userRepository.findOne.mockResolvedValue(null);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword');

      const mockCreatedUser = {
        ...createUserDto,
        id: '1',
        password: 'hashedPassword',
      } as User;

      userRepository.create.mockReturnValue(mockCreatedUser);
      userRepository.save.mockResolvedValue(mockCreatedUser);

      const result = await service.register(createUserDto);

      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: [{ email: 'new@example.com' }, { username: 'newuser' }],
      });
      expect(bcrypt.hash).toHaveBeenCalledWith('password', 10);
      expect(userRepository.create).toHaveBeenCalledWith({
        email: 'new@example.com',
        password: 'hashedPassword',
        username: 'newuser',
        firstName: 'Jane',
        lastName: 'Doe',
        role: 'user',
      });
      expect(userRepository.save).toHaveBeenCalledWith(mockCreatedUser);
      expect(result).toEqual({
        id: '1',
        email: 'new@example.com',
        username: 'newuser',
        firstName: 'Jane',
        lastName: 'Doe',
        role: 'user',
      });
    });

    it('should throw UnauthorizedException if user already exists', async () => {
      userRepository.findOne.mockResolvedValue({ id: '1' } as User);

      const createUserDto = {
        email: 'test@example.com',
        password: 'password',
        username: 'existinguser',
        firstName: 'John',
        lastName: 'Doe',
        role: 'user',
      } as CreateUserDto;

      await expect(service.register(createUserDto)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });

  describe('getUserById', () => {
    it('should return user if found', async () => {
      const mockUser = { id: '1', email: 'test@example.com' } as User;
      userRepository.findOne.mockResolvedValue(mockUser);

      const result = await service.getUserById('1');

      expect(userRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
      });
      expect(result).toEqual(mockUser);
    });

    it('should return null if not found', async () => {
      userRepository.findOne.mockResolvedValue(null);

      const result = await service.getUserById('2');

      expect(result).toBeNull();
    });
  });
});
