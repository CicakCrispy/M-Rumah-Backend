import { PartialType } from '@nestjs/swagger';
import { CreateSourceFundDto } from './create-source-fund.dto';

export class UpdateSourceFundDto extends PartialType(CreateSourceFundDto) {}