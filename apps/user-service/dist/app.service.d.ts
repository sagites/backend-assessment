import { PrismaService } from './prisma.service';
export declare class AppService {
    private prisma;
    constructor(prisma: PrismaService);
    createUser(data: {
        email: string;
        name: string;
    }): Promise<{
        id: string;
        email: string;
        name: string;
        createdAt: Date;
    }>;
    getUserById(id: string): Promise<{
        id: string;
        email: string;
        name: string;
        createdAt: Date;
    }>;
}
