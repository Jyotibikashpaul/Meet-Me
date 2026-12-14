'use client'
import { UseAllCommunities, UseCommunities, UseJoinCommunitiy } from '@/app/hooks/UseCommunities'
import { Button } from '@/components/ui/button'
import { Card, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@clerk/nextjs'
import { ArrowLeftIcon, CheckIcon, LockIcon } from 'lucide-react'
import Link from 'next/link'
import React from 'react'
import { toast } from 'sonner'

function AllCommunities() {
    const { has } = useAuth()
    const isPro = has?.({ plan: 'pro_plan' }) ?? false
    const { data: allCommunities, isLoading: isLoadingAllCommunities, error: errorAllCommunities } = UseAllCommunities()
    const { data: userCommunities } = UseCommunities();
    const numberOfCommunities = userCommunities?.length || 0
    const showLockIcon = numberOfCommunities >= 3 && !isPro

    const isJoined = (communityId: string) => {
        return userCommunities?.some(
            (community) => community.community.id === communityId
        );
    };

    const joinCommunityMutation = UseJoinCommunitiy();

    const handleJoinCommunity = async (communityId: string) => {
        await joinCommunityMutation.mutateAsync(communityId);
        toast.success('Joined community successfully')

    };

    if (isLoadingAllCommunities) return <div>...Loading</div>
    if (errorAllCommunities) return <div>Error{errorAllCommunities.message}</div>
    return (
        <div>
            <Link href={'/communities'}>
                <Button variant={'outline'}><ArrowLeftIcon className='size-4' />  Back To Communities</Button></Link>
            <div className='space-y-4 mt-4'>
                <h2 className='text-2xl font-bold'> Browse Communities</h2>
                <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
                    {allCommunities && allCommunities.length > 0 && allCommunities.map((c) =>
                        <Card key={c.id}>
                            <CardHeader>
                                <CardTitle>{c.name}</CardTitle>
                                <CardDescription>{c.description}</CardDescription>
                                <CardFooter className='px-0 mt-2'>
                                    <Button className='w-full'
                                        onClick={() => handleJoinCommunity(c.id)}
                                        disabled={isJoined(c.id) || showLockIcon}>
                                        {showLockIcon && (
                                            <LockIcon className="size-4 text-muted-foreground" />
                                        )}
                                        {isJoined(c.id) ?
                                            <CheckIcon className='size-4' /> :
                                            'Join Community'}
                                    </Button>
                                </CardFooter>
                            </CardHeader>

                        </Card>
                    )}

                </div>
            </div>

        </div>

    )
}

export default AllCommunities