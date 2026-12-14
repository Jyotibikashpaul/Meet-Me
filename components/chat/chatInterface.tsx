'use client'
import React, { useState } from 'react'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../ui/card'
import { UserAvatar } from '../ui/userAvatar'
import { cn } from '@/lib/utils'
import { Textarea } from '../ui/textarea'
import { Button } from '../ui/button'
import { useConversations } from '@/app/hooks/useConversations'
import { useCurrentUser } from '@/app/hooks/useUsers'
import { useMatches } from '@/app/hooks/use-ai-partners'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { client } from '@/lib/api-client'

function ChatInterface({ matchId }: { matchId: string }) {
  const [message, setMessage] = useState('')
  //fetch the conversation for the match
  const { data: conversation } = useQuery({
    queryKey: ["conversation", matchId],
    queryFn: async () => {
      const res = await client.api.matches[":matchId"].conversation.$get({
        param: { matchId },
      });
      if (!res.ok) {
        throw new Error("Failed to fetch conversation");
      }
      return res.json();
    },
  });
  //fetch the messages for the conversation
  const { data: messages, isLoading: isLoadingMessages, error: errorMessages } = useConversations(conversation?.id || "")
  const { data: currentUser } = useCurrentUser()
  // const { data: matches = [], isLoading: isLoadingMatches, error: errorMatches } = useMatches()
  const queryClient = useQueryClient();
  const sendMessageMutation = useMutation({
    mutationFn: async () => {
      const res = await client.api.conversations[':conversationId'].messages.$post({

        param: { conversationId: conversation?.id ?? ' ' },
        // @ts-expect-error - content is not defined in the API client
        json: {
          content: message
        },
      });
      if (!res.ok) {
        throw new Error("Failed to send message");
      }
      return res.json();
    },
    onSuccess: (_, variables) => {
      setMessage('')
      queryClient.invalidateQueries({
        queryKey: ["messages", conversation?.id],
      });
    },
    onError: (error) => {
      console.error("Error creating learning goal", error);
    },
  });
  const generateSummaryMutation = useMutation({
    mutationFn: async () => {
      const res = await client.api.conversations[
        ":conversationId"
      ].summarize.$post({
        param: { conversationId: conversation?.id ?? "" },
      });
      if (!res.ok) {
        throw new Error("Failed to generate summary");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["summary", conversation?.id],
      });
    },
    onError: (error) => {
      console.error("Error generating summary", error);
    },
  });
  const { data: summary } = useQuery({
    queryKey: ["summary", conversation?.id],
    queryFn: async () => {
      const res = await client.api.conversations[
        ":conversationId"
      ].summary.$get({
        param: { conversationId: conversation?.id ?? "" },
      });
      if (!res.ok) {
        throw new Error("Failed to fetch summary");
      }
      return res.json();
    },
    enabled: !!conversation?.id,
  });

  // const foundMatch = matches?.find((m) => m.id === matchId)?.partner
  const otherUser = {
    id: conversation?.otherUser.id,
    name: conversation?.otherUser?.name,
    imageUrl: conversation?.otherUser?.imageUrl
  }
  // const currentUser = {
  //   id: conversation?.otherUser.id,
  //   name: conversation?.otherUser?.name,
  //   imageUrl: conversation?.otherUser?.imageUrl
  // }
  if (isLoadingMessages) return <div>...Loading</div>
  if (errorMessages) return <div>Error {errorMessages.message}</div>

  return (
    <div className='grid grid-cols-1 lg:grid-cols-3 gap-6'>
      <div className='col-span-2'>
        <Card className='h-[600px] flex flex-col'>
          <CardHeader className='border-b'>
            <div className=' flex items-center gap-3'>
              <UserAvatar name={otherUser.name ?? ''}
                imageUrl={otherUser?.imageUrl ?? undefined} />
              <CardTitle>{otherUser.name ?? ''}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className='flex-1 overflow-y-auto p-4 space-y-4'>
            {messages && messages.length > 0 && messages?.map((msg) => {
              const isCurrentUser = msg.senderId === conversation?.currentUserId
              const user = isCurrentUser ? currentUser?.name : conversation?.otherUser.name

              return <div key={msg.id} className='space-y-4'>
                <div className={cn('flex items-center gap-2 ', isCurrentUser ? 'justify-end' : 'justify-start')}>
                  {!isCurrentUser && (
                    <UserAvatar
                      name={otherUser.name ?? ''}
                      imageUrl={otherUser?.imageUrl ?? undefined}
                    />
                  )}
                  <div
                    className={cn(
                      "max-w-[70%] rounded-lg p-3",
                      isCurrentUser
                        ? "bg-primary/10 text-primary-foreground"
                        : "bg-muted"
                    )}
                  >
                    <p className="text-sm text-foreground">
                      {msg.content}
                    </p>
                    <p className="text-xs opacity-70 mt-1 text-foreground">
                      {new Date(msg.createdAt).toLocaleTimeString()}

                    </p>

                  </div>
                  {isCurrentUser && (
                    <UserAvatar
                      name={currentUser?.name ?? 'You'}
                      imageUrl={currentUser?.imageUrl ?? undefined}
                    />)}
                </div>

              </div>
            }

            )}


          </CardContent>

          <CardFooter className="border-t p-4">
            <div className="flex w-full gap-2 items-center">
              <Textarea
                placeholder="Type your message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="resize-none"
                rows={2}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessageMutation.mutate()
                    console.log("send message");
                  }
                }}
              />
              <Button onClick={() => sendMessageMutation.mutate()}>Send</Button>
            </div>
          </CardFooter>
        </Card>
      </div>
      <div className='col-span-1'>
        <Card className="w-full">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Conversation Summary</CardTitle>
              <Button
                size="sm"
                onClick={() => generateSummaryMutation.mutate()}
              >
                Generate
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {summary ? (
              <>
                <div>
                  <h4 className="font-medium mb-2">Summary</h4>
                  <p className="text-sm text-muted-foreground">
                    {summary.summary}
                  </p>
                </div>
                {summary.keyPoints && summary.keyPoints.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Key Points</h4>
                    <ul className="space-y-1">
                      {summary.keyPoints.map((point: string, index: number) => (
                        <li
                          key={index}
                          className="text-sm text-muted-foreground"
                        >
                          • {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {summary.actionItems && summary.actionItems.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Action Items</h4>
                    <div className="space-y-2">
                      {summary.actionItems.map((item, index: number) => (
                        <div key={index} className="flex items-start gap-2">
                          <ul className="flex-1 list-disc list-inside">
                            <li className="text-sm">{item}</li>
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {summary.nextSteps && summary.nextSteps.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Next Steps</h4>
                    <ul className="space-y-1">
                      {summary.nextSteps.map((step: string, index: number) => (
                        <li
                          key={index}
                          className="text-sm text-muted-foreground"
                        >
                          • {step}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">
                No summary generated yet. Click &quot;Generate&quot; to create
                one.
              </p>
            )}
          </CardContent>
        </Card>
      </div>

    </div>
  )
}

export default ChatInterface