'use client'
import { UseCommunities, UseCommunitiyGoals } from '@/app/hooks/UseCommunities'
import AddLearningGoal from '@/components/communities/AddLearningGoal'
import AiMatching from '@/components/communities/AiMatching'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAuth } from '@clerk/nextjs'
import { BotIcon, LockIcon, PlusIcon } from 'lucide-react'
import Link from 'next/link'
import React, { startTransition, useEffect, useState } from 'react'

function CommunitiesPage() {
  const { has } = useAuth()
   const isPro = has?.({ plan: 'pro_plan' }) ?? false
  const { data: communities, isLoading: isLoadingCommunities, error: errorCommunities } = UseCommunities()
  const [selectedCommunity, setSelectedCommunity] = useState<string | null>(null)
  const { data: communityGoals, isLoading: isLoadingCommunityGoal, error: errorCommunityGoal } = UseCommunitiyGoals(selectedCommunity)


  const [activeTab, setActiveTab] = useState<'goals' | 'matches'>('goals')

  useEffect(() => {
    if (communities && communities.length > 0 && !selectedCommunity) {
      startTransition(() => {
        setSelectedCommunity(communities[0].community.id)
      })

    }
  }, [communities?.length])
  const numberOfCommunities = communities?.length || 0
  const showLockIcon = numberOfCommunities >= 3 && !isPro

  if (isLoadingCommunities) return <div>...Loading</div>
  if (errorCommunities) return <div>Error{errorCommunities.message}</div>
  return (
    // <div className='page-wrapper'>

    <div className='grid gap-6 lg:grid-cols-3'>
      <Card className='lg:col-span-1'>
        <CardHeader>
          <CardTitle className='flex items-center'>
            {showLockIcon && <LockIcon className='size-4 text-muted-foreground'/>}
            Communities
          </CardTitle>
          <CardDescription>{communities?.length} joined</CardDescription>

        </CardHeader>
        <CardContent className='space-y-2'>
          {communities && communities?.length > 0 && communities.map((c) =>
            <Button key={c.id} className='w-full justify-start'
              onClick={() => setSelectedCommunity(c.community.id)}
              variant={selectedCommunity === c.community.id ? 'default' : 'outline'}
            >{c.community.name}</Button>
          )}
        </CardContent>

      </Card>
      <Card className='lg:col-span-2'>
        <CardHeader>
          <div className='flex gap-2 mb-4'>
            <Button
              onClick={() => { setActiveTab('goals') }}
              variant={activeTab === 'goals' ? 'default' : 'outline'}

            >My Goals</Button>
            <Button onClick={() => { setActiveTab('matches') }}
              variant={activeTab === 'matches' ? 'default' : 'outline'}

            >
              <BotIcon className='size-4' />
              Find Partners With AI</Button>
          </div>
          <CardTitle>
            {activeTab === 'goals' ? '  Learning Goals' : 'Potential Learning Partners'}
          </CardTitle>
          <CardDescription>
            {activeTab === 'goals' ? `${communityGoals?.length ?? 0} ${(communityGoals?.length ?? 0) > 1 ? 'goals' : 'goal'} in selected community` : 'Member with similar learning goals'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {activeTab == 'goals' ? (
            <div className='space-y-2'>
              {communityGoals && communityGoals.length > 1 && communityGoals.map((g) =>
                <Card key={g.id}>
                  <CardHeader>
                    <CardTitle className='text-base'>{g.title}</CardTitle>
                    <CardDescription>{g.description}</CardDescription>
                  </CardHeader>
                </Card>
              )}

              <AddLearningGoal selectedCommunityId={selectedCommunity!} showLockIcon={showLockIcon} />
            </div>
          ) : (<AiMatching selectedCommunityId={selectedCommunity!} totalgoals={communityGoals?.length ?? 0} showLockIcon={showLockIcon} />)}
        </CardContent>

      </Card>
    </div>
    // </div>
  )
}

export default CommunitiesPage