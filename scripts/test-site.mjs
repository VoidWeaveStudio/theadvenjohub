import {readdirSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
const env=Object.fromEntries(Object.entries(process.env).filter(([k])=>/^(systemroot|windir|path|pathext|temp|tmp|userprofile|home|appdata|localappdata|comspec|ci)$/i.test(k)));
Object.assign(env,{NODE_ENV:'test',DATABASE_URL:'postgresql://localhost.invalid/test',JWT_SECRET:randomBytes(40).toString('hex'),NEXT_TELEMETRY_DISABLED:'1'});
const tests=readdirSync('scripts').filter(f=>/^test-.*\.mjs$/.test(f)&&f!=='test-site.mjs').map(f=>'scripts/'+f);
for(const args of [['--test','--test-concurrency=2','--test-reporter=tap',...tests],['scripts/test-tanjo-rpg-zones.mts']]){
 const r=spawnSync(process.execPath,['--import','tsx',...args],{env,stdio:'inherit'});
 if(r.status!==0)process.exit(r.status??1);
}
