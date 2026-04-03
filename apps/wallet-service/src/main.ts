import * as dotenv from 'dotenv';

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { join } from 'path';

dotenv.config({ path: join(__dirname, '../../../.env') });

async function bootstrap() {
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(AppModule, {
    transport: Transport.GRPC,
    options: {
      package: 'wallet',
      protoPath: join(__dirname, '../../../packages/proto/wallet.proto'),
      url: 'localhost:50052',
    },
  });

  await app.listen();
  console.log('Wallet Microservice is listening via gRPC on localhost:50052');

}
bootstrap();