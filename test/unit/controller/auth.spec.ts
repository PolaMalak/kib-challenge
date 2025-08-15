import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from '../../../src/auth/auth.controller';
import { AuthService } from '../../../src/auth/auth.service';
import { CreateUserDto, LoginDto } from '../../../src/dto/user.dto';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: jest.Mocked<AuthService>;

  beforeEach(async () => {
    const mockAuthService: Partial<jest.Mocked<AuthService>> = {
      register: jest.fn(),
      login: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get(AuthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should call authService.register with correct DTO', async () => {
      const dto: CreateUserDto = {
        email: 'testuser@email.com',
        username: 'usertest',
        password: 'pass123',
        firstName: 'test',
        lastName: 'user',
      };
      const expectedResult = {
        id: '1',
        email: 'testuser@email.com',
        username: 'usertest',
        firstName: 'test',
        lastName: 'user',
        role: 'user',
      };

      authService.register.mockResolvedValue(expectedResult);

      const result = await controller.register(dto);

      expect(authService.register).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expectedResult);
    });
  });

  describe('login', () => {
    it('should call authService.login with correct DTO', async () => {
      const dto: LoginDto = {
        email: 'testuser@email.com',
        password: 'pass123',
      };
      const expectedResult = { access_token: 'jwt.token.here' };

      authService.login.mockResolvedValue(expectedResult);

      const result = await controller.login(dto);

      expect(authService.login).toHaveBeenCalledWith(dto);
      expect(result).toEqual(expectedResult);
    });
  });
});
