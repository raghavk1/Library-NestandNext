import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type BookDocument = Book & Document;

@Schema({ timestamps: true })
export class Book {
    _id: Types.ObjectId;

    @Prop({ required: true })
    title: string;

    @Prop({ required: true })
    author: string;

    @Prop({ required: true })
    genre: string;

    @Prop({ required: true })
    price: number;

    @Prop({ default: true })
    available: boolean;

    @Prop({ type: Types.ObjectId, ref: 'User', required: false })
    rentedBy?: Types.ObjectId;

    @Prop({ default: false })
    isPurchased: boolean;
}

export const BookSchema = SchemaFactory.createForClass(Book);
