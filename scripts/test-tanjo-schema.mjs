import {test} from 'node:test';
import assert from 'node:assert/strict';
import {tables,inspectSchema,migrationSql} from './apply-tanjo-schema.mjs';
const {PGlite}=await import(process.env.TANJO_RPG_QA_PGLITE??'@electric-sql/pglite');
test('actual DDL applies in a single transaction, leaves users unchanged, validates all eleven tables and rejects partial schema',async()=>{
 const db=new PGlite();
 try{
 await db.exec("CREATE TABLE users(id uuid PRIMARY KEY,wallet varchar(44) NOT NULL UNIQUE,is_banned boolean NOT NULL DEFAULT false); CREATE TABLE unrelated(id integer PRIMARY KEY); INSERT INTO unrelated VALUES(5)");
 const q=async s=>(await db.query(s)).rows;
 assert.equal((await inspectSchema(q)).state,'absent');
 await db.transaction(async tx=>{await tx.exec(await migrationSql());const r=await inspectSchema(async s=>(await tx.query(s)).rows);assert.equal(r.tables,Object.keys(tables).length)});
 assert.equal((await inspectSchema(q)).state,'ready');assert.deepEqual(await q('SELECT * FROM unrelated'),[{id:5}]);
 assert.equal((await q('SELECT count(*)::int AS n FROM users'))[0].n,0);
 await db.exec('DROP TABLE tanjo_rpg_market');
 await assert.rejects(inspectSchema(q),/partial/);
 }finally{await db.close()}
});
