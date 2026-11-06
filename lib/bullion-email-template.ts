import 'server-only'
import { SITE_URL } from '@/lib/site'

function escapeHtml(input: string): string {
  const entities: Record<string, string> = {
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }
  return input.replace(/[&<>"']/g, ch => entities[ch] ?? ch)
}

type EmailDesign = {
  eyebrow: string
  title: string
  intro: string
  details?: { label: string; value: string }[]
  note?: string
  actionLabel: string
  actionUrl?: string
  footerNote?: string
  unsubscribeUrl?: string
}

/** Table-based HTML email for Outlook, Gmail and mobile. Never inject customer-supplied HTML. */
export function renderBullionEmail({
  eyebrow, title, intro, details = [], note, actionLabel, actionUrl = SITE_URL + '/dashboard', footerNote, unsubscribeUrl,
}: EmailDesign): string {
  const safeActionUrl = actionUrl.startsWith('https://') ? actionUrl : SITE_URL + '/dashboard'
  const rows = details.map(({label,value}) =>
    '<tr><td style="padding:10px 8px 10px 0;color:#a0a0a7;font-size:12px;vertical-align:top;width:34%">' +
    escapeHtml(label) + '</td><td style="padding:10px 0;color:#f0ede5;font-size:14px;font-weight:600;vertical-align:top">' +
    escapeHtml(value) + '</td></tr>').join('')
  const detailBlock = rows
    ? '<table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="margin-top:24px;border-top:1px solid #33312b;border-bottom:1px solid #33312b;border-collapse:collapse">' + rows + '</table>'
    : ''
  const unsub = unsubscribeUrl?.startsWith('https://')
    ? '<p style="margin:18px 0 0;font-size:11px;line-height:18px;color:#8e8e94">Si no querés recibir recordatorios comerciales, <a style="color:#cbb074;text-decoration:underline" href="' + escapeHtml(unsubscribeUrl) + '">cancelá la suscripción</a>.</p>'
    : ''
  return '<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><meta name="supported-color-schemes" content="dark"><title>BULLION</title>' +
    '<style>@media(max-width:620px){.email-container{width:100%!important}.email-content{padding:28px 22px!important}.email-title{font-size:27px!important}.email-brand{font-size:20px!important}}a{color:#e0bd72}</style></head>' +
    '<body style="margin:0;padding:0;background:#0b0b0d;font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0b0b0d"><tr><td align="center" style="padding:28px 12px">' +
    '<table role="presentation" cellpadding="0" cellspacing="0" width="560" class="email-container" style="width:560px;max-width:100%;border:1px solid #38332a;border-radius:12px;background:#111114;border-collapse:separate">' +
    '<tr><td class="email-content" style="padding:34px 38px">' +
    '<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="width:19px;vertical-align:middle"><span style="display:inline-block;width:13px;height:13px;background:#dfba6c;transform:skew(-15deg)"></span></td>' +
    '<td class="email-brand" style="font-size:22px;letter-spacing:5px;font-weight:700;color:#f3efe8;vertical-align:middle">BULLION</td></tr></table>' +
    '<div style="height:1px;background:#4f422d;margin:28px 0"></div>' +
    '<p style="margin:0 0 12px;color:#d8b875;font-size:11px;letter-spacing:2px;text-transform:uppercase;font-weight:700">' + escapeHtml(eyebrow) + '</p>' +
    '<h1 class="email-title" style="margin:0 0 18px;color:#f5f3ee;font-size:31px;line-height:1.2;font-weight:700">' + escapeHtml(title) + '</h1>' +
    '<p style="margin:0;color:#cbcbd0;font-size:15px;line-height:25px;white-space:pre-line">' + escapeHtml(intro) + '</p>' +
    detailBlock +
    (note ? '<p style="margin:22px 0 0;color:#d2d0ca;font-size:14px;line-height:23px;white-space:pre-line">' + escapeHtml(note) + '</p>' : '') +
    '<table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:28px"><tr><td bgcolor="#d9b86c" style="border-radius:8px"><a href="' + escapeHtml(safeActionUrl) +
    '" style="display:inline-block;padding:15px 23px;color:#17130c;text-decoration:none;font-size:14px;font-weight:700">' +
    escapeHtml(actionLabel) + '</a></td></tr></table>' +
    '<p style="margin:25px 0 0;color:#a8a8ad;font-size:12px;line-height:19px">Si necesitás ayuda para continuar, respondé directamente a este correo y nuestro equipo te atenderá.</p>' +
    (footerNote ? '<p style="margin:14px 0 0;color:#89898f;font-size:11px;line-height:18px">' + escapeHtml(footerNote) + '</p>' : '') +
    unsub +
    '<div style="height:1px;background:#34312c;margin:30px 0 18px"></div>' +
    '<p style="margin:0;color:#b9b9be;font-size:11px">BULLION · Software de minería de criptomonedas</p>' +
    '<p style="margin:7px 0 0;color:#87878d;font-size:11px"><a href="' + escapeHtml(SITE_URL) + '" style="color:#cbb074;text-decoration:none">bullionmining.app</a></p>' +
    '</td></tr></table></td></tr></table></body></html>'
}
