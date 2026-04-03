import { Controller } from '@nestjs/common';
import { GrpcMethod } from '@nestjs/microservices';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) { }

  @GrpcMethod('WalletService', 'CreateWallet')
  async createWallet(data: { userId: string }) {
    const wallet = await this.appService.createWallet(data.userId);
    return { ...wallet, createdAt: wallet.createdAt.toISOString() };
  }

  @GrpcMethod('WalletService', 'GetWallet')
  async getWallet(data: { userId: string }) {
    const wallet = await this.appService.getWallet(data.userId);
    return { ...wallet, createdAt: wallet.createdAt.toISOString() };
  }

  @GrpcMethod('WalletService', 'CreditWallet')
  async creditWallet(data: { userId: string; amount: number }) {
    const wallet = await this.appService.creditWallet(data.userId, data.amount);
    return { ...wallet, createdAt: wallet.createdAt.toISOString() };
  }

  @GrpcMethod('WalletService', 'DebitWallet')
  async debitWallet(data: { userId: string; amount: number }) {
    const wallet = await this.appService.debitWallet(data.userId, data.amount);
    return { ...wallet, createdAt: wallet.createdAt.toISOString() };
  }
}