import { WhatsappService } from 'src/modules/whatsapp/whatsapp.service';
import {
  Body,
  Controller,
  Get,
  Put,
  Req,
  Query,
  UseGuards,
  Param,
  Delete,
} from '@nestjs/common';
import { UserService } from './user.service';
import { User } from '../../models/user.schema';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
  ApiQuery,
} from '@nestjs/swagger';
import { CreateUserDto } from 'src/dtos';
import { CustomException } from 'src/common/exceptions/custom.exception';
import { Role } from 'src/common/enums/role.enum';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';

@ApiTags('User')
@Controller('user')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly whatsappService: WhatsappService,
  ) {}

  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user profile' })
  async getProfile(@Req() req: any): Promise<User> {
    const userId = req.user?.userId;

    if (!userId) {
      throw new CustomException('User ID is required', 400);
    }

    if (req.user.role === Role.Employer) {
      return this.userService.findByID(userId, { password: 0, __v: 0 }, [
        { path: 'companyId', select: '-__v' },
      ]);
    }

    if (req.user.role === Role.JobSeeker) {
      return this.userService.findOne(
        {
          _id: userId,
        },
        { password: 0, __v: 0 },
      );
    }

    return this.userService.findByID(userId, { password: 0, __v: 0 });
  }

  @Put('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user profile' })
  async updateProfile(
    @Req() req: any,
    @Body() updateData: Partial<CreateUserDto>,
  ): Promise<User> {
    const userId = req.user?.userId;

    if (!userId) {
      throw new CustomException('User ID is required', 400);
    }

    return this.userService.updateUser(userId, updateData);
  }

  @Get('jobseekers')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all job seekers' })
  @UseGuards(RolesGuard)
  @Roles(Role.Employer)
  async getAllJobSeekers(@Query() filter: any, @Req() req: any) {
    const userId = req.user?.userId;
    return this.userService.getJobSeekerList(filter, userId);
  }

  @Get('jobseekers/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get job seeker by ID' })
  @UseGuards(RolesGuard)
  @Roles(Role.Employer)
  async getJobSeekerById(@Param('id') id: string): Promise<User> {
    return this.userService.getJobSeeker(id);
  }

  @Get('subscription')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user subscription information' })
  @UseGuards(RolesGuard)
  @Roles(Role.Employer)
  async getSubscriptionInfo(@Req() req: any) {
    const userId = req.user?.userId;
    if (!userId) {
      throw new CustomException('User ID is required', 400);
    }
    return this.userService.getUserSubscriptionInfo(userId);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.SuperAdmin)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get all users with pagination (Super Admin only)' })
  @ApiQuery({
    name: 'page',
    required: false,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    description: 'Items per page (default: 10)',
  })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Search term for name or email',
  })
  @ApiQuery({ name: 'role', required: false, description: 'Filter by role' })
  @ApiQuery({
    name: 'sortBy',
    required: false,
    description: 'Sort field (default: createdAt)',
  })
  @ApiQuery({
    name: 'sortOrder',
    required: false,
    description: 'Sort order: asc or desc (default: desc)',
  })
  @ApiQuery({
    name: 'availabilityStatus',
    required: false,
    description: 'Filter by availability status',
  })
  @ApiQuery({
    name: 'isActive',
    required: false,
    description: 'Filter by active status (true/false)',
  })
  async getAllUsers(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10',
    @Query('search') search?: string,
    @Query('role') role?: string,
    @Query('sortBy') sortBy: string = 'createdAt',
    @Query('sortOrder') sortOrder: 'asc' | 'desc' = 'desc',
    @Query('availabilityStatus') availabilityStatus?: string,
    @Query('isActive') isActive?: string,
  ) {
    const pageNumber = parseInt(page, 10) || 1;
    const limitNumber = parseInt(limit, 10) || 10;

    return this.userService.getAllUsersWithPagination(
      pageNumber,
      limitNumber,
      search,
      role,
      sortBy,
      sortOrder,
      availabilityStatus,
      isActive,
    );
  }

  @Get(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user by ID' })
  @UseGuards(RolesGuard)
  @Roles(Role.SuperAdmin)
  async getUserById(@Param('id') id: string) {
    return this.userService.findUserById(id);
  }

  @Put(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user by ID' })
  @UseGuards(RolesGuard)
  @Roles(Role.SuperAdmin)
  async updateUser(
    @Param('id') id: string,
    @Body() updateData: Partial<User>,
  ): Promise<User> {
    return this.userService.update(id, updateData);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete user by ID' })
  @UseGuards(RolesGuard)
  @Roles(Role.SuperAdmin)
  async deleteUser(@Param('id') id: string) {
    await this.userService.delete(id);
  }

  @Put(':id/rating')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Rate user by ID' })
  async rating(
    @Param('id') id: string,
    @Body() updateData: Partial<User>,
  ): Promise<User> {
    return this.userService.update(id, { rating: updateData.rating });
  }
}
