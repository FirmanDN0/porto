import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createHash } from 'node:crypto'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ message: 'Invalid request payload.' }, { status: 400 })
    }

    const name = String(body.name ?? '').trim()
    const email = String(body.email ?? '').trim()
    const subject = String(body.subject ?? '').trim()
    const message = String(body.message ?? '').trim()
    const honeypot = String(body.website ?? '').trim()

    if (honeypot) return NextResponse.json({ message: 'Your message has been received.' })
    if (name.length < 2 || name.length > 100) return NextResponse.json({ message: 'Enter a name between 2 and 100 characters.' }, { status: 400 })
    if (email.length < 3 || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ message: 'Enter a valid email address.' }, { status: 400 })
    if (subject.length > 180 || message.length < 10 || message.length > 5000) return NextResponse.json({ message: 'Check the subject and message lengths.' }, { status: 400 })

    const supabase = await createClient()
    if (!supabase) return NextResponse.json({ message: 'The contact form is temporarily unavailable.' }, { status: 503 })

    const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    const realIp = request.headers.get('x-real-ip')?.trim() || request.headers.get('cf-connecting-ip')?.trim()
    const ip = realIp || forwarded
    const rateKey = ip ? `ip:${ip}` : `ua:${request.headers.get('user-agent') || 'unknown'}`
    const ipHash = createHash('sha256').update(rateKey).digest('hex')

    const { data: accepted, error } = await supabase.rpc('submit_contact_message', {
      p_name: name,
      p_email: email,
      p_subject: subject,
      p_message: message,
      p_ip_hash: ipHash,
      p_honeypot: honeypot,
    })

    if (error) return NextResponse.json({ message: 'The message could not be sent. Try again shortly.' }, { status: 400 })
    if (!accepted) return NextResponse.json({ message: 'Too many messages have been sent recently. Try again later.' }, { status: 429 })

    return NextResponse.json({ message: 'Your message has been received.' })
  } catch {
    return NextResponse.json({ message: 'The request could not be processed.' }, { status: 400 })
  }
}
