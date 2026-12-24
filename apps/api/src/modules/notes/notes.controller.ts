import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Post } from '@nestjs/common';
import { createNoteSchema, noteSchema, type CreateNote, type Note } from '@app/shared';
import { ZodPipe } from '../../common/zod.pipe.js';
import { NotesService } from './notes.service.js';

/** HTTP routes for notes. Only validates input and calls the service. */
@Controller('notes')
export class NotesController {
  /**
   * Receives the service from NestJS.
   *
   * @param notes - Business logic for notes.
   */
  constructor(private readonly notes: NotesService) {}

  /**
   * `GET /api/notes`.
   *
   * @returns Notes, newest first.
   */
  @Get()
  list(): Promise<Note[]> {
    return this.notes.list();
  }

  /**
   * `POST /api/notes`.
   *
   * @param input - Validated title and content.
   * @returns The created note.
   */
  @Post()
  create(@Body(new ZodPipe(createNoteSchema)) input: CreateNote): Promise<Note> {
    return this.notes.create(input);
  }

  /**
   * `DELETE /api/notes/:id`, replies 204 with no content.
   *
   * @param id - Note id, a UUID.
   * @returns Promise that resolves when the note is deleted.
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', new ZodPipe(noteSchema.shape.id)) id: string): Promise<void> {
    return this.notes.remove(id);
  }
}
