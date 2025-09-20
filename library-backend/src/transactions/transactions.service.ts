// transactions/transactions.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Transaction, TransactionDocument } from './schemas/transaction.schema';
import { CreateTransactionDto } from './dto/create-transaction.dto';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectModel(Transaction.name) private transactionModel: Model<TransactionDocument>,
  ) { }

  async create(dto: CreateTransactionDto): Promise<Transaction> {
    const newTransaction = new this.transactionModel(dto);
    return newTransaction.save();
  }

  async findAll(): Promise<Transaction[]> {
    return this.transactionModel.find().populate('userId', 'email').populate('bookId', 'title');
  }

  async findByUser(userId: string): Promise<Transaction[]> {
    return this.transactionModel.find({ userId }).populate('bookId', 'title author');
  }
}
