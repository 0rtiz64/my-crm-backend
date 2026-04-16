import { ConflictException, Injectable, Logger } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { generateSlug } from '../../common/utils/slug.util';
import { CompanyResponseDto } from './dto/company-response.dto';
import { CreateCompanyDto } from './dto/create-company.dto';
import { Company } from './entities/company.entity';
import { ICompaniesService } from './interfaces/companies-service.interface';
import { CompanyRepository } from './companies.repository';

@Injectable()
export class CompaniesService implements ICompaniesService {
  private readonly logger = new Logger(CompaniesService.name);

  constructor(private readonly companyRepository: CompanyRepository) {}

  async create(dto: CreateCompanyDto): Promise<CompanyResponseDto> {
    if (dto.email) {
      const emailTaken = await this.companyRepository.existsByEmail(dto.email);
      if (emailTaken) {
        throw new ConflictException(
          'Ya existe una empresa registrada con ese correo electrónico.',
        );
      }
    }

    const slug = await this.buildUniqueSlug(dto.name);

    const company = await this.companyRepository.save({
      uuid: randomUUID(),
      name: dto.name,
      slug,
      email: dto.email ?? null,
      phone: dto.phone ?? null,
      website: dto.website ?? null,
      industry: dto.industry ?? null,
      country: dto.country ?? null,
      city: dto.city ?? null,
      address: dto.address ?? null,
    });

    this.logger.log(`Empresa creada: ${company.uuid} — "${company.name}"`);

    return this.toResponse(company);
  }

  // ─── Helpers privados ────────────────────────────────────────────────────────

  /**
   * Genera un slug único. Si el slug base ya existe, añade sufijo numérico
   * hasta encontrar uno disponible. Optimizado para el caso común (sin colisión).
   */
  private async buildUniqueSlug(name: string): Promise<string> {
    const base = generateSlug(name);
    let slug = base;
    let attempt = 1;

    while (await this.companyRepository.existsBySlug(slug)) {
      slug = `${base}-${attempt++}`;
    }

    return slug;
  }

  /**
   * Mapea la entidad a la respuesta pública.
   * Expone uuid como id — el bigint interno nunca sale de la capa de datos.
   */
  private toResponse(company: Company): CompanyResponseDto {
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
}
