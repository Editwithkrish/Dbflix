import { NextResponse } from 'next/server';
import path from 'path';
import fs from 'fs/promises';
import { pool } from '../../../lib/mysql';

type ScriptName = 'schema' | 'functions' | 'procedures' | 'triggers' | 'cursors';

const SCRIPTS_ORDER: ScriptName[] = ['schema', 'functions', 'procedures', 'triggers', 'cursors'];

const scriptFileMap: Record<ScriptName, string> = {
  schema: path.join(process.cwd(), 'lib', 'sql', 'schema.sql'),
  functions: path.join(process.cwd(), 'lib', 'sql', 'functions.sql'),
  procedures: path.join(process.cwd(), 'lib', 'sql', 'procedures.sql'),
  triggers: path.join(process.cwd(), 'lib', 'sql', 'triggers.sql'),
  cursors: path.join(process.cwd(), 'lib', 'sql', 'cursors.sql'),
};

export async function GET() {
  return NextResponse.json({ available: SCRIPTS_ORDER });
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const scripts: ScriptName[] = Array.isArray(body?.scripts) && body.scripts.length
      ? (body.scripts.filter((s: string) => SCRIPTS_ORDER.includes(s as ScriptName)) as ScriptName[])
      : SCRIPTS_ORDER;

    const conn = await pool.getConnection();
    try {
      const results: { script: ScriptName; bytes: number }[] = [];
      for (const s of scripts) {
        const file = scriptFileMap[s];
        const sql = await fs.readFile(file, 'utf8');
        // Execute with multiple statements enabled on pool
        await conn.query(sql);
        results.push({ script: s, bytes: Buffer.byteLength(sql) });
      }
      return NextResponse.json({ applied: results });
    } finally {
      conn.release();
    }
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Setup failed' }, { status: 500 });
  }
}