import { Controller, Get, Post, Param, Body, Patch, UseGuards, Req } from '@nestjs/common';
import { RequestsService } from './requests.service';
import { RequestType } from './schemas/request.schema';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { RolesGuard } from 'src/auth/roles.guard';
import { Roles } from 'src/auth/roles.decorator';
import { Role } from 'src/common/enums/role.enum';

@Controller('requests')
@UseGuards(JwtAuthGuard, RolesGuard) // 🔑 Auth + Roles protection globally
export class RequestsController {
  constructor(private readonly requestsService: RequestsService) { }

  // 👤 User makes request
  @Post()
  @Roles(Role.USER, Role.ADMIN)
  create(@Req() req, @Body('bookId') bookId: string, @Body('type') type: RequestType) {
    const userId = req.user.userId;  // ✅ comes from JWT
    console.log('Creating request for userId:', userId, 'bookId:', bookId, 'type:', type);
    if (userId == null) {
      throw new Error('User ID not found in request');
    }
    return this.requestsService.create(userId, bookId, type);
  }

  @Get('my')
  async getMyRequests(@Req() req) {
    const userId = req.user.userId; // ✅ not req.user.id
    return this.requestsService.findByUser(userId);
  }

  // 👑 Admin fetches all requests
  @Get()
  @Roles(Role.ADMIN)
  findAll() {
    return this.requestsService.findAll();
  }

  // 👑 Admin approves request
  @Patch(':id/approve')
  @Roles(Role.ADMIN)
  approve(@Param('id') id: string) {
    return this.requestsService.approve(id);
  }

  // 👑 Admin rejects request
  @Patch(':id/reject')
  @Roles(Role.ADMIN)
  reject(@Param('id') id: string) {
    return this.requestsService.reject(id);
  }
  // @Get('my')
  // async getMyRequests(@Req() req) {
  //   const userId = req.user?.id; // depends on how you attach user in auth middleware/guard
  //   return this.requestsService.findByUser(userId);
  // }
}
