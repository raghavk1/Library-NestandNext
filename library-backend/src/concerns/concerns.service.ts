import { Injectable } from '@nestjs/common';
import { CreateConcernDto } from './dto/create-concern.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Contact, ConcernDocument } from './schemas/concerns.schema';

@Injectable()
export class ConcernsService {
  constructor(@InjectModel(Contact.name) private contactModel: Model<ConcernDocument>) { }

  async create(userId: string, dto: CreateConcernDto) {
    const concern = new this.contactModel({
      userId: new Types.ObjectId(userId), // ✅ cast string to ObjectId
      message: dto.message,
    });
    return concern.save();
  }

  async findAll() {
    return this.contactModel.find().exec();
  }

  async findByUser(userId: string) {
    return this.contactModel.find({ userId: new Types.ObjectId(userId) }).exec();
  }
}
