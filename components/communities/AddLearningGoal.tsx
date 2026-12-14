import React, { useState } from 'react'
import { Button } from '../ui/button'
import { LockIcon, PlusIcon } from 'lucide-react'
import { Textarea } from "@/components/ui/textarea"
import { useCreateLearningGoal } from '@/app/hooks/useGoal'
import { toast } from 'sonner'

function AddLearningGoal({ selectedCommunityId,showLockIcon }: { selectedCommunityId: string,showLockIcon:boolean }) {
    const [open, setOpen] = useState(false)
    const [goalText, setGoalText] = useState('')
    const createGoalMutation = useCreateLearningGoal()
    const handleCreateGoal = async () => {
        try {
            await createGoalMutation.mutateAsync({
                communityId: selectedCommunityId,
                title: goalText.slice(0, 100),
                description: goalText,
                tags: []

            })
            setGoalText('')
            setOpen(false)
            toast.success("Goal Added Succesfully")
        } catch {
            toast.error("Failed To Add Goal")
        }
    }
    return (
        <>
            <div>
                {open ? <div className='space-y-3 pt-3 border-t'>
                    <Textarea placeholder='What do you want to learn ?'
                        rows={4}
                        className='resize-none'
                        value={goalText}
                        onChange={((e) => setGoalText(e.target.value))}
                    />
                    <div className='flex gap-2'>
                        <Button size={'sm'} onClick={handleCreateGoal}
                            disabled={createGoalMutation.isPaused || goalText.length === 0}>
                            Add Goal
                        </Button>
                        <Button variant={'outline'} size={'sm'} onClick={() => setOpen(false)}>
                            Cancel
                        </Button>
                    </div>
                </div> : (
                    <Button variant={'outline'} className='w-full' onClick={() => setOpen(true)} disabled={showLockIcon}>
                         {showLockIcon && <LockIcon className='size-4 text-muted-foreground'/>}
                        <PlusIcon className='size-3' />
                        Add Learning Goal
                    </Button>
                )
                }
            </div>
        </>
    )
}

export default AddLearningGoal