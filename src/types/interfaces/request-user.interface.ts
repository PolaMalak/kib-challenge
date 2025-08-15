import { Request as ExpressRequest } from 'express';
import { EUserRole } from '../../entities/user.entity';

export interface IRequestWithUser extends ExpressRequest {
  user: {
    userId: string;
    email: string;
    role: EUserRole;
  };
}
