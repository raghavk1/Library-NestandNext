import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Request, RequestDocument, RequestStatus, RequestType } from './schemas/request.schema';
import { Transaction, TransactionDocument, TransactionType } from '../transactions/schemas/transaction.schema';

@Injectable()
export class RequestsService {
  constructor(
    @InjectModel(Request.name) private requestModel: Model<RequestDocument>,
    @InjectModel(Transaction.name) private transactionModel: Model<TransactionDocument>,
  ) { }

  async create(userId: string, bookId: string, type: RequestType): Promise<Request> {
    const existingRequest = await this.requestModel.findOne({
      userId: new Types.ObjectId(userId),
      bookId: new Types.ObjectId(bookId),
      status: { $in: [RequestStatus.PENDING, RequestStatus.APPROVED] }, // active ones
    });

    const bookModel = (this.requestModel as any).db.model('Book');

    if (type === RequestType.RENT) {
      if (existingRequest) {
        throw new Error("You already have an active rent request for this book");
      }

      const request = new this.requestModel({
        userId: new Types.ObjectId(userId),
        bookId: new Types.ObjectId(bookId),
        type,
      });
      const savedRequest = await request.save();

      // mark as unavailable while waiting approval
      await bookModel.findByIdAndUpdate(bookId, { available: false });

      return savedRequest.populate('bookId', 'title author');
    }

    if (type === RequestType.RETURN) {
      // ✅ Instead of creating duplicate, update the existing rent request
      if (!existingRequest) {
        throw new Error("You cannot return a book that isn’t rented by you");
      }

      existingRequest.type = RequestType.RETURN;
      existingRequest.status = RequestStatus.PENDING;
      await existingRequest.save();

      return existingRequest.populate('bookId', 'title author');
    }

    throw new Error("Invalid request type");
  }



  async findAll(): Promise<Request[]> {
    return this.requestModel
      .find()
      .populate('userId', 'name email')
      .populate('bookId', 'title author');
  }

  async findOne(id: string): Promise<Request> {
    const request = await this.requestModel
      .findById(id)
      .populate('userId', 'name email')
      .populate('bookId', 'title author');

    if (!request) throw new NotFoundException('Request not found');
    return request;
  }
  async approve(id: string): Promise<Request> {
    const request = await this.requestModel.findById(id);

    if (!request) throw new NotFoundException('Request not found');

    // ✅ mark request approved
    request.status = RequestStatus.APPROVED;
    await request.save();

    // Access Book model
    const bookModel = (this.requestModel as any).db.model('Book');

    if (request.type === RequestType.RENT) {
      // 🔹 Mark as rented + unavailable
      await bookModel.findByIdAndUpdate(request.bookId, {
        rentedBy: request.userId,
        available: false,
      });

      await this.transactionModel.create({
        userId: request.userId,
        bookId: request.bookId,
        type: TransactionType.RENT,
      });
    } else if (request.type === RequestType.RETURN) {
      // 🔹 Mark as available again
      await bookModel.findByIdAndUpdate(request.bookId, {
        rentedBy: null,
        available: true,
      });

      await this.transactionModel.create({
        userId: request.userId,
        bookId: request.bookId,
        type: TransactionType.RETURN,
      });
    }

    // ✅ populate after saving
    await request.populate('userId', 'name email');
    await request.populate('bookId', 'title author');

    return request;
  }



  async reject(id: string): Promise<Request> {
    const request = await this.requestModel.findByIdAndUpdate(
      id,
      { status: RequestStatus.REJECTED },
      { new: true },
    ).populate('bookId', 'title author');

    if (!request) throw new NotFoundException('Request not found');

    // 🔹 If it was a RENT request, make book available again
    if (request.type === RequestType.RENT) {
      const bookModel = (this.requestModel as any).db.model('Book');
      await bookModel.findByIdAndUpdate(request.bookId, { available: true });
    }

    return request;
  }

  async findByUser(userId: string) {
    return this.requestModel
      .find({ userId: new Types.ObjectId(userId) })
      .populate('userId', 'name email')
      .populate('bookId', 'title author');
  }

}
