import { BadRequestException, RequestMethod } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { DashboardsController } from './dashboards.controller.js';

const request = { user: { userId: 'account-7' } } as never;
const controllerWith = (get = vi.fn(async () => 'dashboard')) => ({ get, controller: new DashboardsController({ get } as never) });

describe('DashboardsController', () => {
  it('serves GET dashboards/me behind the token guard', () => {
    expect(Reflect.getMetadata('__guards__', DashboardsController)).toContain(JwtAuthGuard);
    expect(Reflect.getMetadata('path', DashboardsController)).toBe('dashboards');
    expect(Reflect.getMetadata('path', DashboardsController.prototype.mine)).toBe('me');
    expect(Reflect.getMetadata('method', DashboardsController.prototype.mine)).toBe(RequestMethod.GET);
  });

  it('asks for the signed-in account and the days of the query', async () => {
    const { controller, get } = controllerWith();

    await controller.mine({ from: '2026-10-01', to: '2026-12-31' }, request);

    expect(get).toHaveBeenCalledWith('account-7', { from: '2026-10-01', to: '2026-12-31' });
  });

  it.each([
    ['a missing day', { from: '2026-10-01' }],
    ['a reversed range', { from: '2026-12-31', to: '2026-10-01' }],
    ['a company of the caller choice', { from: '2026-10-01', to: '2026-12-31', company: 'Other' }],
  ])('answers 400 to %s, and reads nothing', async (_name, query) => {
    const { controller, get } = controllerWith();

    await expect((async () => controller.mine(query, request))()).rejects.toThrow(BadRequestException);
    expect(get).not.toHaveBeenCalled();
  });
});
