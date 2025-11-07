import { NextResponse } from 'next/server';
import { pool } from '../../../lib/mysql';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const test = (body?.test as string) || 'report';

    const conn = await pool.getConnection();
    try {
      if (test === 'overdue') {
        await conn.query('CALL sp_batch_process_overdue_rentals()');
        return NextResponse.json({ ok: true, action: 'processed_overdue' });
      }

      if (test === 'lost_charge') {
        await conn.query('CALL sp_bulk_mark_lost_and_charge(30, 25.00)');
        return NextResponse.json({ ok: true, action: 'lost_charge_applied' });
      }

      // Default: periodic report for last 90 days
      const [rows] = await conn.query('CALL sp_generate_periodic_reports(DATE_SUB(NOW(), INTERVAL 90 DAY), NOW())');
      // mysql2 returns an array: [resultSets, fields]. For CALL, rows can be nested.
      const data = Array.isArray(rows) ? rows[0] ?? rows : rows;
      return NextResponse.json({ ok: true, report: data });
    } finally {
      conn.release();
    }
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Test failed' }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ tests: ['report', 'overdue', 'lost_charge'] });
}