import { forwardRef, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { TokenBlacklist } from './entities/token-blacklist.entity';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { TokenBlacklistRepository } from './repositories/token-blacklist.repository';
import { TokenService } from './services/token.service';

@Module({
  imports: [
    forwardRef(() => UsersModule), // forwardRef rompe la dependencia circular con UsersModule
    ConfigModule,
    TypeOrmModule.forFeature([TokenBlacklist]),
  ],
  controllers: [AuthController],
  providers: [AuthService, TokenService, TokenBlacklistRepository, JwtAuthGuard],
  exports: [JwtAuthGuard, TokenService, TokenBlacklistRepository],
})
export class AuthModule {}
