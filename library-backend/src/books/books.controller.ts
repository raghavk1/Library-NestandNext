import { Controller, Get, Post, Body, Param, Request, UseGuards, Patch, Req, Delete } from '@nestjs/common';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Controller('books')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BooksController {
  constructor(private readonly booksService: BooksService) { }

  @Post()
  @Roles(Role.ADMIN)
  create(@Body() dto: CreateBookDto) {
    return this.booksService.create(dto);
  }

  @Get()
  findAll() {
    return this.booksService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('my')
  findMyBooks(@Request() req) {
    return this.booksService.findMyBooks(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/rent')
  rentBook(@Param('id') id: string, @Request() req) {
    return this.booksService.rentBook(id, req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/buy')
  buyBook(@Param('id') id: string, @Request() req) {
    return this.booksService.buyBook(id, req.user.userId);
  }

  @Patch(':id/assign')
  async assignBook(@Param('id') id: string, @Body('userId') userId: string) {
    return this.booksService.assignBook(id, userId);
  }

  @Patch(':id/unassign')
  async unassignBook(@Param('id') id: string) {
    return this.booksService.unassignBook(id);
  }

  @Get("available")
  async findAvailable(@Req() req) {
    return this.booksService.findAvailableForUser(req.user._id);
  }
  @Delete(':id')
  async remove(@Param('id') id: string) {
    console.log("Deleting book with id:", id);
    return this.booksService.remove(id);
  }
}
