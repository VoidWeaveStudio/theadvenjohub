import { createGameService } from './game-service.mjs';
import { database } from './database.mjs';
import { paidEnabled, quoteProvider, verifyProvider } from './payment.mjs';
export const game=createGameService(database,{paidEnabled,quoteProvider,verifyProvider});
