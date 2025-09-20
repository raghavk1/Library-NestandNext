import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ConcernDocument = Contact & Document;

@Schema({ timestamps: true })
export class Contact {
    _id: Types.ObjectId;

    @Prop({ required: true })
    userId: string;

    @Prop({ required: true })
    message: string;
}

export const ConcernSchema = SchemaFactory.createForClass(Contact);
