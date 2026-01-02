import type { Knex } from 'knex';
import db from '../config/database.js';
import type { Event } from '../types/models.js';
import type { EventType } from '../types/enums.js';

export interface CreateEventParams {
  id: string;
  eventType: EventType;
  aggregateId: string;
  aggregateType: string;
  payload: any;
}

export class EventRepository {
  async create(params: CreateEventParams, trx?: Knex.Transaction): Promise<Event> {
    const client = trx || db;

    const [event] = await client('events')
      .insert({
        id: params.id,
        event_type: params.eventType,
        aggregate_id: params.aggregateId,
        aggregate_type: params.aggregateType,
        payload: JSON.stringify(params.payload),
      })
      .returning('*');

    return this.mapEvent(event);
  }

  async findById(id: string): Promise<Event | null> {
    const event = await db('events').where({ id }).first();
    return event ? this.mapEvent(event) : null;
  }

  async findByAggregateId(aggregateId: string, limit: number = 100): Promise<Event[]> {
    const events = await db('events')
      .where({ aggregate_id: aggregateId })
      .orderBy('created_at', 'desc')
      .limit(limit);

    return events.map((e) => this.mapEvent(e));
  }

  async findByEventType(eventType: EventType, limit: number = 100): Promise<Event[]> {
    const events = await db('events')
      .where({ event_type: eventType })
      .orderBy('created_at', 'desc')
      .limit(limit);

    return events.map((e) => this.mapEvent(e));
  }

  private mapEvent(row: any): Event {
    return {
      id: row.id,
      event_type: row.event_type,
      aggregate_id: row.aggregate_id,
      aggregate_type: row.aggregate_type,
      payload: typeof row.payload === 'string' ? JSON.parse(row.payload) : row.payload,
      created_at: row.created_at,
    };
  }
}
