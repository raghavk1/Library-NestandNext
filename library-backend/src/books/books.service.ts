import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Book, BookDocument } from './schemas/books.schema'
import { CreateBookDto } from './dto/create-book.dto';
import { TransactionsService } from 'src/transactions/transactions.service';
import { TransactionType } from '../transactions/schemas/transaction.schema';
import { RequestDocument, RequestStatus } from 'src/requests/schemas/request.schema';

@Injectable()
export class BooksService {
  constructor(@InjectModel(Book.name) private bookModel: Model<BookDocument>,
    @InjectModel(Request.name) private requestModel: Model<RequestDocument>,
    private readonly transactionsService: TransactionsService,
  ) { }

  async create(dto: CreateBookDto) {
    const book = new this.bookModel(dto);
    return book.save();
  }

  async findAll() {
    return this.bookModel.find().populate('rentedBy', 'name email').exec();
  }

  async findMyBooks(userId: string) {
    return this.bookModel.find({ rentedBy: new Types.ObjectId(userId) }).exec();
  }

  async rentBook(bookId: string, userId: string) {
    const book = await this.bookModel.findById(bookId);
    if (!book || !book.available) throw new Error('Book not available');

    book.available = false;
    book.rentedBy = new Types.ObjectId(userId);
    await book.save();

    await this.transactionsService.create({
      userId,
      bookId,
      type: TransactionType.RENT,
    });

    return book;
  }

  async buyBook(bookId: string, userId: string) {
    const book = await this.bookModel.findById(bookId);
    if (!book || book.isPurchased) throw new Error('Book already purchased');

    book.isPurchased = true;
    book.available = false;
    book.rentedBy = new Types.ObjectId(userId);
    await book.save();

    await this.transactionsService.create({
      userId,
      bookId,
      type: TransactionType.BUY,
      amount: book.price,
    });

    return book;
  }
  // async assignBook(bookId: string, userId: string): Promise<Book> {
  //   const book = await this.bookModel.findById(bookId);
  //   if (!book) {
  //     throw new NotFoundException('Book not found');
  //   }

  //   book.rentedBy = new Types.ObjectId(userId);
  //   return book.save();
  // }
  async assignBook(bookId: string, userId: string) {
    return this.bookModel.findByIdAndUpdate(
      bookId,
      { rentedBy: new Types.ObjectId(userId), available: false },
      { new: true },
    );
  }
  async unassignBook(bookId: string) {
    return this.bookModel.findByIdAndUpdate(
      bookId,
      { rentedBy: null, available: true },
      { new: true },
    );
  }
  async findAvailableForUser(userId: string): Promise<Book[]> {
    // find all bookIds the user already has a pending request for
    const pendingRequests = await this.requestModel.find({
      userId,
      status: RequestStatus.PENDING,
    });

    const pendingBookIds = pendingRequests.map(r => r.bookId);

    return this.bookModel.find({
      available: true,
      rentedBy: { $in: [null, undefined] }, // ✅ must not be rented
      _id: { $nin: pendingBookIds },        // ✅ exclude books user already requested
    });
  }
  async remove(bookId: string) {
    const book = await this.bookModel.findByIdAndDelete(bookId);
    if (!book) {
      throw new NotFoundException('Book not found');
    }
    return book;
  }

}
