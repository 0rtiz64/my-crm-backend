import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) {}

  async existsByEmail(email: string): Promise<boolean> {
    return this.repo.existsBy({ email });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.repo.findOneBy({ email });
  }

  async findByUuid(uuid: string): Promise<User | null> {
    return this.repo.findOneBy({ uuid });
  }

  /**
   * Para el login: carga el usuario con su empresa.
   * Incluye el password hash (necesario para bcrypt.compare).
   * El soft-delete (deleted_at IS NULL) es aplicado automáticamente por TypeORM.
   */
  async findWithCompanyByEmail(email: string): Promise<User | null> {
    return this.repo
      .createQueryBuilder('user')
      .innerJoinAndSelect('user.company', 'company')
      .where('user.email = :email', { email })
      .getOne();
  }

  async updateByUuid(
    uuid: string,
    data: Partial<Pick<User, 'firstName' | 'lastName' | 'email' | 'password'>>,
  ): Promise<User> {
    await this.repo.update({ uuid }, data);
    return this.repo.findOneByOrFail({ uuid });
  }

  /**
   * Para el JwtStrategy: verificación eficiente por request autenticado.
   * Usa COUNT en lugar de SELECT para no cargar datos innecesarios.
   * Verifica en una sola query que usuario y empresa estén activos.
   */
  async isActiveWithActiveCompany(
    userUuid: string,
    companyUuid: string,
  ): Promise<boolean> {
    const count = await this.repo
      .createQueryBuilder('user')
      .innerJoin('user.company', 'company')
      .where('user.uuid = :userUuid', { userUuid })
      .andWhere('user.isActive = true')
      .andWhere('company.uuid = :companyUuid', { companyUuid })
      .andWhere('company.isActive = true')
      .getCount();

    return count > 0;
  }
}
