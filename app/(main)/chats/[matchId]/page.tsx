import ChatInterface from '@/components/chat/chatInterface'
import { Button } from '@/components/ui/button'
import { ArrowLeftIcon } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

async function chatPage({ params }: { params: Promise<{ matchId: string }> }) {
    const { matchId } = await params
    return (
        <div className='page-wrapper'>
            <div>
                <Link href={'/chats'}>
                    <Button variant={'outline'}>
                        <ArrowLeftIcon className='size-4' />
                        Back To Conversations</Button>
                </Link>
            </div>
            <ChatInterface matchId={matchId}/>
        </div>
    )
}

export default chatPage