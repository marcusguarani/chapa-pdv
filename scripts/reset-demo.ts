import { loadEnvConfig } from '@next/env';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from '../src/db/schema';
import { restaurarDemo } from '../src/db/seed-data';

loadEnvConfig(process.cwd());

// Volta a demonstração ao estado original: cardápio, clientes e 30 dias de
// pedidos terminando hoje. Mantém os usuários. ⚠️ Apaga pedidos e produtos!
async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const n = await restaurarDemo(drizzle(pool, { schema }));
  console.log(`✔ Demonstração restaurada — ${n} pedidos gerados`);
  await pool.end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
