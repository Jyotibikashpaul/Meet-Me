import React from 'react'
import { Button } from '../ui/button'
import { LockIcon } from 'lucide-react'
// import { useAiPartners } from '@/app/hooks/use-ai-partners'
import { toast } from 'sonner'
import { useAiPartners } from '@/app/hooks/use-ai-partners'

function AiMatching({ totalgoals,selectedCommunityId,showLockIcon }: { totalgoals: number,selectedCommunityId:string,showLockIcon:boolean }) {
    const aiPartnerMutation=useAiPartners()
    const handleAiFindPartners=async()=>{
        try{
             await aiPartnerMutation.mutateAsync(selectedCommunityId)
             toast.success("Ai Partners Found Successfully")
        }catch{
            toast.error("Failed to Find Ai Partners")

        }
      
    }
    return (
        <div className="text-center py-8">
            <div className="mb-4">
                <h3 className="text-lg font-semibold mb-2">AI-Powered Matching</h3>
                <p>
                    Our AI will analyze your learning goals and automatically match you
                    with the most compatible learning partners in this community.
                </p>
            </div>
            <Button
                size="lg"
                onClick={handleAiFindPartners}
                disabled={totalgoals === 0 || showLockIcon}
            >
                {showLockIcon&&<LockIcon className="size-4 text-muted-foreground" />}
                🤖 Find Partners with AI
            </Button>
            {totalgoals > 0 && <p className="mt-4 text-sm text-muted-foreground">
                {`You have ${totalgoals} learning ${totalgoals > 1 ? 'goals' : 'goal'} set`}
            </p>}
            {totalgoals === 0 && <p className="mt-4 text-sm text-muted-foreground">
                Add learning goals first to enable AI matching
            </p>}
        </div>
    )
}

export default AiMatching