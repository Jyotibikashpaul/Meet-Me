'use client'
import StatsCard from '@/components/dashboard/stats-card'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { UserAvatar } from '@/components/ui/userAvatar'
import { client } from '@/lib/api-client'
import { useUser } from '@clerk/nextjs'
import { useQuery } from '@tanstack/react-query'
import { MessageCircleIcon, UserIcon } from 'lucide-react'
import Link from 'next/link'
import React from 'react'

function Dashboard() {
    const { user, isLoaded, isSignedIn } = useUser()
    const { data: userCommunities, isLoading: isLoadingUserCommunities, error: errorUsercommunities } = useQuery({
        queryKey: ['communities'],
        queryFn: async () => {
            const res = await client.api.communities.$get()
            if (!res.ok) {
                throw new Error('Failed to fetch communities')
            }
            return await res.json()
        },
        // enabled: isLoaded && isSignedIn,
    })
    const { data: allMatches } = useQuery({
        queryKey: ["allMatches"],
        queryFn: async () => {
            const res = await client.api.matches["allmatches"].$get();

            if (!res.ok) {
                throw new Error("Failed to fetch potential matches");
            }
            return res.json();
        },
    });
    const { data: learningGoals } = useQuery({
        queryKey: ["communityGoals"],
        queryFn: async () => {
            const res = await client.api.communities.goals.$get();
            if (!res.ok) {
                throw new Error("Failed to fetch learning goals");
            }
            return res.json();
        },
        enabled: !!userCommunities?.length,
    });
    const pendingMatchesCount = allMatches?.filter((p) =>
        p.status === 'pending').length
    const activeMatchesData = allMatches?.filter(
        (match) => match.status === "accepted"
    )


    if (!isLoaded) return <div>Loading user...</div>
    if (!isSignedIn) return <div>Please sign in to view your dashboard.</div>
    if (isLoadingUserCommunities) return <div>...Loading</div>
    if (errorUsercommunities) return <div>Error{errorUsercommunities.message}</div>
    // console.log("dashboard data", data);

    return (
        <>
            <div className='page-wrapper'>
                <div >
                    <h1 className='text-3xl font-bold tracking-tight'>Dashboard</h1>
                    <p className='text-muted-foreground'>
                        Welcome back, {user?.firstName || "User"}!
                    </p>
                </div>
                <Card className='border-primary'>
                    <CardHeader>
                        <CardTitle className='flex items-center'>
                            🎉You have {pendingMatchesCount} new{' '}
                            {pendingMatchesCount === 1 ? 'match' : 'matches'}
                        </CardTitle>
                        <CardDescription>Review and accept your matches to start chatting</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Link href={'/chats'}>
                            <Button >
                                Review matches
                            </Button>
                        </Link>
                    </CardContent>
                </Card>
                <div className='grid gap-4 md:grid-cols-4'>
                    <StatsCard title='Your Communities' value={userCommunities?.length || 0}></StatsCard>
                    <StatsCard title='Learning Goals' value={learningGoals?.length}></StatsCard>
                    <StatsCard title='Active Matches' value={activeMatchesData?.length}></StatsCard>
                    <StatsCard title='Pending Matches' value={pendingMatchesCount}></StatsCard>
                </div>
                <div className='grid gap-6 lg:grid-cols-2'>
                    <Card>
                        <CardHeader>
                            <div className='flex justify-between'>
                                <CardTitle className='flex items-center'>
                                    <MessageCircleIcon className='size-4 mr-2 text-primary' />
                                    Recent Chats
                                </CardTitle>
                                <Link href={'/chats'}>
                                    <Button variant={'outline'} size={'sm'}>
                                        <UserIcon className='size-4 mr-2 text-primary' />
                                        View All
                                    </Button>
                                </Link>
                            </div>
                            <CardDescription>Conversations you're part of</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex flex-col gap-3">
                                {activeMatchesData?.map((match) => (
                                    <Link href={`/chats/${match.id}`} key={match.id}>
                                        <Card className="shadow-none">
                                            <CardHeader>
                                                <div className="flex items-center gap-4">
                                                    <UserAvatar
                                                        name={match?.partner?.name}
                                                        imageUrl={match.partner.imageUrl ?? undefined}
                                                        size="sm"
                                                    />
                                                    <div className="flex-1 min-w-0">
                                                        <CardTitle className="font-medium">
                                                            {match.partner.name}
                                                        </CardTitle>
                                                        <CardDescription className="text-xs text-muted-foreground mt-1">
                                                            <span>
                                                                {match.userGoals.map((g) => g.title).join(", ")}
                                                            </span>
                                                        </CardDescription>
                                                    </div>
                                                </div>
                                            </CardHeader>
                                        </Card>
                                    </Link>
                                ))}
                            </div>

                        </CardContent>

                    </Card>
                    <Card >
                        <CardHeader>
                            <div className='flex justify-between'>
                                <CardTitle className='flex items-center'>
                                    <UserIcon className='size-4 mr-2 text-primary' />
                                    Communities
                                </CardTitle>
                                <Link href={'/communities'}>
                                    <Button variant={'outline'} size={'sm'}>
                                        <UserIcon className='size-4 mr-2 text-primary' />
                                        Manage
                                    </Button>
                                </Link>
                            </div>
                            <CardDescription>Communities you're part of</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className='space-y-3'>
                                {userCommunities?.length === 0 && (
                                    <p className='text-sm text-muted-foreground'>
                                        You have not joined any communities yet.
                                    </p>
                                )}
                                {userCommunities && userCommunities.map((community: any) =>
                                    <Card className='shadow-none' key={community.community.id}>
                                        <Link href={`/communities/${community.id}`}>

                                            <CardHeader>
                                                <CardTitle className='text-sm'>{community?.name || community?.community?.name}</CardTitle>
                                                <CardDescription className='text-sm'>{community?.description || community?.community?.description}</CardDescription>
                                            </CardHeader>


                                        </Link>
                                    </Card>

                                )}
                            </div>
                        </CardContent>

                    </Card>
                </div>
                {/* <div className='grid gap-6 lg:grid-cols-2' >
                  
                </div> */}

            </div>

        </>

    )

}
export default Dashboard
