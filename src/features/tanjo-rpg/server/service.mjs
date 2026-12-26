import { createRpgService } from './game-service.mjs';
import { database } from '../../tanjo-pets/server/database.mjs';
export const rpg=createRpgService(database);
