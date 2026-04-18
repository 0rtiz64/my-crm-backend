import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from './entities/company.entity';

/**
 * Encapsula toda la lógica de acceso a datos de Company.
 * El servicio nunca toca TypeORM directamente — solo habla con este repositorio.
 * Facilita testeo unitario (mock de este repositorio) y futura migración de ORM.
 */
@Injectable()
export class CompanyRepository {
  constructor(
    @InjectRepository(Company)
    private readonly repo: Repository<Company>,
  ) {}

  async save(data: Partial<Company>): Promise<Company> {
    const entity = this.repo.create(data);
    return this.repo.save(entity);
  }

  async existsByEmail(email: string): Promise<boolean> {
    return this.repo.existsBy({ email });
  }

  async existsBySlug(slug: string): Promise<boolean> {
    return this.repo.existsBy({ slug });
  }

  async findByUuid(uuid: string): Promise<Company | null> {
    return this.repo.findOneBy({ uuid });
  }

  async updateByUuid(
    uuid: string,
    data: Partial<Pick<Company, 'name' | 'phone' | 'phoneExt' | 'website' | 'industry' | 'country' | 'city' | 'address'>>,
  ): Promise<Company> {
    await this.repo.update({ uuid }, data);
    return this.repo.findOneByOrFail({ uuid });
  }
}
