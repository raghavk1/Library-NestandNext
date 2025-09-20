import { PartialType } from '@nestjs/mapped-types';
import { CreateConcernDto } from './create-concern.dto';

export class UpdateConcernDto extends PartialType(CreateConcernDto) {}
