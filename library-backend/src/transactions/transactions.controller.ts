// transactions/transactions.controller.ts
import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('transactions')
@UseGuards(JwtAuthGuard)
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) { }

  @Get()
  async findAll() {
    return this.transactionsService.findAll();
  }

  @Get('user/:id')
  async findByUser(@Param('id') id: string) {
    return this.transactionsService.findByUser(id);
  }
}
