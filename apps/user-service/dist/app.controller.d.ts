import { AppService } from './app.service';
export declare class AppController {
    private readonly appService;
    constructor(appService: AppService);
    createUser(data: {
        email: string;
        name: string;
    }): Promise<{
        id: string;
        email: string;
        name: string;
        createdAt: string;
    }>;
    getUserById(data: {
        id: string;
    }): Promise<{
        id: string;
        email: string;
        name: string;
        createdAt: string;
    }>;
}
