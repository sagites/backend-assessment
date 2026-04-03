import { Injectable, Inject, OnModuleInit } from '@nestjs/common';
import { RpcException } from '@nestjs/microservices';
import { PrismaService } from './prisma.service';
import { Observable, firstValueFrom } from 'rxjs';
import type { ClientGrpc } from '@nestjs/microservices';

interface UserService {
  getUserById(data: { id: string }): Observable<any>;
}

@Injectable()
export class AppService implements OnModuleInit {
  private userService: UserService;

  constructor(
    private prisma: PrismaService,
    @Inject('USER_PACKAGE') private client: ClientGrpc,
  ) { }

  onModuleInit() {
    this.userService = this.client.getService<UserService>('UserService');
  }

  async createWallet(userId: string) {
    try {
      await firstValueFrom(this.userService.getUserById({ id: userId }));
    } catch (error) {
      throw new RpcException({ code: 5, message: 'User not found. Cannot create wallet.' });
    }

    const existingWallet = await this.prisma.wallet.findUnique({ where: { userId } });
    if (existingWallet) {
      throw new RpcException({ code: 6, message: 'Wallet already exists for this user.' });
    }

    return this.prisma.wallet.create({ data: { userId } });
  }

  async getWallet(userId: string) {
    const wallet = await this.prisma.wallet.findUnique({ where: { userId } });
    if (!wallet) throw new RpcException({ code: 5, message: 'Wallet not found' });
    return wallet;
  }

  async creditWallet(userId: string, amount: number) {
    if (amount <= 0) throw new RpcException({ code: 3, message: 'Amount must be greater than 0' });

    return this.prisma.wallet.update({
      where: { userId },
      data: { balance: { increment: amount } },
    }).catch(() => {
      throw new RpcException({ code: 5, message: 'Wallet not found' });
    });
  }

  async debitWallet(userId: string, amount: number) {
    if (amount <= 0) throw new RpcException({ code: 3, message: 'Amount must be greater than 0' });

    return this.prisma.$transaction(async (tx) => {
      const wallet = await tx.wallet.findUnique({ where: { userId } });

      if (!wallet) {
        throw new RpcException({ code: 5, message: 'Wallet not found' });
      }
      if (wallet.balance < amount) {
        throw new RpcException({ code: 9, message: 'Insufficient balance' });
      }

      return tx.wallet.update({
        where: { userId },
        data: { balance: { decrement: amount } },
      });
    });
  }
}