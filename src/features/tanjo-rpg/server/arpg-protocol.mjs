import {z} from 'zod';
import {requestSchema as legacyRequest,GameError,parseRequest,requestHash} from './protocol.mjs';
export {GameError,parseRequest,requestHash};
const a=(type,shape={})=>z.object({type:z.literal(type),...shape}).strict();
const action=legacyRequest.shape.action;
export const requestSchema=legacyRequest.extend({action:z.union([action,a('move',{x:z.number().finite().min(-5).max(5),z:z.number().finite().min(-8).max(66)}),a('aim',{skill:z.enum(['attack','strike','heal','ward','ultimate']),target:z.string().regex(/^(s|p[1-3]|e[0-2]_[0-3])$/)}),a('cancelInput')])});
