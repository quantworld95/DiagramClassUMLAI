import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from '@/common/prisma/prisma.module';
import { AuthModule } from '@/modules/auth/auth.module';
import { UsersModule } from '@/modules/users/users.module';
import { OrganizationsModule } from '@/modules/organizations/organizations.module';
import { ProjectsModule } from '@/modules/projects/projects.module';
import { InvitationsModule } from '@/modules/invitations/invitations.module';
import { AIModule } from '@/modules/ai/ai.module';
import { DiagramsModule } from '@/modules/diagrams/diagrams.module';
import { ChatbotAi2Module } from '@/modules/chatbotai2/chatbotai2.module';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { AppController } from './app.controller';
import config from '@/config';
import { PruebaModule } from '@/modules/prueba/prueba.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: config,
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    OrganizationsModule,
    ProjectsModule,
    InvitationsModule,
    AIModule,
    DiagramsModule,
    ChatbotAi2Module,
    PruebaModule,
  ],
  controllers: [AppController],
        providers: [
          {
            provide: APP_GUARD,
            useClass: JwtAuthGuard,
          },
        ],
})
export class AppModule {}
