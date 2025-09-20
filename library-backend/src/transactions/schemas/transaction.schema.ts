// transactions/schemas/transaction.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Types } from 'mongoose';

export type TransactionDocument = Transaction & Document;

export enum TransactionType {
    RENT = 'rent',
    BUY = 'buy',
    RETURN = 'return',
}

@Schema({ timestamps: true })
export class Transaction {
    @Prop({ type: Types.ObjectId, ref: 'User', required: true })
    userId: Types.ObjectId;

    @Prop({ type: Types.ObjectId, ref: 'Book', required: true })
    bookId: Types.ObjectId;

    @Prop({ enum: TransactionType, required: true })
    type: TransactionType;

    @Prop({ default: Date.now })
    date: Date;

    @Prop({ default: 0 })
    amount: number;
}

export const TransactionSchema = SchemaFactory.createForClass(Transaction);
