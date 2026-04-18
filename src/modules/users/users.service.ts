import {
  ConflictException,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { compare, hash } from 'bcrypt';
import { AuthenticatedUser } from '../auth/interfaces/authenticated-user.interface';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { User } from './entities/user.entity';
import { UserRepository } from './users.repository';

const BCRYPT_ROUNDS = 10;

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(private readonly userRepository: UserRepository) {}

  async getMe(session: AuthenticatedUser): Promise<UserResponseDto> {
    const user = await this.userRepository.findByUuid(session.userId);
    if (!user) throw new UnauthorizedException();
    return this.toResponse(user);
  }

  async updateMe(
    session: AuthenticatedUser,
    dto: UpdateProfileDto,
  ): Promise<UserResponseDto> {
    const user = await this.userRepository.findByUuid(session.userId);

    // Nunca debería ocurrir si el guard está activo, pero protegemos igual
    if (!user) throw new UnauthorizedException();

    // ── Capa de seguridad: verificar contraseña actual antes de cambiarla ─────
    if (dto.newPassword) {
      const valid = await compare(dto.currentPassword!, user.password);
      if (!valid) {
        throw new UnauthorizedException(
          'La contraseña actual es incorrecta.',
        );
      }
    }

    // ── Unicidad de email (solo si cambió) ────────────────────────────────────
    if (dto.email && dto.email !== user.email) {
      const taken = await this.userRepository.existsByEmail(dto.email);
      if (taken) {
        throw new ConflictException('Ese correo electrónico ya está en uso.');
      }
    }

    // ── Construir delta de actualización (solo campos enviados) ───────────────
    const updates: Partial<Pick<User, 'firstName' | 'lastName' | 'email' | 'password'>> = {};

    if (dto.firstName !== undefined) updates.firstName = dto.firstName;
    if (dto.lastName !== undefined) updates.lastName = dto.lastName;
    if (dto.email !== undefined) updates.email = dto.email;
    if (dto.newPassword) updates.password = await hash(dto.newPassword, BCRYPT_ROUNDS);

    const updated = await this.userRepository.updateByUuid(session.userId, updates);

    this.logger.log(`Perfil actualizado — usuario: ${session.userId}`);

    return this.toResponse(updated);
  }

  // ─── Mapper privado ───────────────────────────────────────────────────────

  private toResponse(user: User): UserResponseDto {
    return {
      id: user.uuid,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      isMaster: user.isMaster,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };
  }
}
