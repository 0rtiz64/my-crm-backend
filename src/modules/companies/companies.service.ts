import { ConflictException, Injectable, Logger } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { hash } from 'bcrypt';
import { randomUUID } from 'crypto';
import { DataSource, EntityManager } from 'typeorm';
import { generateSlug } from '../../common/utils/slug.util';
import { User } from '../users/entities/user.entity';
import { UserRepository } from '../users/users.repository';
import { UserResponseDto } from '../users/dto/user-response.dto';
import { CompanyRepository } from './companies.repository';
import { CreateCompanyDto } from './dto/create-company.dto';
import { RegisterCompanyResponseDto } from './dto/register-company-response.dto';
import { CompanyResponseDto } from './dto/company-response.dto';
import { Company } from './entities/company.entity';
import { ICompaniesService } from './interfaces/companies-service.interface';

const BCRYPT_ROUNDS = 10;

@Injectable()
export class CompaniesService implements ICompaniesService {
  private readonly logger = new Logger(CompaniesService.name);

  constructor(
    private readonly companyRepository: CompanyRepository,
    private readonly userRepository: UserRepository,
    @InjectDataSource() private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateCompanyDto): Promise<RegisterCompanyResponseDto> {
    // ── 1. Validaciones previas (fuera de la transacción, fail-fast) ──────────
    await this.assertEmailAvailable(dto.email);

    const slug = await this.buildUniqueSlug(dto.name);
    const hashedPassword = await hash(dto.password, BCRYPT_ROUNDS);

    // ── 2. Transacción atómica: empresa + usuario master ──────────────────────
    //    Si cualquiera falla, ambos se revierten.
    const { company, masterUser } = await this.dataSource.transaction(
      async (manager: EntityManager) => {
        const company = await manager.save(Company, {
          uuid: randomUUID(),
          name: dto.name,
          slug,
          email: dto.email,
          phone: dto.phone ?? null,
          website: dto.website ?? null,
          industry: dto.industry ?? null,
          country: dto.country ?? null,
          city: dto.city ?? null,
          address: dto.address ?? null,
        });

        const masterUser = await manager.save(User, {
          uuid: randomUUID(),
          companyId: company.id,
          email: dto.email,
          password: hashedPassword,
          isMaster: true,
        });

        return { company, masterUser };
      },
    );

    this.logger.log(
      `Empresa registrada: ${company.uuid} — master: ${masterUser.uuid}`,
    );

    return {
      company: this.toCompanyResponse(company),
      masterUser: this.toUserResponse(masterUser),
    };
  }

  // ─── Helpers privados ────────────────────────────────────────────────────────

  /**
   * Verifica que el email no esté en uso ni como empresa ni como usuario.
   * Ambas queries corren en paralelo para minimizar latencia.
   */
  private async assertEmailAvailable(email: string): Promise<void> {
    const [companyExists, userExists] = await Promise.all([
      this.companyRepository.existsByEmail(email),
      this.userRepository.existsByEmail(email),
    ]);

    if (companyExists || userExists) {
      throw new ConflictException(
        'Ya existe una cuenta registrada con ese correo electrónico.',
      );
    }
  }

  private async buildUniqueSlug(name: string): Promise<string> {
    const base = generateSlug(name);
    let slug = base;
    let attempt = 1;

    while (await this.companyRepository.existsBySlug(slug)) {
      slug = `${base}-${attempt++}`;
    }

    return slug;
  }

  private toCompanyResponse(company: Company): CompanyResponseDto {
    return {
      id: company.uuid,
      name: company.name,
      slug: company.slug,
      email: company.email,
      phone: company.phone,
      website: company.website,
      industry: company.industry,
      country: company.country,
      city: company.city,
      address: company.address,
      isActive: company.isActive,
      createdAt: company.createdAt,
      updatedAt: company.updatedAt,
    };
  }

  private toUserResponse(user: User): UserResponseDto {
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
