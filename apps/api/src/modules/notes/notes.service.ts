import { Injectable, NotFoundException } from '@nestjs/common';
import type { CreateNote, Note } from '@app/shared';
import type { Note as NoteRow } from '../../generated/prisma/client.js';
import { PrismaService } from '../../infra/prisma/prisma.service.js';

const MAX_NOTES = 100;

/** Business logic for notes. */
@Injectable()
export class NotesService {
  /**
   * Receives the connection from NestJS.
   *
   * @param prisma - Database connection.
   */
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Gets the most recent notes.
   *
   * @returns At most `MAX_NOTES` notes, newest first. Empty when there are none.
   */
  async list(): Promise<Note[]> {
    const rows = await this.prisma.note.findMany({
      orderBy: { createdAt: 'desc' },
      take: MAX_NOTES,
    });
    return rows.map(toNote);
  }

  /**
   * Creates a note.
   *
   * @param input - Validated title and content.
   * @returns The stored note, including its id and creation time.
   */
  async create(input: CreateNote): Promise<Note> {
    return toNote(await this.prisma.note.create({ data: input }));
  }

  /**
   * Permanently deletes a note.
   *
   * @param id - Id of the note to delete.
   * @throws NotFoundException when the note does not exist.
   */
  async remove(id: string): Promise<void> {
    const { count } = await this.prisma.note.deleteMany({ where: { id } });
    if (count === 0) throw new NotFoundException('Note not found');
  }
}

/**
 * Converts a database row into the data sent to the web app.
 *
 * @param row - Row from the notes table.
 * @returns Note with its time as an ISO 8601 string.
 */
function toNote(row: NoteRow): Note {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    createdAt: row.createdAt.toISOString(),
  };
}
