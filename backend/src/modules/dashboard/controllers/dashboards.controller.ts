import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBearerAuth, ApiForbiddenResponse, ApiOkResponse, ApiOperation, ApiQuery, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { dashboardQuerySchema, type DashboardDto } from '@pms/shared-types';
import { ApiErrorResponseDto } from '../../../common/dtos/api-response.dto.js';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import type { AuthedUser } from '../../employees/types/authed-user.types.js';
import { parsed } from '../../review-cycles/controllers/parsed-input.js';
import { DashboardService } from '../services/dashboard.service.js';

/** Every signed-in role may ask. What each one counts is decided in the service, from the account. */
@ApiTags('Dashboards')
@Controller('dashboards')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Unauthorized', type: ApiErrorResponseDto })
export class DashboardsController {
  constructor(private readonly service: DashboardService) {}

  @Get('me')
  @ApiOperation({ summary: 'get your dashboard: the cards, charts, and open work of your role' })
  @ApiQuery({ name: 'from', required: true, description: 'first day of the period, YYYY-MM-DD' })
  @ApiQuery({ name: 'to', required: true, description: 'last day of the period, not before from' })
  @ApiOkResponse({ description: 'the dashboard of the signed-in account' })
  @ApiBadRequestResponse({ description: 'a bad or unknown query key', type: ApiErrorResponseDto })
  @ApiForbiddenResponse({ description: 'the account has no company', type: ApiErrorResponseDto })
  async mine(@Query() query: Record<string, unknown>, @Req() req: { user: AuthedUser }): Promise<DashboardDto> {
    return this.service.get(req.user.userId, parsed(dashboardQuerySchema, query, 'query'));
  }
}
