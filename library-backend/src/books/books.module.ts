import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BooksService } from './books.service';
import { BooksController } from './books.controller';
import { Book, BookSchema } from './schemas/books.schema';
import { TransactionsModule } from 'src/transactions/transactions.module';
import { RequestsModule } from 'src/requests/requests.module';
import { Request } from 'src/requests/entities/request.entity';
import { RequestSchema } from 'src/requests/schemas/request.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: Book.name, schema: BookSchema }, {
    name: Request.name, schema: RequestSchema
  }]), TransactionsModule, RequestsModule],
  controllers: [BooksController],
  providers: [BooksService],
  exports: [BooksService],
})
export class BooksModule { }
