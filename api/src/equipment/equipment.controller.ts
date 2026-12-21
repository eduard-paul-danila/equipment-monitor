import {
  Body,
  Controller,
  Get,
  type MessageEvent,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  Sse,
  UseGuards,
} from '@nestjs/common';
import { map, type Observable } from 'rxjs';
import { ApiKeyGuard } from '../common/api-key.guard.js';
import { CreateEquipmentDto } from './dto/create-equipment.dto.js';
import { ListQueryDto } from './dto/list-query.dto.js';
import { UpdateStatusDto } from './dto/update-status.dto.js';
import type { Equipment } from './equipment.model.js';
import { EquipmentService } from './equipment.service.js';
import { ReadingsService } from './readings.service.js';

@Controller('equipment')
export class EquipmentController {
  constructor(
    private readonly equipment: EquipmentService,
    private readonly readings: ReadingsService,
  ) {}

  @Get()
  list(@Query() query: ListQueryDto): Equipment[] {
    return this.equipment.list(query);
  }

  @Get(':id')
  get(@Param('id', ParseUUIDPipe) id: string): Equipment {
    return this.equipment.get(id);
  }

  @Post()
  @UseGuards(ApiKeyGuard)
  create(@Body() dto: CreateEquipmentDto): Equipment {
    return this.equipment.create(dto);
  }

  @Patch(':id/status')
  @UseGuards(ApiKeyGuard)
  setStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateStatusDto): Equipment {
    return this.equipment.setStatus(id, dto.status);
  }

  /** Server-Sent Events: the browser's EventSource keeps one HTTP connection open. */
  @Sse(':id/readings')
  readingsStream(@Param('id', ParseUUIDPipe) id: string): Observable<MessageEvent> {
    return this.readings.stream(id).pipe(map((data) => ({ data })));
  }
}
