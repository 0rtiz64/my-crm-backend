import { CreateCompanyDto } from '../dto/create-company.dto';
import { RegisterCompanyResponseDto } from '../dto/register-company-response.dto';

export interface ICompaniesService {
  create(dto: CreateCompanyDto): Promise<RegisterCompanyResponseDto>;
}
