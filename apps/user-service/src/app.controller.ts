import { Controller } from '@nestjs/common';
import { GrpcMethod, RpcException } from '@nestjs/microservices';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @GrpcMethod('UserService', 'CreateUser')
  async createUser(data: { email: string; name: string }) {
    try {
      const user = await this.appService.createUser(data);
      return {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt.toISOString(),
      };
    } catch (error) {
      // 1. Log the actual error so we can see what is REALLY failing
      console.error("ACTUAL ERROR:", error);

      // 2. Check if it's specifically a Prisma unique constraint violation
      if (error.code === 'P2002') {
        throw new RpcException({
          code: 6, // ALREADY_EXISTS
          message: 'User with this email already exists',
        });
      }

      // 3. If it's anything else, throw a generic internal error
      throw new RpcException({
        code: 13, // INTERNAL
        message: 'An internal error occurred while creating the user',
      });
    }
  }

  @GrpcMethod('UserService', 'GetUserById')
  async getUserById(data: { id: string }) {
    try {
      const user = await this.appService.getUserById(data.id);
      return {
        id: user.id,
        email: user.email,
        name: user.name,
        createdAt: user.createdAt.toISOString(),
      };
    } catch (error) {
      throw new RpcException({
        code: 5,
        message: 'User not found',
      });
    }
  }
}
