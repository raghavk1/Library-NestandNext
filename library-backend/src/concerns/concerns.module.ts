import { Module } from '@nestjs/common';
import { ConcernsService } from './concerns.service';
import { ConcernsController } from './concerns.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Contact, ConcernSchema } from './schemas/concerns.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: Contact.name, schema: ConcernSchema }])],
  controllers: [ConcernsController],
  providers: [ConcernsService],
})
export class ConcernsModule { }
