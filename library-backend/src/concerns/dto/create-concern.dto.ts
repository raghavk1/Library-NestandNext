import { IsNotEmpty } from 'class-validator';

export class CreateConcernDto {
    @IsNotEmpty()
    message: string;
}