import { CreateCompanyDto } from '../dto/create-company.dto';
import { CompanyResponseDto } from '../dto/company-response.dto';

export interface ICompaniesService {
  create(dto: CreateCompanyDto): Promise<CompanyResponseDto>;
}
