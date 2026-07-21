import { mkdirSync, existsSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const migrationsDir = join(process.cwd(), 'prisma', 'migrations');
if (existsSync(migrationsDir)) {
  console.error('prisma/migrations already exists. Use `npm run db:migrate:create` instead of bootstrapping.');
  process.exit(1);
}
const command = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const result = spawnSync(command, ['prisma', 'migrate', 'diff', '--from-empty', '--to-schema', 'prisma/schema.prisma', '--script'], { encoding: 'utf8' });
if (result.status !== 0) {
  process.stderr.write(result.stderr || 'Unable to generate migration.\n');
  process.exit(result.status || 1);
}
const stamp = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
const target = join(migrationsDir, `${stamp}_initial`);
mkdirSync(target, { recursive: true });
writeFileSync(join(target, 'migration.sql'), result.stdout, 'utf8');
writeFileSync(join(migrationsDir, 'migration_lock.toml'), 'provider = "postgresql"\n', 'utf8');
console.log(`Initial migration created at ${target}`);
console.log('Review migration.sql before running `npm run db:deploy`.');
