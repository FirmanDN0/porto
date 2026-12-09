import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createHash } from 'node:crypto'

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const name = String(body.name ?? '').trim()
    const email = String(body.email ?? '').trim()
    const subject = String(body.subject ?? '').trim()
    const message = String(body.message ?? '').trim()
    const honeypot = String(body.website ?? '').trim()

    if (honeypot) return NextResponse.json({ message: 'Your message has been received.' })
    if (name.length < 2 || name.length > 100) return NextResponse.json({ message: 'Enter a name between 2 and 100 characters.' }, { status: 400 })
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ message: 'Enter a valid email address.' }, { status: 400 })
    if (subject.length > 180 || message.length < 10 || message.length > 5000) return NextResponse.json({ message: 'Check the subject and message lengths.' }, { status: 400 })

    const supabase = await createClient()
    if (!supabase) return NextResponse.json({ message: 'The contact form is temporarily unavailable.' }, { status: 503 })

    const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    const ip = forwarded || request.headers.get('x-real-ip') || 'unknown'
    const ipHash = createHash('sha256').update(ip).digest('hex')
    const { data: allowed, error: limitError } = await supabase.rpc('check_contact_rate_limit', { p_ip_hash: ipHash })
    if (limitError || !allowed) return NextResponse.json({ message: 'Too many messages have been sent recently. Try again later.' }, { status: 429 })

    const { error } = await supabase.from('contact_messages').insert({ sender_name: name, email, subject: subject || null, message })
    if (error) return NextResponse.json({ message: 'The message could not be sent. Try again shortly.' }, { status: 400 })

    return NextResponse.json({ message: 'Your message has been received.' })
  } catch {
    return NextResponse.json({ message: 'The request could not be processed.' }, { status: 400 })
  }
}
