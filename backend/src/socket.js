import { Server } from 'socket.io'

let io

export function initSocket(server) {
  io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  })

  io.on('connection', (socket) => {
    console.log('Socket connected:', socket.id)

    socket.on('disconnect', () => {
      console.log('Socket disconnected:', socket.id)
    })
  })

  return io
}

export function broadcastNewRecipe(post) {
  if (!io) return

  const recipe = {
    id: post._id.toString(),
    title: post.title,
    authorId: post.author.toString(),
  }

  io.emit('recipe:created', recipe)

  console.log('Broadcasting new recipe:', recipe)
}
