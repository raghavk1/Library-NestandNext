// transactions/dto/create-transaction.dto.ts
import { IsEnum, IsMongoId, IsNumber, IsOptional } from 'class-validator';
import { TransactionType } from '../schemas/transaction.schema';

export class CreateTransactionDto {
    @IsMongoId()
    userId: string;

    @IsMongoId()
    bookId: string;

    @IsEnum(TransactionType)
    type: TransactionType;

    @IsNumber()
    @IsOptional()
    amount?: number;
}
