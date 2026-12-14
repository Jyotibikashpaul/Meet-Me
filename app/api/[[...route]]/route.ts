import { db } from '@/db'
import { communities, communityMembers } from '@/db/schema'
import { auth } from '@clerk/nextjs/server'
import { error } from 'console'
import {Hono} from 'hono'
import { handle } from 'hono/vercel'
import { HTTPException } from 'hono/http-exception'
import { eq } from 'drizzle-orm'
import { communityApp } from '@/app/server/community-route'
import { learningGoalsApp } from '@/app/server/LearningGoalRoute'
import { matchesApp } from '@/app/server/matchesRoute'
import { conversationApp } from '@/app/server/conversationsRoute'
import { usersApp } from '@/app/server/UsersRoute'

type variables={
    userId:string
}
const app=new Hono<{ Variables:variables }>().basePath('api')
//err handler
app.onError((err, c) => {
  console.error("API Error:", err);

  if (err instanceof HTTPException) {
    return err.getResponse();
  }

  //database errr
  if (err instanceof Error) {
    if (
      err.message.includes("violates") ||
      err.message.includes("constraint")
    ) {
      return c.json({ error: "Invalid data provided" }, 400);
    }

    if (
      err.message.includes("not found") ||
      err.message.includes("Not found")
    ) {
      return c.json({ error: err.message }, 404);
    }
  }

  return c.json({ error: "Internal Server Error" }, 500);
});
//middleware
app.use('/*',async(c,next)=>{
    const publicRoutes=['/api/communities/all']
    if (publicRoutes.includes(c.req.path)){
        return await next()
    }
    const session=await auth()
    if(!session.userId){
        throw new HTTPException(401, {message:'Unauthorized'})
    }
    c.set('userId',session.userId)
      return await next() 
})
//router
const routes=app.route('/communities',communityApp)
.route('/communities',learningGoalsApp)
.route('/matches',matchesApp)
.route('/conversations',conversationApp)
.route('/users',usersApp)

//api
// app.get('/communities/all',async(c)=>{
//     const allCommunities=await db.select().from(communities)
//     return c.json(allCommunities)
// })
export type AppType=typeof routes
export const GET=handle(app)
export const POST=handle(app)
export const PUT=handle(app)
export const DELETE=handle(app)