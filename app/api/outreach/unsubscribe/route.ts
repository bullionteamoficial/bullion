import { NextResponse } from 'next/server'
import { getOutreachAdminClient, verifyUnsubscribeSignature } from '@/lib/outreach-server'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const responseHeaders = { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' }

function document(title: string, body: string) {
  return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>' + title +
    '</title></head><body style="background:#101010;color:#f1eee6;font:16px system-ui;max-width:520px;margin:15vh auto;padding:24px">' +
    '<h1 style="color:#d6af62">BULLION</h1><h2>' + title + '</h2>' + body + '</body></html>'
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const userId = url.searchParams.get('u') ?? ''
  const signature = url.searchParams.get('s') ?? ''
  if (!verifyUnsubscribeSignature(userId, signature)) {
    return new Response(document('Enlace inválido', '<p>Este enlace no es válido.</p>'), { status: 400, headers: responseHeaders })
  }
  // GET is display-only so automated email scanners do not silently unsubscribe people.
  const html = '<p>¿Querés dejar de recibir emails de seguimiento comercial sobre tu licencia?</p>' +
    '<form method="post"><input type="hidden" name="u" value="' + userId + '"><input type="hidden" name="s" value="' + signature + '">' +
    '<button type="submit" style="background:#d6af62;border:0;border-radius:22px;padding:12px 20px;font-weight:700">Cancelar recordatorios</button></form>'
  return new Response(document('Preferencias de correo', html), { headers: responseHeaders })
}

export async function POST(request: Request) {
  const data = await request.formData()
  const userId = String(data.get('u') ?? '')
  const signature = String(data.get('s') ?? '')
  if (!verifyUnsubscribeSignature(userId, signature)) {
    return new Response(document('Enlace inválido', '<p>Esta solicitud no es válida.</p>'), { status: 400, headers: responseHeaders })
  }
  const client = getOutreachAdminClient()
  if (!client) return NextResponse.json({ error: 'No configurado' }, { status: 503 })
  const { error } = await client.from('lead_outreach_unsubscribed').upsert({ user_id: userId })
  if (error) return NextResponse.json({ error: 'No se pudo actualizar' }, { status: 503 })
  return new Response(document('Preferencias actualizadas', '<p>No recibirás más recordatorios comerciales de BULLION.</p>'), { headers: responseHeaders })
}
