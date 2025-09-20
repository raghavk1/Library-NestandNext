import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule, ConfigService } from '@nestjs/config';


import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { BooksModule } from './books/books.module';
import { TransactionsModule } from './transactions/transactions.module';
import { ConcernsModule } from './concerns/concerns.module';
import { RequestsModule } from './requests/requests.module';

@Module({
  imports: [
    ConfigModule.forRoot({ // making the env file available globally
      isGlobal: true, // makes ConfigService available everywhere
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule], // ⬅️ super important
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => ({
        uri: config.get<string>('URI'),
      }),
    }),
    AuthModule,
    UsersModule,
    BooksModule,
    TransactionsModule,
    ConcernsModule,
    RequestsModule,
  ],
})
export class AppModule { }
// Note on MongooseModule:
// forRoot / forRootAsync = once per app (usually in AppModule).
// forFeature = per module (registers schemas/models with that connection).
