import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { loggingMiddleware } from '../lib/middleware'
import type { ApiResponse, NguoiDung } from '../lib/user-types'

export const getUsers = createServerFn({ method: 'GET' })
  .middleware([loggingMiddleware])
  .handler(async () => {
    console.log('Fetching users from local API...')
    const res = await fetch('http://localhost:8080/api/nguoi-dung')
    if (!res.ok) throw new Error('Failed to fetch users')
    const data = (await res.json()) as ApiResponse
    return data.content
  })

export const createUser = createServerFn({ method: 'POST' })
  .middleware([loggingMiddleware])
  .inputValidator(
    z.object({
      tenDangNhap: z.string().min(1),
      hoTen: z.string().min(1),
      email: z.string().email(),
      soDienThoai: z.string(),
      vaiTro: z.string(),
    }),
  )
  .handler(async ({ data }) => {
    console.log('Creating user on server:', data)
    const res = await fetch('http://localhost:8080/api/nguoi-dung', {
      method: 'POST',
      body: JSON.stringify({ ...data, trangThai: 'ACTIVE' }),
      headers: { 'Content-type': 'application/json; charset=UTF-8' },
    })
    return res.json()
  })

export const deleteUser = createServerFn({ method: 'POST' })
  .middleware([loggingMiddleware])
  .inputValidator(z.number())
  .handler(async ({ data: id }) => {
    console.log('Deleting user on server:', id)
    await fetch(`http://localhost:8080/api/nguoi-dung/${id}`, {
      method: 'DELETE',
    })
    return { id }
  })

export const updateUser = createServerFn({ method: 'POST' })
  .middleware([loggingMiddleware])
  .inputValidator(
    z.object({
      nguoiDungId: z.number(),
      hoTen: z.string().min(1),
      email: z.string().email(),
    }),
  )
  .handler(async ({ data }) => {
    console.log('Updating user on server:', data.nguoiDungId)
    const res = await fetch(
      `http://localhost:8080/api/nguoi-dung/${data.nguoiDungId}`,
      {
        method: 'PUT',
        body: JSON.stringify(data),
        headers: { 'Content-type': 'application/json; charset=UTF-8' },
      },
    )
    return res.json()
  })

export const getUser = createServerFn({ method: 'GET' })
  .middleware([loggingMiddleware])
  .inputValidator(z.string())
  .handler(async ({ data: userId }) => {
    console.log('Fetching user detail:', userId)
    const res = await fetch(`http://localhost:8080/api/nguoi-dung/${userId}`)
    if (!res.ok) throw new Error('User not found')
    return (await res.json()) as NguoiDung
  })
