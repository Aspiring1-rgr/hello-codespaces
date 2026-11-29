import React, { useEffect, useState } from 'react'
import { io } from 'socket.io-client'
import { jwtDecode } from 'jwt-decode'
import { useAuth } from '../contexts/AuthContext.jsx'
import slug from 'slug'
import './RecipeNotification.css'

export function RecipeNotification() {
  const [token] = useAuth()
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    if (!token) {
      setNotifications([])
      return
    }

    const userId = jwtDecode(token).sub

    const socketUrl = import.meta.env.VITE_SOCKET_URL

    if (!socketUrl) {
      console.error('VITE_SOCKET_URL is missing!')
      return
    }

    console.log('Connecting to Socket.IO:', socketUrl)

    const socket = io(socketUrl)

    socket.on('connect', () => {
      console.log('Connected to Socket.IO:', socket.id)
    })

    socket.on('connect_error', (error) => {
      console.error('Socket connection failed:', error.message)
    })

    function handleNewRecipe(recipe) {
      console.log('New recipe received:', recipe)

      if (recipe.authorId === userId) return

      setNotifications((previous) => [...previous, recipe])
    }

    socket.on('recipe:created', handleNewRecipe)

    return () => {
      socket.off('recipe:created', handleNewRecipe)
      socket.disconnect()
    }
  }, [token])

  function dismissNotification(id) {
    setNotifications((previous) =>
      previous.filter((recipe) => recipe.id !== id),
    )
  }

  return (
    <div className='recipe-notification-container' aria-live='polite'>
      {notifications.map((recipe) => (
        <div className='recipe-notification' key={recipe.id}>
          <a
            className='recipe-notification-link'
            href={`/posts/${recipe.id}/${slug(recipe.title)}`}
          >
            <strong>New Recipe Added!</strong>

            <span>{recipe.title}</span>

            <small>Click to view this recipe.</small>
          </a>

          <button
            type='button'
            className='recipe-notification-close'
            aria-label='Dismiss notification'
            onClick={() => dismissNotification(recipe.id)}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
