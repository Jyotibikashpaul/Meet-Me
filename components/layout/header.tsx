'use client'
import React from 'react'
import { Show, SignInButton, SignUpButton, UserButton, useAuth } from "@clerk/nextjs";
import { Button } from '../ui/button';
import Link from 'next/link';
import { Badge } from '../ui/badge';
import { MessageCircleIcon, TrophyIcon, UserIcon } from 'lucide-react';

function Header() {
    const { isSignedIn, has } = useAuth()
    const isPro = has?.({ plan: 'pro_plan' }) ?? false
  
    return (
        <header>
            <div className="layout-container flex items-center justify-between py-4 px-8 border-b border-border">
                <div className='flex items-center gap-6'>
                    <Link href="/" className="font-bold text-lg sm:text-xl md:text-2xl space-x-2">
                        Meetme
                    </Link>
                    {/* <Show when="signed-in"> */}
                    {isSignedIn && (<nav className='hidden md:flex items-center gap-6'>
                        <Link href="/dashboard" >
                            <Button variant={'ghost'} className=" " size={'sm'}>
                                Dashboard
                            </Button>
                        </Link>
                        <Link href="/communities" >
                            <Button variant={'ghost'} className=" " size={'sm'}>
                                <UserIcon className='size-4 text-primary'/>
                                Communities
                            </Button>
                        </Link>
                        <Link href="/chats" >
                        <Button variant={'ghost'} className=" " size={'sm'}>
                            <MessageCircleIcon className='size-4 text-primary'/>
                                Chat
                            </Button>
                        </Link>
                    </nav>)}

                    {/* </Show> */}

                </div>
                <div className='flex items-center gap-4'>
                    {isSignedIn ? isPro ?
                        <Badge className='flex items-center gap-2' variant={'outline'}>
                            <TrophyIcon className='size-3 text-primary' />
                            Pro
                        </Badge> : "Free": <>
                        <SignInButton />
                        {/* <Link href={'/sign-in'}>
                        <Button variant={'ghost'}>
                            Sign in</Button>
                            </Link> */}
                        <SignUpButton>
                            <Button>
                                Sign Up
                            </Button>
                        </SignUpButton></>}
                    <Show when="signed-in">
                        <UserButton appearance={{
                            elements: {
                                avatarBox: 'size-'
                            }
                        }} />
                    </Show>
                </div>
                {/* <Show when="signed-out">

                </Show> */}

            </div>

        </header>
    )
}

export default Header
