import { NextRequest } from 'next/server';
import { pool } from '@/lib/mysql';

export async function POST(req: NextRequest) {
  const start = Date.now();
  try {
    const body = await req.json();
    const sql: string = body?.sql;

    if (!sql || typeof sql !== 'string') {
      return Response.json({ error: 'Missing or invalid sql' }, { status: 400 });
    }

    const [rows, fields] = await pool.query(sql);
    const columns = Array.isArray(fields) && fields.length > 0
      ? (fields as any[]).map((f: any) => f.name)
      : (Array.isArray(rows) && rows.length > 0 ? Object.keys(rows[0]) : []);

    return Response.json({
      columns,
      rows,
      executionTime: Date.now() - start,
    });
  } catch (err: any) {
    const message = err?.message || 'Failed to execute query';
    return Response.json({ error: message }, { status: 400 });
  }
}