import { Controller, Post, Get, Body, Request, UseGuards } from '@nestjs/common';
import { ConcernsService } from './concerns.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { CreateConcernDto } from './dto/create-concern.dto';

@Controller('concerns')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ConcernsController {
  constructor(private readonly concernsService: ConcernsService) { }

  // User raises a concern
  @Post()
  @Roles(Role.USER, Role.ADMIN)
  create(@Body() dto: CreateConcernDto, @Request() req) {
    return this.concernsService.create(req.user.userId, dto);
  }

  // User sees their concerns
  @Get('my')
  @Roles(Role.USER, Role.ADMIN)
  findMyConcerns(@Request() req) {
    return this.concernsService.findByUser(req.user.userId);
  }

  // Admin sees all concerns
  @Get()
  @Roles(Role.ADMIN)
  findAll() {
    return this.concernsService.findAll();
  }
}
